"use client";

import { useEffect } from "react";
import { syncLocalMerkliste } from "@/app/actions/konto";

export function MerklisteSync() {
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("caravamo.merkliste");
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      if (!Array.isArray(parsed) || parsed.length === 0) return;
      const ids = parsed
        .map((item) => (typeof item === "string" ? item : (item as { id?: string }).id))
        .filter((id): id is string => typeof id === "string");
      if (ids.length > 0) void syncLocalMerkliste(ids);
    } catch {
      return;
    }
  }, []);
  return null;
}
