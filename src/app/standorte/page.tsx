import { SimplePage } from "@/components/layout/simple-page";
import Link from "next/link";

const CITIES = ["Dresden", "Hamburg", "München", "Berlin", "Stuttgart", "Köln"];

export default function StandortePage() {
  return (
    <SimplePage title="Standorte">
      <p>Schnellzugriff auf Fahrzeuge in ausgewählten Städten.</p>
      <ul className="flex flex-wrap gap-2">
        {CITIES.map((city) => (
          <li key={city}>
            <Link href={`/suche?city=${encodeURIComponent(city)}`}>{city}</Link>
          </li>
        ))}
      </ul>
    </SimplePage>
  );
}
