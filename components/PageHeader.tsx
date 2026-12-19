"use client";

import React from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";

interface PageHeaderProps {
  breadcrumb?: Array<{ label: string; href?: string }>;
  title: string;
  description: string;
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  rightAction?: React.ReactNode;
}

export function PageHeader({
  breadcrumb,
  title,
  description,
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search part number, brand or spec",
  rightAction,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end md:justify-between">
      <div className="space-y-1.5">
        {breadcrumb && breadcrumb.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-[#9ca3af]"
          >
            {breadcrumb.map((item, idx) => (
              <React.Fragment key={item.label}>
                {idx > 0 && <span>/</span>}
                {item.href ? (
                  <Link href={item.href} className="hover:text-white">
                    {item.label}
                  </Link>
                ) : (
                  <span className="font-semibold text-white">{item.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}
        <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
          {title}
        </h1>
        <p className="text-sm text-[#9ca3af]">{description}</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {onSearchChange && (
          <div className="relative w-full sm:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ca3af]" />
            <input
              type="text"
              value={searchValue ?? ""}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="h-10 w-full rounded-full border border-white/15 bg-[#161a21] pl-10 pr-9 text-sm text-white placeholder:text-[#9ca3af] focus:border-[#C7F34A] focus:outline-none"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9ca3af] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
        {rightAction}
      </div>
    </div>
  );
}
