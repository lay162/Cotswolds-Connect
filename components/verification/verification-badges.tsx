import { Badge } from "@/components/ui/badge";
import type { PlatformBusiness } from "@/lib/platform/local/types";
import { businessHasBadge } from "@/lib/platform/business-ownership";

const LABELS: Record<string, { short: string; title: string }> = {
  business: {
    short: "Verified business",
    title:
      "We confirmed this business exists and matches submitted registration or trading evidence. This is not government approval.",
  },
  owner: {
    short: "Verified owner",
    title:
      "We confirmed the listed owner or representative is authorised to manage this profile. This does not prove HMRC identity verification.",
  },
  insurance: {
    short: "Insurance verified",
    title:
      "We validated insurance documentation or an approved insurer check. Upload alone is never sufficient.",
  },
};

export function VerificationBadges({
  business,
  compact,
}: {
  business: PlatformBusiness;
  compact?: boolean;
}) {
  const keys = (["business", "owner", "insurance"] as const).filter((k) =>
    businessHasBadge(business, k),
  );
  if (!keys.length) return null;
  return (
    <span className="flex flex-wrap gap-1">
      {keys.map((k) => (
        <Badge
          key={k}
          variant={k === "insurance" ? "outline" : "default"}
          title={LABELS[k].title}
        >
          {compact ? k.charAt(0).toUpperCase() : LABELS[k].short}
        </Badge>
      ))}
    </span>
  );
}

export function VerificationBadgeExplainer() {
  return (
    <dl className="grid gap-3 text-sm">
      {Object.entries(LABELS).map(([key, v]) => (
        <div key={key}>
          <dt className="font-medium">{v.short}</dt>
          <dd className="text-muted-foreground">{v.title}</dd>
        </div>
      ))}
    </dl>
  );
}