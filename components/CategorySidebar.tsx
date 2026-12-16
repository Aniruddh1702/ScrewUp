"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { CategoryIcon } from "@/components/CategoryIcon";

export interface CategorySummary {
  name: string;
  iconKey: string;
  subcategories: string[];
  count: number;
}

interface CategorySidebarProps {
  categories: CategorySummary[];
  totalCount: number;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function CategorySidebar({
  categories,
  totalCount,
  selectedCategory,
  onSelectCategory,
  mobileOpen,
  onCloseMobile,
}: CategorySidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  const renderCategoryList = (onPick?: () => void) => (
    <nav className="space-y-1">
      <button
        type="button"
        onClick={() => {
          onSelectCategory("All Parts");
          onPick?.();
        }}
        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
          selectedCategory === "All Parts"
            ? "border border-[#F59E0B]/45 bg-[#F59E0B]/15 text-[#F59E0B]"
            : "border border-transparent text-[#F1F3F5] hover:bg-[#222831]"
        }`}
      >
        <span className="flex items-center gap-2.5">
          <CategoryIcon category="All" className="h-4 w-4 shrink-0" />
          {!collapsed && <span>All Parts</span>}
        </span>
        {!collapsed && (
          <span className="text-[11px] text-[#7F8995]">{totalCount}</span>
        )}
      </button>

      {categories.map((cat) => {
        const active = selectedCategory === cat.name;
        return (
          <button
            key={cat.name}
            type="button"
            title={collapsed ? `${cat.name} (${cat.count})` : undefined}
            onClick={() => {
              onSelectCategory(cat.name);
              onPick?.();
            }}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
              active
                ? "border border-[#F59E0B]/45 bg-[#F59E0B]/15 text-[#F59E0B]"
                : "border border-transparent text-[#A8B0BA] hover:bg-[#222831] hover:text-[#F1F3F5]"
            }`}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <CategoryIcon category={cat.name} className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{cat.name}</span>}
            </span>
            {!collapsed && (
              <span className="ml-2 shrink-0 text-[11px] text-[#7F8995]">
                {cat.count}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile Slide-Over Filter Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#06080B]/80 backdrop-blur-sm lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Category Filters"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseMobile();
          }}
        >
          <div className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-[#303944] bg-[#121820]/98 p-4 backdrop-blur-2xl shadow-2xl">
            <div className="mb-3 flex items-center justify-between border-b border-[#303944] pb-3">
              <span className="flex items-center gap-2 text-sm font-semibold text-[#F1F3F5]">
                <SlidersHorizontal className="h-4 w-4 text-[#F59E0B]" />
                Categories
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-lg p-1 text-[#A8B0BA] hover:bg-[#222831] hover:text-[#F1F3F5]"
                aria-label="Close filters"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderCategoryList(onCloseMobile)}
            </div>
          </div>
        </div>
      )}

      {/* Desktop Collapsible Compact Filter Panel */}
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block ${
          collapsed ? "w-[68px]" : "w-[236px]"
        }`}
      >
        <div className="sticky top-24 rounded-2xl border border-[#303944] bg-[#1B2028] p-2.5">
          <div className="mb-2 flex items-center justify-between px-1.5">
            {!collapsed && (
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7F8995]">
                Categories
              </span>
            )}
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="ml-auto rounded-lg p-1 text-[#A8B0BA] transition hover:bg-[#222831] hover:text-[#F1F3F5]"
              aria-label={collapsed ? "Expand categories" : "Collapse categories"}
              title={collapsed ? "Expand categories" : "Collapse categories"}
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>
          {renderCategoryList()}
        </div>
      </aside>
    </>
  );
}
