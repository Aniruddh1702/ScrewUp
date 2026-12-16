"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Bookmark,
  Building2,
  Camera,
  ChevronDown,
  Clock,
  Hexagon,
  LayoutDashboard,
  LogOut,
  Menu,
  MoreVertical,
  Package,
  PackageCheck,
  Plus,
  Radio,
  Search,
  Settings,
  ShoppingBag,
  Store,
  Truck,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { CATEGORY_NAMES, categoryToSlug } from "@/lib/categories";
import type { IDispatch, ISosPing, ISparePart } from "@/models/Inventory";
import type { BusinessRole, UserProfile } from "@/lib/supabase/config";

export type PageTab = "buy" | "sell" | "requests";

interface TopBarProps {
  activeTab?: PageTab;
  onSelectTab?: (tab: PageTab) => void;
  unresolvedCount: number;
  basketCount?: number;
  pings?: ISosPing[];
  dispatches?: IDispatch[];
  searchInput: string;
  onSearchInputChange: (val: string) => void;
  onSearchSubmit: (val: string) => void;
  suggestions: ISparePart[];
  recentSearches: string[];
  onImageSearch: (file: File) => void;
  imageSearching: boolean;
  isAuthenticated: boolean;
  authLoading: boolean;
  profile: UserProfile | null;
  onSignOut: () => Promise<void>;
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-[#C7F34A] px-0.5 text-[#111111]">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

export function TopBar({
  unresolvedCount,
  basketCount = 0,
  pings = [],
  dispatches = [],
  searchInput,
  onSearchInputChange,
  onSearchSubmit,
  suggestions,
  recentSearches,
  onImageSearch,
  imageSearching,
  isAuthenticated,
  authLoading,
  profile,
  onSignOut,
}: TopBarProps) {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [dotsOpen, setDotsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const catRef = useRef<HTMLDivElement | null>(null);
  const dotsRef = useRef<HTMLDivElement | null>(null);
  const notifRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const role: BusinessRole = profile?.business_role || "both";

  const roleNavItems = [
    ...(role === "buyer" || role === "both"
      ? [
          { label: "Buyer Dashboard", href: "/buyer", icon: LayoutDashboard },
          { label: "My Requests", href: "/requests", icon: Radio },
          { label: "My Orders", href: "/orders", icon: PackageCheck },
          { label: "Wishlist", href: "/wishlist", icon: Bookmark },
        ]
      : []),
    ...(role === "supplier" || role === "both"
      ? [
          { label: "Supplier Dashboard", href: "/supplier", icon: Store },
          { label: "My Inventory", href: "/inventory", icon: Package },
          { label: "Add Product", href: "/inventory", icon: Plus },
          { label: "Incoming Requests", href: "/requests", icon: Radio },
          { label: "Orders", href: "/orders", icon: Truck },
        ]
      : []),
    { label: "Notifications", href: "/notifications", icon: Bell },
    { label: "Profile", href: "/profile", icon: User },
  ];

  useEffect(() => {
    setActiveIdx(-1);
  }, [searchInput, suggestions.length]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (catRef.current && !catRef.current.contains(e.target as Node)) {
        setCatOpen(false);
      }
      if (dotsRef.current && !dotsRef.current.contains(e.target as Node)) {
        setDotsOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCatOpen(false);
        setDotsOpen(false);
        setNotifOpen(false);
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const showSuggestions =
    searchOpen && searchInput.trim().length > 0 && suggestions.length > 0;
  const showRecent =
    searchOpen && searchInput.trim().length === 0 && recentSearches.length > 0;

  const openPings = pings.filter((p) => !p.resolved).slice(0, 3);
  const recentDispatches = dispatches.slice(0, 2);

  const displayName =
    profile?.business_name || profile?.full_name || profile?.email || "Account";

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
      setSearchOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-xl">
      {/* Top Utility Bar (like reference screenshot top-right bar) */}
      <div className="hidden border-b border-[#F1F3F2] bg-[#F8F9FA] px-6 py-1.5 text-[11px] font-medium text-[#777777] lg:block">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between">
          <span>Nagpur MIDC Verified Spare-Parts Network · Hingna · Butibori · MIHAN</span>
          <div className="flex items-center gap-5">
            <Link href="/marketplace" className="hover:text-[#111111]">
              Marketplace
            </Link>
            <Link href="/inventory" className="hover:text-[#111111]">
              Sell Inventory
            </Link>
            <Link href="/suppliers" className="hover:text-[#111111]">
              Suppliers
            </Link>
            <Link href="/analytics" className="hover:text-[#111111]">
              Analytics
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Left: LineUp Logo + Branding */}
        <Link href="/" className="group flex shrink-0 items-center gap-2.5 text-left">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#101318] text-[#C7F34A] transition group-hover:bg-[#111111]">
            <Hexagon className="h-5 w-5 stroke-[2.2]" />
          </span>
          <div>
            <span className="block text-base font-extrabold tracking-tight text-[#111111]">
              LineUp
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-[#777777] sm:block">
              Industrial Marketplace
            </span>
          </div>
        </Link>

        {/* Center: Clean Editorial Nav Links */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-[#555555] lg:flex">
          <Link
            href="/marketplace"
            className={`transition hover:text-[#111111] ${
              pathname === "/marketplace" ? "font-semibold text-[#111111]" : ""
            }`}
          >
            Browse Parts
          </Link>

          {/* Categories Dropdown */}
          <div className="relative" ref={catRef}>
            <button
              type="button"
              onClick={() => setCatOpen((v) => !v)}
              className="inline-flex items-center gap-1 transition hover:text-[#111111]"
            >
              <span>Categories</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>

            {catOpen && (
              <div className="absolute left-0 top-full z-50 mt-3 w-64 rounded-2xl border border-[#E5E7EB] bg-white p-2 shadow-2xl">
                {CATEGORY_NAMES.map((name) => (
                  <Link
                    key={name}
                    href={`/marketplace/category/${categoryToSlug(name)}`}
                    onClick={() => setCatOpen(false)}
                    className="block rounded-xl px-3 py-2 text-xs font-medium text-[#111111] transition hover:bg-[#F1F3F2]"
                  >
                    {name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/suppliers"
            className={`transition hover:text-[#111111] ${
              pathname === "/suppliers" ? "font-semibold text-[#111111]" : ""
            }`}
          >
            Suppliers
          </Link>

          <Link
            href="/requests"
            className={`inline-flex items-center gap-1.5 transition hover:text-[#111111] ${
              pathname === "/requests" ? "font-semibold text-[#111111]" : ""
            }`}
          >
            <span>Requests</span>
            {unresolvedCount > 0 && (
              <span className="rounded-full bg-[#C7F34A] px-1.5 py-0.5 text-[10px] font-bold text-[#111111]">
                {unresolvedCount}
              </span>
            )}
          </Link>

          <Link
            href="/#why-lineup"
            className="transition hover:text-[#111111]"
          >
            About Us
          </Link>
        </nav>

        {/* Right: Search Icon, Notification Bell, Request Basket, Profile/Sign In */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Expandable Search */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F1F3F2] text-[#111111] transition hover:border-[#111111]"
              aria-label="Search parts"
            >
              <Search className="h-4 w-4" />
            </button>

            {searchOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-[300px] rounded-2xl border border-[#E5E7EB] bg-white p-3 shadow-2xl sm:w-[360px]">
                <div className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[#777777]" />
                  <input
                    type="text"
                    autoFocus
                    value={searchInput}
                    onChange={(e) => onSearchInputChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Part number, brand, bearing..."
                    className="h-9 w-full rounded-full border border-[#E5E7EB] bg-[#F1F3F2] pl-9 pr-16 text-xs text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                  <div className="absolute right-2 flex items-center gap-1">
                    {searchInput && (
                      <button
                        type="button"
                        onClick={() => {
                          onSearchInputChange("");
                          onSearchSubmit("");
                        }}
                        className="rounded-full p-1 text-[#777777] hover:text-[#111111]"
                        aria-label="Clear search"
                      >
                        <X className="h-3.5 w-3.5" />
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
                      className="rounded-full p-1 text-[#777777] hover:text-[#111111]"
                      aria-label="Upload part photo"
                    >
                      <Camera className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {showSuggestions && (
                  <div className="mt-2 divide-y divide-[#F1F3F2]">
                    {suggestions.slice(0, 6).map((item, idx) => (
                      <button
                        key={String(item._id)}
                        type="button"
                        onMouseDown={() => {
                          onSearchInputChange(item.partCode);
                          onSearchSubmit(item.partCode);
                          setSearchOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left text-xs ${
                          idx === activeIdx ? "bg-[#F1F3F2]" : "hover:bg-[#F8F9FA]"
                        }`}
                      >
                        <span className="truncate font-medium text-[#111111]">
                          <span className="mono mr-1.5 font-bold">
                            <HighlightMatch text={item.partCode} query={searchInput} />
                          </span>
                          <HighlightMatch text={item.name} query={searchInput} />
                        </span>
                        <span className="shrink-0 text-[#777777]">{item.brand}</span>
                      </button>
                    ))}
                  </div>
                )}

                {showRecent && (
                  <div className="mt-2 space-y-1">
                    <p className="px-2 text-[10px] font-semibold uppercase tracking-wider text-[#777777]">
                      Recent
                    </p>
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onMouseDown={() => {
                          onSearchInputChange(term);
                          onSearchSubmit(term);
                          setSearchOpen(false);
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-[#111111] hover:bg-[#F1F3F2]"
                      >
                        <Clock className="h-3 w-3 text-[#777777]" />
                        {term}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Three-Dot Role-Based Navigation Menu */}
          <div className="relative" ref={dotsRef}>
            <button
              type="button"
              onClick={() => setDotsOpen((v) => !v)}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                dotsOpen
                  ? "border-[#111111] bg-[#111111] text-[#C7F34A]"
                  : "border-[#E5E7EB] bg-[#F1F3F2] text-[#111111] hover:border-[#111111]"
              }`}
              aria-expanded={dotsOpen}
              aria-haspopup="menu"
              aria-label="Open dashboard menu"
            >
              <MoreVertical className="h-4 w-4" />
            </button>

            {dotsOpen && (
              <div
                role="menu"
                aria-label="Role navigation menu"
                className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white p-1.5 shadow-2xl"
              >
                <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#777777]">
                  {role === "buyer"
                    ? "Buyer Menu"
                    : role === "supplier"
                    ? "Supplier Menu"
                    : "Workspace Menu"}
                </p>
                {roleNavItems.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={`${item.label}-${item.href}`}
                      href={item.href}
                      role="menuitem"
                      onClick={() => setDotsOpen(false)}
                      className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                        active
                          ? "bg-[#111111] text-[#C7F34A]"
                          : "text-[#111111] hover:bg-[#F1F3F2]"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Notification Bell */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F1F3F2] text-[#111111] transition hover:border-[#111111]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unresolvedCount > 0 && (
                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#C7F34A] ring-2 ring-white" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-[#F1F3F2] px-4 py-3">
                  <span className="text-xs font-bold text-[#111111]">
                    Notifications
                  </span>
                  <Link
                    href="/notifications"
                    onClick={() => setNotifOpen(false)}
                    className="text-[11px] font-medium text-[#777777] hover:text-[#111111]"
                  >
                    View all
                  </Link>
                </div>
                <div className="max-h-64 divide-y divide-[#F1F3F2] overflow-y-auto">
                  {openPings.length === 0 && recentDispatches.length === 0 ? (
                    <p className="p-4 text-center text-xs text-[#777777]">
                      No recent alerts.
                    </p>
                  ) : (
                    <>
                      {openPings.map((ping) => (
                        <Link
                          key={String(ping._id)}
                          href="/requests"
                          onClick={() => setNotifOpen(false)}
                          className="block px-4 py-2.5 hover:bg-[#F8F9FA]"
                        >
                          <p className="text-xs font-semibold text-[#111111]">
                            Request: <span className="mono">{ping.query}</span>
                          </p>
                          <p className="text-[11px] text-[#777777]">
                            {ping.buyerFactory}
                          </p>
                        </Link>
                      ))}
                      {recentDispatches.map((d) => (
                        <Link
                          key={String(d._id)}
                          href="/orders"
                          onClick={() => setNotifOpen(false)}
                          className="block px-4 py-2.5 hover:bg-[#F8F9FA]"
                        >
                          <p className="text-xs font-semibold text-[#15803D]">
                            Dispatch {d.partNumber} ({d.otp})
                          </p>
                          <p className="text-[11px] text-[#777777]">
                            {d.supplier} · {d.etaMinutes} min
                          </p>
                        </Link>
                      ))}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Request Basket / Orders Pill (with lime badge like Screenshot 2) */}
          <Link
            href="/orders"
            className="relative flex h-9 items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-[#F1F3F2] px-3 text-xs font-semibold text-[#111111] transition hover:border-[#111111]"
            aria-label="Request Basket and Orders"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C7F34A] px-1 text-[11px] font-bold text-[#111111]">
              {basketCount || dispatches.length}
            </span>
          </Link>

          {/* Auth / Profile */}
          {!authLoading && !isAuthenticated && (
            <Link href="/auth/signin" className="hidden sm:inline-flex">
              <Button type="button" variant="primary" size="sm">
                Sign In
              </Button>
            </Link>
          )}

          {isAuthenticated && (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex h-9 items-center gap-2 rounded-full border border-[#E5E7EB] bg-[#F1F3F2] px-2.5 text-xs font-semibold text-[#111111] transition hover:border-[#111111]"
                aria-expanded={menuOpen}
                aria-label="Account menu"
              >
                {profile?.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.avatar_url}
                    alt={displayName}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <User className="h-4 w-4" />
                )}
                <span className="hidden max-w-[100px] truncate lg:inline">
                  {displayName}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#777777]" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white py-1.5 shadow-2xl">
                  <Link
                    href="/profile?tab=profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#111111] hover:bg-[#F1F3F2]"
                  >
                    <User className="h-3.5 w-3.5 text-[#777777]" />
                    My Profile
                  </Link>
                  <Link
                    href="/profile?tab=business"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#111111] hover:bg-[#F1F3F2]"
                  >
                    <Building2 className="h-3.5 w-3.5 text-[#777777]" />
                    My Business
                  </Link>
                  <Link
                    href="/inventory"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#111111] hover:bg-[#F1F3F2]"
                  >
                    <Package className="h-3.5 w-3.5 text-[#777777]" />
                    My Inventory
                  </Link>
                  <Link
                    href="/requests"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#111111] hover:bg-[#F1F3F2]"
                  >
                    <Radio className="h-3.5 w-3.5 text-[#777777]" />
                    Purchase Requests
                  </Link>
                  <Link
                    href="/profile?tab=settings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#111111] hover:bg-[#F1F3F2]"
                  >
                    <Settings className="h-3.5 w-3.5 text-[#777777]" />
                    Account Settings
                  </Link>
                  <div className="my-1 border-t border-[#F1F3F2]" />
                  <button
                    type="button"
                    onClick={async () => {
                      setMenuOpen(false);
                      await onSignOut();
                    }}
                    className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs font-medium text-[#DC2626] hover:bg-[#FEE2E2]/50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E7EB] bg-[#F1F3F2] text-[#111111] lg:hidden"
            aria-label="Toggle mobile menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E5E7EB] bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col space-y-2 text-sm font-medium text-[#111111]">
            <Link href="/marketplace" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-[#F1F3F2]">
              Browse Parts
            </Link>
            <Link href="/suppliers" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-[#F1F3F2]">
              Suppliers
            </Link>
            <Link href="/requests" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-[#F1F3F2]">
              Requests ({unresolvedCount})
            </Link>
            <Link href="/inventory" onClick={() => setMobileOpen(false)} className="rounded-lg px-3 py-2 hover:bg-[#F1F3F2]">
              List Your Inventory
            </Link>
            {!isAuthenticated && (
              <Link href="/auth/signin" onClick={() => setMobileOpen(false)} className="pt-2">
                <Button type="button" variant="primary" size="md" className="w-full">
                  Sign In with Google
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
