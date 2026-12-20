"use client";

import { useState } from "react";
import { submitFeedback } from "@/app/actions/feedback";
import { Button } from "@/components/ui/button";

export function FeedbackWidget() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <div className="mt-4">
      <button
        type="button"
        className="text-muted-foreground text-sm underline"
        onClick={() => setOpen((value) => !value)}
      >
        Feedback
      </button>
      {open ? (
        <form
          className="mt-2 grid gap-2"
          action={async (formData) => {
            formData.set("path", window.location.pathname);
            const result = await submitFeedback(formData);
            setMessage(result.message);
          }}
        >
          <label className="text-sm" htmlFor="feedback-message">
            Kurzes Feedback
          </label>
          <textarea
            id="feedback-message"
            name="message"
            required
            minLength={8}
            className="border-input min-h-20 rounded-lg border px-3 py-2 text-sm"
          />
          <input type="hidden" name="path" value="/" />
          <Button type="submit" variant="outline" className="h-11 w-fit">
            Senden
          </Button>
          {message ? <p role="status" className="text-sm">{message}</p> : null}
        </form>
      ) : null}
    </div>
  );
}
