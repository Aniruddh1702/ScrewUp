"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  mode?: "modal" | "drawer-right";
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  mode = "modal",
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const containerClass =
    mode === "drawer-right"
      ? "fixed inset-y-0 right-0 w-full max-w-md bg-white border-l border-[#E5E7EB] shadow-xl flex flex-col"
      : "relative w-full max-w-lg max-h-[90vh] bg-white border border-[#E5E7EB] rounded-xl shadow-xl flex flex-col";

  const wrapperClass =
    mode === "modal"
      ? "fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      : "fixed inset-0 z-50 bg-black/40";

  return (
    <div
      className={wrapperClass}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={containerClass}>
        <div className="flex items-center justify-between border-b border-[#E5E7EB] px-5 py-4">
          <h2 className="text-base font-semibold text-[#111827]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#6B7280] hover:bg-[#F3F4F6] hover:text-[#111827]"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
