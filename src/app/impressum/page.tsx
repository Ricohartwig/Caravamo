import type { Metadata } from "next";
import { Legal } from "@/components/layout/legal";
import { Notice } from "@/components/ui/badge";
import { operatorComplete, site } from "@/config/site";
export const metadata: Metadata = { title: "Impressum", description: "Anbieterkennzeichnung und Kontakt von Caravamo.", alternates: { canonical: "/impressum" } };
export default function Page() {
  const o = site.operator;
  return <Legal title="Impressum" draft>
    {!operatorComplete ? <Notice tone="warning" title="Angaben fehlen noch" className="mt-6">Der Betreiber ergänzt hier vor dem Start Name, Anschrift, E-Mail und Telefon.</Notice> : <>
      <h2>Angaben zum Anbieter</h2><p>{o.name}<br />{o.street}<br />{o.city}{o.country && <><br />{o.country}</>}</p>
      {o.representative && <p>Vertreten durch: {o.representative}</p>}
      <h2>Kontakt</h2><p>Telefon: {o.phone}<br />E-Mail: <a href={`mailto:${o.email}`}>{o.email}</a></p>
      {o.register && <><h2>Register</h2><p>{o.register}</p></>}{o.vatId && <><h2>Umsatzsteuer-ID</h2><p>{o.vatId}</p></>}
    </>}
    <h2>Rechtswidrige Inhalte melden</h2><p>Bei jedem Fahrzeug findest du den Link „Inserat melden“. {operatorComplete && <>Du kannst uns auch direkt an {o.email} schreiben. Das ist zugleich die Kontaktstelle nach dem Digital Services Act, auf Deutsch und Englisch.</>}</p>
    <h2>Verbraucherstreitbeilegung</h2><p>Wir nehmen nicht an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teil und sind dazu nicht verpflichtet.</p>
    <h2>Bildnachweis</h2><p>Fahrzeugbilder stammen von den jeweiligen Anbietern. Postleitzahlen: GeoNames, CC BY 4.0.</p>
  </Legal>;
}
