"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Hexagon,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";
import { ProductImage } from "@/components/ProductImage";
import {
  IndustrialVisual,
  IndustrialVisualKind,
} from "@/components/IndustrialVisual";
import { categoryToSlug } from "@/lib/categories";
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
  const testimonialRef = useRef<HTMLDivElement | null>(null);

  const scrollTestimonials = (dir: -1 | 1) => {
    testimonialRef.current?.scrollBy({ left: dir * 380, behavior: "smooth" });
  };

  const tickerBrands =
    brands.length > 0
      ? brands
      : ["SKF", "FAG", "FESTO", "L&T", "UNBRAKO", "ABB", "OMRON", "SCHNEIDER"];

  const supplierVisuals: IndustrialVisualKind[] = [
    "bearings",
    "motors",
    "fasteners",
    "sensors",
    "hydraulics",
    "machinery",
  ];

  return (
    <>
      {/* 1. TRUSTED INDUSTRIAL SUPPLIERS (Editorial Notched Cards like Screenshot 3) */}
      <section className="space-y-8">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#777777]">
            Verified Network
          </p>
          <h2 className="mt-1 text-3xl font-black uppercase tracking-tight text-[#111111] sm:text-5xl">
            Trusted Industrial Suppliers
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {suppliers.slice(0, 3).map((sup, idx) => (
            <Link
              key={String(sup._id || sup.name)}
              href={`/marketplace?zone=${encodeURIComponent(sup.zone)}`}
              className="group relative block overflow-hidden rounded-[24px] bg-[#101318] transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="h-72 w-full">
                <IndustrialVisual
                  kind={supplierVisuals[idx % supplierVisuals.length]}
                  dark
                  className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              {/* Top-right Verified Badge */}
              <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-[#C7F34A] px-3 py-1 text-[11px] font-bold text-[#111111]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified · {sup.onTimeRate}% On-Time
              </span>

              {/* Bottom-left Notched White Tag (Screenshot 3 signature) */}
              <div className="absolute bottom-0 left-0 max-w-[82%] rounded-tr-[22px] bg-white px-5 py-3.5">
                <p className="truncate text-sm font-extrabold uppercase tracking-tight text-[#111111]">
                  {sup.name}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-[#777777]">
                  <MapPin className="h-3 w-3 text-[#111111]" />
                  {sup.zone} · Explore Supplier ↗
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 2. DUAL-BAND BRAND MARQUEE TICKER (Dark + Lime Green like Screenshot 4) */}
      <section aria-label="Industrial Brands Ticker" className="-mx-4 overflow-hidden sm:-mx-6">
        <div className="bg-[#101318] py-2.5 text-white">
          <div className="flex w-max animate-marquee-left gap-8 whitespace-nowrap text-xs font-extrabold uppercase tracking-[0.22em]">
            {[...tickerBrands, ...tickerBrands, ...tickerBrands].map((b, i) => (
              <span key={`dark-${i}`} className="inline-flex items-center gap-8">
                <span>{b}</span>
                <span className="text-white/30">|</span>
              </span>
            ))}
          </div>
        </div>
        <div className="bg-[#C7F34A] py-2.5 text-[#111111]">
          <div className="flex w-max animate-marquee-right gap-8 whitespace-nowrap text-xs font-extrabold uppercase tracking-[0.22em]">
            {[...tickerBrands, ...tickerBrands, ...tickerBrands].map((b, i) => (
              <span key={`lime-${i}`} className="inline-flex items-center gap-8">
                <span>{b}</span>
                <span className="text-[#111111]/40">|</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 3. INDUSTRIAL CATEGORY SECTION */}
      <section className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#777777]">
              Shop By System
            </p>
            <h2 className="mt-1 text-3xl font-black uppercase tracking-tight text-[#111111] sm:text-4xl">
              Industrial Categories
            </h2>
          </div>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#111111] hover:text-[#777777]"
          >
            View All Categories
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat.name}
              href={`/marketplace/category/${categoryToSlug(cat.name)}`}
              className="group flex flex-col justify-between overflow-hidden rounded-[22px] bg-[#F1F3F2] p-5 transition-all duration-200 hover:-translate-y-1 hover:bg-[#E7EAE8] hover:shadow-lg"
            >
              <div className="h-36 overflow-hidden rounded-2xl bg-white">
                <ProductImage
                  category={cat.name}
                  name={cat.name}
                  className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="mt-4 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                    {cat.count} parts
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-[#111111] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <h3 className="text-base font-extrabold tracking-tight text-[#111111]">
                  {cat.name}
                </h3>
                <p className="text-xs text-[#777777]">
                  Explore verified MIDC stock
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. SPECIAL INDUSTRIAL SHOWCASE ("Powering Every Industrial Operation") */}
      <section className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#777777]">
              Nagpur Industrial Network
            </p>
            <h2 className="mt-1 text-3xl font-black uppercase tracking-tight text-[#111111] sm:text-4xl">
              Powering Every Industrial Operation
            </h2>
          </div>
          <Link
            href="/suppliers"
            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#111111] hover:text-[#777777]"
          >
            Explore Network
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className="relative overflow-hidden rounded-[24px] bg-[#101318] p-8 text-white lg:col-span-7"
          >
            <div className="h-64 overflow-hidden rounded-2xl">
              <IndustrialVisual kind="warehouse" dark className="h-full w-full" />
            </div>
            <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="rounded-full bg-[#C7F34A] px-3 py-1 text-[11px] font-bold uppercase text-[#111111]">
                  Zero Downtime Focus
                </span>
                <h3 className="mt-3 text-2xl font-extrabold tracking-tight">
                  Precision Assemblies & Immediate Local Dispatch
                </h3>
                <p className="mt-1 max-w-lg text-xs text-white/70">
                  Direct access to Hingna, Butibori, MIHAN, and Central Ave mill
                  stores with real-time stock locking and OTP gate passes.
                </p>
              </div>
              <Link
                href="/marketplace"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-xs font-bold text-[#111111] transition hover:bg-[#C7F34A]"
              >
                Browse Stock
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>

          <div className="grid gap-5 lg:col-span-5">
            <div className="overflow-hidden rounded-[24px] bg-[#F1F3F2] p-6">
              <div className="h-32 overflow-hidden rounded-2xl">
                <IndustrialVisual kind="motors" className="h-full w-full" />
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-[#111111]">
                Motors, Drives & Automation
              </h3>
              <p className="mt-1 text-xs text-[#777777]">
                ABB, Siemens, L&T contactors, and Omron sensors ready for pickup.
              </p>
            </div>

            <div className="overflow-hidden rounded-[24px] bg-[#F1F3F2] p-6">
              <div className="h-32 overflow-hidden rounded-2xl">
                <IndustrialVisual kind="hydraulics" className="h-full w-full" />
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-[#111111]">
                Pneumatics & Hydraulic Systems
              </h3>
              <p className="mt-1 text-xs text-[#777777]">
                Festo cylinders, Bosch Rexroth valves, and high-pressure seals.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WHY LINEUP SECTION (Backed by real backend stats) */}
      <section
        id="why-lineup"
        className="rounded-[28px] bg-[#101318] px-6 py-12 text-white sm:px-10 lg:px-14"
      >
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C7F34A]">
              Why LineUp
            </p>
            <h2 className="text-3xl font-black uppercase tracking-tight sm:text-4xl">
              Built For Industrial Speed & Reliability
            </h2>
            <p className="text-sm leading-relaxed text-white/70">
              Every metric below is powered directly by LineUp&apos;s live
              Nagpur MIDC catalog and dispatch engine.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-3xl font-black text-[#C7F34A]">
                  {stats.totalParts}
                </p>
                <p className="mt-1 text-xs text-white/70">
                  Live Verified Parts
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-3xl font-black text-white">
                  {stats.totalSuppliers}
                </p>
                <p className="mt-1 text-xs text-white/70">
                  MIDC Partner Stores
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-3xl font-black text-white">
                  {stats.totalDispatches}
                </p>
                <p className="mt-1 text-xs text-white/70">
                  Completed Dispatches
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-3xl font-black text-[#C7F34A]">
                  {stats.avgEtaMinutes || 20}m
                </p>
                <p className="mt-1 text-xs text-white/70">
                  Average Dispatch ETA
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {[
              "Verified Industrial Suppliers",
              "Real-Time Inventory Availability",
              "Faster Parts Discovery",
              "Transparent Pricing",
              "Faster Local Dispatch",
              "Direct Supplier Connections",
            ].map((benefit) => (
              <div
                key={benefit}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-5"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#C7F34A]" />
                <div>
                  <h3 className="text-sm font-bold text-white">{benefit}</h3>
                  <p className="mt-1 text-xs text-white/65">
                    Eliminate phone tag and source exact OEM or drop-in
                    equivalents in minutes.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. NETWORK HIGHLIGHTS / SUPPLIER PERFORMANCE CAROUSEL (Screenshot 4 "THE LOVE") */}
      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#777777]">
              Network Reliability
            </p>
            <h2 className="mt-1 text-3xl font-black uppercase tracking-tight text-[#111111] sm:text-4xl">
              Verified MIDC Partners
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollTestimonials(-1)}
              aria-label="Previous partner"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111111] transition hover:border-[#111111]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollTestimonials(1)}
              aria-label="Next partner"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111111] transition hover:border-[#111111]"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={testimonialRef}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
        >
          {suppliers.map((sup) => (
            <div
              key={String(sup._id || sup.name)}
              className="flex w-[320px] shrink-0 snap-start flex-col justify-between rounded-[22px] bg-[#F1F3F2] p-6 sm:w-[360px]"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-[#111111]">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      className="h-3.5 w-3.5 fill-[#111111] text-[#111111]"
                    />
                  ))}
                  <span className="ml-2 text-xs font-bold">
                    {sup.trustScore}% Trust Score
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-[#333333]">
                  Verified industrial depot operating out of{" "}
                  <strong>{sup.zone}</strong> with a{" "}
                  <strong>{sup.onTimeRate}% on-time dispatch rate</strong> and{" "}
                  {sup.totalDispatches} fulfilled orders on LineUp.
                </p>
              </div>
              <div className="mt-5 border-t border-black/[0.06] pt-3">
                <p className="text-xs font-bold uppercase text-[#111111]">
                  {sup.name}
                </p>
                <p className="text-[11px] text-[#777777]">
                  {sup.zone} · Verified Supplier
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. GALLERY SECTION (Asymmetric layout like Screenshot 1) */}
      <section className="space-y-8">
        <div className="flex items-end justify-between">
          <h2 className="text-4xl font-black tracking-tight text-[#111111] sm:text-5xl">
            Gallery
          </h2>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111111] hover:text-[#777777]"
          >
            Explore All Parts
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E7EB]">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(["bearings", "motors", "fasteners", "sensors"] as IndustrialVisualKind[]).map(
            (kind, i) => (
              <div
                key={kind}
                className={`group overflow-hidden rounded-[22px] ${
                  i === 0 ? "sm:col-span-2 lg:row-span-2 h-64 lg:h-full" : "h-56"
                }`}
              >
                <IndustrialVisual
                  kind={kind}
                  dark={i % 2 === 0}
                  className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            )
          )}
        </div>
      </section>

      {/* 8. DARK CHARCOAL FOOTER (#101318) */}
    </>
  );
}

export function EditorialFooter() {
  return (
    <footer className="rounded-t-[28px] bg-[#101318] px-6 py-12 text-white sm:px-10 lg:px-14">
        <div className="mx-auto grid max-w-[1360px] gap-10 md:grid-cols-4">
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C7F34A] text-[#111111]">
                <Hexagon className="h-5 w-5 stroke-[2.2]" />
              </span>
              <span className="text-lg font-extrabold tracking-tight">
                LineUp
              </span>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-white/65">
              Nagpur MIDC&apos;s verified industrial spare-parts marketplace.
              Connecting factories, maintenance engineers, and mill stores for
              faster local procurement.
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-bold uppercase tracking-wider text-white/45">
              Marketplace
            </p>
            <div className="flex flex-col space-y-2 text-white/80">
              <Link href="/marketplace" className="hover:text-[#C7F34A]">
                Browse Parts
              </Link>
              <Link href="/suppliers" className="hover:text-[#C7F34A]">
                Verified Suppliers
              </Link>
              <Link href="/inventory" className="hover:text-[#C7F34A]">
                Supplier Registration
              </Link>
              <Link href="/requests" className="hover:text-[#C7F34A]">
                Buyer Support & Requests
              </Link>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <p className="font-bold uppercase tracking-wider text-white/45">
              Platform
            </p>
            <div className="flex flex-col space-y-2 text-white/80">
              <Link href="/orders" className="hover:text-[#C7F34A]">
                Orders & Dispatches
              </Link>
              <Link href="/analytics" className="hover:text-[#C7F34A]">
                Analytics & Reports
              </Link>
              <Link href="/profile?tab=settings" className="hover:text-[#C7F34A]">
                Account Settings
              </Link>
              <span className="text-white/50">
                Hingna MIDC · Nagpur, MH
              </span>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-10 flex max-w-[1360px] flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-[11px] text-white/50">
          <span>© {new Date().getFullYear()} LineUp Industrial Marketplace</span>
          <span>Terms · Privacy · Nagpur MIDC Network</span>
        </div>
      </footer>
  );
}
