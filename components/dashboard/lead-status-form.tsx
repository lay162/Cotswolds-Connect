import { setLeadStatusAction } from "@/app/actions/leads";
import { Button } from "@/components/ui/button";

const STATUSES = [
  "new",
  "contacted",
  "quoted",
  "won",
  "lost",
  "closed",
] as const;

export function LeadStatusForm({
  leadId,
  currentStatus,
}: {
  leadId: string;
  currentStatus: string;
}) {
  return (
    <form action={setLeadStatusAction.bind(null, leadId)} className="mt-3 flex flex-wrap gap-2">
      <label className="sr-only" htmlFor={`status-${leadId}`}>
        Update status
      </label>
      <select
        id={`status-${leadId}`}
        name="status"
        defaultValue={currentStatus}
        className="h-9 rounded-md border border-input bg-background px-2 text-sm"
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <Button type="submit" size="sm" variant="secondary">
        Save status
      </Button>
    </form>
  );
}