import { buildEInvoiceXml, validateEInvoiceXml, type EInvoiceDocument } from "@/lib/einvoice/xml";
import { getServerEnv } from "@/lib/env";

export type EInvoiceIssueResult = {
  xml: string;
  validatorStatus: "ok" | "failed";
  errors: string[];
  delivered: boolean;
};

export interface EInvoiceProvider {
  readonly name: string;
  issue(document: EInvoiceDocument): Promise<EInvoiceIssueResult>;
}

export class MockLocalXmlValidatorProvider implements EInvoiceProvider {
  readonly name = "mock-local";

  async issue(document: EInvoiceDocument): Promise<EInvoiceIssueResult> {
    const xml = buildEInvoiceXml(document);
    const validation = validateEInvoiceXml(xml);
    return {
      xml,
      validatorStatus: validation.ok ? "ok" : "failed",
      errors: validation.errors,
      delivered: false,
    };
  }
}

export class ExternalWebhookProvider implements EInvoiceProvider {
  readonly name = "external-webhook";

  async issue(document: EInvoiceDocument): Promise<EInvoiceIssueResult> {
    const env = getServerEnv();
    const local = new MockLocalXmlValidatorProvider();
    const prepared = await local.issue(document);
    if (!prepared.validatorStatus || prepared.validatorStatus === "failed") return prepared;
    if (!env.EINVOICE_WEBHOOK_URL) {
      return { ...prepared, validatorStatus: "failed", errors: ["EINVOICE_WEBHOOK_URL fehlt."] };
    }
    const response = await fetch(env.EINVOICE_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "content-type": "application/xml",
        ...(env.EINVOICE_WEBHOOK_SECRET ? { "x-einvoice-secret": env.EINVOICE_WEBHOOK_SECRET } : {}),
      },
      body: prepared.xml,
    });
    if (!response.ok) {
      return { xml: prepared.xml, validatorStatus: "failed", errors: [`E-Rechnungsdienst antwortete mit ${response.status}`], delivered: false };
    }
    return { ...prepared, delivered: true };
  }
}

export function getEInvoiceProvider(): EInvoiceProvider {
  const env = getServerEnv();
  if (env.EINVOICE_WEBHOOK_URL && env.NODE_ENV === "production") {
    return new ExternalWebhookProvider();
  }
  return new MockLocalXmlValidatorProvider();
}
