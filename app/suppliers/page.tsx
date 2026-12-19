"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, ShieldCheck, Star } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { NAGPUR_ZONES } from "@/lib/zones";
import type { ISupplier } from "@/models/Inventory";

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<ISupplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [zone, setZone] = useState("All zones");
  const [search, setSearch] = useState("");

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

  const filtered = suppliers.filter((s) => {
    if (zone !== "All zones" && s.zone !== zone) return false;
    const q = search.trim().toLowerCase();
    if (q && !s.name.toLowerCase().includes(q) && !s.zone.toLowerCase().includes(q)) {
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
              { label: "Suppliers" },
            ]}
            title="Verified MIDC Suppliers"
            description="Browse trusted industrial depots and mill stores across Nagpur."
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search supplier name or zone"
            rightAction={
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                aria-label="Filter suppliers by zone"
                className="h-10 rounded-full border border-white/15 bg-[#161a21] px-4 text-xs font-semibold text-white focus:border-[#C7F34A] focus:outline-none"
              >
                <option value="All zones">All MIDC Zones</option>
                {NAGPUR_ZONES.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            }
          />

          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-[#161a21] p-10 text-center text-sm text-[#9ca3af]">
              Loading verified suppliers...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#161a21] p-10 text-center text-sm text-[#9ca3af]">
              No suppliers found in this zone.
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((sup) => (
                <Link
                  key={String(sup._id || sup.name)}
                  href={`/marketplace?supplier=${encodeURIComponent(sup.name)}`}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#161a21] p-5 transition hover:-translate-y-0.5 hover:border-[#C7F34A]/60"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="ok">
                        <ShieldCheck className="h-3 w-3" />
                        Verified
                      </Badge>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-white">
                        <Star className="h-3.5 w-3.5 fill-[#C7F34A] text-[#C7F34A]" />
                        {sup.trustScore}% Trust
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-white">
                      {sup.name}
                    </h2>
                    <p className="flex items-center gap-1.5 text-xs text-[#9ca3af]">
                      <MapPin className="h-3.5 w-3.5 text-[#C7F34A]" />
                      {sup.zone}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                    <span className="text-[#9ca3af]">
                      {sup.onTimeRate}% on-time · {sup.totalDispatches} orders
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#C7F34A]">
                      View parts
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
}
