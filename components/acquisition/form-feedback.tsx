import { cn } from "@/lib/utils";
import type { ActionResult } from "@/app/actions/acquisition";

export function FormFeedback({
  result,
  className,
}: {
  result: ActionResult | null;
  className?: string;
}) {
  if (!result) return null;
  return (
    <p
      role="status"
      className={cn(
        "rounded-lg border px-4 py-3 text-sm",
        result.ok
          ? "border-primary/30 bg-primary/5 text-foreground"
          : "border-destructive/40 bg-destructive/5 text-destructive",
        className,
      )}
    >
      {result.message}
    </p>
  );
}