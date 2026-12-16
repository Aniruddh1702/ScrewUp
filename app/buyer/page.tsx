"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Clock,
  PackageCheck,
  Radio,
  Search,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import type { IDispatch, ISosPing } from "@/models/Inventory";

export default function BuyerDashboardPage() {
  const [pings, setPings] = useState<ISosPing[]>([]);
  const [dispatches, setDispatches] = useState<IDispatch[]>([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("lineup_wishlist_ids") || "[]"
      );
      setWishlistCount(Array.isArray(saved) ? saved.length : 0);
    } catch {
      // ignore
    }

    (async () => {
      setLoading(true);
      try {
        const [invRes, dispRes] = await Promise.all([
          fetch("/api/inventory?limit=1", { cache: "no-store" }),
          fetch("/api/dispatch", { cache: "no-store" }),
        ]);
        const [invData, dispData] = await Promise.all([
          invRes.json(),
          dispRes.json(),
        ]);
        if (invRes.ok) setPings(invData.pings || []);
        if (dispRes.ok) setDispatches(dispData.dispatches || []);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const openRequests = pings.filter((p) => !p.resolved);

  return (
    <AppShell>
      {({ profile }) => (
        <div className="mx-auto max-w-6xl space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] bg-[#101318] p-6 text-white sm:p-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#C7F34A]">
                Buyer Dashboard
              </p>
              <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
                {profile?.business_name || "Procurement Workspace"}
              </h1>
              <p className="mt-1 text-xs text-white/70">
                Track active part requests, confirmed orders, and saved items.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/marketplace">
                <Button type="button" variant="lime" size="md">
                  <Search className="h-4 w-4" />
                  Browse Marketplace
                </Button>
              </Link>
              <Link href="/requests">
                <Button type="button" variant="secondary" size="md">
                  New Part Request
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Link
              href="/requests"
              className="rounded-2xl bg-[#F1F3F2] p-5 transition hover:bg-[#E7EAE8]"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[#777777]">
                <span>Active Requests</span>
                <Radio className="h-4 w-4 text-[#111111]" />
              </div>
              <p className="mt-2 text-3xl font-black text-[#111111]">
                {openRequests.length}
              </p>
            </Link>

            <Link
              href="/orders"
              className="rounded-2xl bg-[#F1F3F2] p-5 transition hover:bg-[#E7EAE8]"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[#777777]">
                <span>Confirmed Orders</span>
                <PackageCheck className="h-4 w-4 text-[#111111]" />
              </div>
              <p className="mt-2 text-3xl font-black text-[#111111]">
                {dispatches.length}
              </p>
            </Link>

            <Link
              href="/wishlist"
              className="rounded-2xl bg-[#F1F3F2] p-5 transition hover:bg-[#E7EAE8]"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[#777777]">
                <span>Saved Products</span>
                <Bookmark className="h-4 w-4 text-[#111111]" />
              </div>
              <p className="mt-2 text-3xl font-black text-[#111111]">
                {wishlistCount}
              </p>
            </Link>
          </div>

          {loading ? (
            <div className="rounded-2xl bg-[#F1F3F2] p-8 text-center text-sm text-[#777777]">
              Loading buyer activity...
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#111111]">
                    My Active Requests
                  </h2>
                  <Link
                    href="/requests"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#111111] hover:underline"
                  >
                    Manage <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                {openRequests.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#777777]">
                    No active requests.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F1F3F2]">
                    {openRequests.slice(0, 5).map((p) => (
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
                        <Badge variant="amber">Open</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[#E5E7EB] bg-white p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#111111]">
                    Recent Orders & Dispatches
                  </h2>
                  <Link
                    href="/orders"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#111111] hover:underline"
                  >
                    View all <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                {dispatches.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#777777]">
                    No orders yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F1F3F2]">
                    {dispatches.slice(0, 5).map((d) => (
                      <div
                        key={String(d._id)}
                        className="flex items-center justify-between py-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="mono text-xs font-bold text-[#111111]">
                              {d.partNumber}
                            </span>
                            <Badge
                              variant={
                                d.status === "delivered" ? "ok" : "neutral"
                              }
                            >
                              {d.status.replace("_", " ")}
                            </Badge>
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#777777]">
                            {d.supplier} · {d.zone}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-[#111111]">
                            ₹{d.totalPrice.toLocaleString("en-IN")}
                          </p>
                          <p className="flex items-center justify-end gap-1 text-[11px] text-[#777777]">
                            <Clock className="h-3 w-3" />
                            {d.etaMinutes} min
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
