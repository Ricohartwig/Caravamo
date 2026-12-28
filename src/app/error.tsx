"use client";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <div className="container-page py-20 text-center"><h1 className="text-4xl">Diese Seite lässt sich gerade nicht laden</h1><p className="mx-auto mt-3 max-w-md text-muted-foreground">Der Fehler liegt bei uns. Meist hilft ein zweiter Versuch.</p><Button className="mt-6" onClick={reset}>Noch einmal laden</Button></div>;
}
