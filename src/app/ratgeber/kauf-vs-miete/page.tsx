import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AuthorBox } from "@/components/cms/author-box";
import { getPublishedGuide } from "@/lib/cms";

export default function KaufVsMietePage() {
  return (
    <Suspense fallback={<main id="main-content">Artikel wird geladen.</main>}>
      <Guide />
    </Suspense>
  );
}

async function Guide() {
  const guide = await getPublishedGuide("kauf-vs-miete");
  if (!guide) notFound();
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 outline-none">
      <h1 className="text-3xl font-semibold">{guide.title}</h1>
      <p className="mt-4 whitespace-pre-wrap">{guide.body}</p>
      <AuthorBox authorName={guide.author_name} reviewedAt={guide.reviewed_at} />
    </main>
  );
}
