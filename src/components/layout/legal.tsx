import { Notice } from "@/components/ui/badge";

/** Rechtstexte sind Entwürfe, bis LEGAL_APPROVED=1 gesetzt ist. */
export const Legal = ({ title, draft, children }: { title: string; draft?: boolean; children: React.ReactNode }) => (
  <div className="container-page py-9 lg:py-14"><div className="prose-legal"><h1 className="text-4xl">{title}</h1>{draft && process.env.LEGAL_APPROVED !== "1" && <Notice tone="warning" title="Entwurf" className="mt-5">Dieser Text ist noch nicht rechtlich geprüft.</Notice>}{children}</div></div>
);
