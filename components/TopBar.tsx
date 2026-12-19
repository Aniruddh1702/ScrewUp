"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Hexagon,
  LogOut,
  Menu,
  Package,
  Plus,
  Radio,
  ShoppingBag,
  Truck,
  UserCheck,
  X,
} from "lucide-react";
import { type UserProfile } from "@/lib/supabase/config";
import { useCart } from "@/components/CartContext";

interface TopBarProps {
  unresolvedCount: number;
  isAuthenticated: boolean;
  authLoading: boolean;
  profile: UserProfile | null;
  onSignOut: () => Promise<void>;
}

const NAV_LINKS = [
  { href: "/marketplace", label: "Parts" },
  { href: "/suppliers", label: "Suppliers" },
  { href: "/orders", label: "Orders" },
  { href: "/requests", label: "Requests" },
  { href: "/sell", label: "Sell" },
];

export function TopBar({
  unresolvedCount,
  isAuthenticated,
  authLoading,
  profile,
  onSignOut,
}: TopBarProps) {
  const pathname = usePathname();
  const { totalItems, openCart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const businessLabel =
    isAuthenticated && profile
      ? `${profile.business_name || profile.full_name || "Account"} • ${profile.industrial_location || "Hingna MIDC"}`
      : "Sign In";

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#101318]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6">
        {/* Left: Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#161a21] text-[#C7F34A] ring-1 ring-white/10">
            <Hexagon className="h-5 w-5" strokeWidth={2} />
          </span>
          <div className="leading-tight">
            <span className="block text-base font-black tracking-tight text-white">
              LineUp
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.14em] text-[#9ca3af] sm:block">
              Industrial Marketplace
            </span>
          </div>
        </Link>

        {/* Center: Exactly 5 Navigation Links, No Dropdowns */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/marketplace"
                ? pathname.startsWith("/marketplace")
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative inline-flex h-16 items-center gap-1.5 text-sm font-medium transition ${
                  active ? "text-white" : "text-[#9ca3af] hover:text-white"
                }`}
              >
                <span>{link.label}</span>
                {link.href === "/requests" && unresolvedCount > 0 && (
                  <span
                    className="h-2 w-2 rounded-full bg-[#C7F34A]"
                    title={`${unresolvedCount} open requests`}
                  />
                )}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#C7F34A]" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: PO Cart (when items > 0) + Account Chip (+ Mobile Hamburger) */}
        <div className="flex items-center gap-2">
          {totalItems > 0 && (
            <button
              type="button"
              onClick={openCart}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#C7F34A]/40 bg-[#C7F34A]/15 px-3 text-xs font-bold text-[#C7F34A] transition hover:bg-[#C7F34A]/25"
              aria-label="Open Purchase Order Cart"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>PO ({totalItems})</span>
            </button>
          )}
          {!authLoading && !isAuthenticated ? (
            <Link
              href={`/auth/signin?next=${encodeURIComponent(pathname || "/")}`}
              className="hidden h-9 items-center rounded-full bg-[#C7F34A] px-4 text-xs font-bold text-[#111111] transition hover:bg-[#d8fa6e] md:inline-flex"
            >
              Sign In
            </Link>
          ) : (
            <div className="relative hidden md:block" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-white/15 bg-[#161a21] px-3.5 text-xs font-medium text-white transition hover:border-white/30"
              >
                <span className="h-2 w-2 rounded-full bg-[#C7F34A]" />
                <span className="max-w-[200px] truncate">{businessLabel}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[#9ca3af]" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-white/10 bg-[#161a21] p-1.5 shadow-2xl">
                  <Link
                    href="/orders"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-white/10"
                  >
                    <Truck className="h-3.5 w-3.5 text-[#C7F34A]" />
                    My orders
                  </Link>
                  <Link
                    href="/requests"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-white/10"
                  >
                    <Radio className="h-3.5 w-3.5 text-[#C7F34A]" />
                    My requests
                  </Link>
                  <Link
                    href="/sell"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-white/10"
                  >
                    <Plus className="h-3.5 w-3.5 text-[#C7F34A]" />
                    Sell inventory
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-white hover:bg-white/10"
                  >
                    <UserCheck className="h-3.5 w-3.5 text-[#C7F34A]" />
                    Company & GSTIN
                  </Link>
                  {isAuthenticated && (
                    <button
                      type="button"
                      onClick={async () => {
                        setMenuOpen(false);
                        await onSignOut();
                      }}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-xl border-t border-white/10 px-3 py-2 text-xs font-medium text-red-400 hover:bg-white/5"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#161a21] text-white md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#101318] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/marketplace"
                  ? pathname.startsWith("/marketplace")
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-[#C7F34A] font-bold text-[#111111]"
                      : "text-white hover:bg-white/5"
                  }`}
                >
                  <span>{link.label}</span>
                  {link.href === "/requests" && unresolvedCount > 0 && (
                    <span className="h-2 w-2 rounded-full bg-[#C7F34A]" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-4 border-t border-white/10 pt-3">
            {!authLoading && !isAuthenticated ? (
              <Link
                href={`/auth/signin?next=${encodeURIComponent(pathname || "/")}`}
                onClick={() => setMobileOpen(false)}
                className="flex h-10 w-full items-center justify-center rounded-xl bg-[#C7F34A] text-xs font-bold text-[#111111]"
              >
                Sign In
              </Link>
            ) : (
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#161a21] px-3.5 py-2.5 text-xs text-white">
                <span className="flex items-center gap-2 truncate">
                  <Package className="h-3.5 w-3.5 text-[#C7F34A]" />
                  {businessLabel}
                </span>
                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={async () => {
                      setMobileOpen(false);
                      await onSignOut();
                    }}
                    className="ml-2 shrink-0 text-xs font-semibold text-red-400 hover:text-red-300"
                  >
                    Sign out
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
