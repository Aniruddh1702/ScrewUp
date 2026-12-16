"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Clock,
  GitCompareArrows,
  ShieldCheck,
} from "lucide-react";
import { ProductImage } from "@/components/ProductImage";
import { Button } from "@/components/ui/Button";
import type { ISparePart } from "@/models/Inventory";

interface ProductCarouselSectionProps {
  eyebrow?: string;
  title: string;
  viewAllHref: string;
  parts: ISparePart[];
  onOpenDetail: (part: ISparePart) => void;
  onDispatch: (part: ISparePart) => void;
  savedIds: Set<string>;
  onToggleSave: (part: ISparePart) => void;
  compareIds: Set<string>;
  onToggleCompare: (part: ISparePart) => void;
}

export function getPartImage(category: string): string {
  const c = category.toLowerCase();
  if (c.includes("bearing")) return "/images/bearings-studio.png";
  if (c.includes("bolt") || c.includes("fastener") || c.includes("belt"))
    return "/images/fasteners-studio.png";
  return "/images/motors-studio.png";
}

export function ProductCarouselSection({
  eyebrow = "Trending",
  title,
  viewAllHref,
  parts,
  onOpenDetail,
  onDispatch,
  savedIds,
  onToggleSave,
  compareIds,
  onToggleCompare,
}: ProductCarouselSectionProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (parts.length === 0) return null;

  const scrollByCards = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 340, behavior: "smooth" });
  };

  return (
    <section className="space-y-6">
      {/* Editorial Section Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#777777]">
            {eyebrow}
          </p>
          <div className="mt-1 flex flex-wrap items-baseline gap-4">
            <h2 className="text-3xl font-extrabold uppercase tracking-tight text-[#111111] sm:text-4xl">
              {title}
            </h2>
            <Link
              href={viewAllHref}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#111111] transition hover:text-[#777777]"
            >
              All Store Products
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Carousel Arrows */}
        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollByCards(-1)}
            aria-label={`Scroll ${title} left`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111111] transition hover:border-[#111111] hover:bg-[#F1F3F2]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCards(1)}
            aria-label={`Scroll ${title} right`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E5E7EB] bg-white text-[#111111] transition hover:border-[#111111] hover:bg-[#F1F3F2]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Carousel */}
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 scrollbar-none"
      >
        {parts.map((part) => {
          const id = String(part._id);
          const inStock = part.stockQty > 0;
          const isSaved = savedIds.has(id);
          const isCompared = compareIds.has(id);
          const isHovered = hoveredId === id;

          return (
            <div
              key={id}
              onMouseEnter={() => setHoveredId(id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onOpenDetail(part)}
              className={`group relative flex w-[290px] shrink-0 snap-start cursor-pointer flex-col justify-between rounded-[22px] p-5 transition-all duration-200 sm:w-[310px] ${
                isHovered
                  ? "bg-[#E4E8E6] shadow-lg"
                  : "bg-[#F1F3F2]"
              }`}
            >
              {/* Lime Top Accent Tab on Hover (like Screenshot 4) */}
              <div
                className={`absolute left-8 right-8 top-0 h-1 rounded-b-full bg-[#C7F34A] transition-opacity duration-200 ${
                  isHovered ? "opacity-100" : "opacity-0"
                }`}
              />

              <div>
                {/* Top Row: Stock Pill + Save/Compare Actions */}
                <div
                  className="flex items-center justify-between gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      inStock
                        ? "bg-[#DCFCE7] text-[#15803D]"
                        : "bg-[#FEE2E2] text-[#B91C1C]"
                    }`}
                  >
                    {inStock ? `${part.stockQty} in stock` : "Out of stock"}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onToggleCompare(part)}
                      aria-label={`Compare ${part.partCode}`}
                      title="Compare part"
                      className={`rounded-full p-1.5 transition ${
                        isCompared
                          ? "bg-[#111111] text-[#C7F34A]"
                          : "bg-white/80 text-[#777777] hover:text-[#111111]"
                      }`}
                    >
                      <GitCompareArrows className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSave(part)}
                      aria-label={`Save ${part.partCode}`}
                      title="Save part"
                      className={`rounded-full p-1.5 transition ${
                        isSaved
                          ? "bg-[#111111] text-[#C7F34A]"
                          : "bg-white/80 text-[#777777] hover:text-[#111111]"
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Prominent Product Image */}
                <div className="my-4 h-44 overflow-hidden rounded-2xl bg-white">
                  <ProductImage
                    partCode={part.partCode}
                    name={part.name}
                    category={part.category}
                    subcategory={part.subcategory}
                    specs={part.specs}
                    className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                {/* Part Number & Manufacturer */}
                <div className="flex items-center justify-between gap-2">
                  <span className="mono rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#111111]">
                    {part.partCode}
                  </span>
                  <span className="truncate text-xs font-semibold uppercase tracking-wide text-[#777777]">
                    {part.brand}
                  </span>
                </div>

                {/* Title */}
                <h3 className="mt-2.5 line-clamp-2 min-h-[2.5rem] text-sm font-bold uppercase tracking-tight text-[#111111]">
                  {part.name}
                </h3>
              </div>

              {/* Price + Supplier + ETA + Request Part Button */}
              <div
                className="mt-4 space-y-3 border-t border-black/[0.06] pt-3"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between text-xs text-[#777777]">
                  <span className="flex min-w-0 items-center gap-1 truncate">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
                    <span className="truncate">{part.supplierName}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 font-medium text-[#111111]">
                    <Clock className="h-3 w-3" />
                    {part.etaMinutes} min
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-xl font-extrabold tracking-tight text-[#111111]">
                    ₹{part.priceInr.toLocaleString("en-IN")}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => onOpenDetail(part)}
                    >
                      Details
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={!inStock}
                      onClick={() => onDispatch(part)}
                    >
                      Request Part
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
