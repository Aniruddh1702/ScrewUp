import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Dispatch, SosPing, SparePart } from "@/models/Inventory";
import { getZoneLogistics } from "@/lib/zones";
import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { computeGstBreakdown, generatePoNumber } from "@/lib/procurement";

export async function POST(request: NextRequest) {
  try {
    const { user, errorResponse } = await requireAuthenticatedUser();
    if (errorResponse || !user) return errorResponse!;

    await connectToDatabase();
    const body = await request.json();
    const { query, buyerFactory, requiredQty = 1, expiresInHours = 24 } = body as {
      query?: string;
      buyerFactory?: string;
      requiredQty?: number;
      expiresInHours?: number;
    };

    if (!query || !query.trim()) {
      return NextResponse.json(
        { error: "query is required to broadcast SOS ping" },
        { status: 400 }
      );
    }

    const ttlHours = Math.min(168, Math.max(1, Number(expiresInHours) || 24));
    const ping = await SosPing.create({
      query: query.trim(),
      buyerUserId: user.id,
      buyerFactory:
        buyerFactory?.trim() || `${user.companyName} • ${user.zone}`,
      requiredQty: Math.max(1, Number(requiredQty) || 1),
      resolved: false,
      expiresAt: new Date(Date.now() + ttlHours * 60 * 60 * 1000),
      quotes: [],
      createdAt: new Date(),
    });

    return NextResponse.json({ ping }, { status: 201 });
  } catch (error) {
    console.error("POST /api/ping error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to create SOS ping";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { user, errorResponse } = await requireAuthenticatedUser();
    if (errorResponse || !user) return errorResponse!;

    await connectToDatabase();
    const body = await request.json();
    const {
      pingId,
      partCode,
      name,
      category,
      specs,
      equivalents,
      supplierName,
      zone,
      priceInr,
      stockQty,
      etaMinutes,
      notes,
    } = body as {
      pingId?: string;
      partCode?: string;
      name?: string;
      category?: string;
      specs?: string;
      equivalents?: string[];
      supplierName?: string;
      zone?: string;
      priceInr?: number;
      stockQty?: number;
      etaMinutes?: number;
      notes?: string;
    };

    if (!pingId) {
      return NextResponse.json(
        { error: "pingId is required" },
        { status: 400 }
      );
    }

    if (!priceInr || priceInr <= 0 || !stockQty || stockQty <= 0) {
      return NextResponse.json(
        { error: "Valid priceInr and stockQty (> 0) are required" },
        { status: 400 }
      );
    }

    const existingPing = await SosPing.findById(pingId);
    if (!existingPing) {
      return NextResponse.json(
        { error: "SOS ping not found" },
        { status: 404 }
      );
    }

    if (
      existingPing.expiresAt &&
      new Date(existingPing.expiresAt).getTime() < Date.now()
    ) {
      return NextResponse.json(
        { error: "This RFQ has expired" },
        { status: 409 }
      );
    }

    const resolvedZone = zone?.trim() || user.zone || "Hingna MIDC";
    const resolvedSupplier =
      supplierName?.trim() || user.companyName || "Nagpur Industrial Rapid Spares";
    const logistics = getZoneLogistics(resolvedZone);
    const resolvedEta = Math.max(5, Number(etaMinutes) || logistics.etaMinutes);

    existingPing.quotes = existingPing.quotes || [];
    existingPing.quotes.push({
      supplierUserId: user.id,
      supplierName: resolvedSupplier,
      zone: resolvedZone,
      unitPrice: Number(priceInr),
      availableQty: Number(stockQty),
      etaMinutes: resolvedEta,
      notes: notes?.trim() || "",
      accepted: false,
      createdAt: new Date(),
    });
    await existingPing.save();

    const newPart = await SparePart.create({
      partCode: (partCode?.trim() || existingPing.query.slice(0, 32)).toUpperCase(),
      name: name?.trim() || `${existingPing.query} (Live Vendor Quote)`,
      category: category?.trim() || "Tools & Consumables",
      specs:
        specs?.trim() ||
        `Verified in-stock response for RFQ "${existingPing.query}"`,
      equivalents: Array.isArray(equivalents)
        ? equivalents
        : [existingPing.query],
      supplierName: resolvedSupplier,
      zone: resolvedZone,
      distanceKm: logistics.distanceKm,
      etaMinutes: resolvedEta,
      stockQty: Number(stockQty),
      priceInr: Number(priceInr),
      sourceType: "LIVE_SOS_QUOTE",
    });

    return NextResponse.json({
      ping: existingPing.toObject(),
      part: newPart,
    });
  } catch (error) {
    console.error("PUT /api/ping error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to submit RFQ quote";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { user, errorResponse } = await requireAuthenticatedUser();
    if (errorResponse || !user) return errorResponse!;

    await connectToDatabase();
    const body = await request.json();
    const { pingId, quoteId, qty } = body as {
      pingId?: string;
      quoteId?: string;
      qty?: number;
    };

    if (!pingId || !quoteId) {
      return NextResponse.json(
        { error: "pingId and quoteId are required" },
        { status: 400 }
      );
    }

    const ping = await SosPing.findById(pingId);
    if (!ping) {
      return NextResponse.json(
        { error: "RFQ not found" },
        { status: 404 }
      );
    }

    const quote = (ping.quotes || []).find(
      (q) => String(q._id) === String(quoteId)
    );
    if (!quote) {
      return NextResponse.json(
        { error: "Quote not found on this RFQ" },
        { status: 404 }
      );
    }

    const orderQty = Math.min(
      quote.availableQty,
      Math.max(1, Number(qty) || ping.requiredQty || 1)
    );
    const gst = computeGstBreakdown(quote.unitPrice * orderQty, 18);
    const poNumber = generatePoNumber();
    const otp = `OTP-${Math.floor(1000 + Math.random() * 9000)}`;

    for (const q of ping.quotes || []) {
      q.accepted = String(q._id) === String(quoteId);
    }
    ping.resolved = true;
    await ping.save();

    const dispatch = await Dispatch.create({
      poNumber,
      partId: String(ping._id),
      partNumber: ping.query.toUpperCase().slice(0, 32),
      partName: `${ping.query} (RFQ Quote)`,
      buyerUserId: user.id,
      buyer: `${user.companyName} • ${user.zone}`,
      supplier: quote.supplierName,
      zone: quote.zone,
      qty: orderQty,
      unitPrice: quote.unitPrice,
      totalPrice: gst.taxableAmount,
      hsnCode: "84839000",
      gstRate: gst.gstRate,
      taxableAmount: gst.taxableAmount,
      gstAmount: gst.gstAmount,
      grandTotal: gst.grandTotal,
      costCenter: "Maintenance - Line 1",
      paymentTerms: "Net 15",
      paymentStatus: "credit",
      approvalStatus: "approved",
      approvedBy: "Accepted via RFQ",
      etaMinutes: quote.etaMinutes,
      otp,
      status: "locked",
      auditLog: [
        {
          action: "RFQ Quote Accepted & PO Created",
          actor: `${user.name} (${user.companyName})`,
          timestamp: new Date(),
          note: `${poNumber} • ${quote.supplierName} • ₹${gst.grandTotal.toLocaleString("en-IN")}`,
        },
      ],
      createdAt: new Date(),
    });

    return NextResponse.json({
      ping: ping.toObject(),
      dispatch,
      poNumber,
      gatePassOtp: otp,
    });
  } catch (error) {
    console.error("PATCH /api/ping error:", error);
    return NextResponse.json(
      { error: "Failed to accept quote" },
      { status: 500 }
    );
  }
}
