import { notFound } from "next/navigation";
import { ArticleDetail } from "@/components/listing/article-detail";
import { getBusinessById, getOfferBySlug } from "@/lib/repositories";
import { formatTownLabel } from "@/lib/format/town";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const offer = await getOfferBySlug(slug);
  return { title: offer?.title ?? "Offer" };
}

export default async function OfferDetailPage({ params }: Props) {
  const { slug } = await params;
  const offer = await getOfferBySlug(slug);
  if (!offer) notFound();

  const business = await getBusinessById(offer.businessId);
  const expiry = new Date(offer.expiresAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const meta = `${business?.name ?? "Member business"} · ${formatTownLabel(offer.townSlug)} · Valid until ${expiry}`;
  const body = `${offer.description}\n\nHow to redeem: ${offer.redemptionHint}`;

  return (
    <ArticleDetail
      title={offer.title}
      meta={meta}
      body={body}
      isSample={offer.isSample}
      backHref="/offers"
      backLabel="Back to local offers"
    />
  );
}