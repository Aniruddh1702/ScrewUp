import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { SosPing, SparePart } from "@/models/Inventory";
import { getZoneLogistics } from "@/lib/zones";
import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";

export async function POST(request: NextRequest) {
  try {
    const { errorResponse } = await requireAuthenticatedUser();
    if (errorResponse) return errorResponse;

    await connectToDatabase();
    const body = await request.json();
    const { query, buyerFactory } = body as {
      query?: string;
      buyerFactory?: string;
    };

    if (!query || !query.trim()) {
      return NextResponse.json(
        { error: "query is required to broadcast SOS ping" },
        { status: 400 }
      );
    }

    const ping = await SosPing.create({
      query: query.trim(),
      buyerFactory: buyerFactory?.trim() || "Apex Packaging • Hingna MIDC",
      resolved: false,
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
    const { errorResponse } = await requireAuthenticatedUser();
    if (errorResponse) return errorResponse;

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

    const ping = await SosPing.findByIdAndUpdate(
      pingId,
      { resolved: true },
      { new: true }
    ).lean();

    if (!ping) {
      return NextResponse.json(
        { error: "SOS ping not found" },
        { status: 404 }
      );
    }

    const resolvedZone = zone?.trim() || "Hingna MIDC";
    const logistics = getZoneLogistics(resolvedZone);

    const newPart = await SparePart.create({
      partCode: (partCode?.trim() || ping.query.slice(0, 32)).toUpperCase(),
      name: name?.trim() || `${ping.query} (Live Vendor Quote)`,
      category: category?.trim() || "Live SOS Fulfilled",
      specs:
        specs?.trim() ||
        `Verified in-stock response for SOS query "${ping.query}"`,
      equivalents: Array.isArray(equivalents) ? equivalents : [ping.query],
      supplierName: supplierName?.trim() || "Nagpur Industrial Rapid Spares",
      zone: resolvedZone,
      distanceKm: logistics.distanceKm,
      etaMinutes: logistics.etaMinutes,
      stockQty: Number(stockQty),
      priceInr: Number(priceInr),
      sourceType: "LIVE_SOS_QUOTE",
    });

    return NextResponse.json({
      ping,
      part: newPart,
    });
  } catch (error) {
    console.error("PUT /api/ping error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to resolve SOS ping";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
