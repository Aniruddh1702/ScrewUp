import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import {
  SparePart,
  Supplier,
  ensureSeededDatabase,
} from "@/models/Inventory";
import {
  requireAuthenticatedUser,
  requireRole,
} from "@/lib/supabase/requireAuth";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    await ensureSeededDatabase();

    const { id } = await context.params;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 404 }
      );
    }

    const part = await SparePart.findById(id).lean();
    if (!part) {
      return NextResponse.json(
        { error: "Spare part not found" },
        { status: 404 }
      );
    }

    const [supplier, relatedRaw] = await Promise.all([
      Supplier.findOne({
        name: { $regex: new RegExp(`^${part.supplierName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
      }).lean(),
      SparePart.find({
        _id: { $ne: part._id },
        category: part.category,
      })
        .sort({ etaMinutes: 1 })
        .limit(4)
        .lean(),
    ]);

    return NextResponse.json({
      part: {
        ...part,
        supplierTrustScore: supplier?.trustScore ?? 92,
        supplierOnTimeRate: supplier?.onTimeRate ?? 94,
        supplierVerified: supplier?.verified ?? true,
        supplierTotalDispatches: supplier?.totalDispatches ?? 0,
      },
      related: relatedRaw,
    });
  } catch (error) {
    console.error("GET /api/inventory/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to load spare part details" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { user, errorResponse } = await requireAuthenticatedUser();
    if (errorResponse || !user) return errorResponse!;
    const roleErr = requireRole(user, ["supplier", "both"]);
    if (roleErr) return roleErr;

    await connectToDatabase();
    const { id } = await context.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 404 }
      );
    }

    const existing = await SparePart.findById(id).lean();
    if (!existing) {
      return NextResponse.json(
        { error: "Spare part not found" },
        { status: 404 }
      );
    }
    if (
      existing.supplierName.toLowerCase() !== user.companyName.toLowerCase()
    ) {
      return NextResponse.json(
        { error: "Forbidden: you can only edit your own company listings." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const updates: Record<string, unknown> = {};

    if (typeof body.name === "string" && body.name.trim()) {
      updates.name = body.name.trim();
    }
    if (typeof body.brand === "string" && body.brand.trim()) {
      updates.brand = body.brand.trim();
    }
    if (typeof body.category === "string" && body.category.trim()) {
      updates.category = body.category.trim();
    }
    if (typeof body.specs === "string" && body.specs.trim()) {
      updates.specs = body.specs.trim();
    }
    if (body.priceInr !== undefined) {
      const price = Number(body.priceInr);
      if (!Number.isFinite(price) || price < 1) {
        return NextResponse.json(
          { error: "Price must be a positive number" },
          { status: 400 }
        );
      }
      updates.priceInr = price;
    }
    if (body.stockQty !== undefined) {
      const qty = Number(body.stockQty);
      if (!Number.isFinite(qty) || qty < 0) {
        return NextResponse.json(
          { error: "Stock quantity cannot be negative" },
          { status: 400 }
        );
      }
      updates.stockQty = Math.floor(qty);
    }
    if (body.etaMinutes !== undefined) {
      const eta = Number(body.etaMinutes);
      if (Number.isFinite(eta) && eta >= 5) {
        updates.etaMinutes = Math.floor(eta);
      }
    }

    const updated = await SparePart.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { error: "Spare part not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ part: updated });
  } catch (error) {
    console.error("PATCH /api/inventory/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update spare part" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { user, errorResponse } = await requireAuthenticatedUser();
    if (errorResponse || !user) return errorResponse!;
    const roleErr = requireRole(user, ["supplier", "both"]);
    if (roleErr) return roleErr;

    await connectToDatabase();
    const { id } = await context.params;

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 404 }
      );
    }

    const existing = await SparePart.findById(id).lean();
    if (!existing) {
      return NextResponse.json(
        { error: "Spare part not found" },
        { status: 404 }
      );
    }
    if (
      existing.supplierName.toLowerCase() !== user.companyName.toLowerCase()
    ) {
      return NextResponse.json(
        { error: "Forbidden: you can only delete your own company listings." },
        { status: 403 }
      );
    }

    await SparePart.findByIdAndDelete(id);

    return NextResponse.json({ deletedId: id });
  } catch (error) {
    console.error("DELETE /api/inventory/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete spare part" },
      { status: 500 }
    );
  }
}
