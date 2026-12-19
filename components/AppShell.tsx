"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/Toast";
import { type UserProfile } from "@/lib/supabase/config";
import type { IDispatch, ISosPing, ISparePart } from "@/models/Inventory";

const RECENT_KEY = "lineup_recent_searches";

interface AppShellProps {
  children:
    | React.ReactNode
    | ((ctx: {
        isAuthenticated: boolean;
        profile: UserProfile | null;
        requireAuth: (nextPath?: string) => boolean;
      }) => React.ReactNode);
  searchInput?: string;
  onSearchInputChange?: (val: string) => void;
  onSearchSubmit?: (val: string) => void;
  onImageSearch?: (file: File) => void;
  imageSearching?: boolean;
}

export function AppShell({
  children,
  searchInput: controlledSearch,
  onSearchInputChange,
  onSearchSubmit,
  onImageSearch,
  imageSearching = false,
}: AppShellProps) {
  const router = useRouter();
  const { pushToast } = useToast();

  const [localSearch, setLocalSearch] = useState("");
  const searchValue =
    controlledSearch !== undefined ? controlledSearch : localSearch;

  const [authLoading, setAuthLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  const [pings, setPings] = useState<ISosPing[]>([]);
  const [dispatches, setDispatches] = useState<IDispatch[]>([]);
  const [suggestions, setSuggestions] = useState<ISparePart[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(RECENT_KEY);
      if (saved) setRecentSearches(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  const loadAuth = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const data = await res.json();
        if (data?.user) {
          setIsAuthenticated(true);
          setProfile({
            id: data.user.userId,
            email: data.user.email,
            full_name: data.user.name,
            google_id: null,
            avatar_url: null,
            business_name: data.user.companyName,
            business_email: data.user.email,
            phone: null,
            industrial_location: data.user.zone,
            business_role: data.user.role,
            onboarding_completed: true,
          });
        } else {
          setIsAuthenticated(false);
          setProfile(null);
        }
      } catch {
        setIsAuthenticated(false);
        setProfile(null);
      } finally {
        setAuthLoading(false);
      }
      return;
    }
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setIsAuthenticated(false);
        setProfile(null);
        return;
      }
      setIsAuthenticated(true);
      const res = await fetch("/api/profile", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setProfile(data.profile || null);
      }
    } catch {
      setIsAuthenticated(false);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAuth();
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadAuth();
    });
    return () => subscription.unsubscribe();
  }, [loadAuth]);

  useEffect(() => {
    (async () => {
      try {
        const [invRes, dispRes] = await Promise.all([
          fetch("/api/inventory?limit=1", { cache: "no-store" }),
          fetch("/api/dispatch", { cache: "no-store" }),
        ]);
        if (invRes.ok) {
          const invData = await invRes.json();
          setPings(invData.pings || []);
        }
        if (dispRes.ok) {
          const dispData = await dispRes.json();
          setDispatches(dispData.dispatches || []);
        }
      } catch {
        // ignore
      }
    })();
  }, []);

  useEffect(() => {
    const q = searchValue.trim();
    if (!q) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/inventory?q=${encodeURIComponent(q)}&limit=6`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (res.ok) setSuggestions(data.parts || []);
      } catch {
        // ignore
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [searchValue]);

  const handleSignOut = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    } else {
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    }
    setIsAuthenticated(false);
    setProfile(null);
    pushToast("Signed out.", "info");
    router.push("/");
  }, [pushToast, router]);

  const requireAuth = useCallback(
    (nextPath = "/") => {
      if (isAuthenticated) return true;
      router.push(`/auth/signin?next=${encodeURIComponent(nextPath)}`);
      return false;
    },
    [isAuthenticated, router]
  );

  const handleSearchChange = (val: string) => {
    if (onSearchInputChange) onSearchInputChange(val);
    else setLocalSearch(val);
  };

  const handleSearchSubmit = (val: string) => {
    if (onSearchSubmit) {
      onSearchSubmit(val);
      return;
    }
    const clean = val.trim();
    if (clean) {
      router.push(`/search?q=${encodeURIComponent(clean)}`);
    } else {
      router.push("/marketplace");
    }
  };

  const unresolvedCount = pings.filter((p) => !p.resolved).length;

  return (
    <div className="dark-shell relative min-h-screen bg-transparent text-[#f3f4f6]">
      <TopBar
        unresolvedCount={unresolvedCount}
        isAuthenticated={isAuthenticated}
        authLoading={authLoading}
        profile={profile}
        onSignOut={handleSignOut}
      />

      <main className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 sm:py-8">
        {typeof children === "function"
          ? children({ isAuthenticated, profile, requireAuth })
          : children}
      </main>
    </div>
  );
}
