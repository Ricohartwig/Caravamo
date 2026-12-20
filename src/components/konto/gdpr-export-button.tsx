"use client";

import { exportGdprJson } from "@/app/actions/konto";
import { Button } from "@/components/ui/button";

export function GdprExportButton() {
  return (
    <Button
      type="button"
      variant="outline"
      className="h-11"
      onClick={() => {
        void exportGdprJson().then((payload) => {
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = "caravamo-datenexport.json";
          link.click();
          URL.revokeObjectURL(url);
        });
      }}
    >
      Datenexport als JSON
    </Button>
  );
}
