import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "lime";
  size?: "sm" | "md" | "lg";
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[#111111] text-white font-semibold border border-[#111111] hover:bg-[#C7F34A] hover:text-[#111111] hover:border-[#C7F34A] active:scale-[0.98]",
  lime:
    "bg-[#C7F34A] text-[#111111] font-semibold border border-[#C7F34A] hover:bg-[#b5e432] active:scale-[0.98]",
  secondary:
    "bg-white text-[#111111] font-medium border border-[#111111]/20 hover:border-[#111111] hover:bg-[#F1F3F2] active:scale-[0.98]",
  ghost:
    "bg-transparent text-[#777777] font-medium border border-transparent hover:bg-[#F1F3F2] hover:text-[#111111] active:scale-[0.98]",
  danger:
    "bg-[#DC2626] text-white font-medium border border-[#DC2626] hover:bg-[#B91C1C] active:scale-[0.98]",
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-9 px-4 text-sm",
  lg: "h-11 px-5 text-sm",
};

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
