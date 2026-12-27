import { LinkButton } from "@/components/ui/link-button";

export function EmptyState({
  title,
  description,
  href,
  actionLabel,
}: {
  title: string;
  description: string;
  href?: string;
  actionLabel?: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed bg-muted/40 px-6 py-12 text-center">
      <h2 className="font-heading text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">{description}</p>
      {href && actionLabel && (
        <LinkButton href={href} className="mt-6" variant="outline">
          {actionLabel}
        </LinkButton>
      )}
    </div>
  );
}