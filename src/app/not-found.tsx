import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start gap-4 px-4 py-16 outline-none sm:px-6"
    >
      <h1 className="text-3xl font-semibold tracking-tight">
        Seite nicht gefunden
      </h1>
      <p className="text-muted-foreground">
        Die angeforderte Seite existiert nicht oder ist in dieser Umgebung
        geschützt.
      </p>
      <Button asChild>
        <Link href="/">Zur Startseite</Link>
      </Button>
    </main>
  );
}
