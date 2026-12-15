import React from "react";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "ok" | "amber" | "error" | "neutral";
  className?: string;
}

const STYLES: Record<NonNullable<BadgeProps["variant"]>, string> = {
  ok: "bg-[#DCFCE7] text-[#16A34A] border-[#BBF7D0]",
  amber: "bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]",
  error: "bg-[#FEE2E2] text-[#DC2626] border-[#FECACA]",
  neutral: "bg-[#F3F4F6] text-[#6B7280] border-[#E5E7EB]",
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
