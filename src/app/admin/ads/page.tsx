import { saveAdCampaign } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { requireAdminSession } from "@/lib/admin/session";

export const instant = false;

export default async function AdminAdsPage() {
  const session = await requireAdminSession(["super_admin", "content_seo"]);
  const { data: campaigns } = await session.supabase.from("ad_campaigns").select("id, name, status, impressions, clicks, targeting_params, starts_at, ends_at");

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">Media Hub</h1>
      <p className="text-sm">Banner haben 1614×480 px. Targeting-Metadaten folgen Art. 26 DSA.</p>
      <form action={saveAdCampaign} className="grid gap-2">
        <input name="name" placeholder="Kampagne" className="border-input h-11 rounded-lg border px-3" />
        <select name="format" className="border-input h-11 rounded-lg border px-3">
          <option value="banner">Banner 1614×480</option>
          <option value="native">Native Ad</option>
        </select>
        <input name="starts_at" type="date" className="border-input h-11 rounded-lg border px-3" />
        <input name="ends_at" type="date" className="border-input h-11 rounded-lg border px-3" />
        <input name="targeting" placeholder="Art.-26-DSA-Targeting" className="border-input h-11 rounded-lg border px-3" />
        <Button type="submit" variant="cta" className="h-11">Kampagne anlegen</Button>
      </form>
      <ul className="text-sm">
        {(campaigns ?? []).map((campaign) => (
          <li key={campaign.id}>{campaign.name} · {campaign.status} · {campaign.starts_at ?? "ohne Start"} bis {campaign.ends_at ?? "offen"} · Impressionen {campaign.impressions} · Klicks {campaign.clicks} · {JSON.stringify(campaign.targeting_params)}</li>
        ))}
      </ul>
    </div>
  );
}
