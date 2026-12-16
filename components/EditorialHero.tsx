"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, Search } from "lucide-react";
import { HeroGear3D } from "@/components/HeroGear3D";
import { CategoryIcon } from "@/components/CategoryIcon";
import { Button } from "@/components/ui/Button";
import { categoryToSlug } from "@/lib/categories";
import type { CategorySummary } from "@/components/CategorySidebar";

interface EditorialHeroProps {
  categories: CategorySummary[];
  onListInventory: () => void;
}

export function EditorialHero({
  categories,
  onListInventory,
}: EditorialHeroProps) {
  const router = useRouter();
  const [selectedCat, setSelectedCat] = useState("All Parts");
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (clean) {
      router.push(`/search?q=${encodeURIComponent(clean)}`);
    } else if (selectedCat !== "All Parts") {
      router.push(`/marketplace/category/${categoryToSlug(selectedCat)}`);
    } else {
      router.push("/marketplace");
    }
  };

  return (
    <section className="relative overflow-hidden rounded-[28px] bg-[#101318] px-6 py-10 text-white shadow-2xl sm:px-10 lg:px-14 lg:py-12">
      {/* Subtle Industrial Blueprint Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />

      <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Left: Oversized Editorial Typography + Search Pill + CTAs */}
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C7F34A]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C7F34A]" />
            Nagpur MIDC · Verified Industrial Network
          </div>

          <h1 className="text-4xl font-black uppercase tracking-[-0.03em] text-white sm:text-5xl lg:text-[54px] lg:leading-[1.02]">
            Industrial Parts.
            <br />
            <span className="text-[#C7F34A]">Without the Wait.</span>
          </h1>

          <p className="max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
            Source verified bearings, fasteners, motors, sensors, and hydraulics
            from trusted suppliers across Hingna, Butibori, and MIHAN MIDC.
          </p>

          {/* Reference-Inspired Pill Search Bar (Category Dropdown + Input + Search Icon) */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-2 rounded-2xl border border-white/15 bg-white/10 p-1.5 backdrop-blur-xl sm:flex-row sm:items-center sm:rounded-full"
          >
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              aria-label="Select category"
              className="h-10 rounded-full bg-[#101318]/80 px-4 text-xs font-semibold text-white focus:outline-none sm:max-w-[170px]"
            >
              <option value="All Parts">All Categories</option>
              {categories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search part number, manufacturer, or spec..."
              className="h-10 flex-1 bg-transparent px-3 text-sm text-white placeholder:text-white/55 focus:outline-none"
            />

            <button
              type="submit"
              aria-label="Search parts"
              className="flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#C7F34A] px-5 text-xs font-bold text-[#111111] transition hover:bg-[#d8fa6e]"
            >
              <Search className="h-4 w-4" />
              <span className="sm:hidden">Search</span>
            </button>
          </form>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/marketplace">
              <Button type="button" variant="lime" size="lg">
                Explore Parts
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={onListInventory}
            >
              <Plus className="h-4 w-4" />
              List Your Inventory
            </Button>
          </div>
        </div>

        {/* Right: Large Cinematic 3D Industrial Gear extending slightly beyond edge */}
        <div className="flex items-center justify-center lg:col-span-6 lg:-mr-16 lg:-my-10">
          <div className="h-[320px] w-[320px] sm:h-[400px] sm:w-[400px] lg:h-[500px] lg:w-[500px] xl:h-[560px] xl:w-[560px]">
            <HeroGear3D className="h-full w-full" />
          </div>
        </div>
      </div>

      {/* Bottom Circular Category Quick Icons (inspired by Screenshot 2) */}
      <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat.name}
              href={`/marketplace/category/${categoryToSlug(cat.name)}`}
              title={cat.name}
              className="group flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:border-[#C7F34A] hover:bg-[#C7F34A] hover:text-[#111111]"
            >
              <CategoryIcon category={cat.name} className="h-4 w-4" />
            </Link>
          ))}
        </div>

        <Link
          href="/marketplace"
          className="inline-flex items-center gap-2 text-xs font-semibold text-white/80 transition hover:text-[#C7F34A]"
        >
          <span>Explore full MIDC catalog</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20">
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </div>
    </section>
  );
}
