import { Badge } from "@/components/ui/badge";

export function FoundingMemberBadge({
  priceProtectedUntil,
}: {
  priceProtectedUntil?: string;
}) {
  return (
    <Badge variant="secondary" className="font-normal">
      Founding business
      {priceProtectedUntil ? (
        <span className="sr-only">
          {" "}
          Price protection until {new Date(priceProtectedUntil).toLocaleDateString("en-GB")}
        </span>
      ) : null}
    </Badge>
  );
}