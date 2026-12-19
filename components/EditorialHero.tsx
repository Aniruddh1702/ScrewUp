"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, Search } from "lucide-react";
import { HeroGear3D } from "@/components/HeroGear3D";
import { Button } from "@/components/ui/Button";

interface EditorialHeroProps {
  onListInventory?: () => void;
}

export function EditorialHero({ onListInventory }: EditorialHeroProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (clean) {
      router.push(`/marketplace?q=${encodeURIComponent(clean)}`);
    } else {
      router.push("/marketplace");
    }
  };

  return (
    <section className="relative left-1/2 flex min-h-[calc(100vh-88px)] w-screen -translate-x-1/2 flex-col justify-center overflow-hidden px-6 py-12 text-white sm:px-10 lg:px-16">
      {/* Right-Half Gear with Left-to-Right Fade Mask (never overlaps text/search/buttons) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-6%] top-1/2 z-0 h-[55vw] w-[55vw] max-w-[560px] max-h-[560px] -translate-y-1/2 opacity-35 md:opacity-90"
        style={{
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.85) 34%, black 65%)",
          maskImage:
            "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.85) 34%, black 65%)",
        }}
      >
        <div className="animate-gear-spin h-full w-full">
          <HeroGear3D className="h-full w-full" />
        </div>
      </div>

      {/* Left Content Column (max-w-[640px], sits above gear) */}
      <div className="relative z-10 mx-auto w-full max-w-[1360px]">
        <div className="max-w-[640px] space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C7F34A]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C7F34A]" />
            Nagpur MIDC · Verified Industrial Network
          </div>

          <h1 className="text-4xl font-black uppercase tracking-[-0.03em] text-white sm:text-5xl lg:text-[58px] lg:leading-[1.02]">
            Industrial Parts.
            <br />
            <span className="text-[#C7F34A]">Without the Wait.</span>
          </h1>

          <p className="max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
            Source verified bearings, fasteners, motors, sensors, and hydraulics
            from trusted suppliers across Hingna, Butibori, and MIHAN MIDC.
          </p>

          {/* Single Clean Search Bar (input + search button only) */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 p-1.5 backdrop-blur-xl"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search part number, manufacturer, or spec..."
              className="h-11 flex-1 bg-transparent px-4 text-sm text-white placeholder:text-white/55 focus:outline-none"
            />

            <button
              type="submit"
              aria-label="Search parts"
              className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#C7F34A] px-6 text-xs font-bold text-[#111111] transition hover:bg-[#d8fa6e]"
            >
              <Search className="h-4 w-4" />
              <span>Search</span>
            </button>
          </form>

          {/* Exactly 2 CTAs per CTA Rule */}
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/marketplace">
              <Button type="button" variant="lime" size="lg">
                Browse all parts
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            {onListInventory ? (
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={onListInventory}
              >
                <Plus className="h-4 w-4" />
                List your inventory
              </Button>
            ) : (
              <Link href="/sell">
                <Button type="button" variant="secondary" size="lg">
                  <Plus className="h-4 w-4" />
                  List your inventory
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
