"use client";

import React, { useState } from "react";
import { CheckCircle2, Clock, Radio } from "lucide-react";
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
  const [newQuery, setNewQuery] = useState("");
  const [creatingReq, setCreatingReq] = useState(false);

  const unresolved = pings.filter((p) => !p.resolved);

  const getDraft = (id: string) =>
    drafts[id] ?? { priceInr: "1850", stockQty: "2" };

  const handleCreateRequirement = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = newQuery.trim();
    if (!q) {
      pushToast("Enter a part number or description.", "error");
      return;
    }
    setCreatingReq(true);
    try {
      const res = await fetch("/api/ping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: q,
          buyerFactory: "Apex Packaging • Hingna MIDC",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to post requirement");
      setNewQuery("");
      await onRefresh();
      pushToast(`Requirement broadcasted for "${q}"`, "ok");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Error", "error");
    } finally {
      setCreatingReq(false);
    }
  };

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
      <section className="rounded-2xl border border-[#E5E7EB] bg-[#F1F3F2] p-6">
        <h1 className="text-xl font-black tracking-tight text-[#111111]">
          Broadcast a Part Requirement
        </h1>
        <p className="mt-1 text-xs text-[#777777]">
          Need a specific bearing, valve, or sensor urgently? Alert all Nagpur
          MIDC suppliers at once.
        </p>
        <form
          onSubmit={handleCreateRequirement}
          className="mt-4 flex flex-col gap-2.5 sm:flex-row"
        >
          <input
            type="text"
            value={newQuery}
            onChange={(e) => setNewQuery(e.target.value)}
            placeholder="e.g. SKF 6208-2RS or Omron E2E-X5ME1 proximity sensor..."
            className="h-10 flex-1 rounded-full border border-[#E5E7EB] bg-white px-4 text-sm text-[#111111] placeholder:text-[#777777] focus:border-[#111111] focus:outline-none"
          />
          <Button type="submit" variant="primary" disabled={creatingReq}>
            <Radio className="h-4 w-4" />
            {creatingReq ? "Broadcasting..." : "Post Requirement"}
          </Button>
        </form>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#111111]">
            Incoming Part Requests ({unresolved.length})
          </h2>
          <p className="mt-0.5 text-xs text-[#777777]">
            Quote price and available quantity to immediately fulfill buyer
            requests.
          </p>
        </div>

        {unresolved.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#F1F3F2] p-8 text-center text-sm text-[#777777]">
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
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="mono text-sm font-bold text-[#111111]">
                      {ping.query}
                    </p>
                    <p className="mt-0.5 text-xs text-[#777777]">
                      Buyer: {ping.buyerFactory} · Qty needed: 1+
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
                      className="w-24 rounded-full border border-[#E5E7EB] bg-[#F1F3F2] px-3 py-1.5 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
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
                      className="w-16 rounded-full border border-[#E5E7EB] bg-[#F1F3F2] px-3 py-1.5 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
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

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#111111]">
          Active Dispatches ({dispatches.length})
        </h2>

        {dispatches.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#F1F3F2] p-6 text-center text-sm text-[#777777]">
            No dispatches yet.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {dispatches.slice(0, 8).map((disp) => (
              <div
                key={String(disp._id)}
                className="flex items-center justify-between rounded-2xl border border-[#E5E7EB] bg-white p-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="mono text-sm font-bold text-[#111111]">
                      {disp.partNumber}
                    </span>
                    <Badge
                      variant={disp.status === "delivered" ? "ok" : "amber"}
                    >
                      {disp.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <p className="mt-1 truncate text-xs text-[#777777]">
                    {disp.supplier} · {disp.zone}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-[#777777]">
                    <Clock className="h-3 w-3 text-[#15803D]" />
                    {disp.etaMinutes} min · Gate Pass{" "}
                    <span className="mono font-bold text-[#111111]">
                      {disp.otp}
                    </span>
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-extrabold text-[#111111]">
                    ₹{disp.totalPrice.toLocaleString("en-IN")}
                  </p>
                  <p className="text-xs text-[#777777]">Qty {disp.qty}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
