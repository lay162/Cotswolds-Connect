import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function TownEmptyState({
  title,
  description,
  actionHref,
  actionLabel,
}: {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed bg-muted/30 px-6 py-10 text-center">
      <h2 className="font-heading text-lg font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
        {description}
      </p>
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className={cn(buttonVariants({ variant: "secondary" }), "mt-6")}
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}