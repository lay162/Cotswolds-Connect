import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export function HubFilters({
  q,
  needsAction,
  bizPage,
}: {
  q: string;
  needsAction: boolean;
  bizPage: number;
}) {
  return (
    <form
      method="get"
      className="mb-6 flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4"
    >
      <div className="min-w-[12rem] flex-1 space-y-1">
        <label htmlFor="hub-q" className="text-xs font-medium">
          Search queues
        </label>
        <Input
          id="hub-q"
          name="q"
          placeholder="Business, application, claimant…"
          defaultValue={q}
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="needsAction"
          value="1"
          defaultChecked={needsAction}
          className="size-4 rounded border"
        />
        Needs action only
      </label>
      <input type="hidden" name="bizPage" value={bizPage > 1 ? String(bizPage) : ""} />
      <Button type="submit" size="sm">
        Apply
      </Button>
      {(q || needsAction) && (
        <Link href="/admin" className="text-sm text-primary underline">
          Clear
        </Link>
      )}
    </form>
  );
}