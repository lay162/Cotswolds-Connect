"use client";

import { useActionState } from "react";
import { startMessageThreadAction } from "@/app/actions/messages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ActionStatus } from "@/components/forms/action-status";

const initial: { ok: boolean; message: string; fieldErrors?: Record<string, string[]> } | null =
  null;

export function MessageBusinessForm({
  businessId,
  businessName,
}: {
  businessId: string;
  businessName: string;
}) {
  const [state, action, pending] = useActionState(startMessageThreadAction, initial);

  return (
    <form action={action} className="mt-6 space-y-4 rounded-2xl border bg-card p-6">
      <div>
        <h3 className="font-heading text-lg font-semibold">Message {businessName}</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Start a private conversation with this business. They will see your message in their
          dashboard inbox.
        </p>
      </div>
      <input type="hidden" name="businessId" value={businessId} />
      <ActionStatus state={state} />
      <div className="space-y-2">
        <Label htmlFor="message-subject">Subject</Label>
        <Input
          id="message-subject"
          name="subject"
          required
          minLength={4}
          maxLength={160}
          placeholder="e.g. Question about your services"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="message-body">Message</Label>
        <Textarea
          id="message-body"
          name="body"
          required
          minLength={4}
          maxLength={4000}
          rows={4}
          placeholder="Write your message…"
        />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}