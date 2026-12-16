"use client";

import React from "react";
import { Clock, MapPin, ShieldCheck } from "lucide-react";
import { ProductImage } from "@/components/ProductImage";
import { Button } from "@/components/ui/Button";
import type { ISparePart } from "@/models/Inventory";

interface ProductCardProps {
  part: ISparePart;
  viewMode?: "grid" | "list";
  onOpenDetail: (part: ISparePart) => void;
  onDispatch: (part: ISparePart) => void;
}

export function ProductCard({
  part,
  viewMode = "grid",
  onOpenDetail,
  onDispatch,
}: ProductCardProps) {
  const inStock = part.stockQty > 0;

  if (viewMode === "list") {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenDetail(part)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpenDetail(part);
          }
        }}
        className="group flex cursor-pointer flex-col justify-between gap-4 rounded-2xl bg-[#F1F3F2] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E7EAE8] sm:flex-row sm:items-center"
      >
        <div className="flex min-w-0 items-center gap-4">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white">
            <ProductImage
              partCode={part.partCode}
              name={part.name}
              category={part.category}
              subcategory={part.subcategory}
              specs={part.specs}
              className="h-full w-full"
            />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mono rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#111111]">
                {part.partCode}
              </span>
              <span className="text-xs font-medium text-[#777777]">
                {part.brand}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  inStock
                    ? "bg-[#DCFCE7] text-[#15803D]"
                    : "bg-[#FEE2E2] text-[#B91C1C]"
                }`}
              >
                {inStock ? `${part.stockQty} in stock` : "Out of stock"}
              </span>
            </div>
            <h3 className="line-clamp-1 text-sm font-bold text-[#111111]">
              {part.name}
            </h3>
            <p className="line-clamp-1 text-xs text-[#777777]">{part.specs}</p>
          </div>
        </div>

        <div
          className="flex items-center justify-between gap-4 sm:shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="text-left sm:text-right">
            <p className="text-lg font-extrabold text-[#111111]">
              ₹{part.priceInr.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-[#777777]">
              {part.supplierName} · {part.etaMinutes} min
            </p>
          </div>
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
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpenDetail(part)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenDetail(part);
        }
      }}
      className="group relative flex h-full cursor-pointer flex-col justify-between rounded-2xl bg-[#F1F3F2] p-5 transition-all duration-200 hover:-translate-y-1 hover:bg-[#E7EAE8] hover:shadow-xl"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              inStock
                ? "bg-[#DCFCE7] text-[#15803D]"
                : "bg-[#FEE2E2] text-[#B91C1C]"
            }`}
          >
            {inStock ? `${part.stockQty} units` : "Out of stock"}
          </span>

          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#111111]">
            <Clock className="h-3 w-3" />
            {part.etaMinutes} min
          </span>
        </div>

        <div className="my-3.5 h-36 overflow-hidden rounded-xl bg-white">
          <ProductImage
            partCode={part.partCode}
            name={part.name}
            category={part.category}
            subcategory={part.subcategory}
            specs={part.specs}
            className="h-full w-full transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="mono rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#111111]">
            {part.partCode}
          </span>
          <span className="truncate text-xs font-semibold uppercase text-[#777777]">
            {part.brand}
          </span>
        </div>

        <h3 className="mt-2.5 line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-snug text-[#111111]">
          {part.name}
        </h3>
        <p className="mt-1 line-clamp-2 min-h-[2rem] text-xs leading-relaxed text-[#777777]">
          {part.specs}
        </p>
      </div>

      <div className="mt-4 space-y-3 border-t border-black/[0.06] pt-3">
        <div className="flex items-center justify-between text-xs text-[#777777]">
          <span className="flex min-w-0 items-center gap-1 truncate">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
            <span className="truncate">{part.supplierName}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1">
            <MapPin className="h-3 w-3" />
            {part.zone}
          </span>
        </div>

        <div
          className="flex items-center justify-between gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="text-xl font-extrabold tracking-tight text-[#111111]">
            ₹{part.priceInr.toLocaleString("en-IN")}
          </span>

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
  );
}
