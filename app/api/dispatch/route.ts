import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import {
  Dispatch,
  SparePart,
  ensureSeededDatabase,
} from "@/models/Inventory";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    await ensureSeededDatabase();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const zone = searchParams.get("zone");

    const filter: Record<string, unknown> = {};
    if (status && status !== "all") filter.status = status;
    if (zone && zone !== "all") filter.zone = zone;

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
  try {
    await connectToDatabase();
    const body = await request.json();
    const { items, partId, qty = 1, buyer } = body as {
      items?: Array<{ partId: string; qty: number }>;
      partId?: string;
      qty?: number;
      buyer?: string;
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

    const createdDispatches = [];
    const updatedParts = [];
    const otpDigits = Math.floor(1000 + Math.random() * 9000);
    const sharedOtp = `OTP-${otpDigits}`;

    for (const reqItem of requestedItems) {
      const orderQty = Math.max(1, Number(reqItem.qty) || 1);
      const updatedPart = await SparePart.findOneAndUpdate(
        { _id: reqItem.partId, stockQty: { $gte: orderQty } },
        { $inc: { stockQty: -orderQty } },
        { new: true }
      ).lean();

      if (!updatedPart) {
        return NextResponse.json(
          { error: `Insufficient stock for part ${reqItem.partId}` },
          { status: 409 }
        );
      }

      const dispatch = await Dispatch.create({
        partId: String(updatedPart._id),
        partNumber: updatedPart.partCode,
        partName: updatedPart.name,
        buyer: buyer?.trim() || "Apex Packaging • Hingna MIDC",
        supplier: updatedPart.supplierName,
        zone: updatedPart.zone,
        qty: orderQty,
        unitPrice: updatedPart.priceInr,
        totalPrice: updatedPart.priceInr * orderQty,
        etaMinutes: updatedPart.etaMinutes,
        otp: sharedOtp,
        status: "locked",
        createdAt: new Date(),
      });

      updatedParts.push(updatedPart);
      createdDispatches.push(dispatch);
    }

    return NextResponse.json(
      {
        dispatches: createdDispatches,
        parts: updatedParts,
        gatePassOtp: sharedOtp,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/dispatch error:", error);
    return NextResponse.json(
      { error: "Failed to create dispatch" },
      { status: 500 }
    );
  }
}
