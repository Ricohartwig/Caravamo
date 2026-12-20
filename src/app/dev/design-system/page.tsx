import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isDesignSystemEnabled } from "@/lib/env";

export const metadata: Metadata = {
  title: "Design-System",
  robots: { index: false, follow: false },
};

const forestScale = [
  ["50", "bg-forest-50 text-forest-900"],
  ["100", "bg-forest-100 text-forest-900"],
  ["200", "bg-forest-200 text-forest-900"],
  ["300", "bg-forest-300 text-forest-900"],
  ["400", "bg-forest-400 text-white"],
  ["500", "bg-forest-500 text-white"],
  ["600", "bg-forest-600 text-white"],
  ["700", "bg-forest-700 text-white"],
  ["800", "bg-forest-800 text-white"],
  ["900", "bg-forest-900 text-white"],
] as const;

const contrastPairs = [
  {
    name: "Text auf Alabaster",
    className: "bg-background text-foreground",
    ratio: "16,3:1",
  },
  {
    name: "Primär auf Weiß",
    className: "bg-card text-primary",
    ratio: "11,1:1",
  },
  {
    name: "Weiß auf Primär",
    className: "bg-primary text-primary-foreground",
    ratio: "11,1:1",
  },
  {
    name: "Weiß auf CTA",
    className: "bg-cta text-cta-foreground",
    ratio: "6,4:1",
  },
  {
    name: "Daten-Badge",
    className: "bg-data text-data-foreground",
    ratio: "8,9:1",
  },
  {
    name: "Fehlerzustand",
    className: "bg-card text-destructive",
    ratio: "≥ 4,5:1",
  },
] as const;

export default function DesignSystemPage() {
  if (!isDesignSystemEnabled()) {
    notFound();
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-4 py-10 outline-none sm:px-6"
    >
      <header className="max-w-3xl space-y-3">
        <p className="text-primary text-sm font-medium tracking-wide uppercase">
          Intern · Design-System
        </p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Caravamo Showroom-Tokens
        </h1>
        <p className="text-muted-foreground">
          Ruhige Flächen, Tannengrün für Vertrauen, Terrakotta nur für
          Primär-CTAs, Suche und Preissenkungen. Kontrast mindestens 4,5:1.
        </p>
      </header>

      <section aria-labelledby="farben" className="space-y-4">
        <h2 id="farben" className="text-2xl font-semibold">
          Farben
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Swatch name="Alabaster" value="#F8F7F4" className="bg-background" />
          <Swatch name="Fläche" value="#FFFFFF" className="bg-card" />
          <Swatch name="Tannengrün" value="#1B4332" className="bg-primary" />
          <Swatch
            name="Markenakzent"
            value="#C85A2B"
            className="bg-brand-accent"
          />
          <Swatch name="CTA-Fläche" value="#A33E1C" className="bg-cta" />
          <Swatch name="Daten-Grau" value="#E8EEF2" className="bg-data" />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:grid-cols-10">
          {forestScale.map(([step, className]) => (
            <div
              key={step}
              className={`flex h-16 items-end rounded-lg p-2 text-xs font-medium ${className}`}
            >
              {step}
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="buttons" className="space-y-4">
        <h2 id="buttons" className="text-2xl font-semibold">
          Buttons
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="cta" size="lg">
            Fahrzeug suchen
          </Button>
          <Button size="lg">Inserat speichern</Button>
          <Button variant="secondary" size="lg">
            Filter zurücksetzen
          </Button>
          <Button variant="outline" size="lg">
            Details
          </Button>
          <Button variant="ghost" size="lg">
            Abbrechen
          </Button>
          <Button variant="destructive" size="lg">
            Löschen
          </Button>
          <Button variant="cta" size="lg" disabled>
            Nicht verfügbar
          </Button>
        </div>
      </section>

      <section aria-labelledby="badges" className="space-y-4">
        <h2 id="badges" className="text-2xl font-semibold">
          Badges
        </h2>
        <div className="flex flex-wrap gap-2">
          <Badge>Wohnmobil</Badge>
          <Badge variant="secondary">Wohnwagen</Badge>
          <Badge className="bg-data text-data-foreground">
            Erstzulassung 2022
          </Badge>
          <Badge className="bg-warning text-warning-foreground">
            Preis gesenkt
          </Badge>
          <Badge className="bg-success text-success-foreground">
            G-607 gültig
          </Badge>
          <Badge variant="outline">Verkauft</Badge>
          <Badge variant="destructive">Fehler</Badge>
        </div>
      </section>

      <section aria-labelledby="eingaben" className="space-y-4">
        <h2 id="eingaben" className="text-2xl font-semibold">
          Eingaben
        </h2>
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle>Suche</CardTitle>
            <CardDescription>
              Sichtbare Labels, Fokus-Ringe und ein semantischer Fehlerzustand.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="query">Suchbegriff</Label>
              <div className="relative">
                <Search
                  aria-hidden="true"
                  className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                />
                <Input
                  id="query"
                  name="query"
                  className="pl-9"
                  placeholder="z. B. Teilintegriert unter 3,5 t"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Preis bis</Label>
              <Input
                id="price"
                name="price"
                inputMode="numeric"
                className="tabular-nums"
                defaultValue="64900"
                data-numeric
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">E-Mail</Label>
              <Input
                id="email"
                name="email"
                type="email"
                aria-invalid="true"
                aria-describedby="email-error"
                defaultValue="ungueltig"
              />
              <p
                id="email-error"
                className="text-destructive text-sm"
                role="alert"
              >
                Bitte eine gültige E-Mail-Adresse eingeben.
              </p>
            </div>
          </CardContent>
          <CardFooter>
            <Button variant="cta">Suche starten</Button>
          </CardFooter>
        </Card>
      </section>

      <section aria-labelledby="karten" className="space-y-4">
        <h2 id="karten" className="text-2xl font-semibold">
          Cards
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Wohnmobil Teilintegriert</CardTitle>
              <CardDescription>Händlerangebot · Baujahr 2021</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-2xl font-semibold tabular-nums" data-numeric>
                64.900 €
              </p>
              <p
                className="text-muted-foreground text-sm tabular-nums"
                data-numeric
              >
                42.180 km · 3.500 kg · Rate ab 689 € / Monat
              </p>
            </CardContent>
            <CardFooter className="gap-2">
              <Button variant="cta">Exposé öffnen</Button>
              <Button variant="outline">Merken</Button>
            </CardFooter>
          </Card>
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle>Wohnwagen 450 UF</CardTitle>
                  <CardDescription>Ohne Motorfelder</CardDescription>
                </div>
                <Badge className="bg-warning text-warning-foreground">
                  −1.200 €
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-2xl font-semibold tabular-nums" data-numeric>
                18.400 €
              </p>
              <p
                className="text-muted-foreground text-sm tabular-nums"
                data-numeric
              >
                Länge 7,20 m · 1.500 kg zul. Gesamtmasse
              </p>
            </CardContent>
            <CardFooter>
              <Button variant="outline">Vergleichen</Button>
            </CardFooter>
          </Card>
        </div>
      </section>

      <section aria-labelledby="kontrast" className="space-y-4">
        <h2 id="kontrast" className="text-2xl font-semibold">
          Kontrastpaare
        </h2>
        <p className="text-muted-foreground text-sm">
          #C85A2B bleibt Markenakzent. Für weiße Button-Schrift nutzt die
          CTA-Fläche #A33E1C (6,4:1).
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {contrastPairs.map((pair) => (
            <div
              key={pair.name}
              className={`border-border rounded-xl border p-4 ${pair.className}`}
            >
              <p className="font-medium">{pair.name}</p>
              <p className="text-sm tabular-nums" data-numeric>
                {pair.ratio}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="fokus" className="space-y-4">
        <h2 id="fokus" className="text-2xl font-semibold">
          Fokus und Skip-Link
        </h2>
        <p className="text-muted-foreground">
          Mit Tabulator den Skip-Link „Zum Inhalt springen“ und die folgenden
          Elemente prüfen. Fokus-Ringe nutzen focus-visible.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline">Erstes fokussierbares Element</Button>
          <Button variant="outline">Zweites fokussierbares Element</Button>
          <a
            href="#farben"
            className="text-primary inline-flex min-h-11 items-center underline underline-offset-4"
          >
            Zu den Farben springen
          </a>
        </div>
      </section>
    </main>
  );
}

function Swatch({
  name,
  value,
  className,
}: {
  name: string;
  value: string;
  className: string;
}) {
  return (
    <div className="border-border bg-card overflow-hidden rounded-xl border">
      <div className={`h-20 ${className}`} />
      <div className="space-y-1 p-3">
        <p className="font-medium">{name}</p>
        <p className="text-muted-foreground text-sm tabular-nums" data-numeric>
          {value}
        </p>
      </div>
    </div>
  );
}
