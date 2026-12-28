import { SectionShell } from "@/components/layout/section-shell";
import { LinkButton } from "@/components/ui/link-button";
import { getCurrentUser } from "@/lib/platform/session";

const REASON_COPY: Record<string, { title: string; body: string }> = {
  admin: {
    title: "Admin access required",
    body: "Your account is signed in but does not have permission to open the administration area.",
  },
  verification_admin: {
    title: "Verification administration",
    body: "This verification dashboard is limited to super administrators and regional administrators.",
  },
  analytics: {
    title: "Analytics access",
    body: "Platform analytics are available to super administrators and regional administrators only.",
  },
  default: {
    title: "Access denied",
    body: "You are signed in, but this area is not available for your account role.",
  },
};

type Props = { searchParams: Promise<{ reason?: string }> };

export const metadata = { title: "Access denied" };

export default async function AccessDeniedPage({ searchParams }: Props) {
  const { reason } = await searchParams;
  const user = await getCurrentUser();
  const copy = REASON_COPY[reason ?? ""] ?? REASON_COPY.default;

  return (
    <SectionShell title={copy.title} description={copy.body}>
      {user && (
        <p className="text-sm text-muted-foreground">
          Signed in as <strong>{user.displayName}</strong> ({user.role.replace(/_/g, " ")}).
        </p>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        <LinkButton href="/">Back to home</LinkButton>
        {user?.role === "business_owner" && (
          <LinkButton href="/dashboard" variant="outline">
            Business dashboard
          </LinkButton>
        )}
        {user && user.role !== "business_owner" && (
          <LinkButton href="/account" variant="outline">
            Your account
          </LinkButton>
        )}
        {user &&
          (user.role === "super_admin" ||
            user.role === "regional_admin" ||
            user.role === "moderator") && (
            <LinkButton href="/admin" variant="outline">
              Admin hub
            </LinkButton>
          )}
      </div>
    </SectionShell>
  );
}