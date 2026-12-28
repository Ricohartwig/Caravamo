/** Pauschalen für den Zuladungsrechner in Kilogramm. */
export type PayloadInput = { gvw: number; mass: number; adults: number; children: number; water: number; luggage: number; bikes: number; extras: number };

export function calcPayload(i: PayloadInput) {
  // Der Fahrer steckt mit 75 kg bereits in der Masse in fahrbereitem Zustand.
  const people = Math.max(0, i.adults - 1) * 75 + i.children * 40;
  const load = people + i.water + i.luggage + i.bikes + i.extras;
  const available = i.gvw - i.mass;
  // Hersteller dürfen bei der fahrbereiten Masse um 5 % abweichen.
  const worstCase = Math.round(available - i.mass * 0.05);
  return { people, load, available, rest: available - load, worstCaseRest: worstCase - load };
}
