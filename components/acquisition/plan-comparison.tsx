import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPlanPrice } from "@/lib/format/membership";
import type { PlanRecord } from "@/lib/data/fallback-geo";

export function PlanComparison({ plans }: { plans: PlanRecord[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {plans.map((plan) => (
        <Card key={plan.code} className="rounded-2xl h-full flex flex-col">
          <CardHeader>
            <CardTitle className="font-heading text-xl">{plan.name}</CardTitle>
            <CardDescription>{plan.description}</CardDescription>
            <p className="pt-2 text-lg font-semibold text-primary">
              {formatPlanPrice(plan.priceMonthlyPence)}
              {plan.priceMonthlyPence !== null && (
                <span className="text-sm font-normal text-muted-foreground">
                  {" "}
                  / month
                </span>
              )}
            </p>
          </CardHeader>
          <CardContent className="flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-3">
              What you get
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {plan.features.map((f) => (
                <li key={f}>• {f}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}