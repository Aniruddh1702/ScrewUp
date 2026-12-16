"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Package,
  Plus,
  Radio,
  Truck,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { IDispatch, ISosPing } from "@/models/Inventory";

export default function SupplierDashboardPage() {
  const [totalProducts, setTotalProducts] = useState(0);
  const [pings, setPings] = useState<ISosPing[]>([]);
  const [dispatches, setDispatches] = useState<IDispatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [catRes, invRes, dispRes] = await Promise.all([
          fetch("/api/categories", { cache: "no-store" }),
          fetch("/api/inventory?limit=1", { cache: "no-store" }),
          fetch("/api/dispatch", { cache: "no-store" }),
        ]);
        const [catData, invData, dispData] = await Promise.all([
          catRes.json(),
          invRes.json(),
          dispRes.json(),
        ]);
        if (catRes.ok) setTotalProducts(catData.totalCount || 0);
        if (invRes.ok) setPings(invData.pings || []);
        if (dispRes.ok) setDispatches(dispData.dispatches || []);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const pendingRequests = pings.filter((p) => !p.resolved);

  return (
    <AppShell>
      {({ profile }) => (
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-[#101318] p-6 text-white sm:p-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C7F34A]">
                Supplier Dashboard
              </p>
              <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
                {profile?.business_name || "Supplier Operations"}
              </h1>
              <p className="mt-1 text-xs text-white/70">
                Manage listed inventory, respond to buyer requests, and fulfill
                dispatches.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/inventory">
                <Button type="button" variant="lime" size="md">
                  <Plus className="h-4 w-4" />
                  Add New Product
                </Button>
              </Link>
              <Link href="/orders">
                <Button type="button" variant="secondary" size="md">
                  Manage Orders
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Link
              href="/inventory"
              className="rounded-2xl bg-[#F1F3F2] p-5 transition hover:bg-[#E7EAE8]"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[#777777]">
                <span>Total Listed Products</span>
                <Package className="h-4 w-4 text-[#111111]" />
              </div>
              <p className="mt-2 text-3xl font-black text-[#111111]">
                {totalProducts}
              </p>
            </Link>

            <Link
              href="/requests"
              className="rounded-2xl bg-[#F1F3F2] p-5 transition hover:bg-[#E7EAE8]"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[#777777]">
                <span>Pending Quotations</span>
                <Radio className="h-4 w-4 text-[#111111]" />
              </div>
              <p className="mt-2 text-3xl font-black text-[#111111]">
                {pendingRequests.length}
              </p>
            </Link>

            <Link
              href="/orders"
              className="rounded-2xl bg-[#F1F3F2] p-5 transition hover:bg-[#E7EAE8]"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[#777777]">
                <span>Active Dispatches</span>
                <Truck className="h-4 w-4 text-[#111111]" />
              </div>
              <p className="mt-2 text-3xl font-black text-[#111111]">
                {dispatches.length}
              </p>
            </Link>
          </div>

          {!loading && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#111111]">
                    Incoming Buyer Requests
                  </h2>
                  <Link
                    href="/requests"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#111111] hover:underline"
                  >
                    Submit Quotes <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                {pendingRequests.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#777777]">
                    No pending buyer requests.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F1F3F2]">
                    {pendingRequests.slice(0, 5).map((p) => (
                      <div
                        key={String(p._id)}
                        className="flex items-center justify-between py-3"
                      >
                        <div>
                          <p className="mono text-xs font-bold text-[#111111]">
                            {p.query}
                          </p>
                          <p className="text-[11px] text-[#777777]">
                            {p.buyerFactory}
                          </p>
                        </div>
                        <Link
                          href="/requests"
                          className="text-xs font-bold text-[#111111] underline"
                        >
                          Quote Now
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#111111]">
                    Orders to Fulfill
                  </h2>
                  <Link
                    href="/orders"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#111111] hover:underline"
                  >
                    Manage <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="divide-y divide-[#F1F3F2]">
                  {dispatches.slice(0, 5).map((d) => (
                    <div
                      key={String(d._id)}
                      className="flex items-center justify-between py-3"
                    >
                      <div>
                        <span className="mono text-xs font-bold text-[#111111]">
                          {d.partNumber}
                        </span>
                        <p className="text-[11px] text-[#777777]">
                          OTP: <span className="mono">{d.otp}</span> · Qty{" "}
                          {d.qty}
                        </p>
                      </div>
                      <Badge
                        variant={d.status === "delivered" ? "ok" : "amber"}
                      >
                        {d.status.replace("_", " ")}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
