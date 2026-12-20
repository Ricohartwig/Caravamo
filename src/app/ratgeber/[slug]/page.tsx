import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthorBox } from "@/components/cms/author-box";
import { getPublishedGuide } from "@/lib/cms";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = await getPublishedGuide(slug);
  return {
    title: guide?.title ?? "Ratgeber",
    alternates: { canonical: `/ratgeber/${slug}` },
  };
}

export default function GuidePage({ params }: PageProps) {
  return (
    <Suspense fallback={<main id="main-content">Artikel wird geladen.</main>}>
      <GuideContent params={params} />
    </Suspense>
  );
}

async function GuideContent({ params }: PageProps) {
  const { slug } = await params;
  const guide = await getPublishedGuide(slug);
  if (!guide) notFound();
  return (
    <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 outline-none">
      <h1 className="text-3xl font-semibold">{guide.title}</h1>
      <p className="mt-4 whitespace-pre-wrap">{guide.body}</p>
      <AuthorBox authorName={guide.author_name} reviewedAt={guide.reviewed_at} />
    </main>
  );
}
