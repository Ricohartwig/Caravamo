import { saveCmsPage, saveRedirect, saveSeoPage } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { requireAdminSession } from "@/lib/admin/session";

export const instant = false;

export default async function AdminCmsPage() {
  const session = await requireAdminSession(["super_admin", "content_seo"]);
  const [{ data: pages }, { data: seo }, { data: redirects }] = await Promise.all([
    session.supabase.from("cms_pages").select("id, slug, title, status"),
    session.supabase.from("seo_landing_pages").select("id, slug, title, status"),
    session.supabase.from("redirects").select("id, from_path, to_path, status_code"),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">CMS und SEO</h1>
      <form action={saveCmsPage} className="grid gap-2">
        <input name="slug" placeholder="Slug" className="border-input h-11 rounded-lg border px-3" />
        <input name="title" placeholder="Titel" className="border-input h-11 rounded-lg border px-3" />
        <input name="author_name" placeholder="Autor" className="border-input h-11 rounded-lg border px-3" />
        <input name="reviewed_at" type="date" className="border-input h-11 rounded-lg border px-3" />
        <textarea name="body" placeholder="Markdown oder MDX" className="border-input min-h-28 rounded-lg border px-3 py-2" />
        <Button type="submit" variant="cta" className="h-11">Ratgeber speichern</Button>
      </form>
      <ul className="text-sm">{(pages ?? []).map((page) => <li key={page.id}>{page.slug} · {page.title}</li>)}</ul>
      <form action={saveSeoPage} className="grid gap-2">
        <input name="slug" placeholder="SEO-Slug" className="border-input h-11 rounded-lg border px-3" />
        <input name="title" placeholder="Meta-Titel" className="border-input h-11 rounded-lg border px-3" />
        <textarea name="body" placeholder="Text, FAQ-Schema und Meta" className="border-input min-h-24 rounded-lg border px-3 py-2" />
        <select name="index" className="border-input h-11 rounded-lg border px-3">
          <option value="index">index</option>
          <option value="noindex">noindex</option>
        </select>
        <Button type="submit" variant="outline" className="h-11">Landingpage speichern</Button>
      </form>
      <ul className="text-sm">{(seo ?? []).map((page) => <li key={page.id}>{page.slug} · {page.title}</li>)}</ul>
      <form action={saveRedirect} className="grid gap-2 sm:grid-cols-3">
        <input name="from_path" placeholder="/alt" className="border-input h-11 rounded-lg border px-3" />
        <input name="to_path" placeholder="/neu" className="border-input h-11 rounded-lg border px-3" />
        <select name="status_code" className="border-input h-11 rounded-lg border px-3">
          <option value="301">301</option>
          <option value="410">410</option>
        </select>
        <Button type="submit" variant="outline" className="h-11">Weiterleitung speichern</Button>
      </form>
      <ul className="text-sm">{(redirects ?? []).map((item) => <li key={item.id}>{item.status_code} {item.from_path} → {item.to_path}</li>)}</ul>
      <p className="text-sm">Sitemap- und GVA-Monitor: öffentliche Fahrzeugseiten bleiben bei Verkauf mit Status Verkauft erreichbar.</p>
    </div>
  );
}
