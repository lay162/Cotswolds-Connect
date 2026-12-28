import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ClaimListingForm } from "@/components/business/claim-listing-form";
import { SectionShell } from "@/components/layout/section-shell";
import { getBusinessBySlug } from "@/lib/repositories/businesses";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const business = await getBusinessBySlug(slug);
  return { title: business ? `Claim ${business.name}` : "Claim listing" };
}

export default async function ClaimBusinessPage({ params }: Props) {
  const { slug } = await params;
  const business = await getBusinessBySlug(slug);
  if (!business) notFound();

  if (!localDevAuthEnabled()) {
    return (
      <SectionShell title="Claim listing" description="Ownership claims require sign-in.">
        <p className="text-sm text-muted-foreground">
          This feature is available in local development after we connect production authentication.
        </p>
        <Link href={`/business/${slug}`} className="mt-4 inline-block text-sm text-primary hover:underline">
          ← Back to profile
        </Link>
      </SectionShell>
    );
  }

  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=/business/${slug}/claim`);

  if (business.ownerUserId) {
    return (
      <SectionShell title="Listing claimed" description="This profile already has an owner.">
        <p className="text-sm text-muted-foreground">
          If you believe this is incorrect, contact platform administrators.
        </p>
        <Link href={`/business/${slug}`} className="mt-4 inline-block text-sm text-primary hover:underline">
          ← Back to profile
        </Link>
      </SectionShell>
    );
  }

  return (
    <SectionShell
      title="Claim this listing"
      description="Link your account after administrator review."
    >
      <Link href={`/business/${slug}`} className="text-sm text-primary hover:underline">
        ← {business.name}
      </Link>
      <ClaimListingForm
        businessId={business.id}
        businessName={business.name}
        defaultEmail={user.email}
        defaultName={user.displayName}
      />
    </SectionShell>
  );
}