"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, Clock, IndianRupee, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/AppShell";

interface AnalyticsData {
  totalDispatches: number;
  avgEta: number;
  totalValueMoved: number;
  downtimeMinutesSaved: number;
  topParts: Array<{ partNumber: string; count: number; value: number }>;
  valueByZone: Array<{ zone: string; value: number; count: number }>;
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/analytics", { cache: "no-store" });
        const json = await res.json();
        if (res.ok) setData(json);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <AppShell>
      {() => (
        <div className="mx-auto max-w-5xl space-y-6">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-[#111111]">
              Analytics & Reports
            </h1>
            <p className="mt-1 text-sm text-[#777777]">
              Procurement velocity, dispatch value, and MIDC zone breakdown.
            </p>
          </div>

          {loading || !data ? (
            <div className="rounded-2xl bg-[#F1F3F2] p-8 text-center text-sm text-[#777777]">
              Loading analytics...
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl bg-[#F1F3F2] p-5">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#777777]">
                    <span>Total Dispatches</span>
                    <BarChart3 className="h-4 w-4 text-[#111111]" />
                  </div>
                  <p className="mt-2 text-2xl font-black text-[#111111]">
                    {data.totalDispatches}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F1F3F2] p-5">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#777777]">
                    <span>Average ETA</span>
                    <Clock className="h-4 w-4 text-[#111111]" />
                  </div>
                  <p className="mt-2 text-2xl font-black text-[#111111]">
                    {data.avgEta} min
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F1F3F2] p-5">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#777777]">
                    <span>Total Value Moved</span>
                    <IndianRupee className="h-4 w-4 text-[#111111]" />
                  </div>
                  <p className="mt-2 text-2xl font-black text-[#111111]">
                    ₹{data.totalValueMoved.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#101318] p-5 text-white">
                  <div className="flex items-center justify-between text-xs font-semibold text-white/70">
                    <span>Downtime Saved</span>
                    <TrendingUp className="h-4 w-4 text-[#C7F34A]" />
                  </div>
                  <p className="mt-2 text-2xl font-black text-[#C7F34A]">
                    {Math.round(data.downtimeMinutesSaved / 60)} hrs
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                  <h2 className="mb-4 text-sm font-bold text-[#111111]">
                    Top Dispatched Parts
                  </h2>
                  <div className="divide-y divide-[#F1F3F2]">
                    {data.topParts.map((p) => (
                      <div
                        key={p.partNumber}
                        className="flex items-center justify-between py-2.5 text-xs"
                      >
                        <span className="mono font-bold text-[#111111]">
                          {p.partNumber}
                        </span>
                        <span className="text-[#777777]">
                          {p.count} units · ₹{p.value.toLocaleString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                  <h2 className="mb-4 text-sm font-bold text-[#111111]">
                    Dispatch Volume by MIDC Zone
                  </h2>
                  <div className="divide-y divide-[#F1F3F2]">
                    {data.valueByZone.map((z) => (
                      <div
                        key={z.zone}
                        className="flex items-center justify-between py-2.5 text-xs"
                      >
                        <span className="font-semibold text-[#111111]">
                          {z.zone}
                        </span>
                        <span className="text-[#777777]">
                          {z.count} orders · ₹{z.value.toLocaleString("en-IN")}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </AppShell>
  );
}
