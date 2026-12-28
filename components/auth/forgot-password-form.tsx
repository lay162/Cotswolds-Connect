"use client";

import { useActionState } from "react";
import {
  requestPasswordResetAction,
  type ForgotPasswordResult,
} from "@/app/actions/auth";
import { FormFeedback } from "@/components/acquisition/form-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<ForgotPasswordResult | null, FormData>(
    requestPasswordResetAction,
    null,
  );

  return (
    <form action={action} className="max-w-md space-y-4 rounded-2xl border bg-card p-6">
      <FormFeedback result={state} />
      <div className="space-y-2">
        <Label htmlFor="email">Account email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Recording…" : "Request reset instructions"}
      </Button>
    </form>
  );
}