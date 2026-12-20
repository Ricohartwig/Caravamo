"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function CompareHandoff({ items }: { items: Array<Record<string, unknown>> }) {
  const router = useRouter();
  return (
    <Button
      type="button"
      variant="outline"
      className="h-11"
      disabled={items.length < 2}
      onClick={() => {
        window.localStorage.setItem("caravamo.vergleich", JSON.stringify(items.slice(0, 4)));
        window.dispatchEvent(new Event("caravamo-vergleich"));
        router.push("/vergleich");
      }}
    >
      In den Vergleich (2–4)
    </Button>
  );
}
