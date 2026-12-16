"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, PackageCheck, Truck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { DispatchStatus, IDispatch } from "@/models/Inventory";

function OrdersInner() {
  const searchParams = useSearchParams();
  const { pushToast } = useToast();
  const [dispatches, setDispatches] = useState<IDispatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | DispatchStatus>(() => {
    const st = searchParams.get("status");
    return st === "locked" || st === "in_transit" || st === "delivered" ? st : "all";
  });
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadDispatches = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/dispatch", { cache: "no-store" });
      const data = await res.json();
      if (res.ok) setDispatches(data.dispatches || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDispatches();
  }, [loadDispatches]);

  const handleUpdateStatus = async (id: string, nextStatus: DispatchStatus) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/dispatch/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update status");
      setDispatches((prev) =>
        prev.map((d) => (String(d._id) === id ? (data.dispatch as IDispatch) : d))
      );
      pushToast(`Dispatch marked as ${nextStatus.replace("_", " ")}`, "ok");
    } catch (err) {
      pushToast(err instanceof Error ? err.message : "Update failed", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered =
    statusFilter === "all"
      ? dispatches
      : dispatches.filter((d) => d.status === statusFilter);

  return (
    <AppShell>
      {() => (
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-[#111111]">
                Orders & Dispatches
              </h1>
              <p className="mt-1 text-sm text-[#777777]">
                Track active gate passes, courier ETAs, and delivery status.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F1F3F2] p-1">
              {(["all", "locked", "in_transit", "delivered"] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${
                      statusFilter === st
                        ? "bg-[#111111] text-white"
                        : "text-[#777777] hover:text-[#111111]"
                    }`}
                  >
                    {st.replace("_", " ")}
                  </button>
                )
              )}
            </div>
          </div>

          {loading ? (
            <div className="rounded-2xl bg-[#F1F3F2] p-8 text-center text-sm text-[#777777]">
              Loading dispatches...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl bg-[#F1F3F2] p-10 text-center">
              <PackageCheck className="mx-auto h-8 w-8 text-[#777777]" />
              <p className="mt-3 text-sm font-semibold text-[#111111]">
                No orders matching this status
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filtered.map((disp) => {
                const id = String(disp._id);
                return (
                  <div
                    key={id}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="mono rounded-full bg-[#F1F3F2] px-2.5 py-0.5 text-xs font-bold text-[#111111]">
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
                        <p className="mt-2 truncate text-sm font-bold text-[#111111]">
                          {disp.partName || disp.partNumber}
                        </p>
                        <p className="mt-0.5 text-xs text-[#777777]">
                          {disp.supplier} · {disp.zone}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="text-base font-extrabold text-[#111111]">
                          ₹{disp.totalPrice.toLocaleString("en-IN")}
                        </p>
                        <p className="text-xs text-[#777777]">Qty {disp.qty}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F1F3F2] pt-3">
                      <div className="flex items-center gap-3 text-xs text-[#777777]">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {disp.etaMinutes} min
                        </span>
                        <span>
                          OTP:{" "}
                          <strong className="mono text-[#111111]">
                            {disp.otp}
                          </strong>
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {disp.status === "locked" && (
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={updatingId === id}
                            onClick={() => handleUpdateStatus(id, "in_transit")}
                          >
                            <Truck className="h-3.5 w-3.5" />
                            Mark In Transit
                          </Button>
                        )}
                        {disp.status !== "delivered" &&
                          disp.status !== "cancelled" && (
                            <Button
                              type="button"
                              variant="primary"
                              size="sm"
                              disabled={updatingId === id}
                              onClick={() =>
                                handleUpdateStatus(id, "delivered")
                              }
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Mark Delivered
                            </Button>
                          )}
                      </div>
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

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white p-8 text-center text-sm text-[#777777]">
          Loading orders...
        </div>
      }
    >
      <OrdersInner />
    </Suspense>
  );
}
