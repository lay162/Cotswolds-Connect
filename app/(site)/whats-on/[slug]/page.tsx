import { notFound } from "next/navigation";
import { ArticleDetail } from "@/components/listing/article-detail";
import { getEventBySlug } from "@/lib/repositories";
import { formatTownLabel } from "@/lib/format/town";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  return { title: event?.title ?? "Event" };
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const start = new Date(event.startsAt).toLocaleString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const venueLine = `${event.venue} · ${formatTownLabel(event.townSlug)}`;
  const meta = `${venueLine} · ${start} · ${event.organiser}`;
  const bookingNote = event.bookingUrl
    ? `\n\nBook tickets: ${event.bookingUrl}`
    : "";

  return (
    <ArticleDetail
      title={event.title}
      meta={meta}
      body={`${event.description}${bookingNote}`}
      imageUrl={event.imageUrl}
      isSample={event.isSample}
      backHref="/whats-on"
      backLabel="Back to what's on"
    />
  );
}