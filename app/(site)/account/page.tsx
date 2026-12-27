import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionShell } from "@/components/layout/section-shell";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { formatTownLabel } from "@/lib/format/town";
import { getCurrentUser } from "@/lib/platform/session";

export const metadata = { title: "Your account" };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");

  return (
    <SectionShell
      title="Your account"
      description="Profile details for your Cotswolds Connect session."
    >
      <div className="max-w-lg space-y-4 rounded-2xl border bg-card p-6 text-sm">
        <p>
          <span className="text-muted-foreground">Name:</span> {user.displayName}
        </p>
        <p>
          <span className="text-muted-foreground">Email:</span> {user.email}
        </p>
        <p>
          <span className="text-muted-foreground">Role:</span> {user.role.replace("_", " ")}
        </p>
        {user.homeTownSlug && (
          <p>
            <span className="text-muted-foreground">Home town:</span>{" "}
            {formatTownLabel(user.homeTownSlug)}
          </p>
        )}
        {user.interests?.length ? (
          <p>
            <span className="text-muted-foreground">Interests:</span>{" "}
            {user.interests.join(", ")}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-4 pt-4">
          {user.role === "business_owner" && (
            <Link href="/dashboard" className="text-primary hover:underline">
              Business dashboard
            </Link>
          )}
          {user.role === "super_admin" && (
            <Link href="/admin" className="text-primary hover:underline">
              Admin
            </Link>
          )}
          <SignOutButton />
        </div>
        <p className="text-xs text-muted-foreground pt-2">
          Sign out and use another local development email on the sign-in page to switch
          roles.
        </p>
      </div>
    </SectionShell>
  );
}