import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionShell } from "@/components/layout/section-shell";
import { AccountProfileForm } from "@/components/account/account-profile-form";
import { ChangePasswordForm } from "@/components/account/change-password-form";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { formatTownLabel } from "@/lib/format/town";
import { listInterestTopics, listTowns } from "@/lib/data/catalog";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { AccountNoticeBanner } from "@/components/account/account-notice-banner";

export const metadata = { title: "Your account" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function noticeParam(v: string | string[] | undefined): string {
  if (Array.isArray(v)) return v[0] ?? "";
  return v ?? "";
}

export default async function AccountPage({ searchParams }: Props) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  const notice = noticeParam((await searchParams).notice);

  const [towns, interests] = await Promise.all([listTowns(), listInterestTopics()]);
  const homeTown = towns.find((t) => t.slug === user.homeTownSlug);

  return (
    <SectionShell
      title="Your account"
      description="Profile, messages, and notifications for your Cotswolds Connect membership."
    >
      <AccountNoticeBanner code={notice} />
      <nav className="flex flex-wrap gap-4 text-sm border-b pb-4">
        <Link href="/business" className="text-primary hover:underline">
          Business directory
        </Link>
        <Link href="/community" className="text-muted-foreground hover:underline">
          Community
        </Link>
        <Link href="/news" className="text-muted-foreground hover:underline">
          News
        </Link>
        <Link href="/account/messages" className="text-muted-foreground hover:underline">
          Messages
        </Link>
        <Link href="/account/enquiries" className="text-muted-foreground hover:underline">
          Enquiries
        </Link>
        {localDevAuthEnabled() && (
          <Link href="/account/notifications" className="text-muted-foreground hover:underline">
            Notifications
          </Link>
        )}
        {user.role === "business_owner" && user.businessId && (
          <Link href="/dashboard" className="text-muted-foreground hover:underline">
            Business dashboard
          </Link>
        )}
        {(user.role === "super_admin" || user.role === "regional_admin") && (
          <Link href="/admin" className="text-muted-foreground hover:underline">
            Admin
          </Link>
        )}
      </nav>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1fr]">
        <div className="max-w-lg space-y-4 rounded-2xl border bg-card p-6 text-sm">
          <h2 className="font-heading text-lg font-semibold">Signed in as</h2>
          <p>
            <span className="text-muted-foreground">Name:</span> {user.displayName}
          </p>
          <p>
            <span className="text-muted-foreground">Email:</span> {user.email}
          </p>
          <p>
            <span className="text-muted-foreground">Role:</span>{" "}
            {user.role.replace(/_/g, " ")}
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
          <div className="pt-4">
            <SignOutButton />
          </div>
        </div>

        <div className="space-y-8">
          {localDevAuthEnabled() && user.role === "resident" ? (
            <AccountProfileForm
              displayName={user.displayName}
              townId={homeTown?.id ?? ""}
              towns={towns.map((t) => ({
                id: t.id,
                name: t.name,
                countyName: t.countyName,
              }))}
              interests={interests}
              selectedInterests={user.interests ?? []}
            />
          ) : (
            user.role !== "resident" &&
            localDevAuthEnabled() && (
              <p className="text-sm text-muted-foreground">
                Resident profile fields are only editable for resident accounts. Business and staff
                accounts can update password below.
              </p>
            )
          )}
          {localDevAuthEnabled() && <ChangePasswordForm />}
        </div>
      </div>
    </SectionShell>
  );
}