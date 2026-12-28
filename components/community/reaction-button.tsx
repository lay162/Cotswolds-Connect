import { toggleCommunityReactionAction } from "@/app/actions/community";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CommunityReactionButton({
  postId,
  initialCount,
  initialReacted,
  canReact,
}: {
  postId: string;
  initialCount: number;
  initialReacted: boolean;
  canReact: boolean;
}) {
  if (!canReact) {
    return (
      <div className={cn("inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-sm")}>
        <span aria-hidden>👍</span>
        <span>{initialCount}</span>
      </div>
    );
  }

  return (
    <form action={toggleCommunityReactionAction.bind(null, postId)}>
      <Button type="submit" size="sm" variant={initialReacted ? "secondary" : "outline"} className="gap-1.5">
        <span aria-hidden>👍</span>
        <span>{initialCount}</span>
        <span className="sr-only">
          {initialReacted ? "Remove your reaction" : "React to this post"}
        </span>
      </Button>
    </form>
  );
}