"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { markConversationRead, sendChatMessage } from "@/app/actions/konto";
import { Button } from "@/components/ui/button";

type ChatMessage = {
  id: string;
  sender_user_id: string | null;
  body: string | null;
  r2_attachment_key: string | null;
  read_at: string | null;
  created_at: string;
};

const QUICK = ["Ist die G 607 aktuell?", "Reales Leergewicht auf Waage?"];

export function ChatThread({
  conversationId,
  userId,
  initial,
}: {
  conversationId: string;
  userId: string;
  initial: ChatMessage[];
}) {
  const [messages, setMessages] = useState(initial);

  useEffect(() => {
    void markConversationRead(conversationId);
    const supabase = createClient();
    const channel = supabase
      .channel(`conversation:${conversationId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        (payload) => {
          const row = payload.new as ChatMessage;
          setMessages((current) => (current.some((item) => item.id === row.id) ? current : [...current, row]));
        },
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [conversationId]);

  return (
    <div className="space-y-4">
      <p className="border-border rounded-lg border bg-amber-50 p-3 text-sm">
        Warnsignal: Niemals vorab überweisen ohne Besichtigung vor Ort.
      </p>
      <ol className="space-y-2">
        {messages.map((message) => (
          <li key={message.id} className="border-border rounded-lg border p-3 text-sm">
            <p>{message.body}</p>
            {message.r2_attachment_key ? (
              <a className="underline" href={`/api/documents/${message.id}/download?kind=message`}>
                Anhang öffnen
              </a>
            ) : null}
            <p className="text-muted-foreground mt-1">
              {message.sender_user_id === userId ? "Gesendet" : "Empfangen"}
              {message.read_at ? " · gelesen" : " · ungelesen"}
            </p>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        {QUICK.map((question) => (
          <form key={question} action={sendChatMessage}>
            <input type="hidden" name="conversation_id" value={conversationId} />
            <input type="hidden" name="body" value={question} />
            <Button type="submit" variant="outline" className="h-11">{question}</Button>
          </form>
        ))}
      </div>
      <form action={sendChatMessage} className="space-y-2">
        <input type="hidden" name="conversation_id" value={conversationId} />
        <label className="block text-sm">
          Nachricht
          <textarea name="body" required className="border-input mt-1 min-h-24 w-full rounded-lg border px-3 py-2" />
        </label>
        <Button type="submit" variant="cta" className="h-11">Senden</Button>
      </form>
      <form action="/api/documents/upload" method="post" encType="multipart/form-data" className="space-y-2">
        <input type="hidden" name="scope" value="chat" />
        <input type="hidden" name="conversationId" value={conversationId} />
        <label className="block text-sm">
          Foto oder PDF, zum Beispiel Fahrzeugschein
          <input className="mt-1 block" type="file" name="file" accept="application/pdf,image/jpeg,image/png,image/webp" required />
        </label>
        <Button type="submit" variant="outline" className="h-11">In den privaten Tresor laden</Button>
      </form>
    </div>
  );
}
