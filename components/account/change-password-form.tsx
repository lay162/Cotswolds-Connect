"use client";

import { useActionState } from "react";
import {
  changePasswordAction,
  type ChangePasswordResult,
} from "@/app/actions/account";
import { FormFeedback } from "@/components/acquisition/form-feedback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState<ChangePasswordResult | null, FormData>(
    changePasswordAction,
    null,
  );

  return (
    <form action={action} className="space-y-4 rounded-2xl border bg-card p-6">
      <h2 className="font-heading text-lg font-semibold">Change password</h2>
      <p className="text-sm text-muted-foreground">
        Use at least 10 characters. Forgotten your password? See{" "}
        <a href="/forgot-password" className="font-medium text-primary underline underline-offset-2">
          password recovery
        </a>{" "}
        (email delivery not yet enabled).
      </p>
      <FormFeedback result={state} />
      <div className="space-y-2">
        <Label htmlFor="currentPassword">Current password</Label>
        <Input
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="newPassword">New password</Label>
        <Input
          id="newPassword"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm new password</Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={10}
        />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Update password"}
      </Button>
    </form>
  );
}