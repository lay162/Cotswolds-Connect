import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveBusinessProfileAction } from "@/app/actions/dashboard";
import { getBusinessById, listCategories } from "@/lib/repositories/businesses";
import { getCurrentUser } from "@/lib/platform/session";
import { isPubliclyVerified } from "@/lib/platform/business-ownership";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { cotswoldsTowns } from "@/lib/navigation";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Business dashboard" };

type DashboardPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function spParam(v: string | string[] | undefined): string {
  if (Array.isArray(v)) return v[0] ?? "";
  return v ?? "";
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const user = await getCurrentUser();
  const business = user?.businessId
    ? await getBusinessById(user.businessId)
    : null;
  const categories = await listCategories();
  const profileSaved = spParam((await searchParams).profileSaved) === "1";

  return (
    <SectionShell
      title="Business dashboard"
      description="Manage your public profile and review enquiries from local residents."
    >
      {profileSaved && (
        <p role="status" className="mb-4 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
          Profile saved. Changes are visible on your public listing.
        </p>
      )}
      <div className="mb-6 flex flex-wrap justify-between gap-4">
        <div className="flex flex-wrap gap-4 text-sm">
          <Link href="/dashboard/leads" className="text-primary hover:underline">
            Leads inbox
          </Link>
          <Link href="/dashboard/events" className="text-primary hover:underline">
            Events
          </Link>
          <Link href="/dashboard/offers" className="text-primary hover:underline">
            Offers
          </Link>
          <Link href="/dashboard/verification" className="text-primary hover:underline">
            Verification
          </Link>
          <Link href="/dashboard/messages" className="text-primary hover:underline">
            Messages
          </Link>
          <Link href="/dashboard/jobs" className="text-primary hover:underline">
            Jobs
          </Link>
          <Link href="/dashboard/reviews" className="text-primary hover:underline">
            Reviews
          </Link>
          <Link href="/dashboard/claims" className="text-primary hover:underline">
            Claims
          </Link>
          <Link href="/account" className="text-muted-foreground hover:underline">
            Account
          </Link>
        </div>
        <SignOutButton />
      </div>

      {!business ? (
        <div className="space-y-4 text-sm text-muted-foreground">
          <p>No business is linked to this account yet.</p>
          <p>
            <Link href="/for-businesses/recruit" className="text-primary hover:underline">
              Apply to join
            </Link>{" "}
            or{" "}
            <Link href="/business" className="text-primary hover:underline">
              claim an existing listing
            </Link>{" "}
            (open a profile → Claim this listing).
          </p>
        </div>
      ) : (
        <form
          action={saveBusinessProfileAction}
          className="max-w-2xl space-y-4 rounded-2xl border bg-card p-6"
        >
          <input type="hidden" name="slug" value={business.slug} />
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-heading text-lg font-semibold">{business.name}</p>
            {isPubliclyVerified(business) && <Badge>Verified member</Badge>}
            {business.verificationStatus === "pending" && (
              <Badge variant="secondary">Verification in progress</Badge>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="tagline">Tagline</Label>
            <Input id="tagline" name="tagline" defaultValue={business.tagline} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              rows={6}
              defaultValue={business.description}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" name="phone" defaultValue={business.phone ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" defaultValue={business.email ?? ""} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="website">Website</Label>
            <Input id="website" name="website" defaultValue={business.website ?? ""} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="addressLine">Address</Label>
              <Input id="addressLine" name="addressLine" defaultValue={business.addressLine ?? ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="postcode">Postcode</Label>
              <Input id="postcode" name="postcode" defaultValue={business.postcode ?? ""} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="openingHours">Opening hours</Label>
            <Input
              id="openingHours"
              name="openingHours"
              defaultValue={business.openingHours ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="primaryTownSlug">Primary settlement</Label>
            <select
              id="primaryTownSlug"
              name="primaryTownSlug"
              defaultValue={business.primaryTownSlug}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              {cotswoldsTowns.map((t) => (
                <option key={t.slug} value={t.slug}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="serviceTownSlugs">Service areas (slugs, comma-separated)</Label>
            <Textarea
              id="serviceTownSlugs"
              name="serviceTownSlugs"
              rows={2}
              defaultValue={business.serviceTownSlugs.join(", ")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="categorySlugs">Categories (slugs, comma-separated)</Label>
            <Textarea
              id="categorySlugs"
              name="categorySlugs"
              rows={2}
              defaultValue={business.categorySlugs.join(", ")}
              placeholder={categories.map((c) => c.slug).slice(0, 5).join(", ")}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="logoUrl">Logo URL</Label>
            <Input id="logoUrl" name="logoUrl" defaultValue={business.logoUrl ?? ""} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="coverUrl">Cover image URL</Label>
            <Input id="coverUrl" name="coverUrl" defaultValue={business.coverUrl ?? ""} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="galleryUrls">Gallery URLs (one per line)</Label>
            <Textarea
              id="galleryUrls"
              name="galleryUrls"
              rows={3}
              defaultValue={business.galleryUrls.join("\n")}
            />
          </div>
          <Button type="submit">Save profile</Button>
          <p className="text-xs text-muted-foreground">
            <Link href={`/business/${business.slug}`} className="text-primary underline">
              View public profile
            </Link>
            {!localDevAuthEnabled() ? null : !business.ownerUserId ? (
              <>
                {" · "}
                <Link
                  href={`/business/${business.slug}/claim`}
                  className="text-primary underline"
                >
                  Claim workflow
                </Link>
              </>
            ) : null}
          </p>
        </form>
      )}
    </SectionShell>
  );
}