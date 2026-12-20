"use client";

import { useEffect } from "react";
import { readConsent } from "@/components/consent/cookie-banner";

export function RegisterServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const consent = readConsent();
    if (!consent.decided || !consent.marketing) return;
    void navigator.serviceWorker.register("/sw.js");
  }, []);
  return null;
}
