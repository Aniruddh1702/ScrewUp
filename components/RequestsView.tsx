"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import type { IDispatch, ISosPing, ISparePart } from "@/models/Inventory";

interface RequestsViewProps {
  pings: ISosPing[];
  dispatches: IDispatch[];
  onQuoteConfirmed: (part: ISparePart, pingId: string) => void;
  onRefresh: () => Promise<void>;
}

export function RequestsView({
  pings,
  dispatches,
  onQuoteConfirmed,
  onRefresh,
}: RequestsViewProps) {
  const { pushToast } = useToast();
  const [drafts, setDrafts] = useState<
    Record<string, { priceInr: string; stockQty: string }>
  >({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const unresolved = pings.filter((p) => !p.resolved);

  const getDraft = (id: string) =>
    drafts[id] ?? { priceInr: "1850", stockQty: "2" };

  const handleConfirm = async (ping: ISosPing) => {
    const id = String(ping._id);
    const d = getDraft(id);
    const priceInr = Number(d.priceInr);
    const stockQty = Number(d.stockQty);

    if (!priceInr || priceInr <= 0 || !stockQty || stockQty <= 0) {
      pushToast("Enter valid Price (₹) and Qty.", "error");
      return;
    }

    setSubmittingId(id);
    try {
      const res = await fetch("/api/ping", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pingId: id,
          partCode: ping.query.toUpperCase().slice(0, 24),
          name: `${ping.query} — Dealer Verified`,
          category: "Tools & Consumables",
          specs: `Confirmed in stock for ${ping.buyerFactory}`,
          equivalents: [ping.query],
          supplierName: "Nagpur Rapid Industrial Spares",
          zone: "Hingna MIDC",
          priceInr,
          stockQty,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to confirm");

      onQuoteConfirmed(data.part as ISparePart, id);
      await onRefresh();
      pushToast("Confirmed in stock and listed for buyer!", "ok");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Error", "error");
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {/* Incoming Supplier Requests */}
      <section className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111827]">
            Incoming Part Requests ({unresolved.length})
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">
            Quote price and available quantity to immediately fulfill buyer
            requests.
          </p>
        </div>

        {unresolved.length === 0 ? (
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-8 text-center text-sm text-[#6B7280] shadow-sm">
            No open part requests right now.
          </div>
        ) : (
          <div className="space-y-3">
            {unresolved.map((ping) => {
              const id = String(ping._id);
              const d = getDraft(id);
              return (
                <div
                  key={id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="mono text-sm font-semibold text-[#111827]">
                      {ping.query}
                    </p>
                    <p className="mt-0.5 text-xs text-[#6B7280]">
                      Buyer: {ping.buyerFactory} • Qty needed: 1+
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      placeholder="Price ₹"
                      value={d.priceInr}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [id]: { ...d, priceInr: e.target.value },
                        }))
                      }
                      className="w-24 rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-sm"
                    />
                    <input
                      type="number"
                      min={1}
                      placeholder="Qty"
                      value={d.stockQty}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [id]: { ...d, stockQty: e.target.value },
                        }))
                      }
                      className="w-16 rounded-lg border border-[#E5E7EB] px-2.5 py-1.5 text-sm"
                    />
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={submittingId === id}
                      onClick={() => handleConfirm(ping)}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {submittingId === id ? "Saving..." : "Confirm In Stock"}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Active Dispatches Card List */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[#111827]">
          Active Dispatches ({dispatches.length})
        </h2>

        {dispatches.length === 0 ? (
          <div className="rounded-xl border border-[#E5E7EB] bg-white p-6 text-center text-sm text-[#6B7280]">
            No dispatches yet.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {dispatches.slice(0, 8).map((disp) => (
              <div
                key={String(disp._id)}
                className="flex items-center justify-between rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="mono text-sm font-semibold text-[#111827]">
                      {disp.partNumber}
                    </span>
                    <Badge
                      variant={
                        disp.status === "delivered" ? "ok" : "amber"
                      }
                    >
                      {disp.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <p className="mt-1 truncate text-xs text-[#6B7280]">
                    {disp.supplier} • {disp.zone}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-[#6B7280]">
                    <Clock className="h-3 w-3" />
                    {disp.etaMinutes} min • Gate Pass{" "}
                    <span className="mono font-semibold text-[#111827]">
                      {disp.otp}
                    </span>
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-bold text-[#111827]">
                    ₹{disp.totalPrice.toLocaleString("en-IN")}
                  </p>
                  <p className="text-xs text-[#6B7280]">Qty {disp.qty}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
