import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { envkvMode } from "@/lib/vdp/envkv";
import { publicListingHttpStatus } from "@/lib/vdp/listing";

function seedVehicle(slug: string) {
  const seed = readFileSync(path.join(process.cwd(), "supabase/seed.sql"), "utf8");
  const line = seed
    .split("\n")
    .find((entry) => entry.includes(`'${slug}'`) && entry.includes("insert into public.vehicles"));
  if (!line) throw new Error(`Seed-Fahrzeug ${slug} fehlt`);
  const status = line.includes("'sold'") ? "sold" : "active";
  const condition = line.includes(", 'new',") ? "new" : "used";
  const registration = (["M1_PKW", "M1_SA", "SE"] as const).find((value) =>
    line.includes(`'${value}'`),
  );
  return { status, condition, registration };
}

describe("seed vehicle detail rules", () => {
  it("zeigt WLTP nur für den neuen M1_PKW aus dem Seed", () => {
    const adria = seedVehicle("adria-twin-640-slx-2025-4");
    const poessl = seedVehicle("poessl-roadcamp-r540-2024-1");
    const california = seedVehicle("vw-california-ocean-2024-6");
    expect(envkvMode(adria.registration, adria.condition)).toBe("wltp");
    expect(envkvMode(poessl.registration, poessl.condition)).toBe("exception");
    expect(envkvMode(california.registration, california.condition)).toBe("none");
  });

  it("lässt das verkaufte Seed-Fahrzeug mit HTTP 200 stehen", () => {
    const hymer = seedVehicle("hymer-free-540-2021-5");
    expect(hymer.status).toBe("sold");
    expect(publicListingHttpStatus(hymer.status)).toBe(200);
    expect(envkvMode(hymer.registration, hymer.condition)).toBe("exception");
  });

  it("ordnet den Seed-Wohnwagen der Ausnahme SE zu", () => {
    const hobby = seedVehicle("hobby-excellent-495-ul-2023-c1");
    expect(hobby.registration).toBe("SE");
    expect(envkvMode(hobby.registration, hobby.condition)).toBe("exception");
  });
});
