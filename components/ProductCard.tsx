"use client";

import React from "react";
import { CategoryIcon } from "@/components/CategoryIcon";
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
  const lowStock = part.stockQty > 0 && part.stockQty <= 3;

  if (viewMode === "list") {
    return (
      <div
        onClick={() => onOpenDetail(part)}
        className="flex cursor-pointer flex-col justify-between gap-4 rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#F3F4F6] text-[#6B7280]">
            <CategoryIcon category={part.category} className="h-5 w-5" />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mono rounded bg-[#F3F4F6] px-2 py-0.5 text-xs font-semibold text-[#111827]">
                {part.partCode}
              </span>
              <span className="text-xs font-medium text-[#6B7280]">
                {part.brand}
              </span>
              <span
                className={`text-xs font-medium ${
                  !inStock
                    ? "text-[#DC2626]"
                    : lowStock
                    ? "text-[#D97706]"
                    : "text-[#16A34A]"
                }`}
              >
                {!inStock
                  ? "Out of stock"
                  : lowStock
                  ? `Low stock · ${part.stockQty}`
                  : `In stock · ${part.stockQty}`}
              </span>
            </div>
            <h3 className="line-clamp-1 text-sm font-semibold text-[#111827]">
              {part.name}
            </h3>
            <p className="line-clamp-1 text-xs text-[#6B7280]">{part.specs}</p>
          </div>
        </div>

        <div
          className="flex items-center justify-between gap-4 sm:shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="text-left sm:text-right">
            <p className="text-base font-bold text-[#111827]">
              ₹{part.priceInr.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-[#6B7280]">
              {part.zone} · {part.etaMinutes} min
            </p>
          </div>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={!inStock}
            onClick={() => onDispatch(part)}
          >
            Dispatch
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => onOpenDetail(part)}
      className="flex cursor-pointer flex-col justify-between rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div>
        {/* Top: Category Icon + Stock text */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F3F4F6] text-[#6B7280]">
            <CategoryIcon category={part.category} className="h-5 w-5" />
          </div>

          <span
            className={`text-xs font-medium ${
              !inStock
                ? "text-[#DC2626]"
                : lowStock
                ? "text-[#D97706]"
                : "text-[#16A34A]"
            }`}
          >
            {!inStock
              ? "Out of stock"
              : lowStock
              ? `Low stock · ${part.stockQty}`
              : `In stock · ${part.stockQty}`}
          </span>
        </div>

        {/* Part Number Mono Pill */}
        <div className="mt-3">
          <span className="mono inline-block rounded bg-[#F3F4F6] px-2 py-0.5 text-xs font-semibold text-[#111827]">
            {part.partCode}
          </span>
        </div>

        {/* Name (2 lines max) + Brand + 1 line Specs */}
        <h3 className="mt-2 line-clamp-2 text-sm font-semibold text-[#111827]">
          {part.name}
        </h3>
        <p className="mt-0.5 text-xs font-medium text-[#6B7280]">
          {part.brand}
        </p>
        <p className="mt-1.5 line-clamp-1 text-xs text-[#6B7280]">
          {part.specs}
        </p>
      </div>

      {/* Bottom Row: Price, Supplier + Zone, ETA, Dispatch Button */}
      <div
        className="mt-4 flex items-end justify-between gap-2 border-t border-[#E5E7EB] pt-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="text-base font-bold text-[#111827]">
            ₹{part.priceInr.toLocaleString("en-IN")}
          </p>
          <p className="truncate text-xs text-[#6B7280]">
            {part.supplierName} • {part.zone}
          </p>
          <p className="text-xs font-medium text-[#16A34A]">
            {part.etaMinutes} min ETA
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={!inStock}
          onClick={() => onDispatch(part)}
        >
          Dispatch
        </Button>
      </div>
    </div>
  );
}
