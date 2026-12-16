"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { RequestsView } from "@/components/RequestsView";
import type { IDispatch, ISosPing } from "@/models/Inventory";

export default function RequestsPage() {
  const router = useRouter();
  const [pings, setPings] = useState<ISosPing[]>([]);
  const [dispatches, setDispatches] = useState<IDispatch[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [invRes, dispRes] = await Promise.all([
        fetch("/api/inventory?limit=1", { cache: "no-store" }),
        fetch("/api/dispatch", { cache: "no-store" }),
      ]);
      const [invData, dispData] = await Promise.all([
        invRes.json(),
        dispRes.json(),
      ]);
      if (invRes.ok) setPings(invData.pings || []);
      if (dispRes.ok) setDispatches(dispData.dispatches || []);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <AppShell>
      {() =>
        loading ? (
          <div className="py-16 text-center text-sm text-[#9aa7bb]">
            Loading purchase requests...
          </div>
        ) : (
          <RequestsView
            pings={pings}
            dispatches={dispatches}
            onQuoteConfirmed={(createdPart) => {
              router.push(
                `/marketplace?q=${encodeURIComponent(createdPart.partCode)}`
              );
            }}
            onRefresh={loadData}
          />
        )
      }
    </AppShell>
  );
}
