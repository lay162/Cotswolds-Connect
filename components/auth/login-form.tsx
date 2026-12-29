"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, type AuthResult } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm({
  next,
  showLocalDevAccounts,
}: {
  next: string;
  showLocalDevAccounts: boolean;
}) {
  const [state, action, pending] = useActionState<AuthResult | null, FormData>(
    signIn,
    null,
  );

  return (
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
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
        <p className="text-right text-xs">
          <Link href="/forgot-password" className="font-medium text-primary underline underline-offset-2">
            Forgot password?
          </Link>
        </p>
      </div>
      {state && !state.ok && (
        <p className="text-sm text-destructive" role="alert">
          {state.message}
        </p>
      )}
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Signing in…" : "Sign in"}
      </Button>
      {showLocalDevAccounts ? (
        <p className="text-xs text-muted-foreground">
          New here?{" "}
          <a href="/join" className="text-primary underline">
            Register as a resident
          </a>
          . Demo seed accounts use the password documented in the README.
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          Account sign-in will be available once authentication is connected for
          this environment.
        </p>
      )}
    </form>
  );
}