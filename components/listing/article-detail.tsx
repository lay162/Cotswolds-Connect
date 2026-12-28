import Image from "next/image";
import Link from "next/link";
import { SampleBadge } from "@/components/shared/sample-badge";

export function ArticleDetail({
  title,
  meta,
  body,
  imageUrl,
  isSample,
  backHref,
  backLabel,
}: {
  title: string;
  meta?: string;
  body: string;
  imageUrl?: string;
  isSample?: boolean;
  backHref: string;
  backLabel: string;
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      {imageUrl && (
        <div className="relative mb-8 aspect-[2/1] overflow-hidden rounded-2xl bg-muted">
          <Image
            src={imageUrl}
            alt={`Header image for ${title}`}
            fill
            className="object-cover"
            sizes="800px"
          />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{title}</h1>
        {isSample && <SampleBadge />}
      </div>
      {meta && <p className="mt-2 text-sm text-muted-foreground">{meta}</p>}
      <div className="mt-8 whitespace-pre-wrap text-base leading-relaxed">{body}</div>
      <p className="mt-10">
        <Link href={backHref} className="text-sm text-primary hover:underline">
          ← {backLabel}
        </Link>
      </p>
    </article>
  );
}