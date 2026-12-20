import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const repoRoot = path.resolve(__dirname, "../..");

function read(relativePath: string): string {
  return readFileSync(path.join(repoRoot, relativePath), "utf8");
}

describe("Architektur-Guards", () => {
  it("hält Vercel Image Optimization aus", () => {
    expect(read("next.config.ts")).toMatch(/unoptimized:\s*true/);
  });

  it("verwendet kein Supabase Storage", () => {
    const files = [
      "src/lib/r2.ts",
      "src/app/api/media/upload/route.ts",
      "src/app/api/documents/upload/route.ts",
      "src/app/api/documents/[id]/download/route.ts",
      "src/components/media/media-uploader.tsx",
      "src/components/media/vehicle-image.tsx",
    ];
    for (const file of files) {
      expect(read(file)).not.toMatch(/supabase\.storage|storage\.from\(/);
    }
  });

  it("erzeugt keine anonymen Auth-Sessions", () => {
    expect(read("src/lib/supabase/proxy.ts")).not.toMatch(/signInAnonymously/);
    expect(read("src/lib/auth.ts")).not.toMatch(/signInAnonymously/);
    expect(read("src/proxy.ts")).not.toMatch(/signInAnonymously/);
  });
});
