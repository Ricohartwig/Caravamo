import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("Startseite lädt ohne Auth-Session und zeigt gleichwertige Cookie-Wahl", async ({ page, context }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const cookies = await context.cookies();
  expect(cookies.some((cookie) => cookie.name.includes("auth-token"))).toBe(false);

  const reject = page.getByRole("button", { name: "Ablehnen" });
  const accept = page.getByRole("button", { name: "Akzeptieren" });
  await expect(reject).toBeVisible();
  await expect(accept).toBeVisible();
  const rejectBox = await reject.boundingBox();
  const acceptBox = await accept.boundingBox();
  expect(rejectBox?.height).toBe(acceptBox?.height);
  expect(rejectBox?.width).toBeGreaterThan(80);
  expect(acceptBox?.width).toBeGreaterThan(80);
});

test("SRP blendet Motorfilter beim Wechsel auf Wohnwagen aus", async ({ page }) => {
  await page.goto("/suche?category=motorhome");
  await page.locator("details").filter({ hasText: "Kilometer bis" }).locator("summary").click();
  await expect(page.getByLabel("Kilometer bis")).toBeVisible();
  await page.locator("details").filter({ hasText: "Leistung ab PS" }).locator("summary").click();
  await expect(page.getByLabel("Leistung ab PS")).toBeVisible();
  await page.getByLabel("Hauptkategorie").selectOption("caravan");
  await expect(page.getByLabel("Kilometer bis")).toHaveCount(0);
  await expect(page.getByLabel("Leistung ab PS")).toHaveCount(0);
  await page.locator("details").filter({ hasText: "Umlaufmaß ab cm" }).locator("summary").click();
  await expect(page.getByLabel("Umlaufmaß ab cm")).toBeVisible();
  await page.getByRole("button", { name: /Treffer anzeigen/ }).click();
  await expect(page).toHaveURL(/category=caravan/);
  await expect(page.getByText("100 km/h").first()).toBeVisible();
});

test("VDP zeigt Zuladungsrechner und JSON-LD, verkauft bleibt erreichbar", async ({ page }) => {
  await page.goto("/fahrzeug/poessl-roadcamp-r540-2024-1");
  await expect(page.getByText("Zuladung und Führerschein")).toBeVisible();
  const jsonLd = page.locator('script[type="application/ld+json"]');
  await expect(jsonLd.first()).toBeAttached();
  const payload = await jsonLd.first().textContent();
  expect(payload).toContain("schema.org");

  const sold = await page.goto("/fahrzeug/hymer-free-540-2021-5");
  expect(sold?.status()).toBe(200);
  await expect(page.getByRole("button", { name: "Verkauft" })).toBeDisabled();
});

test("DSA-Meldeformular erzeugt ein Ticket", async ({ page }) => {
  await page.goto("/melden");
  await page.getByLabel("Grund").fill("Unzulässiger Inhalt");
  await page.getByLabel("E-Mail für Rückfragen").fill("meldung@example.com");
  await page.getByLabel("Beschreibung").fill("Bitte diesen Testinhalt nach DSA Art. 16 prüfen.");
  await page.getByRole("button", { name: "Meldung senden" }).click();
  await expect(page.getByRole("status")).toContainText("Meldung ist eingegangen");
});

for (const path of ["/", "/suche", "/fahrzeug/poessl-roadcamp-r540-2024-1"]) {
  test(`axe WCAG 2.1 AA ohne kritische Verstöße auf ${path}`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    const critical = results.violations.filter((violation) => violation.impact === "critical");
    expect(critical, JSON.stringify(critical, null, 2)).toEqual([]);
  });
}
