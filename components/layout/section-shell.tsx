import { DemoBadge } from "@/components/shared/demo-badge";
import { cn } from "@/lib/utils";

export function SectionShell({
  title,
  description,
  stageNote,
  children,
  className,
}: {
  title: string;
  description: string;
  stageNote?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <article className={cn("mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8", className)}>
      <div className="max-w-3xl">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">
            {title}
          </h1>
          {stageNote && <DemoBadge />}
        </div>
        <p className="mt-4 text-lg text-muted-foreground">{description}</p>
        {stageNote && (
          <p className="mt-3 rounded-lg border border-dashed bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
            {stageNote}
          </p>
        )}
      </div>
      {children && <div className="mt-10">{children}</div>}
    </article>
  );
}