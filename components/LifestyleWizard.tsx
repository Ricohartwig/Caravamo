"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Compass, Sparkles, X } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { filterLabels } from "@/lib/filters";
import {
  blankLifestyleAnswers,
  filtersFromLifestyle,
  lifestyleBodies,
  lifestyleBudgets,
  lifestyleExtras,
  lifestylePresetId,
  lifestyleSearchHref,
  lifestyleSteps,
  lifestyleSummaryLabels,
  lifestyleTravelers,
  lifestyleUsages,
  lifestyleWeights,
  namedLifestylePresets,
  type LifestyleAnswers,
  type LifestyleBodyId,
  type LifestyleBudgetId,
  type LifestyleExtraId,
  type LifestyleStepId,
  type LifestyleTravelerId,
  type LifestyleUsageId,
  type LifestyleWeightId,
} from "@/lib/lifestyle-presets";

type WizardProps = {
  source?: string;
  open?: boolean;
  onClose?: () => void;
  variant?: "dialog" | "panel";
};

export function LifestyleWizard({ source = "unknown", open = true, onClose, variant = "panel" }: WizardProps) {
  const titleId = useId();
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<LifestyleAnswers>(blankLifestyleAnswers);
  const [started, setStarted] = useState(false);

  const step = lifestyleSteps[stepIndex] ?? lifestyleSteps[0];
  const isResult = step.id === "result";
  const progress = ((stepIndex + 1) / lifestyleSteps.length) * 100;
  const filters = filtersFromLifestyle(answers);
  const labels = lifestyleSummaryLabels(answers);
  const resultHref = lifestyleSearchHref(answers, true);
  const refineHref = lifestyleSearchHref(answers, true);

  useEffect(() => {
    if (!open || started) return;
    setStarted(true);
    trackEvent("lifestyle_wizard_start", { source, step: step.id });
  }, [open, source, started, step.id]);

  useEffect(() => {
    if (!open || variant !== "dialog") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open, variant]);

  if (!open) return null;

  function goTo(index: number) {
    setStepIndex(Math.max(0, Math.min(index, lifestyleSteps.length - 1)));
  }

  function completeStep(nextAnswers: LifestyleAnswers, nextIndex: number) {
    setAnswers(nextAnswers);
    const current = lifestyleSteps[stepIndex];
    if (current && current.id !== "result") {
      trackEvent("lifestyle_wizard_step_complete", {
        source,
        step: current.id,
        preset: lifestylePresetId(nextAnswers),
      });
    }
    goTo(nextIndex);
  }

  function skip() {
    trackEvent("lifestyle_wizard_step_skip", { source, step: step.id });
    goTo(stepIndex + 1);
  }

  function applyPreset(next: LifestyleAnswers, namedId?: string) {
    setAnswers(next);
    trackEvent("lifestyle_wizard_preset_applied", {
      source,
      preset: namedId ?? lifestylePresetId(next),
      filter_count: filterLabels(filtersFromLifestyle(next)).length,
    });
    goTo(lifestyleSteps.length - 1);
  }

  const shell = (
    <div
      className={
        variant === "dialog"
          ? "relative flex max-h-[min(92vh,720px)] w-full max-w-lg flex-col overflow-hidden rounded-[1.35rem] border border-line bg-card shadow-[0_28px_80px_rgba(15,26,22,0.28)]"
          : "overflow-hidden rounded-[1.35rem] border border-line bg-card shadow-[0_18px_48px_rgba(15,26,22,0.1)]"
      }
      role={variant === "dialog" ? "dialog" : "region"}
      aria-modal={variant === "dialog" ? true : undefined}
      aria-labelledby={titleId}
    >
      <header className="border-b border-line bg-gradient-to-br from-pine-deep via-pine to-[color-mix(in_srgb,var(--pine)_70%,var(--copper))] px-5 py-4 text-foam sm:px-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[0.7rem] font-semibold tracking-[0.14em] text-foam/75 uppercase">
              <Compass aria-hidden="true" className="size-3.5 text-copper" />
              Suchhilfe
            </p>
            <h2 id={titleId} className="font-display mt-1.5 text-xl font-semibold tracking-tight sm:text-2xl">
              {step.title}
            </h2>
            <p className="mt-1 text-sm text-foam/80">{step.subtitle}</p>
          </div>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-foam hover:bg-white/20"
              aria-label="Schließen"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          ) : null}
        </div>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/15" aria-hidden="true">
          <div className="h-full rounded-full bg-copper transition-[width] duration-300 ease-out" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-2 text-xs text-foam/65">
          Schritt {stepIndex + 1} von {lifestyleSteps.length}
        </p>
      </header>

      <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
        {step.id === "traveler" ? (
          <ChoiceGrid
            options={lifestyleTravelers.map((entry) => ({
              id: entry.id,
              label: entry.label,
              hint: entry.hint,
              selected: answers.traveler === entry.id,
            }))}
            onSelect={(id) => completeStep({ ...answers, traveler: id as LifestyleTravelerId }, stepIndex + 1)}
          />
        ) : null}

        {step.id === "body" ? (
          <ChoiceGrid
            options={lifestyleBodies.map((entry) => ({
              id: entry.id,
              label: entry.label,
              hint: entry.hint,
              selected: answers.body === entry.id,
            }))}
            onSelect={(id) => completeStep({ ...answers, body: id as LifestyleBodyId }, stepIndex + 1)}
          />
        ) : null}

        {step.id === "weight" ? (
          <ChoiceGrid
            options={lifestyleWeights.map((entry) => ({
              id: entry.id,
              label: entry.label,
              hint: entry.hint,
              selected: answers.weight === entry.id,
            }))}
            onSelect={(id) => completeStep({ ...answers, weight: id as LifestyleWeightId }, stepIndex + 1)}
          />
        ) : null}

        {step.id === "usage" ? (
          <MultiChoice
            options={lifestyleUsages.map((entry) => ({
              id: entry.id,
              label: entry.label,
              hint: entry.hint,
              selected: answers.usages.includes(entry.id),
            }))}
            onToggle={(id) => {
              const usage = id as LifestyleUsageId;
              const usages = answers.usages.includes(usage)
                ? answers.usages.filter((entry) => entry !== usage)
                : [...answers.usages, usage];
              setAnswers({ ...answers, usages });
            }}
          />
        ) : null}

        {step.id === "budget" ? (
          <ChoiceGrid
            options={lifestyleBudgets.map((entry) => ({
              id: entry.id,
              label: entry.label,
              hint: entry.priceMax ? "Preis bis" : "Kein Limit",
              selected: answers.budget === entry.id,
            }))}
            onSelect={(id) => completeStep({ ...answers, budget: id as LifestyleBudgetId }, stepIndex + 1)}
          />
        ) : null}

        {step.id === "extras" ? (
          <MultiChoice
            options={lifestyleExtras.map((entry) => ({
              id: entry.id,
              label: entry.label,
              hint: "Optional",
              selected: answers.extras.includes(entry.id),
            }))}
            onToggle={(id) => {
              const extra = id as LifestyleExtraId;
              const extras = answers.extras.includes(extra)
                ? answers.extras.filter((entry) => entry !== extra)
                : [...answers.extras, extra];
              setAnswers({ ...answers, extras });
            }}
          />
        ) : null}

        {isResult ? (
          <ResultPanel
            labels={labels}
            filterChipLabels={filterLabels(filters)}
            resultHref={resultHref}
            refineHref={refineHref}
            source={source}
            answers={answers}
            onRestart={() => {
              setAnswers(blankLifestyleAnswers());
              goTo(0);
            }}
          />
        ) : null}

        {stepIndex === 0 && !isResult ? (
          <div className="mt-6 border-t border-line pt-5">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-muted uppercase">
              <Sparkles aria-hidden="true" className="size-3.5 text-copper" />
              Schnellstart
            </p>
            <ul className="mt-3 grid gap-2">
              {namedLifestylePresets.map((preset) => (
                <li key={preset.id}>
                  <button
                    type="button"
                    onClick={() =>
                      applyPreset(
                        {
                          ...preset.answers,
                          usages: [...preset.answers.usages],
                          extras: [...preset.answers.extras],
                        },
                        preset.id,
                      )
                    }
                    className="flex w-full flex-col rounded-xl border border-line bg-mist/60 px-3.5 py-3 text-left transition hover:border-pine/35 hover:bg-sand"
                  >
                    <span className="text-sm font-semibold text-ink">{preset.label}</span>
                    <span className="mt-0.5 text-xs text-muted">{preset.summary}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      {!isResult ? (
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-mist/50 px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={() => goTo(stepIndex - 1)}
            disabled={stepIndex === 0}
            className="inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-muted transition hover:bg-sand hover:text-ink disabled:opacity-40"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Zurück
          </button>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={skip} className="btn-secondary h-11">
              Überspringen
            </button>
            {(step.id === "usage" || step.id === "extras") && (
              <button type="button" onClick={() => completeStep(answers, stepIndex + 1)} className="btn-primary h-11 gap-1.5">
                Weiter
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            )}
          </div>
        </footer>
      ) : null}
    </div>
  );

  if (variant === "dialog") {
    return (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-pine-deep/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
        <button type="button" className="absolute inset-0 cursor-default" aria-label="Overlay schließen" onClick={onClose} />
        <div className="relative z-10 w-full sm:max-w-lg">{shell}</div>
      </div>
    );
  }

  return shell;
}

export function LifestyleWizardLauncher({
  source,
  label = "Hilfe bei der Suche",
  className = "btn-secondary",
  children,
}: {
  source: string;
  label?: string;
  className?: string;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children ?? label}
      </button>
      <LifestyleWizard source={source} open={open} onClose={() => setOpen(false)} variant="dialog" />
    </>
  );
}

function ChoiceGrid({
  options,
  onSelect,
}: {
  options: Array<{ id: string; label: string; hint: string; selected: boolean }>;
  onSelect: (id: string) => void;
}) {
  return (
    <ul className="grid gap-2.5 sm:grid-cols-2">
      {options.map((option, index) => (
        <li key={option.id} className="motion-rise" style={{ animationDelay: `${index * 40}ms` }}>
          <button
            type="button"
            onClick={() => onSelect(option.id)}
            aria-pressed={option.selected}
            className={`flex h-full w-full flex-col rounded-[1.05rem] border px-4 py-3.5 text-left transition ${
              option.selected
                ? "border-copper bg-[color-mix(in_srgb,var(--copper)_12%,white)] text-copper-dark"
                : "border-line bg-mist/40 hover:border-pine/35 hover:bg-sand"
            }`}
          >
            <span className="font-display text-base font-semibold tracking-tight">{option.label}</span>
            <span className="mt-1 text-sm text-muted">{option.hint}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function MultiChoice({
  options,
  onToggle,
}: {
  options: Array<{ id: string; label: string; hint: string; selected: boolean }>;
  onToggle: (id: string) => void;
}) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {options.map((option) => (
        <li key={option.id}>
          <button
            type="button"
            onClick={() => onToggle(option.id)}
            aria-pressed={option.selected}
            className={`flex w-full items-start justify-between gap-3 rounded-[1.05rem] border px-4 py-3.5 text-left transition ${
              option.selected
                ? "border-copper bg-[color-mix(in_srgb,var(--copper)_12%,white)]"
                : "border-line bg-mist/40 hover:border-pine/35 hover:bg-sand"
            }`}
          >
            <span>
              <span className="block text-sm font-semibold text-ink">{option.label}</span>
              <span className="mt-0.5 block text-xs text-muted">{option.hint}</span>
            </span>
            <span
              aria-hidden="true"
              className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border text-[0.65rem] font-bold ${
                option.selected ? "border-copper bg-copper text-foam" : "border-line bg-card text-transparent"
              }`}
            >
              ✓
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function ResultPanel({
  labels,
  filterChipLabels,
  resultHref,
  refineHref,
  source,
  answers,
  onRestart,
}: {
  labels: string[];
  filterChipLabels: string[];
  resultHref: string;
  refineHref: string;
  source: string;
  answers: LifestyleAnswers;
  onRestart: () => void;
}) {
  return (
    <div className="space-y-5">
      {labels.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {labels.map((label) => (
            <li key={label} className="chip chip-active">
              {label}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">Keine Vorgaben – wir zeigen alle Angebote. Du kannst Filter später setzen.</p>
      )}

      {filterChipLabels.length > 0 ? (
        <div>
          <p className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">Aktive Filter</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {filterChipLabels.map((label) => (
              <li key={label} className="chip">
                {label}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Link
          href={resultHref}
          className="btn-primary h-12 flex-1 gap-2 text-base"
          onClick={() =>
            trackEvent("lifestyle_wizard_preset_applied", {
              source,
              preset: lifestylePresetId(answers),
              action: "show_vehicles",
              filter_count: filterChipLabels.length,
            })
          }
        >
          Fahrzeuge zeigen
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
        <Link
          href={refineHref}
          className="btn-secondary h-12 flex-1"
          onClick={() => trackEvent("lifestyle_wizard_refine", { source, preset: lifestylePresetId(answers) })}
        >
          Filter weiter verfeinern
        </Link>
      </div>

      <button type="button" onClick={onRestart} className="text-sm font-semibold text-pine hover:underline">
        Wizard neu starten
      </button>
    </div>
  );
}

export type { LifestyleStepId };
