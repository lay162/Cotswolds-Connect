import { notFound } from "next/navigation";
import { ArticleDetail } from "@/components/listing/article-detail";
import { getNewsBySlug } from "@/lib/repositories";
import { formatTownLabel } from "@/lib/format/town";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const article = await getNewsBySlug(slug);
  return { title: article?.title ?? "News" };
}

export default async function NewsArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getNewsBySlug(slug);
  if (!article) notFound();

  const date = new Date(article.publishedAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const townPart = article.townSlug ? `${formatTownLabel(article.townSlug)} · ` : "";
  const meta = `${townPart}${article.category} · ${date} · ${article.authorName}`;

  return (
    <ArticleDetail
      title={article.title}
      meta={meta}
      body={article.body}
      imageUrl={article.imageUrl}
      isSample={article.isSample}
      backHref="/news"
      backLabel="Back to local news"
    />
  );
}