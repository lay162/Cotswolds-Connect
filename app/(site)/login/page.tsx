import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { LoginForm } from "@/components/auth/login-form";
import { LocalDevAccountShortcuts } from "@/components/auth/local-dev-account-shortcuts";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { safeRedirectPath } from "@/lib/security/safe-redirect";

export const metadata = { title: "Sign in" };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { next: rawNext } = await searchParams;
  const next = safeRedirectPath(rawNext ?? "/");
  const showLocalDevAccounts = localDevAuthEnabled();

  return (
    <SectionShell
      title="Sign in"
      description={
        showLocalDevAccounts
          ? "Residents, business owners, and staff use role-based access. Sign out any time to switch test users in local development."
          : "Residents, business owners, and staff will sign in with secure accounts once authentication is connected for this site."
      }
    >
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1fr]">
        <LoginForm next={next} showLocalDevAccounts={showLocalDevAccounts} />
        {showLocalDevAccounts && <LocalDevAccountShortcuts next={next} />}
      </div>
      <p className="mt-8 text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/join" className="text-primary hover:underline">
          Join the community
        </Link>{" "}
        or{" "}
        <Link href="/for-businesses" className="text-primary hover:underline">
          list your business
        </Link>
        .
      </p>
    </SectionShell>
  );
}