import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import {
  SparePart,
  SosPing,
  Supplier,
  Dispatch,
  ensureSeededDatabase,
} from "@/models/Inventory";
import { expandSearchTerms, normalizeToken } from "@/lib/search";
import { slugToCategory } from "@/lib/categories";
import { getZoneLogistics } from "@/lib/zones";
import {
  requireAuthenticatedUser,
  requireRole,
} from "@/lib/supabase/requireAuth";
import { User } from "@/models/User";
import {
  computeBulkUnitPrice,
  computeGstBreakdown,
  generatePoNumber,
} from "@/lib/procurement";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    await ensureSeededDatabase();

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";
    const rawCat = searchParams.get("cat")?.trim() || "";
    const cat = rawCat && rawCat !== "All Parts" ? (slugToCategory(rawCat)?.name || rawCat) : rawCat;
    const sub = searchParams.get("sub")?.trim() || "";
    const zone = searchParams.get("zone")?.trim() || "";
    const brand = searchParams.get("brand")?.trim() || "";
    const supplier = searchParams.get("supplier")?.trim() || "";
    const maxPrice = Number(searchParams.get("price")) || 0;
    const inStock = searchParams.get("inStock") === "true" || searchParams.get("stock") === "1";
    const sort = searchParams.get("sort") || "eta";
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 50));
    const offset = Math.max(0, Number(searchParams.get("offset")) || 0);

    const queryFilter: Record<string, unknown> = {};
    if (cat && cat !== "All Parts") queryFilter.category = cat;
    if (sub && sub !== "All") queryFilter.subcategory = sub;
    if (zone && zone !== "All zones") queryFilter.zone = zone;
    if (brand && brand !== "All brands") queryFilter.brand = brand;
    if (supplier) queryFilter.supplierName = supplier;
    if (maxPrice > 0) queryFilter.priceInr = { $lte: maxPrice };
    if (inStock) queryFilter.stockQty = { $gt: 0 };

    const [rawParts, pings, suppliers, allBrands] = await Promise.all([
      SparePart.find(queryFilter).lean(),
      SosPing.find({}).sort({ createdAt: -1 }).lean(),
      Supplier.find({}).lean(),
      SparePart.distinct("brand"),
    ]);

    const supplierMap = new Map(
      suppliers.map((s) => [s.name.toLowerCase(), s])
    );

    let enriched = rawParts.map((p) => {
      const sup = supplierMap.get(p.supplierName.toLowerCase());
      return {
        ...p,
        supplierTrustScore: sup?.trustScore ?? 92,
        supplierOnTimeRate: sup?.onTimeRate ?? 92,
        supplierVerified: sup?.verified ?? true,
        _score: 0,
      };
    });

    // Server-side normalized + synonym-expanded search & ranking
    if (q) {
      const { rawLower, normalizedFull, terms } = expandSearchTerms(q);

      enriched = enriched
        .map((p) => {
          const normCode = normalizeToken(p.partCode);
          const normEqs = (p.equivalents || []).map(normalizeToken);
          const normName = normalizeToken(p.name);
          const lowerName = p.name.toLowerCase();
          const lowerBrand = (p.brand || "").toLowerCase();
          const lowerSpecs = `${p.specs} ${p.category} ${p.subcategory || ""} ${(p.keywords || []).join(" ")}`.toLowerCase();

          let score = 0;

          if (normCode === normalizedFull || normEqs.includes(normalizedFull)) {
            score = 100; // Exact part number / equivalent
          } else if (
            normCode.startsWith(normalizedFull) ||
            normEqs.some((e) => e.startsWith(normalizedFull))
          ) {
            score = 80; // Prefix match
          } else if (
            normCode.includes(normalizedFull) ||
            lowerName.includes(rawLower) ||
            lowerBrand.includes(rawLower) ||
            normName.includes(normalizedFull)
          ) {
            score = 60; // Name / brand / partial code match
          } else {
            const termHits = terms.filter(
              (t) =>
                lowerName.includes(t) ||
                lowerSpecs.includes(t) ||
                normCode.includes(t) ||
                lowerBrand.includes(t)
            );
            if (termHits.length > 0) {
              score = Math.min(55, 30 + termHits.length * 8);
            }
          }

          return { ...p, _score: score };
        })
        .filter((p) => p._score > 0);
    }

    // Sort: when searching with default sort, rank by relevance first, then ETA
    enriched.sort((a, b) => {
      if (q && sort === "relevance") {
        if (b._score !== a._score) return b._score - a._score;
        return a.etaMinutes - b.etaMinutes;
      }
      if (q && b._score !== a._score && sort === "eta") {
        if (b._score >= 80 || a._score >= 80) return b._score - a._score;
      }
      if (sort === "price") return a.priceInr - b.priceInr;
      if (sort === "stock") return b.stockQty - a.stockQty;
      return a.etaMinutes - b.etaMinutes;
    });

    const totalCount = enriched.length;
    const paged = enriched
      .slice(offset, offset + limit)
      .map(({ _score, ...rest }) => rest);

    return NextResponse.json({
      parts: paged,
      totalCount,
      brands: allBrands.filter(Boolean).sort(),
      pings,
      suppliers,
    });
  } catch (error) {
    console.error("GET /api/inventory error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to load inventory";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { user, errorResponse } = await requireAuthenticatedUser();
    if (errorResponse || !user) return errorResponse!;
    const roleErr = requireRole(user, ["supplier", "both"]);
    if (roleErr) return roleErr;

    await connectToDatabase();
    const body = await request.json();
    const { items, supplierName, zone } = body as {
      items?: Array<{
        partCode: string;
        name: string;
        brand?: string;
        category: string;
        subcategory?: string;
        specs?: string;
        keywords?: string[];
        equivalents?: string[];
        stockQty: number;
        priceInr: number;
        hsnCode?: string;
        gstRate?: number;
        moq?: number;
        warranty?: string;
        dimensions?: string;
      }>;
      supplierName?: string;
      zone?: string;
    };

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: "items array is required" },
        { status: 400 }
      );
    }

    const resolvedSupplier =
      supplierName?.trim() || user?.companyName || "Nagpur MIDC Partner Depot";
    const resolvedZone = zone?.trim() || user?.zone || "Hingna MIDC";
    const logistics = getZoneLogistics(resolvedZone);

    const docs = items.map((item) => ({
      partCode: item.partCode.trim().toUpperCase(),
      name: item.name.trim(),
      brand: item.brand?.trim() || "Generic",
      category: item.category.trim() || "Tools & Consumables",
      subcategory: item.subcategory?.trim() || "",
      specs: item.specs?.trim() || item.name.trim(),
      keywords: item.keywords ?? [],
      equivalents: item.equivalents ?? [],
      supplierName: resolvedSupplier,
      zone: resolvedZone,
      distanceKm: logistics.distanceKm,
      etaMinutes: logistics.etaMinutes,
      stockQty: Math.max(1, Number(item.stockQty) || 1),
      priceInr: Math.max(10, Number(item.priceInr) || 100),
      hsnCode: item.hsnCode?.trim() || "84839000",
      gstRate: Number(item.gstRate ?? 18),
      moq: Math.max(1, Number(item.moq) || 1),
      warranty: item.warranty?.trim() || "6 months OEM",
      dimensions: item.dimensions?.trim() || "",
      sourceType: "SUPPLIER_UPLOAD",
    }));

    const saved = await SparePart.insertMany(docs);
    return NextResponse.json({ parts: saved, count: saved.length }, { status: 201 });
  } catch (error) {
    console.error("POST /api/inventory error:", error);
    return NextResponse.json(
      { error: "Failed to save inventory items" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { user, errorResponse } = await requireAuthenticatedUser();
    if (errorResponse || !user) return errorResponse!;

    await connectToDatabase();
    const body = await request.json();
    const {
      partId,
      qty = 1,
      buyer,
      costCenter = "Maintenance - Line 1",
      paymentTerms = "Net 15",
    } = body as {
      partId?: string;
      qty?: number;
      buyer?: string;
      costCenter?: string;
      paymentTerms?: "UPI" | "NEFT" | "Net 15" | "Net 30";
    };

    if (!partId) {
      return NextResponse.json(
        { error: "partId is required" },
        { status: 400 }
      );
    }

    const orderQty = Math.max(1, Number(qty) || 1);

    const updatedPart = await SparePart.findOneAndUpdate(
      { _id: partId, stockQty: { $gte: orderQty } },
      { $inc: { stockQty: -orderQty } },
      { new: true }
    ).lean();

    if (!updatedPart) {
      const existing = await SparePart.findById(partId).lean();
      if (!existing) {
        return NextResponse.json(
          { error: "Spare part not found" },
          { status: 404 }
        );
      }
      return NextResponse.json(
        { error: "Insufficient stock for requested quantity" },
        { status: 409 }
      );
    }

    const dbUser = await User.findById(user.id).select("spendLimitInr").lean();
    const spendLimit = dbUser?.spendLimitInr ?? 50000;

    const unitPrice = computeBulkUnitPrice(
      updatedPart.priceInr,
      orderQty,
      updatedPart.bulkTiers
    );
    const gst = computeGstBreakdown(
      unitPrice * orderQty,
      updatedPart.gstRate ?? 18
    );
    const needsApproval = spendLimit > 0 && gst.grandTotal > spendLimit;
    const poNumber = generatePoNumber();
    const otpDigits = Math.floor(1000 + Math.random() * 9000);
    const gatePassOtp = `OTP-${otpDigits}`;
    const buyerLabel = buyer?.trim() || `${user.companyName} • ${user.zone}`;
    const validTerms = ["UPI", "NEFT", "Net 15", "Net 30"].includes(paymentTerms)
      ? paymentTerms
      : "Net 15";

    const dispatch = await Dispatch.create({
      poNumber,
      partId: String(updatedPart._id),
      partNumber: updatedPart.partCode,
      partName: updatedPart.name,
      buyerUserId: user.id,
      buyer: buyerLabel,
      supplier: updatedPart.supplierName,
      zone: updatedPart.zone,
      qty: orderQty,
      unitPrice,
      totalPrice: gst.taxableAmount,
      hsnCode: updatedPart.hsnCode || "84839000",
      gstRate: gst.gstRate,
      taxableAmount: gst.taxableAmount,
      gstAmount: gst.gstAmount,
      grandTotal: gst.grandTotal,
      costCenter: costCenter.trim() || "Maintenance - Line 1",
      paymentTerms: validTerms,
      paymentStatus:
        validTerms === "UPI" || validTerms === "NEFT" ? "paid" : "credit",
      approvalStatus: needsApproval ? "pending_approval" : "approved",
      approvedBy: needsApproval ? "" : "Auto-approved (within spend limit)",
      etaMinutes: updatedPart.etaMinutes,
      otp: gatePassOtp,
      status: "locked",
      auditLog: [
        {
          action: needsApproval
            ? "PO Created (Pending Approval)"
            : "PO Created & Approved",
          actor: `${user.name} (${user.companyName})`,
          timestamp: new Date(),
          note: `${poNumber} • ₹${gst.grandTotal.toLocaleString("en-IN")} incl. GST`,
        },
      ],
      createdAt: new Date(),
    });

    return NextResponse.json({
      part: updatedPart,
      dispatch,
      gatePassOtp,
      dispatchEtaMinutes: updatedPart.etaMinutes,
    });
  } catch (error) {
    console.error("PATCH /api/inventory error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to lock part";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
