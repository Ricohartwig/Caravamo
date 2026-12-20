import { getEInvoiceProvider } from "@/lib/einvoice/provider";
import type { EInvoiceDocument } from "@/lib/einvoice/xml";
import { putPrivateObject } from "@/lib/r2";
import { buildSimplePdf } from "@/lib/vdp/pdf";
import type { createServiceSupabaseClient } from "@/lib/supabase/admin";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

type Db = SupabaseClient<Database> | NonNullable<ReturnType<typeof createServiceSupabaseClient>>;

export async function archiveEInvoice(
  supabase: Db,
  input: {
    organizationId: string;
    invoiceId: string;
    document: EInvoiceDocument;
  },
) {
  const { data: existing } = await supabase.from("e_invoices").select("id, status").eq("invoice_id", input.invoiceId).maybeSingle();
  let eInvoiceId = existing?.id;
  if (!eInvoiceId) {
    const { data } = await supabase
      .from("e_invoices")
      .insert({
        organization_id: input.organizationId,
        invoice_id: input.invoiceId,
        status: "created",
        format: input.document.format,
      })
      .select("id")
      .single();
    eInvoiceId = data?.id;
  }
  if (!eInvoiceId) return null;

  const issued = await getEInvoiceProvider().issue(input.document);
  const xmlKey = `einvoices/${input.invoiceId}.xml`;
  const pdfKey = `einvoices/${input.invoiceId}.pdf`;
  let archived = false;
  if (issued.validatorStatus === "ok") {
    try {
      await putPrivateObject({ key: xmlKey, body: Buffer.from(issued.xml), contentType: "application/xml" });
      await putPrivateObject({
        key: pdfKey,
        body: Buffer.from(buildSimplePdf(`E-Rechnung ${input.document.invoiceNumber}`, ["Lesehilfe zur EN-16931-Rechnung", input.document.buyerName])),
        contentType: "application/pdf",
      });
      archived = true;
    } catch {
      archived = false;
    }
  }

  const status = issued.validatorStatus !== "ok" ? "failed" : archived ? "gobd_archived" : issued.delivered ? "sent" : "xml_validated";
  await supabase
    .from("e_invoices")
    .update({
      status,
      format: input.document.format,
      xml_r2_private_key: issued.validatorStatus === "ok" ? xmlKey : null,
      pdf_r2_private_key: archived ? pdfKey : null,
      validator_status: issued.validatorStatus,
      gobd_locked_at: archived ? new Date().toISOString() : null,
    })
    .eq("id", eInvoiceId);

  return { id: eInvoiceId, status, errors: issued.errors };
}
