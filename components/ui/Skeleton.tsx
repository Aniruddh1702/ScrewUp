import React from "react";

export function Skeleton({ className = "h-4 w-full" }: { className?: string }) {
  return (
    <div
      className={`skeleton-shimmer rounded-lg ${className}`}
      aria-hidden="true"
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="flex flex-col justify-between rounded-2xl bg-[#F1F3F2] p-5">
      <div className="space-y-3">
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-4 w-24 rounded-full" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-3 w-full" />
      </div>
      <div className="mt-4 flex items-center justify-between pt-3">
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-8 w-28 rounded-full" />
      </div>
    </div>
  );
}
