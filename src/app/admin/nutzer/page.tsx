import { closeGdprRequest, moderateReview, setPlatformRole, setUserBlocked } from "@/app/actions/admin";
import { Button } from "@/components/ui/button";
import { requireAdminSession } from "@/lib/admin/session";
import { minutesSince } from "@/lib/dealer/metrics";

export const instant = false;

export default async function AdminUsersPage() {
  const session = await requireAdminSession(["super_admin", "support", "moderator"]);
  const [{ data: profiles }, { data: reviews }, { data: requests }] = await Promise.all([
    session.supabase.from("profiles").select("id, display_name, platform_role").limit(40),
    session.supabase.from("reviews").select("id, rating, comment, status, lead_id").limit(20),
    session.supabase.from("gdpr_requests").select("id, request_type, status, created_at").order("created_at"),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Nutzer, Bewertungen und DSGVO</h1>
      <ul className="space-y-2 text-sm">
        {(profiles ?? []).map((profile) => (
          <li key={profile.id} className="border-border rounded-xl border p-3">
            <p>{profile.display_name ?? profile.id} · {profile.platform_role ?? "Nutzer"}</p>
            <form action={setPlatformRole} className="mt-2 flex gap-2">
              <input type="hidden" name="user_id" value={profile.id} />
              <select name="role" className="border-input h-11 rounded-lg border px-3">
                {["super_admin", "moderator", "finance", "support", "content_seo"].map((role) => <option key={role}>{role}</option>)}
              </select>
              <Button type="submit" variant="outline" className="h-11">Rolle setzen</Button>
            </form>
            <form action={setUserBlocked} className="mt-2">
              <input type="hidden" name="user_id" value={profile.id} />
              <Button type="submit" variant="outline" className="h-11">Sperren</Button>
            </form>
          </li>
        ))}
      </ul>
      <section>
        <h2 className="text-xl font-semibold">Bewertungen</h2>
        {(reviews ?? []).map((review) => (
          <form key={review.id} action={moderateReview} className="mt-2 flex flex-wrap gap-2 text-sm">
            <input type="hidden" name="id" value={review.id} />
            <span>{review.rating} · Lead {review.lead_id} · {review.comment}</span>
            <Button name="status" value="published" variant="outline" className="h-11">Freigeben</Button>
            <Button name="status" value="rejected" variant="outline" className="h-11">Ablehnen</Button>
          </form>
        ))}
      </section>
      <section>
        <h2 className="text-xl font-semibold">DSGVO-Workbench</h2>
        {(requests ?? []).map((request) => {
          const ageDays = Math.round(minutesSince(request.created_at) / 1440);
          return (
            <form key={request.id} action={closeGdprRequest} className="mt-2 flex gap-2 text-sm">
              <input type="hidden" name="id" value={request.id} />
              <span>{request.request_type} · {request.status} · {ageDays} Tage · Frist 30 Tage</span>
              <Button type="submit" variant="outline" className="h-11">Abschließen</Button>
            </form>
          );
        })}
      </section>
    </div>
  );
}
