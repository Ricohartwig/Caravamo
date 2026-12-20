"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function HeroSearch({ rentalEnabled }: { rentalEnabled: boolean }) {
  const [mode, setMode] = useState<"buy" | "rent">("buy");

  return (
    <div className="bg-card rounded-2xl p-5 shadow-lg">
      {rentalEnabled ? (
        <div
          className="mb-4 flex gap-2"
          role="tablist"
          aria-label="Angebotsart"
        >
          <Button
            type="button"
            variant={mode === "buy" ? "default" : "outline"}
            role="tab"
            aria-selected={mode === "buy"}
            onClick={() => setMode("buy")}
          >
            Kaufen
          </Button>
          <Button
            type="button"
            variant={mode === "rent" ? "default" : "outline"}
            role="tab"
            aria-selected={mode === "rent"}
            onClick={() => setMode("rent")}
          >
            Mieten
          </Button>
        </div>
      ) : null}
      <form action="/suche" method="get" className="grid gap-3 md:grid-cols-3">
        <input
          type="hidden"
          name="offer"
          value={mode === "rent" ? "rent" : "buy"}
        />
        <div>
          <Label htmlFor="category">Typ</Label>
          <select
            id="category"
            name="category"
            className="border-input bg-background mt-1 h-11 w-full rounded-lg border px-3"
            defaultValue=""
          >
            <option value="">Alle Typen</option>
            <option value="motorhome">Wohnmobil</option>
            <option value="caravan">Wohnwagen</option>
          </select>
        </div>
        <div>
          <Label htmlFor="maxPrice">Budget bis</Label>
          <Input
            id="maxPrice"
            name="maxPrice"
            inputMode="numeric"
            placeholder="z. B. 50000"
            className="mt-1 tabular-nums"
          />
        </div>
        <div>
          <Label htmlFor="maxGvw">Gewicht</Label>
          <select
            id="maxGvw"
            name="maxGvw"
            className="border-input bg-background mt-1 h-11 w-full rounded-lg border px-3"
            defaultValue=""
          >
            <option value="">Alle Gewichte</option>
            <option value="3500">bis 3,5 t</option>
          </select>
        </div>
        <div>
          <Label htmlFor="maxLength">Länge bis (cm)</Label>
          <Input
            id="maxLength"
            name="maxLength"
            inputMode="numeric"
            className="mt-1 tabular-nums"
          />
        </div>
        <div>
          <Label htmlFor="sleeps">Schlafplätze</Label>
          <Input
            id="sleeps"
            name="sleeps"
            inputMode="numeric"
            className="mt-1 tabular-nums"
          />
        </div>
        <div>
          <Label htmlFor="zip">PLZ / Umkreis</Label>
          <div className="mt-1 grid grid-cols-2 gap-2">
            <Input id="zip" name="zip" inputMode="numeric" placeholder="PLZ" />
            <Input name="radius" inputMode="numeric" placeholder="km" />
          </div>
        </div>
        <div className="md:col-span-3">
          <Button
            type="submit"
            variant="cta"
            size="lg"
            className="w-full md:w-auto"
          >
            Fahrzeuge entdecken
          </Button>
        </div>
      </form>
    </div>
  );
}
