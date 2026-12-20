import { describe, expect, it } from "vitest";
import { buildEInvoiceXml, validateEInvoiceXml } from "@/lib/einvoice/xml";

describe("EN-16931 XML", () => {
  it("erzeugt Pflichtfelder und lehnt MINIMUM ab", () => {
    const xml = buildEInvoiceXml({
      invoiceNumber: "RE-100",
      issueDate: "2026-12-20",
      currency: "EUR",
      sellerName: "Caravamo GmbH",
      sellerVatId: "DE123456789",
      sellerStreet: "Markt 1",
      sellerCity: "Dresden",
      buyerName: "Händler AT",
      buyerVatId: "ATU12345678",
      buyerCountry: "AT",
      lineDescription: "Händlerabo Pro",
      netCents: 19900,
      vatCents: 0,
      grossCents: 19900,
      reverseCharge: true,
      format: "xrechnung",
    });
    expect(validateEInvoiceXml(xml).ok).toBe(true);
    expect(xml).toContain("RE-100");
    expect(xml).toContain("DE123456789");
    expect(validateEInvoiceXml(xml.replace("XRechnung", "MINIMUM")).ok).toBe(false);
  });
});
