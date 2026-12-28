import { formatFieldLabel } from "@/lib/form/zod-feedback";
import { cn } from "@/lib/utils";

export function FieldErrorList({
  fieldErrors,
  className,
}: {
  fieldErrors?: Record<string, string[]>;
  className?: string;
}) {
  if (!fieldErrors) return null;
  const entries = Object.entries(fieldErrors).filter(([, v]) => v?.length);
  if (!entries.length) return null;
  return (
    <ul className={cn("list-inside list-disc text-sm text-destructive", className)}>
      {entries.map(([field, messages]) =>
        messages?.map((m) => (
          <li key={`${field}-${m}`}>
            <span className="font-medium">{formatFieldLabel(field)}</span>: {m}
          </li>
        )),
      )}
    </ul>
  );
}