"use client";

import { useEffect } from "react";

export function ListingBeacon({ vehicleIds, eventType }: { vehicleIds: string[]; eventType: "impression" | "vdp_view" }) {
  useEffect(() => {
    for (const vehicleId of vehicleIds) {
      void fetch("/api/listing-events", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ vehicleId, eventType }),
        credentials: "omit",
      });
    }
  }, [vehicleIds, eventType]);
  return null;
}
