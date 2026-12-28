import { FieldErrorList } from "@/components/forms/field-error-list";
import { cn } from "@/lib/utils";

export function ActionStatus({
  state,
  className,
}: {
  state: { ok: boolean; message: string; fieldErrors?: Record<string, string[]> } | null;
  className?: string;
}) {
  if (!state) return null;
  return (
    <div className={cn("space-y-2", className)}>
      <p
        role="status"
        className={cn(
          "text-sm",
          state.ok ? "text-primary" : "text-destructive",
        )}
      >
        {state.message}
      </p>
      {!state.ok && <FieldErrorList fieldErrors={state.fieldErrors} />}
    </div>
  );
}