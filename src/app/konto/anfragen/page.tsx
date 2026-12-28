import { InquiryItem } from "@/components/account/inquiry-item";
import { getMyInquiries, requireAccount } from "@/lib/data/account";

export const metadata = { title: "Anfragen" };

export default async function Inquiries() {
  await requireAccount("/konto/anfragen");
  const all = await getMyInquiries();
  const open = all.filter((i) => i.status !== "archived"), archived = all.filter((i) => i.status === "archived");
  return (
    <>
      <h1 className="text-4xl">Anfragen</h1>
      {open.length === 0 ? <p className="mt-6 rounded-lg bg-muted px-6 py-10 text-center text-muted-foreground">Keine offenen Anfragen. Neue Nachrichten erscheinen hier, zusätzlich bekommst du eine E-Mail.</p> : <ul className="mt-3">{open.map((q) => <InquiryItem key={q.id} inquiry={q} />)}</ul>}
      {archived.length > 0 && <details className="mt-6"><summary className="font-medium underline underline-offset-4">Archiv ({archived.length})</summary><ul>{archived.map((q) => <InquiryItem key={q.id} inquiry={q} />)}</ul></details>}
    </>
  );
}
