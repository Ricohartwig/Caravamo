import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function NotFound() {
  return <div className="container-page py-20 text-center"><h1 className="text-4xl">Diese Seite gibt es nicht mehr</h1><p className="mx-auto mt-3 max-w-md text-muted-foreground">Vielleicht ist das Fahrzeug schon verkauft. In der Suche findest du alles, was gerade online ist.</p><Button asChild className="mt-6"><Link href="/suche">Fahrzeuge ansehen</Link></Button></div>;
}
