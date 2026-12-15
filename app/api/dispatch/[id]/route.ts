import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Dispatch, Supplier, DispatchStatus } from "@/models/Inventory";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await context.params;
    const body = await request.json();
    const { status } = body as { status?: DispatchStatus };

    if (
      !status ||
      !["locked", "in_transit", "delivered", "cancelled"].includes(status)
    ) {
      return NextResponse.json(
        { error: "Valid status is required" },
        { status: 400 }
      );
    }

    const updateFields: Record<string, unknown> = { status };
    if (status === "delivered") {
      updateFields.deliveredAt = new Date();
    }

    const updated = await Dispatch.findByIdAndUpdate(id, updateFields, {
      new: true,
    }).lean();

    if (!updated) {
      return NextResponse.json(
        { error: "Dispatch record not found" },
        { status: 404 }
      );
    }

    // Update supplier trustScore & onTimeRate when marked delivered
    if (status === "delivered") {
      const existingSupplier = await Supplier.findOne({
        name: updated.supplier,
      });

      if (existingSupplier) {
        const nextTotal = existingSupplier.totalDispatches + 1;
        const nextTrust = Math.min(99, existingSupplier.trustScore + 1);
        const nextOnTime = Math.min(99, existingSupplier.onTimeRate + 1);
        existingSupplier.totalDispatches = nextTotal;
        existingSupplier.trustScore = nextTrust;
        existingSupplier.onTimeRate = nextOnTime;
        await existingSupplier.save();
      } else {
        await Supplier.create({
          name: updated.supplier,
          zone: updated.zone,
          trustScore: 92,
          onTimeRate: 95,
          totalDispatches: 1,
          verified: true,
        });
      }
    }

    return NextResponse.json({ dispatch: updated });
  } catch (error) {
    console.error("PATCH /api/dispatch/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update dispatch status" },
      { status: 500 }
    );
  }
}
