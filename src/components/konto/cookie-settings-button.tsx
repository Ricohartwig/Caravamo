"use client";

import { Button } from "@/components/ui/button";

export function CookieSettingsButton() {
  return (
    <Button
      type="button"
      variant="outline"
      className="h-11"
      onClick={() => window.dispatchEvent(new Event("caravamo-consent-open"))}
    >
      Cookie-Präferenzen öffnen
    </Button>
  );
}
