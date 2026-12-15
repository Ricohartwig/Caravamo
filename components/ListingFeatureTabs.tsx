"use client";

import { useId, useState } from "react";
import { Check } from "lucide-react";
import type { FeatureTab } from "@/lib/listing-feature-tabs";

export type { FeatureTab };
export { buildFeatureTabs } from "@/lib/listing-feature-tabs";

export function ListingFeatureTabs({ tabs }: { tabs: FeatureTab[] }) {
  const groupId = useId();
  const available = tabs.filter((tab) => tab.items.length > 0);
  const [active, setActive] = useState(available[0]?.id ?? "");

  if (available.length === 0) {
    return null;
  }

  const current = available.find((tab) => tab.id === active) ?? available[0];

  return (
    <section aria-labelledby={`${groupId}-heading`} className="min-w-0">
      <h2 id={`${groupId}-heading`} className="font-display text-lg font-semibold tracking-tight">
        Ausstattung
      </h2>
      <div
        role="tablist"
        aria-label="Ausstattungsbereiche"
        className="mt-3 flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {available.map((tab) => {
          const selected = tab.id === current.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`${groupId}-${tab.id}`}
              aria-selected={selected}
              aria-controls={`${groupId}-panel`}
              onClick={() => setActive(tab.id)}
              className={`relative shrink-0 px-3 py-2.5 text-sm font-semibold transition-colors ${
                selected ? "text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {tab.label}
              {selected ? (
                <span aria-hidden="true" className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-copper-dark" />
              ) : null}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id={`${groupId}-panel`} aria-labelledby={`${groupId}-${current.id}`} className="pt-4">
        <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
          {current.items.map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm leading-6 text-ink">
              <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-pine" strokeWidth={2.4} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
