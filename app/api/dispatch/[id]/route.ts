import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import {
  requireAuthenticatedUser,
  requireRole,
} from "@/lib/supabase/requireAuth";
import {
  Dispatch,
  SparePart,
  Supplier,
  type DispatchStatus,
} from "@/models/Inventory";

const ALLOWED_TRANSITIONS: Record<DispatchStatus, DispatchStatus[]> = {
  locked: ["in_transit", "delivered", "cancelled"],
  in_transit: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { user, errorResponse } = await requireAuthenticatedUser();
    if (errorResponse || !user) return errorResponse!;

    await connectToDatabase();
    const { id } = await context.params;
    const body = await request.json();
    const { status, action, note, reason } = body as {
      status?: DispatchStatus;
      action?: "approve" | "reject" | "grn" | "return" | "approve_return";
      note?: string;
      reason?: string;
    };

    const existing = await Dispatch.findById(id).lean();
    if (!existing) {
      return NextResponse.json(
        { error: "Dispatch record not found" },
        { status: 404 }
      );
    }

    const actorLabel = `${user.name} (${user.companyName})`;

    // 1. Approval workflow actions
    if (action === "approve" || action === "reject") {
      if (existing.approvalStatus !== "pending_approval") {
        return NextResponse.json(
          { error: "Order is not pending approval" },
          { status: 409 }
        );
      }
      const nextApproval = action === "approve" ? "approved" : "rejected";
      const updateDoc: Record<string, unknown> = {
        approvalStatus: nextApproval,
        approvedBy: actorLabel,
        $push: {
          auditLog: {
            action: action === "approve" ? "PO Approved" : "PO Rejected",
            actor: actorLabel,
            timestamp: new Date(),
            note: note || "",
          },
        },
      };
      if (action === "reject") {
        updateDoc.status = "cancelled";
        if (existing.partId && existing.qty > 0) {
          await SparePart.findByIdAndUpdate(existing.partId, {
            $inc: { stockQty: existing.qty },
          });
        }
      }
      const updated = await Dispatch.findByIdAndUpdate(id, updateDoc, {
        new: true,
      }).lean();
      return NextResponse.json({ dispatch: updated });
    }

    // 2. Goods Receipt Note (GRN) confirmation by buyer
    if (action === "grn") {
      if (existing.status !== "delivered") {
        return NextResponse.json(
          { error: "GRN can only be issued for delivered orders" },
          { status: 409 }
        );
      }
      if (existing.grnNumber) {
        return NextResponse.json({ dispatch: existing });
      }
      const grnNumber = `GRN-${Math.floor(10000 + Math.random() * 90000)}`;
      const updated = await Dispatch.findByIdAndUpdate(
        id,
        {
          grnNumber,
          grnReceivedAt: new Date(),
          grnNotes: note?.trim() || "Received in good condition",
          $push: {
            auditLog: {
              action: `GRN Issued (${grnNumber})`,
              actor: actorLabel,
              timestamp: new Date(),
              note: note?.trim() || "Material inspected and accepted",
            },
          },
        },
        { new: true }
      ).lean();
      return NextResponse.json({ dispatch: updated });
    }

    // 3. Return / Dispute request by buyer
    if (action === "return") {
      if (existing.status !== "delivered") {
        return NextResponse.json(
          { error: "Returns can only be requested for delivered orders" },
          { status: 409 }
        );
      }
      const updated = await Dispatch.findByIdAndUpdate(
        id,
        {
          returnStatus: "requested",
          returnReason: reason?.trim() || "Defective / mismatch part",
          $push: {
            auditLog: {
              action: "Return Requested",
              actor: actorLabel,
              timestamp: new Date(),
              note: reason?.trim() || "Defective / mismatch part",
            },
          },
        },
        { new: true }
      ).lean();
      return NextResponse.json({ dispatch: updated });
    }

    // 4. Approve return by supplier
    if (action === "approve_return") {
      const roleErr = requireRole(user, ["supplier", "both"]);
      if (roleErr) return roleErr;

      if (existing.returnStatus !== "requested") {
        return NextResponse.json(
          { error: "No pending return request on this order" },
          { status: 409 }
        );
      }
      if (existing.partId && existing.qty > 0) {
        await SparePart.findByIdAndUpdate(existing.partId, {
          $inc: { stockQty: existing.qty },
        });
      }
      const updated = await Dispatch.findByIdAndUpdate(
        id,
        {
          returnStatus: "approved",
          $push: {
            auditLog: {
              action: "Return Approved & Stock Restored",
              actor: actorLabel,
              timestamp: new Date(),
            },
          },
        },
        { new: true }
      ).lean();
      return NextResponse.json({ dispatch: updated });
    }

    // 5. Fulfillment status transitions
    if (
      !status ||
      !["locked", "in_transit", "delivered", "cancelled"].includes(status)
    ) {
      return NextResponse.json(
        { error: "Valid status or action is required" },
        { status: 400 }
      );
    }

    if (status === "in_transit" || status === "delivered") {
      const roleErr = requireRole(user, ["supplier", "both"]);
      if (roleErr) return roleErr;

      if (
        existing.approvalStatus === "pending_approval" ||
        existing.approvalStatus === "rejected"
      ) {
        return NextResponse.json(
          { error: "PO must be approved before dispatch can proceed" },
          { status: 409 }
        );
      }
    }

    if (existing.status === status) {
      return NextResponse.json({ dispatch: existing });
    }

    const allowed = ALLOWED_TRANSITIONS[existing.status as DispatchStatus] ?? [];
    if (!allowed.includes(status)) {
      return NextResponse.json(
        {
          error: `Cannot transition dispatch from "${existing.status}" to "${status}"`,
        },
        { status: 409 }
      );
    }

    const updateFields: Record<string, unknown> = {
      status,
      $push: {
        auditLog: {
          action: `Status → ${status.replace("_", " ")}`,
          actor: actorLabel,
          timestamp: new Date(),
        },
      },
    };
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

    if (status === "cancelled" && updated.partId && updated.qty > 0) {
      await SparePart.findByIdAndUpdate(updated.partId, {
        $inc: { stockQty: updated.qty },
      });
    }

    if (status === "delivered") {
      const existingSupplier = await Supplier.findOne({
        name: updated.supplier,
      });

      if (existingSupplier) {
        existingSupplier.totalDispatches += 1;
        existingSupplier.trustScore = Math.min(
          99,
          existingSupplier.trustScore + 1
        );
        existingSupplier.onTimeRate = Math.min(
          99,
          existingSupplier.onTimeRate + 1
        );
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
