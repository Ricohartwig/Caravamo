"use client";

import { CaravanCard } from "@/components/search/CaravanCard";
import { MotorhomeCard } from "@/components/search/MotorhomeCard";
import type { SearchHit } from "@/lib/search/query-builder";

export function SearchResultCard({
  hit,
  compared,
  onCompare,
}: {
  hit: SearchHit;
  compared?: boolean;
  onCompare: (hit: SearchHit) => void;
}) {
  if (hit.category === "caravan") {
    return <CaravanCard hit={hit} compared={compared} onCompare={onCompare} />;
  }
  return <MotorhomeCard hit={hit} compared={compared} onCompare={onCompare} />;
}
