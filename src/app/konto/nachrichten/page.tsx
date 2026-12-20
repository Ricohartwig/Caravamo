export const instant = false;

import { Suspense } from "react";
import Link from "next/link";
import { blockChatUser, reportConversation } from "@/app/actions/konto";
import { ChatThread } from "@/components/konto/chat-thread";
import { Button } from "@/components/ui/button";
import { requireKontoSession } from "@/lib/konto/session";
import { createPublicSupabaseClient } from "@/lib/supabase/public";

export default function KontoMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ thread?: string }>;
}) {
  return (
    <Suspense fallback={<p>Nachrichten werden geladen.</p>}>
      <KontoMessages searchParams={searchParams} />
    </Suspense>
  );
}

async function KontoMessages({
  searchParams,
}: {
  searchParams: Promise<{ thread?: string }>;
}) {
  const { supabase, userId } = await requireKontoSession();
  const { thread } = await searchParams;
  const { data: conversations } = await supabase
    .from("conversations")
    .select("id, vehicle_id, organization_id")
    .eq("buyer_user_id", userId)
    .order("updated_at", { ascending: false });
  const publicClient = createPublicSupabaseClient();
  const vehicleIds = (conversations ?? []).flatMap((row) => (row.vehicle_id ? [row.vehicle_id] : []));
  const vehicles = publicClient && vehicleIds.length
    ? (await publicClient.from("vehicles_public").select("id, title, slug").in("id", vehicleIds)).data ?? []
    : [];
  const titles = new Map(vehicles.map((vehicle) => [vehicle.id, vehicle.title]));
  const active = (conversations ?? []).find((row) => row.id === thread) ?? conversations?.[0] ?? null;
  const messages = active
    ? (await supabase.from("messages").select("id, sender_user_id, body, r2_attachment_key, read_at, created_at").eq("conversation_id", active.id).order("created_at")).data ?? []
    : [];
  const counterpart = messages.find((message) => message.sender_user_id && message.sender_user_id !== userId)?.sender_user_id ?? null;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Nachrichten</h1>
      <ul className="flex flex-wrap gap-2">
        {(conversations ?? []).map((conversation) => (
          <li key={conversation.id}>
            <Link className="underline" href={`/konto/nachrichten?thread=${conversation.id}`}>
              {conversation.vehicle_id ? titles.get(conversation.vehicle_id) ?? "Fahrzeug" : "Unterhaltung"}
            </Link>
          </li>
        ))}
      </ul>
      {active ? (
        <>
          <ChatThread conversationId={active.id} userId={userId} initial={messages} />
          {counterpart ? (
            <form action={blockChatUser}>
              <input type="hidden" name="blocked_user_id" value={counterpart} />
              <Button type="submit" variant="outline" className="h-11">Kontakt blockieren</Button>
            </form>
          ) : null}
          <form action={reportConversation} className="space-y-2">
            <input type="hidden" name="conversation_id" value={active.id} />
            <label className="block text-sm">Grund<input name="reason" className="border-input mt-1 h-11 w-full rounded-lg border px-3" defaultValue="DSA Art. 16" /></label>
            <label className="block text-sm">Sachverhalt<textarea name="details" className="border-input mt-1 min-h-20 w-full rounded-lg border px-3 py-2" /></label>
            <Button type="submit" variant="outline" className="h-11">Melden (DSA Art. 16)</Button>
          </form>
        </>
      ) : (
        <p>Noch keine Unterhaltungen.</p>
      )}
    </div>
  );
}
