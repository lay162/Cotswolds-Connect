import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata = { title: "Password recovery" };

export default function ForgotPasswordPage() {
  return (
    <SectionShell
      title="Password recovery"
      description="Reset links require transactional email, which is not connected yet. You can still change your password while signed in."
    >
      <div className="mb-8 max-w-xl space-y-4 text-sm text-muted-foreground">
        <p>
          When email is approved for this platform, you will receive a secure one-time link to set
          a new password. Until then, requests are logged for support follow-up only —{" "}
          <strong>no automated reset link is sent</strong>.
        </p>
        <p>
          Already know your password?{" "}
          <Link href="/account" className="text-primary hover:underline">
            Change it in your account
          </Link>{" "}
          or{" "}
          <Link href="/login" className="text-primary hover:underline">
            sign in
          </Link>
          .
        </p>
      </div>
      <ForgotPasswordForm />
    </SectionShell>
  );
}