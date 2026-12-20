import Link from "next/link";

export default function RatgeberPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 outline-none sm:px-6"
    >
      <h1 className="text-3xl font-semibold">Ratgeber</h1>
      <ul className="mt-6 space-y-3">
        <li>
          <Link href="/ratgeber/425-tonnen" className="text-primary underline">
            4,25-t-EU-Richtlinie
          </Link>
        </li>
        <li>
          <Link href="/ratgeber/g-607" className="text-primary underline">
            G 607
          </Link>
        </li>
        <li>
          <Link
            href="/ratgeber/kauf-vs-miete"
            className="text-primary underline"
          >
            Kauf vs. Miete
          </Link>
        </li>
      </ul>
    </main>
  );
}
