import { assignMemberLocations, createDealerApiKey, inviteMember, removeMember, updateMemberRole } from "@/app/actions/dealer";
import { Button } from "@/components/ui/button";
import { requireDealerSession } from "@/lib/dealer/session";
import { orgRoleLabel } from "@/lib/konto/labels";

export const instant = false;

const ROLES = ["owner", "location_manager", "sales", "inventory", "accounting", "viewer"];

export default async function DealerTeamPage({ searchParams }: { searchParams: Promise<{ einladung?: string; schluessel?: string }> }) {
  const session = await requireDealerSession();
  if (!session.organization) return null;
  const params = await searchParams;
  const [{ data: members }, { data: locations }, { data: invites }] = await Promise.all([
    session.supabase.from("organization_members").select("id, user_id, role, location_ids").eq("organization_id", session.organization.id),
    session.supabase.from("locations").select("id, name").eq("organization_id", session.organization.id),
    session.supabase.from("organization_invitations").select("id, email, role, accepted_at").eq("organization_id", session.organization.id),
  ]);
  const memberIds = (members ?? []).map((member) => member.user_id);
  const { data: profiles } = memberIds.length
    ? await session.supabase.from("profiles").select("id, display_name").in("id", memberIds)
    : { data: [] };
  const names = new Map((profiles ?? []).map((profile) => [profile.id, profile.display_name]));

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Team und Rollen</h1>
      {params.einladung ? <p className="text-sm">Einladungslink: /haendler-einladung?token={params.einladung}</p> : null}
      {params.schluessel ? <p className="text-sm">API-Schlüssel einmalig: {params.schluessel}</p> : null}
      <p className="text-sm">Eine Organisation kann beliebig viele Nutzer aufnehmen.</p>
      <form action={inviteMember} className="flex flex-wrap gap-2">
        <input name="email" type="email" required placeholder="E-Mail" className="border-input h-11 rounded-lg border px-3" />
        <select name="role" className="border-input h-11 rounded-lg border px-3">
          {ROLES.map((role) => <option key={role} value={role}>{orgRoleLabel(role)}</option>)}
        </select>
        <Button type="submit" variant="cta" className="h-11">Einladen</Button>
      </form>
      <ul className="space-y-3">
        {(members ?? []).map((member) => (
          <li key={member.id} className="border-border space-y-2 rounded-xl border p-3">
            <p className="text-sm">{names.get(member.user_id) ?? "Mitglied"} · {orgRoleLabel(member.role)}</p>
            <form action={updateMemberRole} className="flex flex-wrap gap-2">
              <input type="hidden" name="id" value={member.id} />
              <select name="role" defaultValue={member.role} className="border-input h-11 rounded-lg border px-3">
                {ROLES.map((role) => <option key={role} value={role}>{orgRoleLabel(role)}</option>)}
              </select>
              <Button type="submit" variant="outline" className="h-11">Rolle ändern</Button>
            </form>
            <form action={assignMemberLocations} className="space-y-2">
              <input type="hidden" name="id" value={member.id} />
              {(locations ?? []).map((location) => (
                <label key={location.id} className="mr-3 text-sm">
                  <input type="checkbox" name="location_id" value={location.id} defaultChecked={member.location_ids.includes(location.id)} /> {location.name}
                </label>
              ))}
              <Button type="submit" variant="outline" className="h-11">Filialen zuordnen</Button>
            </form>
            <form action={removeMember}>
              <input type="hidden" name="id" value={member.id} />
              <Button type="submit" variant="outline" className="h-11">Entfernen</Button>
            </form>
          </li>
        ))}
      </ul>
      <ul className="text-sm">{(invites ?? []).map((invite) => <li key={invite.id}>{invite.email} · {orgRoleLabel(invite.role)} · {invite.accepted_at ? "angenommen" : "offen"}</li>)}</ul>
      <form action={createDealerApiKey} className="flex gap-2">
        <input name="name" placeholder="API-Schlüsselname" className="border-input h-11 rounded-lg border px-3" />
        <Button type="submit" variant="outline" className="h-11">API-Schlüssel erzeugen</Button>
      </form>
    </div>
  );
}
