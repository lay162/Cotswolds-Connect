"use client";

import { useActionState } from "react";
import { signIn, type AuthResult } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const LOCAL_ACCOUNTS = [
  { email: "admin@demo.cotswoldsconnect.local", role: "Super admin" },
  { email: "moderator@demo.cotswoldsconnect.local", role: "Moderator" },
  { email: "resident@demo.cotswoldsconnect.local", role: "Resident" },
  { email: "business@demo.cotswoldsconnect.local", role: "Business owner" },
] as const;

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthResult | null, FormData>(
    signIn,
    null,
  );

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1fr]">
      <form action={action} className="space-y-4 rounded-2xl border bg-card p-6">
        <input type="hidden" name="next" value={next} />
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@example.com"
          />
        </div>
        {state && !state.ok && (
          <p className="text-sm text-destructive" role="alert">
            {state.message}
          </p>
        )}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Signing in…" : "Sign in"}
        </Button>
        <p className="text-xs text-muted-foreground">
          In local database mode, signing in sets a secure cookie for your user
          id — no password is required. Supabase Auth will replace this in
          production.
        </p>
      </form>

      <div className="rounded-2xl border bg-muted/30 p-6">
        <h2 className="font-heading text-lg font-semibold">Local development accounts</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          These seed users exist only when Supabase is not configured. Switch
          accounts by signing out and choosing another email — useful for
          testing admin, dashboard, and resident flows.
        </p>
        <ul className="mt-4 space-y-2">
          {LOCAL_ACCOUNTS.map((acc) => (
            <li key={acc.email}>
              <form action={action} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background px-3 py-2">
                <input type="hidden" name="next" value={next} />
                <input type="hidden" name="email" value={acc.email} />
                <div>
                  <p className="text-sm font-medium">{acc.role}</p>
                  <p className="text-xs text-muted-foreground font-mono">{acc.email}</p>
                </div>
                <Button type="submit" size="sm" variant="secondary" disabled={pending}>
                  Use account
                </Button>
              </form>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}