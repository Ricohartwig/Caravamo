// Erzeugt aus den GeoNames-PLZ-Dateien (CC BY 4.0) die kompakten Geodaten:
//   src/data/plz.json                                 (Ortsvorschlag + Umkreis-Mittelpunkt im Server)
//   supabase/migrations/0002_postal_codes.sql         (Tabelle postal_codes)
// Aufruf: node scripts/build-plz.mjs <ordner mit DE/ AT/ CH/ zipcodes.xx.csv>
// Quelle: https://github.com/zauberware/postal-codes-json-xml-csv
import { readFileSync, writeFileSync } from "node:fs";

const dir = process.argv[2];
if (!dir) throw new Error("Bitte Quellordner angeben.");

function parseLine(line) {
  const out = [];
  let cur = "", q = false;
  for (const ch of line) {
    if (ch === '"') q = !q;
    else if (ch === "," && !q) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out;
}

const result = {};
const rows = [];
for (const country of ["DE", "AT", "CH"]) {
  const lines = readFileSync(`${dir}/${country}/zipcodes.${country.toLowerCase()}.csv`, "utf8").trim().split(/\r?\n/).slice(1).map(parseLine);
  const frequency = new Map();
  for (const l of lines) frequency.set(l[2], (frequency.get(l[2]) ?? 0) + 1);
  const byZip = new Map();
  for (const l of lines) {
    const lat = Number(l[9]), lng = Number(l[10]);
    if (!l[1] || !Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) continue;
    if (!byZip.has(l[1])) byZip.set(l[1], []);
    byZip.get(l[1]).push({ place: l[2].replace(/ \d+$/, ""), key: l[2], lat, lng });
  }
  result[country] = {};
  for (const [zip, list] of [...byZip].sort((a, b) => a[0].localeCompare(b[0]))) {
    const best = [...list].sort((a, b) => frequency.get(b.key) - frequency.get(a.key))[0];
    const lat = +(list.reduce((s, x) => s + x.lat, 0) / list.length).toFixed(3);
    const lng = +(list.reduce((s, x) => s + x.lng, 0) / list.length).toFixed(3);
    result[country][zip] = [best.place, lat, lng];
    rows.push(`('${country}','${zip}','${best.place.replaceAll("'", "''")}',${lat},${lng})`);
  }
  console.log(country, Object.keys(result[country]).length);
}
writeFileSync("src/data/plz.json", JSON.stringify(result));
let sql = "-- PLZ-Geodaten DE/AT/CH. Quelle: GeoNames (CC BY 4.0). Erzeugt mit scripts/build-plz.mjs\n";
for (let i = 0; i < rows.length; i += 1000)
  sql += `insert into public.postal_codes (country, postal_code, place, lat, lng) values\n${rows.slice(i, i + 1000).join(",\n")}\non conflict do nothing;\n`;
writeFileSync("supabase/migrations/0002_postal_codes.sql", sql);
