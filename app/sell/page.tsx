"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  IndianRupee,
  Truck,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { SellView } from "@/components/SellView";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { DispatchStatus, IDispatch } from "@/models/Inventory";

type SellTab = "list" | "orders" | "insights";

interface AnalyticsData {
  totalDispatches: number;
  avgEta: number;
  totalValueMoved: number;
  downtimeMinutesSaved: number;
  topParts: Array<{ partNumber: string; count: number; value: number }>;
  valueByZone: Array<{ zone: string; value: number; count: number }>;
}

function SellPageInner() {
  const searchParams = useSearchParams();
  const { pushToast } = useToast();
  const [tab, setTab] = useState<SellTab>(() => {
    const t = searchParams.get("tab");
    return t === "orders" || t === "insights" ? t : "list";
  });

  const [dispatches, setDispatches] = useState<IDispatch[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadSupplierData = useCallback(async () => {
    try {
      const [dispRes, analRes] = await Promise.all([
        fetch("/api/dispatch", { cache: "no-store" }),
        fetch("/api/analytics", { cache: "no-store" }),
      ]);
      if (dispRes.ok) {
        const d = await dispRes.json();
        setDispatches(d.dispatches || []);
      }
      if (analRes.ok) {
        const a = await analRes.json();
        setAnalytics(a);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadSupplierData();
  }, [loadSupplierData]);

  const handleUpdateStatus = async (id: string, nextStatus: DispatchStatus) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/dispatch/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (res.status === 401) {
        pushToast("Please sign in to update order status.", "error");
        window.location.href = `/auth/signin?next=${encodeURIComponent("/sell?tab=orders")}`;
        return;
      }
      if (!res.ok) throw new Error(data.error || "Update failed");
      setDispatches((prev) =>
        prev.map((d) =>
          String(d._id) === id ? (data.dispatch as IDispatch) : d
        )
      );
      pushToast(`Order marked ${nextStatus.replace("_", " ")}`, "ok");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Update failed", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AppShell>
      {() => (
        <div className="space-y-6">
          <PageHeader
            breadcrumb={[{ label: "Home", href: "/" }, { label: "Sell" }]}
            title="Supplier Hub"
            description="List stock, fulfill incoming orders, and track MIDC dispatch insights."
          />

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["list", "List inventory"],
                ["orders", `Incoming orders (${dispatches.length})`],
                ["insights", "Insights"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  tab === id
                    ? "border-[#C7F34A] bg-[#C7F34A] text-[#111111]"
                    : "border-white/10 bg-[#161a21] text-[#9ca3af] hover:text-white"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "list" && <SellView onSaved={loadSupplierData} />}

          {tab === "orders" && (
            <div className="space-y-4">
              {dispatches.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-[#161a21] p-10 text-center text-sm text-[#9ca3af]">
                  No incoming orders yet.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {dispatches.map((d) => {
                    const id = String(d._id);
                    return (
                      <div
                        key={id}
                        className="flex flex-col justify-between gap-4 rounded-2xl border border-white/10 bg-[#161a21] p-5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="mono text-base font-bold text-white">
                                {d.partNumber}
                              </span>
                              <Badge
                                variant={
                                  d.status === "delivered" ? "ok" : "lime"
                                }
                              >
                                {d.status.replace("_", " ")}
                              </Badge>
                            </div>
                            <p className="mt-1 text-xs text-[#9ca3af]">
                              Buyer: {d.buyer} · OTP{" "}
                              <span className="mono text-white">{d.otp}</span>
                            </p>
                          </div>

                          <p className="mono text-base font-bold text-white">
                            ₹{d.totalPrice.toLocaleString("en-IN")}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/10 pt-3">
                          {d.status === "locked" && (
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              disabled={updatingId === id}
                              onClick={() =>
                                handleUpdateStatus(id, "in_transit")
                              }
                            >
                              <Truck className="h-3.5 w-3.5" />
                              Mark in transit
                            </Button>
                          )}
                          {d.status !== "delivered" &&
                            d.status !== "cancelled" && (
                              <Button
                                type="button"
                                variant="lime"
                                size="sm"
                                disabled={updatingId === id}
                                onClick={() =>
                                  handleUpdateStatus(id, "delivered")
                                }
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Mark delivered
                              </Button>
                            )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === "insights" && analytics && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-white/10 bg-[#161a21] p-5">
                  <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                    <span>Total Dispatches</span>
                    <BarChart3 className="h-4 w-4 text-[#C7F34A]" />
                  </div>
                  <p className="mono mt-2 text-2xl font-black text-white">
                    {analytics.totalDispatches}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#161a21] p-5">
                  <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                    <span>Avg ETA</span>
                    <Clock className="h-4 w-4 text-[#C7F34A]" />
                  </div>
                  <p className="mono mt-2 text-2xl font-black text-white">
                    {analytics.avgEta} min
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#161a21] p-5">
                  <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                    <span>Value Moved</span>
                    <IndianRupee className="h-4 w-4 text-[#C7F34A]" />
                  </div>
                  <p className="mono mt-2 text-2xl font-black text-white">
                    ₹{analytics.totalValueMoved.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#161a21] p-5">
                  <div className="flex items-center justify-between text-xs text-[#9ca3af]">
                    <span>Downtime Saved</span>
                    <Clock className="h-4 w-4 text-[#C7F34A]" />
                  </div>
                  <p className="mono mt-2 text-2xl font-black text-[#C7F34A]">
                    {Math.round(analytics.downtimeMinutesSaved / 60)} hrs
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}

export default function SellPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#101318] p-8 text-center text-sm text-[#9ca3af]">
          Loading Supplier Hub...
        </div>
      }
    >
      <SellPageInner />
    </Suspense>
  );
}
