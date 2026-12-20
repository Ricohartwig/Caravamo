export type EInvoiceFormat = "xrechnung" | "zugferd_2_0_1" | "zugferd_en16931";

export type EInvoiceDocument = {
  invoiceNumber: string;
  issueDate: string;
  currency: "EUR";
  sellerName: string;
  sellerVatId: string;
  sellerStreet: string;
  sellerCity: string;
  buyerName: string;
  buyerVatId: string;
  buyerCountry: string;
  lineDescription: string;
  netCents: number;
  vatCents: number;
  grossCents: number;
  reverseCharge: boolean;
  format: EInvoiceFormat;
};

const FORBIDDEN_PROFILES = ["MINIMUM", "BASIC-WL", "BASIC WL"];

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function euro(cents: number) {
  return (cents / 100).toFixed(2);
}

export function profileFor(format: EInvoiceFormat) {
  if (format === "xrechnung") return "XRechnung";
  if (format === "zugferd_en16931") return "ZUGFeRD-EN16931";
  return "ZUGFeRD-2.0.1";
}

export function buildEInvoiceXml(doc: EInvoiceDocument): string {
  const profile = profileFor(doc.format);
  if (FORBIDDEN_PROFILES.some((item) => profile.includes(item))) {
    throw new Error("ZUGFeRD MINIMUM und BASIC-WL sind nicht zulässig.");
  }
  const taxNote = doc.reverseCharge
    ? "Steuerschuldnerschaft des Leistungsempfängers"
    : "Umsatzsteuer ausgewiesen";

  return `<?xml version="1.0" encoding="UTF-8"?>
<rsm:CrossIndustryInvoice xmlns:rsm="urn:un:unece:uncefact:data:standard:CrossIndustryInvoice:100" profile="${profile}">
  <rsm:ExchangedDocument>
    <ram:ID>${escapeXml(doc.invoiceNumber)}</ram:ID>
    <ram:IssueDateTime>${escapeXml(doc.issueDate)}</ram:IssueDateTime>
    <ram:TypeCode>380</ram:TypeCode>
  </rsm:ExchangedDocument>
  <rsm:SupplyChainTradeTransaction>
    <ram:SellerTradeParty>
      <ram:Name>${escapeXml(doc.sellerName)}</ram:Name>
      <ram:SpecifiedTaxRegistration>${escapeXml(doc.sellerVatId)}</ram:SpecifiedTaxRegistration>
      <ram:PostalTradeAddress>
        <ram:LineOne>${escapeXml(doc.sellerStreet)}</ram:LineOne>
        <ram:CityName>${escapeXml(doc.sellerCity)}</ram:CityName>
        <ram:CountryID>DE</ram:CountryID>
      </ram:PostalTradeAddress>
    </ram:SellerTradeParty>
    <ram:BuyerTradeParty>
      <ram:Name>${escapeXml(doc.buyerName)}</ram:Name>
      <ram:SpecifiedTaxRegistration>${escapeXml(doc.buyerVatId)}</ram:SpecifiedTaxRegistration>
      <ram:CountryID>${escapeXml(doc.buyerCountry)}</ram:CountryID>
    </ram:BuyerTradeParty>
    <ram:IncludedSupplyChainTradeLineItem>
      <ram:SpecifiedTradeProduct>${escapeXml(doc.lineDescription)}</ram:SpecifiedTradeProduct>
    </ram:IncludedSupplyChainTradeLineItem>
    <ram:ApplicableHeaderTradeSettlement>
      <ram:InvoiceCurrencyCode>${doc.currency}</ram:InvoiceCurrencyCode>
      <ram:TaxBasisTotalAmount>${euro(doc.netCents)}</ram:TaxBasisTotalAmount>
      <ram:TaxTotalAmount>${euro(doc.vatCents)}</ram:TaxTotalAmount>
      <ram:GrandTotalAmount>${euro(doc.grossCents)}</ram:GrandTotalAmount>
      <ram:DuePayableAmount>${euro(doc.grossCents)}</ram:DuePayableAmount>
      <ram:TaxExemptionReason>${escapeXml(taxNote)}</ram:TaxExemptionReason>
    </ram:ApplicableHeaderTradeSettlement>
  </rsm:SupplyChainTradeTransaction>
</rsm:CrossIndustryInvoice>
`;
}

export function validateEInvoiceXml(xml: string): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  const required = [
    "profile=",
    "<ram:ID>",
    "<ram:IssueDateTime>",
    "<ram:Name>",
    "<ram:SpecifiedTaxRegistration>",
    "<ram:InvoiceCurrencyCode>",
    "<ram:TaxBasisTotalAmount>",
    "<ram:TaxTotalAmount>",
    "<ram:GrandTotalAmount>",
    "<ram:DuePayableAmount>",
    "<ram:LineOne>",
    "<ram:CityName>",
    "<ram:SpecifiedTradeProduct>",
    "<ram:TypeCode>380</ram:TypeCode>",
  ];
  for (const token of required) {
    if (!xml.includes(token)) errors.push(`Pflichtfeld fehlt: ${token}`);
  }
  if (/MINIMUM|BASIC-WL|BASIC WL/i.test(xml)) {
    errors.push("Profil MINIMUM oder BASIC-WL ist nicht EN-16931-fähig.");
  }
  if (!/XRechnung|ZUGFeRD-2\.0\.1|ZUGFeRD-EN16931/.test(xml)) {
    errors.push("Profil muss XRechnung oder ZUGFeRD ab 2.0.1 sein.");
  }
  return { ok: errors.length === 0, errors };
}
