"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  LayoutGrid,
  List,
  Radio,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { CategorySummary } from "@/components/CategorySidebar";
import { CategoryIcon } from "@/components/CategoryIcon";
import { ProductCard } from "@/components/ProductCard";
import { CardSkeleton } from "@/components/ui/Skeleton";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { categoryToSlug } from "@/lib/categories";
import { NAGPUR_ZONES } from "@/lib/zones";
import type { ISparePart } from "@/models/Inventory";

export interface AiSubstituteItem {
  part: ISparePart;
  reason: string;
}

type PriceRangeKey = "all" | "under_500" | "500_2000" | "over_2000";

interface BuyViewProps {
  pageTitle?: string;
  pageDescription?: string;
  hideCategorySidebar?: boolean;
  categories: CategorySummary[];
  totalCatalogCount: number;
  parts: ISparePart[];
  totalMatchedCount: number;
  brands: string[];
  loading: boolean;
  query: string;
  onQueryChange?: (q: string) => void;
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
  pageTitle,
  pageDescription,
  hideCategorySidebar = false,
  categories,
  totalCatalogCount,
  parts,
  totalMatchedCount,
  brands,
  loading,
  query,
  onQueryChange,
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
  const [priceRange, setPriceRange] = useState<PriceRangeKey>("all");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const activeCategoryObj = categories.find((c) => c.name === selectedCategory);
  const subcategories = activeCategoryObj?.subcategories ?? [];

  const filteredParts = useMemo(() => {
    if (priceRange === "all") return parts;
    return parts.filter((p) => {
      if (priceRange === "under_500") return p.priceInr < 500;
      if (priceRange === "500_2000")
        return p.priceInr >= 500 && p.priceInr <= 2000;
      return p.priceInr > 2000;
    });
  }, [parts, priceRange]);

  const activeFilterChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; onClear: () => void }> = [];
    if (query.trim()) {
      chips.push({
        key: "q",
        label: `"${query.trim()}"`,
        onClear: () => onQueryChange?.(""),
      });
    }
    if (selectedSubcategory !== "All") {
      chips.push({
        key: "sub",
        label: selectedSubcategory,
        onClear: () => onSelectSubcategory("All"),
      });
    }
    if (selectedZone !== "All zones") {
      chips.push({
        key: "zone",
        label: selectedZone,
        onClear: () => onSelectZone("All zones"),
      });
    }
    if (selectedBrand !== "All brands") {
      chips.push({
        key: "brand",
        label: selectedBrand,
        onClear: () => onSelectBrand("All brands"),
      });
    }
    if (inStockOnly) {
      chips.push({
        key: "stock",
        label: "In Stock Only",
        onClear: () => onToggleInStock(false),
      });
    }
    if (priceRange !== "all") {
      const priceLabel =
        priceRange === "under_500"
          ? "Under ₹500"
          : priceRange === "500_2000"
          ? "₹500 – ₹2,000"
          : "Above ₹2,000";
      chips.push({
        key: "price",
        label: priceLabel,
        onClear: () => setPriceRange("all"),
      });
    }
    return chips;
  }, [
    hideCategorySidebar,
    inStockOnly,
    onSelectBrand,
    onSelectCategory,
    onSelectSubcategory,
    onSelectZone,
    onToggleInStock,
    priceRange,
    selectedBrand,
    selectedCategory,
    selectedSubcategory,
    selectedZone,
  ]);

  const renderCategoryLinks = (onPick?: () => void) => (
    <nav className="space-y-1">
      <Link
        href="/marketplace"
        onClick={() => {
          onSelectCategory("All Parts");
          onPick?.();
        }}
        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
          selectedCategory === "All Parts"
            ? "bg-[#111111] text-[#C7F34A]"
            : "text-[#111111] hover:bg-[#E7EAE8]"
        }`}
      >
        <span className="flex items-center gap-2">
          <CategoryIcon category="All" className="h-4 w-4 shrink-0" />
          <span>All Parts</span>
        </span>
        <span className="text-[11px] opacity-75">{totalCatalogCount}</span>
      </Link>

      {categories.map((cat) => {
        const active = selectedCategory === cat.name;
        return (
          <Link
            key={cat.name}
            href={`/marketplace/category/${categoryToSlug(cat.name)}`}
            onClick={() => {
              onPick?.();
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
              active
                ? "bg-[#111111] text-[#C7F34A]"
                : "text-[#555555] hover:bg-[#E7EAE8] hover:text-[#111111]"
            }`}
          >
            <span className="flex min-w-0 items-center gap-2">
              <CategoryIcon category={cat.name} className="h-4 w-4 shrink-0" />
              <span className="truncate">{cat.name}</span>
            </span>
            <span className="ml-2 shrink-0 text-[11px] opacity-75">
              {cat.count}
            </span>
          </Link>
        );
      })}
    </nav>
  );

  const heading =
    pageTitle ||
    (query.trim()
      ? `Search Results for "${query.trim()}"`
      : selectedCategory !== "All Parts"
      ? selectedCategory
      : "Industrial Spare Parts Catalogue");

  return (
    <div className="space-y-6">
      {/* Breadcrumb + Dedicated Page Heading */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-5 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#777777]">
            <Link href="/" className="hover:text-[#111111]">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/marketplace" className="hover:text-[#111111]">
              Parts
            </Link>
            {selectedCategory !== "All Parts" && (
              <>
                <ChevronRight className="h-3.5 w-3.5" />
                <span className="font-semibold text-[#111111]">
                  {selectedCategory}
                </span>
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-black tracking-tight text-[#111111] sm:text-3xl">
              {heading}
            </h1>
            <Badge variant="neutral">
              {priceRange === "all" ? totalMatchedCount : filteredParts.length}{" "}
              products
            </Badge>
          </div>
          {pageDescription && (
            <p className="max-w-2xl text-sm text-[#777777]">
              {pageDescription}
            </p>
          )}
        </div>

        {/* Inline Catalogue Search */}
        {onQueryChange && (
          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search part number, brand or spec"
              className="h-10 w-full rounded-full border border-[#E5E7EB] bg-[#F1F3F2] pl-10 pr-9 text-sm text-[#111111] placeholder:text-[#777777] focus:border-[#111111] focus:bg-white focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#111111]"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Mobile Category Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Category Filters"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileFilterOpen(false);
          }}
        >
          <div className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white p-5 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <span className="text-sm font-bold text-[#111111]">
                Categories
              </span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="rounded-full p-1 text-[#777777] hover:text-[#111111]"
                aria-label="Close filters"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderCategoryLinks(() => setMobileFilterOpen(false))}
            </div>
          </div>
        </div>
      )}

      {/* Main Two-Column Catalogue Layout: Left Categories Sidebar + Right Product Grid */}
      <div className="flex flex-col gap-6 lg:flex-row">
        {!hideCategorySidebar && (
          <aside className="hidden w-[240px] shrink-0 lg:block">
            <div className="sticky top-28 rounded-2xl bg-[#F1F3F2] p-3">
              <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-[#777777]">
                Categories
              </p>
              {renderCategoryLinks()}
            </div>
          </aside>
        )}

        <div className="min-w-0 flex-1 space-y-5">
          {/* Filter & Sort Toolbar */}
          <div className="space-y-3 rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {!hideCategorySidebar && (
                  <button
                    type="button"
                    onClick={() => setMobileFilterOpen(true)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3 text-xs font-semibold text-[#111111] lg:hidden"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Categories
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onToggleInStock(!inStockOnly)}
                  aria-pressed={inStockOnly}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition ${
                    inStockOnly
                      ? "border-[#15803D] bg-[#DCFCE7] text-[#15803D]"
                      : "border-[#E5E7EB] bg-white text-[#777777] hover:text-[#111111]"
                  }`}
                >
                  In Stock
                </button>

                <select
                  value={selectedBrand}
                  onChange={(e) => onSelectBrand(e.target.value)}
                  aria-label="Filter by brand"
                  className="h-8 rounded-full border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
                >
                  <option value="All brands">All Brands</option>
                  {brands.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>

                <select
                  value={priceRange}
                  onChange={(e) =>
                    setPriceRange(e.target.value as PriceRangeKey)
                  }
                  aria-label="Filter by price range"
                  className="h-8 rounded-full border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
                >
                  <option value="all">Any Price</option>
                  <option value="under_500">Under ₹500</option>
                  <option value="500_2000">₹500 – ₹2,000</option>
                  <option value="over_2000">Above ₹2,000</option>
                </select>

                <select
                  value={selectedZone}
                  onChange={(e) => onSelectZone(e.target.value)}
                  aria-label="Filter by industrial zone"
                  className="h-8 rounded-full border border-[#E5E7EB] bg-white px-3 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
                >
                  <option value="All zones">All Zones</option>
                  {NAGPUR_ZONES.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={sortBy}
                  onChange={(e) => onChangeSort(e.target.value)}
                  aria-label="Sort by"
                  className="h-8 rounded-full border border-[#E5E7EB] bg-white px-3 text-xs font-semibold text-[#111111] focus:border-[#111111] focus:outline-none"
                >
                  <option value="eta">Sort: Fastest ETA</option>
                  <option value="price">Sort: Lowest Price</option>
                  <option value="stock">Sort: Highest Stock</option>
                </select>

                <div
                  role="group"
                  aria-label="View mode"
                  className="flex h-8 overflow-hidden rounded-full border border-[#E5E7EB] bg-white"
                >
                  <button
                    type="button"
                    onClick={() => onChangeViewMode("grid")}
                    aria-pressed={viewMode === "grid"}
                    className={`inline-flex w-8 items-center justify-center transition ${
                      viewMode === "grid"
                        ? "bg-[#111111] text-white"
                        : "text-[#777777] hover:text-[#111111]"
                    }`}
                    aria-label="Grid view"
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeViewMode("list")}
                    aria-pressed={viewMode === "list"}
                    className={`inline-flex w-8 items-center justify-center transition ${
                      viewMode === "list"
                        ? "bg-[#111111] text-white"
                        : "text-[#777777] hover:text-[#111111]"
                    }`}
                    aria-label="List view"
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {(subcategories.length > 0 || activeFilterChips.length > 0) && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-3">
                {subcategories.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectSubcategory("All")}
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                        selectedSubcategory === "All"
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-[#E5E7EB] bg-white text-[#777777] hover:text-[#111111]"
                      }`}
                    >
                      All {selectedCategory}
                    </button>
                    {subcategories.map((sub) => (
                      <button
                        key={sub}
                        type="button"
                        onClick={() => onSelectSubcategory(sub)}
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition ${
                          selectedSubcategory === sub
                            ? "border-[#111111] bg-[#111111] text-white"
                            : "border-[#E5E7EB] bg-white text-[#777777] hover:text-[#111111]"
                        }`}
                      >
                        {sub}
                      </button>
                    ))}
                  </div>
                )}

                {activeFilterChips.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {activeFilterChips.map((chip) => (
                      <button
                        key={chip.key}
                        type="button"
                        onClick={chip.onClear}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E5E7EB] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#111111] transition hover:border-[#111111]"
                      >
                        <span>{chip.label}</span>
                        <X className="h-3 w-3 text-[#777777]" />
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        onQueryChange?.("");
                        onSelectSubcategory("All");
                        onSelectZone("All zones");
                        onSelectBrand("All brands");
                        onToggleInStock(false);
                        setPriceRange("all");
                      }}
                      className="ml-1 text-[11px] font-semibold text-[#C7F34A] hover:underline"
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Product Grid / List */}
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          ) : filteredParts.length === 0 ? (
            <div className="rounded-2xl border border-[#E5E7EB] bg-[#F1F3F2] p-10 text-center">
              <p className="text-base font-bold text-[#111111]">
                No parts match
              </p>
              <p className="mt-1 text-sm text-[#777777]">
                Try clearing filters or broadcast a request to Nagpur MIDC suppliers.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    onQueryChange?.("");
                    onSelectCategory("All Parts");
                    onSelectSubcategory("All");
                    onSelectZone("All zones");
                    onSelectBrand("All brands");
                    onToggleInStock(false);
                    setPriceRange("all");
                  }}
                >
                  Clear filters
                </Button>
                {query.trim() && (
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={aiLoading}
                    onClick={onAskAi}
                  >
                    <Sparkles className="h-4 w-4" />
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
                    ? "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
                    : "space-y-3"
                }
              >
                {filteredParts.map((part) => (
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

              {query.trim() && filteredParts.length < 3 && (
                <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-[#E5E7EB] bg-[#F1F3F2] p-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-bold text-[#111111]">
                      Not finding the exact part?
                    </p>
                    <p className="text-xs text-[#777777]">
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
                    <Sparkles className="h-4 w-4" />
                    {aiLoading
                      ? "Searching..."
                      : "Let AI find compatible alternatives"}
                  </Button>
                </div>
              )}
            </>
          )}

          {aiSubstitutes.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="text-base font-bold text-[#111111]">
                Compatible Substitutes
              </h3>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {aiSubstitutes.map(({ part, reason }) => (
                  <div key={String(part._id)} className="space-y-2">
                    <Badge variant="amber">Drop-in compatible</Badge>
                    <ProductCard
                      part={part}
                      onOpenDetail={onOpenDetail}
                      onDispatch={onDispatch}
                    />
                    <p className="px-1 text-xs text-[#777777]">{reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
