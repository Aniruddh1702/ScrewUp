"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Radio } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { ISosPing } from "@/models/Inventory";

type ReqTab = "my" | "incoming";

export default function RequestsPage() {
  const { pushToast } = useToast();
  const [tab, setTab] = useState<ReqTab>("my");
  const [pings, setPings] = useState<ISosPing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState<
    Record<
      string,
      { priceInr: string; stockQty: string; etaMinutes: string; notes: string }
    >
  >({});
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [acceptingQuoteId, setAcceptingQuoteId] = useState<string | null>(null);

  const loadData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch("/api/inventory?limit=1", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) setPings(data.pings || []);
    } catch {
      // ignore
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
    const interval = setInterval(() => loadData(true), 10000);
    return () => clearInterval(interval);
  }, [loadData]);

  const getDraft = (id: string) =>
    drafts[id] ?? {
      priceInr: "1850",
      stockQty: "2",
      etaMinutes: "25",
      notes: "",
    };

  const handleConfirmQuote = async (ping: ISosPing) => {
    const id = String(ping._id);
    const d = getDraft(id);
    const priceInr = Number(d.priceInr);
    const stockQty = Number(d.stockQty);
    const etaMinutes = Number(d.etaMinutes) || 25;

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
          priceInr,
          stockQty,
          etaMinutes,
          notes: d.notes,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        pushToast("Please sign in to submit an RFQ quote.", "error");
        window.location.href = `/auth/signin?next=${encodeURIComponent("/requests")}`;
        return;
      }
      if (!res.ok) throw new Error(data.error || "Failed to submit quote");
      pushToast("Quote submitted to buyer for comparison!", "ok");
      await loadData(true);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Error", "error");
    } finally {
      setSubmittingId(null);
    }
  };

  const handleAcceptQuote = async (pingId: string, quoteId: string) => {
    setAcceptingQuoteId(quoteId);
    try {
      const res = await fetch("/api/ping", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pingId, quoteId }),
      });
      const data = await res.json();
      if (res.status === 401) {
        pushToast("Please sign in to accept a quote.", "error");
        window.location.href = `/auth/signin?next=${encodeURIComponent("/requests")}`;
        return;
      }
      if (!res.ok) throw new Error(data.error || "Failed to accept quote");
      pushToast(
        `Quote accepted! ${data.poNumber} • OTP ${data.gatePassOtp}`,
        "ok"
      );
      await loadData(true);
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Error", "error");
    } finally {
      setAcceptingQuoteId(null);
    }
  };

  const q = search.trim().toLowerCase();
  const filteredPings = pings.filter((p) =>
    !q ? true : p.query.toLowerCase().includes(q)
  );
  const incomingOpen = filteredPings.filter((p) => {
    if (p.resolved) return false;
    if (p.expiresAt && new Date(p.expiresAt).getTime() < Date.now()) {
      return false;
    }
    return true;
  });

  return (
    <AppShell>
      {() => (
        <div className="space-y-6">
          <PageHeader
            breadcrumb={[
              { label: "Home", href: "/" },
              { label: "Requests" },
            ]}
            title="RFQ & Part Requests"
            description="Compare multi-vendor quotes in real time or respond to incoming factory RFQs (auto-refreshes every 10s)."
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search requested part..."
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("my")}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                tab === "my"
                  ? "border-[#C7F34A] bg-[#C7F34A] text-[#111111]"
                  : "border-white/10 bg-[#161a21] text-[#9ca3af] hover:text-white"
              }`}
            >
              My RFQs ({filteredPings.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("incoming")}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                tab === "incoming"
                  ? "border-[#C7F34A] bg-[#C7F34A] text-[#111111]"
                  : "border-white/10 bg-[#161a21] text-[#9ca3af] hover:text-white"
              }`}
            >
              Incoming ({incomingOpen.length})
            </button>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-[#161a21] p-10 text-center text-sm text-[#9ca3af]">
              Loading requests...
            </div>
          ) : tab === "my" ? (
            filteredPings.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#161a21] p-10 text-center">
                <Radio className="mx-auto h-8 w-8 text-[#9ca3af]" />
                <p className="mt-3 text-base font-bold text-white">
                  No requests yet
                </p>
                <p className="mt-1 text-sm text-[#9ca3af]">
                  Broadcast an RFQ from the catalogue when a part isn&apos;t
                  listed.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredPings.map((ping) => {
                  const id = String(ping._id);
                  const quotes = ping.quotes || [];
                  const expired =
                    !ping.resolved &&
                    Boolean(ping.expiresAt) &&
                    new Date(ping.expiresAt!).getTime() < Date.now();
                  return (
                    <div
                      key={id}
                      className="space-y-3 rounded-2xl border border-white/10 bg-[#161a21] p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="mono text-sm font-bold text-white">
                              {ping.query}
                            </span>
                            <Badge
                              variant={
                                ping.resolved
                                  ? "ok"
                                  : expired
                                  ? "error"
                                  : quotes.length > 0
                                  ? "lime"
                                  : "amber"
                              }
                            >
                              {ping.resolved
                                ? "Quote accepted"
                                : expired
                                ? "Expired"
                                : quotes.length > 0
                                ? `${quotes.length} quote(s) received`
                                : "Waiting for quotes"}
                            </Badge>
                          </div>
                          <p className="mt-1 text-xs text-[#9ca3af]">
                            {ping.buyerFactory} · Qty {ping.requiredQty ?? 1}
                            {ping.expiresAt && !ping.resolved
                              ? ` · Expires ${new Date(
                                  ping.expiresAt
                                ).toLocaleDateString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}`
                              : ""}
                          </p>
                        </div>

                        {ping.resolved && (
                          <Link
                            href="/orders"
                            className="inline-flex h-9 items-center rounded-full bg-[#C7F34A] px-4 text-xs font-bold text-[#111111]"
                          >
                            View PO in Orders
                          </Link>
                        )}
                      </div>

                      {quotes.length > 0 && (
                        <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#101318]">
                          <table className="w-full text-left text-xs">
                            <thead className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#9ca3af]">
                              <tr>
                                <th className="px-3 py-2">Supplier</th>
                                <th className="px-3 py-2">Zone</th>
                                <th className="px-3 py-2">Unit Price</th>
                                <th className="px-3 py-2">Avail. Qty</th>
                                <th className="px-3 py-2">ETA</th>
                                <th className="px-3 py-2 text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/10">
                              {quotes.map((qItem) => {
                                const qId = String(qItem._id);
                                return (
                                  <tr key={qId}>
                                    <td className="px-3 py-2.5 font-semibold text-white">
                                      {qItem.supplierName}
                                      {qItem.notes && (
                                        <span className="block text-[11px] font-normal text-[#9ca3af]">
                                          {qItem.notes}
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-3 py-2.5 text-[#9ca3af]">
                                      {qItem.zone}
                                    </td>
                                    <td className="mono px-3 py-2.5 font-bold text-[#C7F34A]">
                                      ₹{qItem.unitPrice.toLocaleString("en-IN")}
                                    </td>
                                    <td className="mono px-3 py-2.5 text-white">
                                      {qItem.availableQty}
                                    </td>
                                    <td className="mono px-3 py-2.5 text-[#9ca3af]">
                                      <span className="inline-flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {qItem.etaMinutes}m
                                      </span>
                                    </td>
                                    <td className="px-3 py-2.5 text-right">
                                      {qItem.accepted ? (
                                        <Badge variant="ok">Accepted</Badge>
                                      ) : ping.resolved ? (
                                        <span className="text-[#9ca3af]">
                                          Closed
                                        </span>
                                      ) : (
                                        <Button
                                          size="sm"
                                          variant="primary"
                                          disabled={acceptingQuoteId === qId}
                                          onClick={() =>
                                            handleAcceptQuote(id, qId)
                                          }
                                        >
                                          {acceptingQuoteId === qId
                                            ? "Accepting..."
                                            : "Accept Quote"}
                                        </Button>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )
          ) : incomingOpen.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#161a21] p-10 text-center">
              <Radio className="mx-auto h-8 w-8 text-[#9ca3af]" />
              <p className="mt-3 text-base font-bold text-white">
                No open incoming requests
              </p>
              <p className="mt-1 text-sm text-[#9ca3af]">
                New buyer broadcasts will appear here for supplier quotes.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {incomingOpen.map((ping) => {
                const id = String(ping._id);
                const d = getDraft(id);
                return (
                  <div
                    key={id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#161a21] p-5 lg:flex-row lg:items-center"
                  >
                    <div>
                      <p className="mono text-sm font-bold text-white">
                        {ping.query}
                      </p>
                      <p className="mt-0.5 text-xs text-[#9ca3af]">
                        Buyer: {ping.buyerFactory} · Needed:{" "}
                        {ping.requiredQty ?? 1} unit(s)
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
                        className="mono h-9 w-24 rounded-lg border border-white/15 bg-[#101318] px-2.5 text-xs text-white"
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
                        className="mono h-9 w-16 rounded-lg border border-white/15 bg-[#101318] px-2.5 text-xs text-white"
                      />
                      <input
                        type="number"
                        min={5}
                        placeholder="ETA min"
                        value={d.etaMinutes}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [id]: { ...d, etaMinutes: e.target.value },
                          }))
                        }
                        className="mono h-9 w-20 rounded-lg border border-white/15 bg-[#101318] px-2.5 text-xs text-white"
                      />
                      <input
                        type="text"
                        placeholder="Note (brand/warranty)"
                        value={d.notes}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [id]: { ...d, notes: e.target.value },
                          }))
                        }
                        className="h-9 w-36 rounded-lg border border-white/15 bg-[#101318] px-2.5 text-xs text-white"
                      />
                      <Button
                        type="button"
                        variant="lime"
                        size="sm"
                        disabled={submittingId === id}
                        onClick={() => handleConfirmQuote(ping)}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {submittingId === id ? "Submitting..." : "Submit Quote"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
