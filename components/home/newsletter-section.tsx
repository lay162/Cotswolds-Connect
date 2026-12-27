"use client";

import { useActionState } from "react";
import { subscribeNewsletter, type NewsletterResult } from "@/app/actions/newsletter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export function NewsletterSection() {
  const [state, action, pending] = useActionState<NewsletterResult | null, FormData>(
    subscribeNewsletter,
    null,
  );

  return (
    <section className="mt-16 rounded-3xl border bg-card px-6 py-10 sm:px-10">
      <h2 className="font-heading text-2xl font-semibold">Cotswolds Connect newsletter</h2>
      <p className="mt-2 max-w-xl text-sm text-muted-foreground">
        Occasional updates on new features, founding membership, and local platform news.
        Unsubscribe any time.
      </p>
      <form action={action} className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-2">
          <Input name="email" type="email" placeholder="Email address" required />
          <label className="flex items-start gap-2 text-xs text-muted-foreground">
            <input type="checkbox" name="consent" className="mt-0.5 size-4 rounded border" />
            <span>
              I agree to receive emails per the{" "}
              <Link href="/legal/privacy" className="text-primary underline">
                privacy notice
              </Link>
              .
            </span>
          </label>
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Subscribing…" : "Subscribe"}
        </Button>
      </form>
      {state && (
        <p
          className={`mt-3 text-sm ${state.ok ? "text-primary" : "text-destructive"}`}
          role="status"
        >
          {state.message}
        </p>
      )}
    </section>
  );
}