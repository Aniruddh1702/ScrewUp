"use client";

import React, { useEffect, useRef, useState } from "react";
import { Camera, Clock, Search, Settings, X } from "lucide-react";
import type { ISparePart } from "@/models/Inventory";

export type PageTab = "buy" | "sell" | "requests";

interface TopBarProps {
  activeTab: PageTab;
  onSelectTab: (tab: PageTab) => void;
  unresolvedCount: number;
  searchInput: string;
  onSearchInputChange: (val: string) => void;
  onSearchSubmit: (val: string) => void;
  suggestions: ISparePart[];
  recentSearches: string[];
  onImageSearch: (file: File) => void;
  imageSearching: boolean;
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-[#FFEDD5] px-0.5 text-[#C2410C]">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

export function TopBar({
  activeTab,
  onSelectTab,
  unresolvedCount,
  searchInput,
  onSearchInputChange,
  onSearchSubmit,
  suggestions,
  recentSearches,
  onImageSearch,
  imageSearching,
}: TopBarProps) {
  const [focused, setFocused] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setActiveIdx(-1);
  }, [searchInput, suggestions.length]);

  const showSuggestions = focused && searchInput.trim().length > 0 && suggestions.length > 0;
  const showRecent = focused && searchInput.trim().length === 0 && recentSearches.length > 0;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const itemsCount = showSuggestions
      ? suggestions.length
      : showRecent
      ? recentSearches.length
      : 0;

    if (e.key === "ArrowDown" && itemsCount > 0) {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % itemsCount);
    } else if (e.key === "ArrowUp" && itemsCount > 0) {
      e.preventDefault();
      setActiveIdx((prev) => (prev <= 0 ? itemsCount - 1 : prev - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (showSuggestions && activeIdx >= 0 && suggestions[activeIdx]) {
        const chosen = suggestions[activeIdx].partCode;
        onSearchInputChange(chosen);
        onSearchSubmit(chosen);
      } else if (showRecent && activeIdx >= 0 && recentSearches[activeIdx]) {
        const chosen = recentSearches[activeIdx];
        onSearchInputChange(chosen);
        onSearchSubmit(chosen);
      } else {
        onSearchSubmit(searchInput);
      }
      setFocused(false);
    } else if (e.key === "Escape") {
      setFocused(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Left: Static Orange Gear Logo + Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab("buy")}
          className="flex items-center gap-2 text-left"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#F97316]">
            <Settings className="h-5 w-5" />
          </span>
          <div>
            <span className="text-lg font-bold tracking-tight text-[#111827]">
              LineUp
            </span>
            <span className="hidden text-xs text-[#6B7280] sm:block">
              Nagpur MIDC Spares
            </span>
          </div>
        </button>

        {/* Center: Large Search Bar */}
        <div className="relative order-3 w-full md:order-2 md:max-w-xl md:flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="text"
            value={searchInput}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 160)}
            onChange={(e) => onSearchInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search part number, bearing, bolt, sensor, brand..."
            className="w-full rounded-xl border border-[#E5E7EB] bg-[#F6F7F9] py-2.5 pl-10 pr-20 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#F97316] focus:bg-white focus:outline-none"
          />

          <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1">
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  onSearchInputChange("");
                  onSearchSubmit("");
                }}
                className="rounded-md p-1 text-[#6B7280] hover:bg-[#E5E7EB] hover:text-[#111827]"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImageSearch(file);
                e.target.value = "";
              }}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={imageSearching}
              title="Search by part photo"
              className="rounded-lg p-1.5 text-[#6B7280] transition hover:bg-[#E5E7EB] hover:text-[#F97316] disabled:opacity-50"
              aria-label="Upload part photo"
            >
              <Camera className="h-4 w-4" />
            </button>
          </div>

          {/* Autocomplete Dropdown (up to 6 suggestions) */}
          {showSuggestions && (
            <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-lg">
              {suggestions.slice(0, 6).map((item, idx) => (
                <button
                  key={String(item._id)}
                  type="button"
                  onMouseDown={() => {
                    onSearchInputChange(item.partCode);
                    onSearchSubmit(item.partCode);
                    setFocused(false);
                  }}
                  className={`flex w-full items-center justify-between gap-3 border-b border-[#E5E7EB] px-3.5 py-2.5 text-left text-sm last:border-b-0 ${
                    idx === activeIdx ? "bg-[#FFF7ED]" : "hover:bg-[#F9FAFB]"
                  }`}
                >
                  <div className="min-w-0">
                    <span className="mono mr-2 rounded bg-[#F3F4F6] px-1.5 py-0.5 text-xs font-semibold text-[#111827]">
                      <HighlightMatch text={item.partCode} query={searchInput} />
                    </span>
                    <span className="truncate text-sm text-[#111827]">
                      <HighlightMatch text={item.name} query={searchInput} />
                    </span>
                  </div>
                  <span className="shrink-0 text-xs text-[#6B7280]">
                    {item.brand}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Recent Searches (last 5) */}
          {showRecent && (
            <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-lg">
              <div className="border-b border-[#E5E7EB] px-3.5 py-2 text-xs font-medium text-[#6B7280]">
                Recent searches
              </div>
              {recentSearches.map((term, idx) => (
                <button
                  key={term}
                  type="button"
                  onMouseDown={() => {
                    onSearchInputChange(term);
                    onSearchSubmit(term);
                    setFocused(false);
                  }}
                  className={`flex w-full items-center gap-2 border-b border-[#E5E7EB] px-3.5 py-2 text-left text-sm last:border-b-0 ${
                    idx === activeIdx ? "bg-[#FFF7ED]" : "hover:bg-[#F9FAFB]"
                  }`}
                >
                  <Clock className="h-3.5 w-3.5 text-[#6B7280]" />
                  <span className="text-[#111827]">{term}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: 3 Simple Text Links + User Chip */}
        <div className="order-2 flex items-center gap-4 md:order-3">
          <nav className="flex items-center gap-4 text-sm font-medium">
            <button
              type="button"
              onClick={() => onSelectTab("buy")}
              className={
                activeTab === "buy"
                  ? "text-[#F97316]"
                  : "text-[#6B7280] hover:text-[#111827]"
              }
            >
              Buy
            </button>
            <button
              type="button"
              onClick={() => onSelectTab("sell")}
              className={
                activeTab === "sell"
                  ? "text-[#F97316]"
                  : "text-[#6B7280] hover:text-[#111827]"
              }
            >
              Sell
            </button>
            <button
              type="button"
              onClick={() => onSelectTab("requests")}
              className={`inline-flex items-center gap-1.5 ${
                activeTab === "requests"
                  ? "text-[#F97316]"
                  : "text-[#6B7280] hover:text-[#111827]"
              }`}
            >
              <span>Requests</span>
              {unresolvedCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#DC2626] px-1.5 text-[11px] font-semibold text-white">
                  {unresolvedCount}
                </span>
              )}
            </button>
          </nav>

          <div className="hidden rounded-full border border-[#E5E7EB] bg-[#F6F7F9] px-3 py-1 text-xs font-medium text-[#111827] lg:block">
            Apex Packaging • Hingna MIDC
          </div>
        </div>
      </div>
    </header>
  );
}
