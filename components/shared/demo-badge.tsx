import { Badge } from "@/components/ui/badge";
import { demoDisclaimer } from "@/lib/demo/content";

export function DemoBadge({ className }: { className?: string }) {
  return (
    <Badge
      variant="outline"
      className={className}
      title={demoDisclaimer}
    >
      Demo
    </Badge>
  );
}