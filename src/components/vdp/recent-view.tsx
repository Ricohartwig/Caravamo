"use client";

import { useEffect } from "react";

export function RecentView({ vehicleId }: { vehicleId: string }) {
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("caravamo.gesehen");
      const current = raw ? (JSON.parse(raw) as string[]) : [];
      const next = [vehicleId, ...current.filter((id) => id !== vehicleId)].slice(0, 12);
      window.localStorage.setItem("caravamo.gesehen", JSON.stringify(next));
    } catch {
      return;
    }
    if (!document.cookie.includes("-auth-token")) return;
    void fetch("/api/konto/gesehen", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ vehicleId }),
    }).catch(() => undefined);
  }, [vehicleId]);
  return null;
}
