"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";

export interface BusinessMetrics {
  availableParts: number;
  verifiedSuppliers: number;
  activeRequests: number;
  successfulDispatches: number;
  avgEtaMinutes: number;
}

interface BusinessOverviewProps {
  metrics: BusinessMetrics;
  onNavigateRequests?: () => void;
}

function AnimatedCounter({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const hasAnimated = useRef(false);
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReduced || hasAnimated.current) {
      setDisplay(value);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || hasAnimated.current) return;
        hasAnimated.current = true;
        const duration = 650;
        const start = performance.now();

        const tick = (now: number) => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          setDisplay(Math.round(eased * value));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [value]);

  return <span ref={ref}>{display.toLocaleString("en-IN")}</span>;
}

export function BusinessOverview({
  metrics,
  onNavigateRequests,
}: BusinessOverviewProps) {
  const items = [
    {
      label: "Available Parts",
      value: metrics.availableParts,
      caption: "Live MIDC catalog",
    },
    {
      label: "Verified Suppliers",
      value: metrics.verifiedSuppliers,
      caption: "Hingna · Butibori · MIHAN",
    },
    {
      label: "Active Requests",
      value: metrics.activeRequests,
      caption: "Open buyer pings",
      clickable: Boolean(onNavigateRequests),
    },
    {
      label: "Successful Dispatches",
      value: metrics.successfulDispatches,
      caption:
        metrics.avgEtaMinutes > 0
          ? `${metrics.avgEtaMinutes} min avg ETA`
          : "Rapid gate-pass fulfillment",
    },
  ];

  return (
    <section
      aria-label="Marketplace Overview"
      className="overflow-hidden rounded-xl border border-white/[0.06] bg-[#121826]"
    >
      <div className="grid grid-cols-2 divide-y divide-white/[0.06] sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        {items.map((item) => {
          const Wrapper = item.clickable ? "button" : "div";
          return (
            <Wrapper
              key={item.label}
              {...(item.clickable
                ? { type: "button" as const, onClick: onNavigateRequests }
                : {})}
              className={`group flex flex-col justify-between px-5 py-4 text-left transition-colors duration-200 ${
                item.clickable ? "cursor-pointer hover:bg-[#1a2233]/70" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#9aa7bb]">
                  {item.label}
                </span>
                {item.clickable && (
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#9aa7bb] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#f1f5f9]" />
                )}
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-3">
                <span className="text-2xl font-semibold tracking-tight text-[#f1f5f9]">
                  <AnimatedCounter value={item.value} />
                </span>
                <span className="truncate text-xs text-[#9aa7bb]">
                  {item.caption}
                </span>
              </div>
            </Wrapper>
          );
        })}
      </div>
    </section>
  );
}
