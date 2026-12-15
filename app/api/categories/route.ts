import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { SparePart, ensureSeededDatabase } from "@/models/Inventory";
import { CATEGORIES } from "@/lib/categories";

export async function GET() {
  try {
    await connectToDatabase();
    await ensureSeededDatabase();

    const agg = await SparePart.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);

    const countMap = new Map(agg.map((a) => [a._id, a.count]));
    const totalCount = agg.reduce((sum, a) => sum + a.count, 0);

    const categories = CATEGORIES.map((c) => ({
      name: c.name,
      iconKey: c.iconKey,
      subcategories: c.subcategories,
      count: countMap.get(c.name) ?? 0,
    }));

    return NextResponse.json({ categories, totalCount });
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json(
      { error: "Failed to load categories" },
      { status: 500 }
    );
  }
}
