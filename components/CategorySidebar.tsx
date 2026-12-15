"use client";

import React from "react";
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
}

export function CategorySidebar({
  categories,
  totalCount,
  selectedCategory,
  onSelectCategory,
}: CategorySidebarProps) {
  return (
    <>
      {/* Mobile Horizontal Scrolling Chip Row */}
      <div className="flex gap-2 overflow-x-auto pb-2 lg:hidden">
        <button
          type="button"
          onClick={() => onSelectCategory("All Parts")}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
            selectedCategory === "All Parts"
              ? "border-[#F97316] bg-[#FFF7ED] text-[#F97316]"
              : "border-[#E5E7EB] bg-white text-[#111827]"
          }`}
        >
          <span>All Parts</span>
          <span className="text-[#6B7280]">({totalCount})</span>
        </button>

        {categories.map((cat) => {
          const active = selectedCategory === cat.name;
          return (
            <button
              key={cat.name}
              type="button"
              onClick={() => onSelectCategory(cat.name)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                active
                  ? "border-[#F97316] bg-[#FFF7ED] text-[#F97316]"
                  : "border-[#E5E7EB] bg-white text-[#111827]"
              }`}
            >
              <CategoryIcon category={cat.name} className="h-3.5 w-3.5" />
              <span>{cat.name}</span>
              <span className="text-[#6B7280]">({cat.count})</span>
            </button>
          );
        })}
      </div>

      {/* Desktop 260px Sidebar */}
      <aside className="hidden w-[260px] shrink-0 lg:block">
        <div className="sticky top-20 rounded-xl border border-[#E5E7EB] bg-white p-3 shadow-sm">
          <h2 className="px-2.5 pb-2 text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
            Browse Categories
          </h2>
          <nav className="space-y-0.5">
            <button
              type="button"
              onClick={() => onSelectCategory("All Parts")}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition ${
                selectedCategory === "All Parts"
                  ? "bg-[#FFF7ED] font-semibold text-[#F97316]"
                  : "text-[#111827] hover:bg-[#F6F7F9]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <CategoryIcon category="All" className="h-4 w-4 shrink-0" />
                <span>All Parts</span>
              </span>
              <span className="text-xs text-[#6B7280]">{totalCount}</span>
            </button>

            {categories.map((cat) => {
              const active = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => onSelectCategory(cat.name)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition ${
                    active
                      ? "bg-[#FFF7ED] font-semibold text-[#F97316]"
                      : "text-[#111827] hover:bg-[#F6F7F9]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <CategoryIcon
                      category={cat.name}
                      className="h-4 w-4 shrink-0"
                    />
                    <span className="truncate">{cat.name}</span>
                  </span>
                  <span className="ml-2 shrink-0 text-xs text-[#6B7280]">
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
}
