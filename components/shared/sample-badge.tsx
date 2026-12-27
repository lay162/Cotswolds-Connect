import { cn } from "@/lib/utils";

/** Shown only on platform seed / sample records — not on user-submitted content. */
export function SampleBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-amber-900 dark:text-amber-200",
        className,
      )}
      title="Sample listing for local development and layout review"
    >
      Sample
    </span>
  );
}