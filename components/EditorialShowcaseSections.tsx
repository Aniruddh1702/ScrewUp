"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Hexagon,
  MapPin,
  Plus,
  ShieldCheck,
} from "lucide-react";
import {
  IndustrialVisual,
  IndustrialVisualKind,
} from "@/components/IndustrialVisual";
import { Button } from "@/components/ui/Button";
import type { CategorySummary } from "@/components/CategorySidebar";
import type { ISupplier } from "@/models/Inventory";

interface EditorialShowcaseProps {
  suppliers: ISupplier[];
  categories: CategorySummary[];
  brands: string[];
  stats: {
    totalParts: number;
    totalSuppliers: number;
    totalDispatches: number;
    avgEtaMinutes: number;
  };
}

export function EditorialShowcaseSections({
  suppliers,
  categories,
  brands,
  stats,
}: EditorialShowcaseProps) {
  const tickerBrands =
    brands.length > 0
      ? brands
      : ["SKF", "FAG", "FESTO", "L&T", "UNBRAKO", "ABB", "OMRON", "SCHNEIDER"];

  const supplierVisuals: IndustrialVisualKind[] = [
    "bearings",
    "motors",
    "fasteners",
    "sensors",
  ];

  return (
    <>
      {/* TRUSTED SUPPLIERS + MARQUEE INSIDE BOTTOM EDGE */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9ca3af]">
              Verified Network
            </p>
            <h2 className="mt-1 text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
              Trusted suppliers
            </h2>
          </div>
          <Link
            href="/suppliers"
            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#C7F34A] hover:underline"
          >
            View all suppliers
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {suppliers.slice(0, 3).map((sup, idx) => (
            <Link
              key={String(sup._id || sup.name)}
              href={`/marketplace?supplier=${encodeURIComponent(sup.name)}`}
              className="group relative block overflow-hidden rounded-[24px] border border-white/10 bg-[#161a21] transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="h-56 w-full">
                <IndustrialVisual
                  kind={supplierVisuals[idx % supplierVisuals.length]}
                  dark
                  className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-[#C7F34A] px-3 py-1 text-[11px] font-bold text-[#111111]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {sup.trustScore}% Trust · {sup.onTimeRate}% On-Time
              </span>

              <div className="p-5">
                <p className="truncate text-sm font-extrabold uppercase tracking-tight text-white">
                  {sup.name}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-[#9ca3af]">
                  <MapPin className="h-3.5 w-3.5 text-[#C7F34A]" />
                  {sup.zone}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Brand Marquee Strip inside Trusted Suppliers section */}
        <div className="overflow-hidden rounded-2xl border border-white/10">
          <div className="bg-[#161a21] py-2.5 text-white">
            <div className="flex w-max animate-marquee-left gap-8 whitespace-nowrap text-xs font-extrabold uppercase tracking-[0.22em]">
              {[...tickerBrands, ...tickerBrands, ...tickerBrands].map(
                (b, i) => (
                  <span key={`b-${i}`} className="inline-flex items-center gap-8">
                    <span>{b}</span>
                    <span className="text-white/25">|</span>
                  </span>
                )
              )}
            </div>
          </div>
          <div className="bg-[#C7F34A] py-2 text-[#111111]">
            <div className="flex w-max animate-marquee-right gap-8 whitespace-nowrap text-xs font-extrabold uppercase tracking-[0.22em]">
              {[...tickerBrands, ...tickerBrands, ...tickerBrands].map(
                (b, i) => (
                  <span
                    key={`lime-${i}`}
                    className="inline-flex items-center gap-8"
                  >
                    <span>{b}</span>
                    <span className="text-[#111111]/40">|</span>
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. WHY LINEUP (4 feature checks + 4 stat counters) */}
      <section
        id="why-lineup"
        className="rounded-[28px] border border-white/10 bg-[#161a21] px-6 py-10 text-white sm:px-10"
      >
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C7F34A]">
              Why LineUp
            </p>
            <h2 className="text-3xl font-black uppercase tracking-tight">
              Built for industrial speed
            </h2>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-2xl border border-white/10 bg-[#101318] p-4">
                <p className="mono text-2xl font-black text-[#C7F34A]">
                  {stats.totalParts}
                </p>
                <p className="mt-1 text-xs text-[#9ca3af]">Verified Parts</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#101318] p-4">
                <p className="mono text-2xl font-black text-white">
                  {stats.totalSuppliers}
                </p>
                <p className="mt-1 text-xs text-[#9ca3af]">MIDC Suppliers</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#101318] p-4">
                <p className="mono text-2xl font-black text-white">
                  {stats.totalDispatches}
                </p>
                <p className="mt-1 text-xs text-[#9ca3af]">Dispatches</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#101318] p-4">
                <p className="mono text-2xl font-black text-[#C7F34A]">
                  {stats.avgEtaMinutes || 20}m
                </p>
                <p className="mt-1 text-xs text-[#9ca3af]">Avg Delivery</p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {[
              "Verified MIDC Suppliers",
              "Live Stock & Gate Pass OTP",
              "AI Cross-Brand Equivalents",
              "Direct Local Pickup & Courier",
            ].map((benefit) => (
              <div
                key={benefit}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#101318] p-5"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#C7F34A]" />
                <div>
                  <h3 className="text-sm font-bold text-white">{benefit}</h3>
                  <p className="mt-1 text-xs text-[#9ca3af]">
                    Source exact OEM or compatible spares in minutes.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CLOSING CTA BAND */}
      <section className="flex flex-col items-start justify-between gap-6 rounded-[28px] border border-white/10 bg-[#161a21] px-6 py-8 sm:flex-row sm:items-center sm:px-10">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight text-white">
            Need a part on the floor right now?
          </h2>
          <p className="mt-1 text-sm text-[#9ca3af]">
            Search live MIDC inventory or list your surplus stock in seconds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link href="/marketplace">
            <Button type="button" variant="lime" size="lg">
              Browse all parts
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/sell">
            <Button type="button" variant="secondary" size="lg">
              <Plus className="h-4 w-4" />
              List your inventory
            </Button>
          </Link>
        </div>
      </section>
    </>
  );
}

export function EditorialFooter() {
  return (
    <footer className="border-t border-white/10 py-8 text-white">
      <div className="mx-auto flex max-w-[1360px] flex-col items-center justify-between gap-4 sm:flex-row">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#161a21] text-[#C7F34A] ring-1 ring-white/10">
            <Hexagon className="h-4 w-4" />
          </span>
          <span className="text-sm font-extrabold tracking-tight">LineUp</span>
        </Link>

        <nav className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#9ca3af]">
          <Link href="/#why-lineup" className="hover:text-white">
            About Us
          </Link>
          <a
            href="mailto:support@lineup-midc.in"
            className="hover:text-white"
          >
            Contact
          </a>
          <Link href="/suppliers" className="hover:text-white">
            Suppliers
          </Link>
          <Link href="/sell" className="hover:text-white">
            Sell
          </Link>
        </nav>

        <p className="text-xs text-[#9ca3af]">Made for Nagpur MIDC</p>
      </div>
    </footer>
  );
}
