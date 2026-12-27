import { notFound } from "next/navigation";
import { ArticleDetail } from "@/components/listing/article-detail";
import { getPropertyBySlug } from "@/lib/repositories";
import { formatTownLabel } from "@/lib/format/town";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  return { title: property?.title ?? "Property" };
}

export default async function PropertyDetailPage({ params }: Props) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);
  if (!property) notFound();

  const listingLabel = property.listingType === "rent" ? "To rent" : "For sale";
  const meta = `${listingLabel} · ${formatTownLabel(property.townSlug)} · ${property.priceLabel} · ${property.bedrooms} bedroom${property.bedrooms === 1 ? "" : "s"}`;
  const enquiry = `\n\nEnquiries: ${property.enquiryEmail}`;

  return (
    <ArticleDetail
      title={property.title}
      meta={meta}
      body={`${property.description}${enquiry}`}
      imageUrl={property.imageUrl}
      backHref="/property"
      backLabel="Back to property"
    />
  );
}