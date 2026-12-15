import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Dispatch, ensureSeededDatabase } from "@/models/Inventory";

export async function GET() {
  try {
    await connectToDatabase();
    await ensureSeededDatabase();

    const dispatches = await Dispatch.find({ status: { $ne: "cancelled" } })
      .sort({ createdAt: 1 })
      .lean();

    const totalDispatches = dispatches.length;
    const totalValueMoved = dispatches.reduce(
      (sum, d) => sum + (d.totalPrice || 0),
      0
    );
    const avgEta =
      totalDispatches > 0
        ? Math.round(
            dispatches.reduce((sum, d) => sum + (d.etaMinutes || 0), 0) /
              totalDispatches
          )
        : 0;

    // Assume OEM shipping takes 3 days (4320 mins); saved = 4320 - etaMinutes per dispatch
    const downtimeMinutesSaved = dispatches.reduce(
      (sum, d) => sum + Math.max(0, 4320 - (d.etaMinutes || 20)),
      0
    );

    // Top 5 parts
    const partMap = new Map<
      string,
      { partNumber: string; count: number; value: number }
    >();
    const zoneMap = new Map<string, { zone: string; value: number; count: number }>();

    for (const d of dispatches) {
      const pEntry = partMap.get(d.partNumber) ?? {
        partNumber: d.partNumber,
        count: 0,
        value: 0,
      };
      pEntry.count += d.qty || 1;
      pEntry.value += d.totalPrice || 0;
      partMap.set(d.partNumber, pEntry);

      const zEntry = zoneMap.get(d.zone) ?? { zone: d.zone, value: 0, count: 0 };
      zEntry.value += d.totalPrice || 0;
      zEntry.count += 1;
      zoneMap.set(d.zone, zEntry);
    }

    const topParts = Array.from(partMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const valueByZone = Array.from(zoneMap.values()).sort(
      (a, b) => b.value - a.value
    );

    // Last 7 days per zone
    const days: string[] = [];
    const dayMap = new Map<
      string,
      {
        day: string;
        "Hingna MIDC": number;
        "Butibori MIDC": number;
        "MIHAN SEZ": number;
        "Central Ave": number;
        total: number;
      }
    >();

    for (let i = 6; i >= 0; i--) {
      const dt = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const label = dt.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });
      days.push(label);
      dayMap.set(label, {
        day: label,
        "Hingna MIDC": 0,
        "Butibori MIDC": 0,
        "MIHAN SEZ": 0,
        "Central Ave": 0,
        total: 0,
      });
    }

    for (const d of dispatches) {
      const dt = new Date(d.createdAt);
      const label = dt.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });
      const row = dayMap.get(label);
      if (row) {
        if (
          d.zone === "Hingna MIDC" ||
          d.zone === "Butibori MIDC" ||
          d.zone === "MIHAN SEZ" ||
          d.zone === "Central Ave"
        ) {
          row[d.zone] += 1;
        }
        row.total += 1;
      }
    }

    const dispatchesByZoneDay = days.map((label) => dayMap.get(label)!);

    return NextResponse.json({
      totalDispatches,
      avgEta,
      totalValueMoved,
      downtimeMinutesSaved,
      topParts,
      valueByZone,
      dispatchesByZoneDay,
    });
  } catch (error) {
    console.error("GET /api/analytics error:", error);
    return NextResponse.json(
      { error: "Failed to compute analytics" },
      { status: 500 }
    );
  }
}
