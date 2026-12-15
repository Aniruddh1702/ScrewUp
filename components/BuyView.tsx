"use client";

import React from "react";
import { LayoutGrid, List, Sparkles, Radio } from "lucide-react";
import {
  CategorySidebar,
  CategorySummary,
} from "@/components/CategorySidebar";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ProductCard } from "@/components/ProductCard";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { NAGPUR_ZONES } from "@/lib/zones";
import type { ISparePart } from "@/models/Inventory";

export interface AiSubstituteItem {
  part: ISparePart;
  reason: string;
}

interface BuyViewProps {
  categories: CategorySummary[];
  totalCatalogCount: number;
  parts: ISparePart[];
  totalMatchedCount: number;
  brands: string[];
  loading: boolean;
  query: string;
  selectedCategory: string;
  selectedSubcategory: string;
  selectedZone: string;
  selectedBrand: string;
  inStockOnly: boolean;
  sortBy: string;
  viewMode: "grid" | "list";
  onSelectCategory: (cat: string) => void;
  onSelectSubcategory: (sub: string) => void;
  onSelectZone: (zone: string) => void;
  onSelectBrand: (brand: string) => void;
  onToggleInStock: (val: boolean) => void;
  onChangeSort: (sort: string) => void;
  onChangeViewMode: (mode: "grid" | "list") => void;
  onLoadMore: () => void;
  hasMore: boolean;
  onOpenDetail: (part: ISparePart) => void;
  onDispatch: (part: ISparePart) => void;
  onAskAi: () => void;
  aiLoading: boolean;
  aiSubstitutes: AiSubstituteItem[];
  onBroadcastRequest: () => void;
  broadcasting: boolean;
}

export function BuyView({
  categories,
  totalCatalogCount,
  parts,
  totalMatchedCount,
  brands,
  loading,
  query,
  selectedCategory,
  selectedSubcategory,
  selectedZone,
  selectedBrand,
  inStockOnly,
  sortBy,
  viewMode,
  onSelectCategory,
  onSelectSubcategory,
  onSelectZone,
  onSelectBrand,
  onToggleInStock,
  onChangeSort,
  onChangeViewMode,
  onLoadMore,
  hasMore,
  onOpenDetail,
  onDispatch,
  onAskAi,
  aiLoading,
  aiSubstitutes,
  onBroadcastRequest,
  broadcasting,
}: BuyViewProps) {
  const isLanding =
    !query.trim() &&
    selectedCategory === "All Parts" &&
    selectedZone === "All zones" &&
    selectedBrand === "All brands" &&
    !inStockOnly;

  const activeCategoryObj = categories.find((c) => c.name === selectedCategory);
  const subcategories = activeCategoryObj?.subcategories ?? [];

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <CategorySidebar
        categories={categories}
        totalCount={totalCatalogCount}
        selectedCategory={selectedCategory}
        onSelectCategory={onSelectCategory}
      />

      <div className="min-w-0 flex-1 space-y-6">
        {isLanding ? (
          <>
            {/* Landing State */}
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
                Find any industrial spare part in minutes
              </h1>
              <p className="mt-1 text-sm text-[#6B7280]">
                Live verified stock across Hingna MIDC, Butibori MIDC, MIHAN SEZ,
                and Central Ave.
              </p>
            </div>

            {/* Category Grid Tiles */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {categories.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => onSelectCategory(cat.name)}
                  className="flex items-center gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#F97316] hover:shadow-md"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#F97316]">
                    <CategoryIcon category={cat.name} className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#111827]">
                      {cat.name}
                    </p>
                    <p className="text-xs text-[#6B7280]">
                      {cat.count} parts
                    </p>
                  </div>
                </button>
              ))}
            </div>

            {/* Fastest Available Right Now */}
            <div>
              <h2 className="mb-3 text-base font-semibold text-[#111827]">
                Fastest available right now
              </h2>
              {loading ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <CardSkeleton />
                  <CardSkeleton />
                  <CardSkeleton />
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {parts.slice(0, 6).map((part) => (
                    <ProductCard
                      key={String(part._id)}
                      part={part}
                      onOpenDetail={onOpenDetail}
                      onDispatch={onDispatch}
                    />
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            {/* Subcategory Chips (if applicable) */}
            {subcategories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectSubcategory("All")}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    selectedSubcategory === "All"
                      ? "border-[#F97316] bg-[#F97316] text-white"
                      : "border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F9FAFB]"
                  }`}
                >
                  All {selectedCategory}
                </button>
                {subcategories.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => onSelectSubcategory(sub)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      selectedSubcategory === sub
                        ? "border-[#F97316] bg-[#F97316] text-white"
                        : "border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F9FAFB]"
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            )}

            {/* Inline Filter Row */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-sm">
              <div className="flex flex-wrap items-center gap-1.5">
                {["All zones", ...NAGPUR_ZONES].map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => onSelectZone(z)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      selectedZone === z
                        ? "bg-[#FFF7ED] text-[#F97316]"
                        : "text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"
                    }`}
                  >
                    {z}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#111827]">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => onToggleInStock(e.target.checked)}
                    className="accent-[#F97316]"
                  />
                  In stock only
                </label>

                <select
                  value={selectedBrand}
                  onChange={(e) => onSelectBrand(e.target.value)}
                  className="rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs text-[#111827]"
                  aria-label="Filter by brand"
                >
                  <option value="All brands">All brands</option>
                  {brands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Results Header + Sort + Grid/List Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-base font-semibold text-[#111827]">
                {query.trim()
                  ? `Results for "${query.trim()}"`
                  : selectedCategory}{" "}
                <span className="font-normal text-[#6B7280]">
                  · {totalMatchedCount} parts
                </span>
              </h1>

              <div className="flex items-center gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => onChangeSort(e.target.value)}
                  className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#111827]"
                  aria-label="Sort results"
                >
                  <option value="eta">Fastest ETA</option>
                  <option value="price">Lowest price</option>
                  <option value="stock">Highest stock</option>
                </select>

                <div className="flex overflow-hidden rounded-lg border border-[#E5E7EB] bg-white">
                  <button
                    type="button"
                    onClick={() => onChangeViewMode("grid")}
                    className={`p-1.5 ${
                      viewMode === "grid"
                        ? "bg-[#FFF7ED] text-[#F97316]"
                        : "text-[#6B7280]"
                    }`}
                    aria-label="Grid view"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeViewMode("list")}
                    className={`p-1.5 ${
                      viewMode === "list"
                        ? "bg-[#FFF7ED] text-[#F97316]"
                        : "text-[#6B7280]"
                    }`}
                    aria-label="List view"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Product Grid / List */}
            {loading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
              </div>
            ) : parts.length === 0 ? (
              <div className="rounded-xl border border-[#E5E7EB] bg-white p-8 text-center shadow-sm">
                <p className="text-base font-semibold text-[#111827]">
                  No matching parts found
                </p>
                <p className="mt-1 text-sm text-[#6B7280]">
                  Try clearing filters, asking AI for compatible substitutes, or
                  broadcasting a request to all Nagpur MIDC suppliers.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-3">
                  {query.trim() && (
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={aiLoading}
                      onClick={onAskAi}
                    >
                      <Sparkles className="h-4 w-4 text-[#F97316]" />
                      {aiLoading
                        ? "Finding alternatives..."
                        : "Ask AI for compatible alternatives"}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="primary"
                    disabled={broadcasting}
                    onClick={onBroadcastRequest}
                  >
                    <Radio className="h-4 w-4" />
                    {broadcasting
                      ? "Broadcasting..."
                      : "Broadcast request to all suppliers"}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div
                  className={
                    viewMode === "grid"
                      ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
                      : "space-y-3"
                  }
                >
                  {parts.map((part) => (
                    <ProductCard
                      key={String(part._id)}
                      part={part}
                      viewMode={viewMode}
                      onOpenDetail={onOpenDetail}
                      onDispatch={onDispatch}
                    />
                  ))}
                </div>

                {hasMore && (
                  <div className="flex justify-center pt-2">
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={onLoadMore}
                    >
                      Load more parts
                    </Button>
                  </div>
                )}

                {/* Ask AI Banner when fewer than 3 results */}
                {query.trim() && parts.length < 3 && (
                  <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-sm sm:flex-row sm:items-center">
                    <div>
                      <p className="text-sm font-semibold text-[#111827]">
                        Not finding it?
                      </p>
                      <p className="text-xs text-[#6B7280]">
                        Let AI find compatible cross-brand alternatives across
                        Nagpur MIDC.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={aiLoading}
                      onClick={onAskAi}
                    >
                      <Sparkles className="h-4 w-4 text-[#F97316]" />
                      {aiLoading
                        ? "Searching..."
                        : "Let AI find compatible alternatives"}
                    </Button>
                  </div>
                )}
              </>
            )}

            {/* Compatible Substitutes Section */}
            {aiSubstitutes.length > 0 && (
              <div className="space-y-3 pt-2">
                <h2 className="text-base font-semibold text-[#111827]">
                  Compatible substitutes
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {aiSubstitutes.map(({ part, reason }) => (
                    <div key={String(part._id)} className="space-y-2">
                      <div className="flex items-center justify-between px-1">
                        <Badge variant="amber">Drop-in compatible</Badge>
                      </div>
                      <ProductCard
                        part={part}
                        onOpenDetail={onOpenDetail}
                        onDispatch={onDispatch}
                      />
                      <p className="px-1 text-xs text-[#6B7280]">{reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
