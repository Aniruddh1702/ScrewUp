"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, ShieldCheck, Star } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/Badge";
import { NAGPUR_ZONES } from "@/lib/zones";
import type { ISupplier } from "@/models/Inventory";

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<ISupplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [zone, setZone] = useState("All zones");

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/inventory?limit=1", { cache: "no-store" });
        const data = await res.json();
        if (res.ok) setSuppliers(data.suppliers || []);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const filtered =
    zone === "All zones"
      ? suppliers
      : suppliers.filter((s) => s.zone === zone);

  return (
    <AppShell>
      {() => (
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-[#111111]">
                Nearby MIDC Suppliers
              </h1>
              <p className="mt-1 text-sm text-[#777777]">
                Verified industrial depots and mill stores across Nagpur.
              </p>
            </div>

            <select
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              aria-label="Filter suppliers by zone"
              className="h-9 rounded-full border border-[#E5E7EB] bg-[#F1F3F2] px-4 text-xs font-semibold text-[#111111] focus:border-[#111111] focus:outline-none"
            >
              <option value="All zones">All MIDC Zones</option>
              {NAGPUR_ZONES.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="rounded-2xl bg-[#F1F3F2] p-8 text-center text-sm text-[#777777]">
              Loading verified suppliers...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl bg-[#F1F3F2] p-8 text-center text-sm text-[#777777]">
              No suppliers found in this zone.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((sup) => (
                <div
                  key={String(sup._id || sup.name)}
                  className="flex flex-col justify-between rounded-2xl bg-[#F1F3F2] p-5 transition hover:bg-[#E7EAE8]"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="ok">
                        <ShieldCheck className="h-3 w-3" />
                        Verified
                      </Badge>
                      <span className="flex items-center gap-1 text-xs font-bold text-[#111111]">
                        <Star className="h-3.5 w-3.5 fill-[#111111] text-[#111111]" />
                        {sup.trustScore}% Trust
                      </span>
                    </div>

                    <div>
                      <h2 className="text-base font-bold text-[#111111]">
                        {sup.name}
                      </h2>
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#777777]">
                        <MapPin className="h-3.5 w-3.5" />
                        {sup.zone}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-black/[0.06] pt-3 text-xs">
                    <span className="text-[#777777]">
                      On-time:{" "}
                      <strong className="text-[#111111]">
                        {sup.onTimeRate}%
                      </strong>
                    </span>
                    <Link
                      href={`/marketplace?zone=${encodeURIComponent(sup.zone)}`}
                      className="inline-flex items-center gap-1 font-bold text-[#111111] hover:underline"
                    >
                      View Parts
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
