import type { IBulkTier } from "@/models/Inventory";

export function generatePoNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `PO-${y}${m}${d}-${rand}`;
}

export function computeBulkUnitPrice(
  basePrice: number,
  qty: number,
  bulkTiers?: IBulkTier[]
): number {
  if (!bulkTiers || bulkTiers.length === 0) return basePrice;
  const eligible = bulkTiers
    .filter((t) => qty >= t.minQty && t.unitPrice > 0)
    .sort((a, b) => b.minQty - a.minQty);
  return eligible.length > 0 ? eligible[0].unitPrice : basePrice;
}

export function computeGstBreakdown(taxableAmount: number, gstRate = 18) {
  const rate = Math.max(0, gstRate);
  const gstAmount = Math.round((taxableAmount * rate) / 100);
  const cgst = Math.round(gstAmount / 2);
  const sgst = gstAmount - cgst;
  const grandTotal = taxableAmount + gstAmount;
  return {
    taxableAmount,
    gstRate: rate,
    gstAmount,
    cgst,
    sgst,
    grandTotal,
  };
}
