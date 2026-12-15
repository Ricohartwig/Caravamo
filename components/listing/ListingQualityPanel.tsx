"use client";

import Link from "next/link";
import { Check, Circle, Minus, Sparkles } from "lucide-react";
import {
  PUBLISH_SCORE_THRESHOLD,
  type ListingQualityResult,
  type QualityItem,
  type QualityItemStatus,
  type QualityLevel,
} from "@/lib/listing-quality";

type ListingQualityPanelProps = {
  quality: ListingQualityResult;
  publishBlockedSoft?: boolean;
  onDismissWarning?: () => void;
  onFocusField?: (focus: string) => void;
  compact?: boolean;
};

export function ListingQualityPanel({
  quality,
  publishBlockedSoft = false,
  onDismissWarning,
  onFocusField,
  compact = false,
}: ListingQualityPanelProps) {
  return (
    <aside
      className={`rounded-2xl border border-line bg-card shadow-[0_1px_2px_rgba(15,26,22,0.04)] ${
        compact ? "p-4" : "p-4 sm:p-5"
      }`}
      aria-labelledby="listing-quality-heading"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-copper-dark">
            <Sparkles aria-hidden="true" className="size-3.5" />
            Qualitäts-Check
          </p>
          <h2 id="listing-quality-heading" className="font-display mt-1 text-xl font-semibold tracking-tight text-ink">
            {quality.levelLabel}
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted">{quality.summary}</p>
        </div>
        <QualityScoreRing score={quality.score} level={quality.level} />
      </div>

      <div className="mt-4 rounded-xl border border-line bg-mist/80 px-3 py-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">Anzeigetitel (Vorschlag)</p>
        <p className="mt-1 text-sm font-semibold leading-6 text-ink">{quality.suggestedTitle}</p>
        <p className="mt-1 text-xs leading-5 text-muted">
          Entsteht aus Marke, Modell, Baujahr und Aufbau — editierbar über die Felder im Formular, nicht erzwungen.
        </p>
      </div>

      {publishBlockedSoft && quality.publishWarning ? (
        <div
          className="mt-4 rounded-xl border border-copper/40 bg-[color-mix(in_srgb,var(--copper)_10%,white)] px-3 py-3"
          role="status"
        >
          <p className="text-sm font-semibold text-copper-dark">Vor dem Veröffentlichen</p>
          <p className="mt-1 text-sm leading-6 text-ink">{quality.publishWarning}</p>
          {onDismissWarning ? (
            <button
              type="button"
              onClick={onDismissWarning}
              className="mt-3 inline-flex h-10 items-center justify-center rounded-xl bg-copper-dark px-3 text-sm font-semibold text-foam hover:bg-copper"
            >
              Trotzdem fortfahren
            </button>
          ) : null}
        </div>
      ) : quality.score < PUBLISH_SCORE_THRESHOLD ? (
        <p className="mt-4 text-sm leading-6 text-copper-dark">
          Unter {PUBLISH_SCORE_THRESHOLD} Punkten warnen wir vor dem Speichern — blockieren tun nur echte Pflichtfelder.
        </p>
      ) : null}

      <div className="mt-5 space-y-4">
        {quality.groups.map((group) => (
          <section key={group.id} aria-label={group.title}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-ink">{group.title}</h3>
              <p className="text-xs text-muted">
                {group.items.filter((entry) => entry.status === "done").length}/{group.items.length}
              </p>
            </div>
            <ul className="mt-2 space-y-2">
              {group.items.map((entry) => (
                <QualityRow key={entry.id} item={entry} onFocusField={onFocusField} />
              ))}
            </ul>
          </section>
        ))}
      </div>

      {quality.items.some((entry) => entry.focus === "location" && entry.status !== "done") ? (
        <p className="mt-4 text-sm leading-6 text-muted">
          Standort pflegst du im{" "}
          <Link href="/dashboard/profil" className="font-semibold text-pine hover:underline">
            Profil
          </Link>
          .
        </p>
      ) : null}
    </aside>
  );
}

function QualityRow({
  item,
  onFocusField,
}: {
  item: QualityItem;
  onFocusField?: (focus: string) => void;
}) {
  const interactive = Boolean(onFocusField && item.focus && item.focus !== "location" && item.status !== "done");

  const body = (
    <>
      <StatusIcon status={item.status} />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-ink">{item.label}</span>
        <span className="mt-0.5 block text-xs leading-5 text-muted">{item.tip}</span>
      </span>
    </>
  );

  if (interactive && item.focus) {
    return (
      <li>
        <button
          type="button"
          onClick={() => onFocusField?.(item.focus!)}
          className="flex w-full items-start gap-2.5 rounded-xl border border-transparent px-2 py-2 text-left transition hover:border-line hover:bg-sand/70"
        >
          {body}
        </button>
      </li>
    );
  }

  return <li className="flex items-start gap-2.5 px-2 py-2">{body}</li>;
}

function StatusIcon({ status }: { status: QualityItemStatus }) {
  if (status === "done") {
    return (
      <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-pine text-foam">
        <Check aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
      </span>
    );
  }

  if (status === "partial") {
    return (
      <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--copper)_22%,white)] text-copper-dark">
        <Minus aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
      </span>
    );
  }

  return (
    <span className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full border border-line bg-foam text-muted">
      <Circle aria-hidden="true" className="size-3" strokeWidth={2.5} />
    </span>
  );
}

export function QualityScoreRing({ score, level }: { score: number; level: QualityLevel }) {
  const color = levelColor(level);
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  return (
    <div className="relative size-[4.5rem] shrink-0" aria-label={`Qualitäts-Score ${score} von 100`}>
      <svg viewBox="0 0 72 72" className="size-full -rotate-90" aria-hidden="true">
        <circle cx="36" cy="36" r={radius} fill="none" stroke="var(--line)" strokeWidth="6" />
        <circle
          cx="36"
          cy="36"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <p className="text-lg font-semibold leading-none text-ink">{score}</p>
        <p className="text-[10px] font-medium uppercase tracking-wide text-muted">/100</p>
      </div>
    </div>
  );
}

export function ListingQualityBadge({ score, level }: { score: number; level: QualityLevel }) {
  const styles = badgeStyles(level);

  return (
    <p className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${styles}`}>
      <span className="inline-block size-1.5 rounded-full bg-current opacity-80" aria-hidden="true" />
      Qualität {score}
    </p>
  );
}

function levelColor(level: QualityLevel): string {
  if (level === "stark" || level === "gut") {
    return "var(--pine)";
  }
  if (level === "mittel") {
    return "var(--copper)";
  }
  return "var(--copper-dark)";
}

function badgeStyles(level: QualityLevel): string {
  if (level === "stark") {
    return "bg-pine text-foam";
  }
  if (level === "gut") {
    return "bg-sand text-pine";
  }
  if (level === "mittel") {
    return "bg-[color-mix(in_srgb,var(--copper)_18%,white)] text-copper-dark";
  }
  return "bg-[color-mix(in_srgb,var(--copper-dark)_14%,white)] text-copper-dark";
}
