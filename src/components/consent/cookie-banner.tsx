"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "caravamo.consent";

export type ConsentState = {
  necessary: true;
  maps: boolean;
  marketing: boolean;
  decided: boolean;
};

const DEFAULT_CONSENT: ConsentState = {
  necessary: true,
  maps: false,
  marketing: false,
  decided: false,
};

function subscribe(onStoreChange: () => void) {
  window.addEventListener("caravamo-consent", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener("caravamo-consent", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function readConsent(): ConsentState {
  if (typeof window === "undefined") {
    return DEFAULT_CONSENT;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw
      ? ({ ...DEFAULT_CONSENT, ...JSON.parse(raw) } as ConsentState)
      : DEFAULT_CONSENT;
  } catch {
    return DEFAULT_CONSENT;
  }
}

export function writeConsent(next: ConsentState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("caravamo-consent"));
  window.dispatchEvent(new Event("caravamo-consent-saved"));
}

function getConsentSnapshot() {
  return JSON.stringify(readConsent());
}

function getServerConsentSnapshot() {
  return JSON.stringify(DEFAULT_CONSENT);
}

export function CookieBanner() {
  const titleId = useId();
  const snapshot = useSyncExternalStore(
    subscribe,
    getConsentSnapshot,
    getServerConsentSnapshot,
  );
  const consent = JSON.parse(snapshot) as ConsentState;
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [forceOpen, setForceOpen] = useState(false);
  const [maps, setMaps] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const open = () => setForceOpen(true);
    const close = () => setForceOpen(false);
    window.addEventListener("caravamo-consent-open", open);
    window.addEventListener("caravamo-consent-saved", close);
    return () => {
      window.removeEventListener("caravamo-consent-open", open);
      window.removeEventListener("caravamo-consent-saved", close);
    };
  }, []);

  if (!consent.decided || forceOpen) {
    return (
      <div
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        className="border-border bg-card fixed inset-x-0 bottom-0 z-50 border-t p-4 shadow-lg"
      >
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
          <div>
            <h2 id={titleId} className="text-lg font-semibold">
              Cookie-Einstellungen
            </h2>
            <p className="text-muted-foreground mt-2 text-sm">
              Notwendige Funktionen laufen ohne Tracking. Karten und optionale
              Dienste laden erst nach ausdrücklicher Zustimmung.
            </p>
          </div>
          {settingsOpen ? (
            <fieldset className="space-y-2 text-sm">
              <legend className="font-medium">Optionale Dienste</legend>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={maps}
                  onChange={(event) => setMaps(event.target.checked)}
                />
                Karten von Drittanbietern
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={marketing}
                  onChange={(event) => setMarketing(event.target.checked)}
                />
                Marketing und Reichweitenmessung
              </label>
            </fieldset>
          ) : null}
          <div className="grid gap-2 sm:grid-cols-3">
            <Button
              type="button"
              variant="outline"
              className="h-12 w-full"
              onClick={() =>
                writeConsent({
                  necessary: true,
                  maps: false,
                  marketing: false,
                  decided: true,
                })
              }
            >
              Alle ablehnen
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-12 w-full"
              onClick={() => setSettingsOpen((value) => !value)}
            >
              Einstellungen
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-12 w-full"
              onClick={() =>
                writeConsent({
                  necessary: true,
                  maps: true,
                  marketing: true,
                  decided: true,
                })
              }
            >
              Alle akzeptieren
            </Button>
          </div>
          {settingsOpen ? (
            <Button
              type="button"
              className="h-12"
              onClick={() =>
                writeConsent({
                  necessary: true,
                  maps,
                  marketing,
                  decided: true,
                })
              }
            >
              Auswahl speichern
            </Button>
          ) : null}
        </div>
      </div>
    );
  }

  return null;
}
