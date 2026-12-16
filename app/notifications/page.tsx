"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, PackageCheck, Radio } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/Badge";
import type { IDispatch, ISosPing } from "@/models/Inventory";

export default function NotificationsPage() {
  const [pings, setPings] = useState<ISosPing[]>([]);
  const [dispatches, setDispatches] = useState<IDispatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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

  const openPings = pings.filter((p) => !p.resolved);

  return (
    <AppShell>
      {() => (
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#101318] text-[#C7F34A]">
              <Bell className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-[#111111]">
                Notifications
              </h1>
              <p className="text-sm text-[#777777]">
                Live buyer part requests and recent dispatch updates.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="rounded-2xl bg-[#F1F3F2] p-8 text-center text-sm text-[#777777]">
              Loading notifications...
            </div>
          ) : openPings.length === 0 && dispatches.length === 0 ? (
            <div className="rounded-2xl bg-[#F1F3F2] p-10 text-center text-sm text-[#777777]">
              You&apos;re all caught up.
            </div>
          ) : (
            <div className="space-y-3">
              {openPings.map((ping) => (
                <Link
                  key={String(ping._id)}
                  href="/requests"
                  className="flex items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-4 transition hover:border-[#111111]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FEF3C7] text-[#B45309]">
                      <Radio className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">
                        Open Request:{" "}
                        <span className="mono">{ping.query}</span>
                      </p>
                      <p className="text-xs text-[#777777]">
                        From {ping.buyerFactory}
                      </p>
                    </div>
                  </div>
                  <Badge variant="amber">Respond</Badge>
                </Link>
              ))}

              {dispatches.slice(0, 6).map((d) => (
                <Link
                  key={String(d._id)}
                  href="/orders"
                  className="flex items-center justify-between gap-4 rounded-2xl border border-[#E5E7EB] bg-white p-4 transition hover:border-[#111111]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DCFCE7] text-[#15803D]">
                      <PackageCheck className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">
                        Dispatch {d.partNumber} ({d.otp})
                      </p>
                      <p className="text-xs text-[#777777]">
                        {d.supplier} · {d.etaMinutes} min ETA
                      </p>
                    </div>
                  </div>
                  <Badge variant={d.status === "delivered" ? "ok" : "neutral"}>
                    {d.status.replace("_", " ")}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
