import { Suspense } from "react";
import Link from "next/link";
import { getPublishedGuides } from "@/lib/cms";

export default function RatgeberPage() {
  return (
    <Suspense fallback={<main id="main-content">Ratgeber wird geladen.</main>}>
      <RatgeberContent />
    </Suspense>
  );
}

async function RatgeberContent() {
  const guides = await getPublishedGuides();
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 outline-none sm:px-6">
      <h1 className="text-3xl font-semibold">Ratgeber</h1>
      <ul className="mt-6 space-y-3">
        {guides.map((guide) => (
          <li key={guide.slug}>
            <Link href={`/ratgeber/${guide.slug}`} className="text-primary underline">
              {guide.title}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
