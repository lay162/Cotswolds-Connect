import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const tiers = [
  {
    name: "Free",
    price: "£0",
    points: ["Basic listing", "Contact details", "Limited profile"],
  },
  {
    name: "Local Business",
    price: "£39 / mo",
    points: ["Enhanced profile", "Website links", "Photos", "Offers"],
  },
  {
    name: "Growth Partner",
    price: "£89 / mo",
    points: [
      "Featured positioning",
      "Promotional slots",
      "Enquiry access",
      "Analytics",
    ],
  },
  {
    name: "Premium Partner",
    price: "£149 / mo",
    points: [
      "Premium placement",
      "Priority enquiries",
      "Enhanced promos",
      "Reporting",
    ],
  },
];

export const metadata = { title: "For Businesses" };

export default function ForBusinessesPage() {
  return (
    <SectionShell
      title="For Businesses"
      description="Claim your listing, choose a membership when you are ready, and respond to genuine local enquiries. Pricing is configurable in admin — defaults shown below."
    >
      <p className="rounded-lg border border-dashed bg-muted/50 px-4 py-3 text-sm text-muted-foreground">
        Stripe subscriptions, dashboards, and lead delivery ship in Stage 4. We do
        not promise guaranteed leads.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiers.map((tier) => (
          <Card key={tier.name} className="rounded-2xl">
            <CardHeader>
              <CardTitle className="font-heading text-lg">{tier.name}</CardTitle>
              <p className="text-2xl font-semibold text-primary">{tier.price}</p>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {tier.points.map((p) => (
                  <li key={p}>• {p}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button size="lg" disabled title="Registration opens in Stage 2">
          Claim listing (Stage 2)
        </Button>
        <LinkButton href="/business" size="lg" variant="outline">
          Preview directory
        </LinkButton>
      </div>
    </SectionShell>
  );
}