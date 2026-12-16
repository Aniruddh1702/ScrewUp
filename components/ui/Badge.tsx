import React from "react";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "ok" | "amber" | "error" | "neutral" | "accent" | "lime";
  className?: string;
}

const STYLES: Record<NonNullable<BadgeProps["variant"]>, string> = {
  ok: "bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]",
  amber: "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]",
  error: "bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]",
  lime: "bg-[#C7F34A] text-[#111111] border-[#b5e432]",
  accent: "bg-[#101318] text-white border-[#101318]",
  neutral: "bg-[#F1F3F2] text-[#555555] border-[#E5E7EB]",
};

export function Badge({
  children,
  variant = "neutral",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
