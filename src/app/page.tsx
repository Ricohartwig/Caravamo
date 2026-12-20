import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { isDesignSystemEnabled } from "@/lib/env";
import { featureFlags } from "@/lib/feature-flags";

export default function HomePage() {
  const showDesignSystem = isDesignSystemEnabled();

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 outline-none sm:px-6"
    >
      <section className="max-w-3xl space-y-4">
        <p className="text-primary text-sm font-medium tracking-wide uppercase">
          Stufe 1 · Fundament
        </p>
        <h1 className="text-foreground text-3xl font-semibold tracking-tight sm:text-4xl">
          Ruhiger Showroom für Wohnmobile und Wohnwagen
        </h1>
        <p className="text-muted-foreground text-base leading-7 sm:text-lg">
          Caravamo trennt Fahrzeugtypen, schützt anonyme Suche vor unnötigen
          Auth-Sessions und legt Design, Env-Validierung sowie CI als Basis für
          die folgenden Stufen.
        </p>
        <div className="flex flex-wrap gap-3">
          {showDesignSystem ? (
            <>
              <Button asChild variant="cta" size="lg">
                <Link href="/dev/design-system">Design-System öffnen</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/dev/media">Medien-Upload öffnen</Link>
              </Button>
            </>
          ) : null}
          <Button asChild variant="outline" size="lg">
            <a href="#status">Projektstatus</a>
          </Button>
        </div>
      </section>

      <section id="status" className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Fahrzeugtypen</CardTitle>
            <CardDescription>
              motorhome, caravan, cabin und mobile_home bleiben getrennt.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            Wohnwagen erhalten keine Motor-, PS-, km- oder Getriebefelder.
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Feature-Flags</CardTitle>
            <CardDescription>Standardmäßig deaktiviert.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-muted-foreground space-y-1">
              <li>C2C: {featureFlags.c2c ? "an" : "aus"}</li>
              <li>Miete: {featureFlags.rental ? "an" : "aus"}</li>
              <li>KI-Pilot: {featureFlags.aiPilot ? "an" : "aus"}</li>
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Barrierefreiheit</CardTitle>
            <CardDescription>WCAG 2.1 AA ab Tag 1.</CardDescription>
          </CardHeader>
          <CardContent className="text-muted-foreground">
            Skip-Link, sichtbare Fokus-Ringe und kontrastgeprüfte Farben sind
            Teil des Fundaments.
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
