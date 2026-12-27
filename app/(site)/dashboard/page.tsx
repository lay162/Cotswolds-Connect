import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveBusinessProfileAction } from "@/app/actions/dashboard";
import { getBusinessById } from "@/lib/repositories/businesses";
import { getCurrentUser } from "@/lib/platform/session";

export const metadata = { title: "Business dashboard" };

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const business = user?.businessId
    ? await getBusinessById(user.businessId)
    : null;

  return (
    <SectionShell
      title="Business dashboard"
      description="Manage your public profile and review enquiries from local residents."
    >
      <div className="mb-6 flex flex-wrap justify-between gap-4">
        <div className="flex gap-4 text-sm">
          <Link href="/dashboard/leads" className="text-primary hover:underline">
            Leads inbox
          </Link>
          <Link href="/account" className="text-muted-foreground hover:underline">
            Account
          </Link>
        </div>
        <SignOutButton />
      </div>

      {!business ? (
        <p className="text-muted-foreground">
          No business is linked to this account. Contact support to claim a listing.
        </p>
      ) : (
        <form
          action={saveBusinessProfileAction}
          className="max-w-xl space-y-4 rounded-2xl border bg-card p-6"
        >
          <input type="hidden" name="slug" value={business.slug} />
          <p className="font-heading text-lg font-semibold">{business.name}</p>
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
          <div className="space-y-2">
            <Label htmlFor="openingHours">Opening hours</Label>
            <Input
              id="openingHours"
              name="openingHours"
              defaultValue={business.openingHours ?? ""}
            />
          </div>
          <Button type="submit">Save profile</Button>
          <p className="text-xs text-muted-foreground">
            <Link href={`/business/${business.slug}`} className="text-primary underline">
              View public profile
            </Link>
          </p>
        </form>
      )}

      <section className="mt-12 rounded-2xl border border-dashed p-6 text-sm text-muted-foreground">
        <h2 className="font-heading font-semibold text-foreground">Offers & events</h2>
        <p className="mt-2">
          Publishing offers and events from the dashboard will arrive with the Supabase
          integration. Admins can approve event submissions in the meantime.
        </p>
      </section>
    </SectionShell>
  );
}