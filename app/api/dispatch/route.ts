import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { requireAuthenticatedUser } from "@/lib/supabase/requireAuth";
import { User } from "@/models/User";
import {
  Dispatch,
  SparePart,
  ensureSeededDatabase,
  type PaymentTerms,
} from "@/models/Inventory";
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
    const status = searchParams.get("status");
    const zone = searchParams.get("zone");
    const scope = searchParams.get("scope");

    const filter: Record<string, unknown> = {};
    if (status && status !== "all") filter.status = status;
    if (zone && zone !== "all") filter.zone = zone;

    if (scope === "mine" || scope === "supplier") {
      const { user, errorResponse } = await requireAuthenticatedUser();
      if (errorResponse || !user) {
        return NextResponse.json(
          { dispatches: [], error: "Unauthorized" },
          { status: 401 }
        );
      }
      if (scope === "mine") {
        filter.$or = [
          { buyerUserId: user.id },
          {
            buyer: new RegExp(
              `^${user.companyName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`,
              "i"
            ),
          },
        ];
      } else if (scope === "supplier" && user.role === "supplier") {
        filter.supplier = new RegExp(
          `^${user.companyName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`,
          "i"
        );
      }
    } else {
      const { user } = await requireAuthenticatedUser();
      if (!user) {
        return NextResponse.json(
          { dispatches: [], error: "Unauthorized" },
          { status: 401 }
        );
      }
    }

    const dispatches = await Dispatch.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ dispatches });
  } catch (error) {
    console.error("GET /api/dispatch error:", error);
    return NextResponse.json(
      { error: "Failed to load dispatch ledger" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const decremented: Array<{ partId: string; qty: number }> = [];
  const createdIds: string[] = [];

  try {
    const { user, errorResponse } = await requireAuthenticatedUser();
    if (errorResponse || !user) return errorResponse!;

    await connectToDatabase();
    const body = await request.json();
    const {
      items,
      partId,
      qty = 1,
      buyer,
      costCenter = "Maintenance - Line 1",
      paymentTerms = "Net 15",
    } = body as {
      items?: Array<{ partId: string; qty: number }>;
      partId?: string;
      qty?: number;
      buyer?: string;
      costCenter?: string;
      paymentTerms?: PaymentTerms;
    };

    const requestedItems =
      items && items.length > 0
        ? items
        : partId
        ? [{ partId, qty }]
        : [];

    if (requestedItems.length === 0) {
      return NextResponse.json(
        { error: "Provide partId or items array" },
        { status: 400 }
      );
    }

    const dbUser = await User.findById(user.id).select("spendLimitInr").lean();
    const spendLimit = dbUser?.spendLimitInr ?? 50000;

    const buyerLabel =
      buyer?.trim() || `${user.companyName} • ${user.zone}`;
    const validPaymentTerms: PaymentTerms = ["UPI", "NEFT", "Net 15", "Net 30"].includes(
      paymentTerms
    )
      ? paymentTerms
      : "Net 15";
    const paymentStatus =
      validPaymentTerms === "UPI" || validPaymentTerms === "NEFT"
        ? "paid"
        : "credit";

    const createdDispatches = [];
    const updatedParts = [];
    const otpDigits = Math.floor(1000 + Math.random() * 9000);
    const sharedOtp = `OTP-${otpDigits}`;
    const poNumber = generatePoNumber();

    let combinedGrandTotal = 0;

    for (const reqItem of requestedItems) {
      const orderQty = Math.max(1, Number(reqItem.qty) || 1);
      const updatedPart = await SparePart.findOneAndUpdate(
        { _id: reqItem.partId, stockQty: { $gte: orderQty } },
        { $inc: { stockQty: -orderQty } },
        { new: true }
      ).lean();

      if (!updatedPart) {
        await Promise.all([
          ...decremented.map((d) =>
            SparePart.findByIdAndUpdate(d.partId, {
              $inc: { stockQty: d.qty },
            })
          ),
          ...(createdIds.length > 0
            ? [Dispatch.deleteMany({ _id: { $in: createdIds } })]
            : []),
        ]);
        return NextResponse.json(
          { error: `Insufficient stock for part ${reqItem.partId}` },
          { status: 409 }
        );
      }

      decremented.push({ partId: String(updatedPart._id), qty: orderQty });

      const unitPrice = computeBulkUnitPrice(
        updatedPart.priceInr,
        orderQty,
        updatedPart.bulkTiers
      );
      const taxableAmount = unitPrice * orderQty;
      const gst = computeGstBreakdown(taxableAmount, updatedPart.gstRate ?? 18);
      combinedGrandTotal += gst.grandTotal;

      const needsApproval = spendLimit > 0 && gst.grandTotal > spendLimit;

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
        totalPrice: taxableAmount,
        hsnCode: updatedPart.hsnCode || "84839000",
        gstRate: gst.gstRate,
        taxableAmount: gst.taxableAmount,
        gstAmount: gst.gstAmount,
        grandTotal: gst.grandTotal,
        costCenter: costCenter.trim() || "Maintenance - Line 1",
        paymentTerms: validPaymentTerms,
        paymentStatus,
        approvalStatus: needsApproval ? "pending_approval" : "approved",
        approvedBy: needsApproval ? "" : "Auto-approved (within spend limit)",
        etaMinutes: updatedPart.etaMinutes,
        otp: sharedOtp,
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

      createdIds.push(String(dispatch._id));
      updatedParts.push(updatedPart);
      createdDispatches.push(dispatch);
    }

    return NextResponse.json(
      {
        poNumber,
        dispatches: createdDispatches,
        parts: updatedParts,
        gatePassOtp: sharedOtp,
        grandTotal: combinedGrandTotal,
      },
      { status: 201 }
    );
  } catch (error) {
    if (decremented.length > 0 || createdIds.length > 0) {
      await Promise.allSettled([
        ...decremented.map((d) =>
          SparePart.findByIdAndUpdate(d.partId, { $inc: { stockQty: d.qty } })
        ),
        ...(createdIds.length > 0
          ? [Dispatch.deleteMany({ _id: { $in: createdIds } })]
          : []),
      ]);
    }
    console.error("POST /api/dispatch error:", error);
    return NextResponse.json(
      { error: "Failed to create dispatch" },
      { status: 500 }
    );
  }
}
