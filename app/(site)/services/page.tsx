import { SectionShell } from "@/components/layout/section-shell";
import { LinkButton } from "@/components/ui/link-button";

export const metadata = { title: "Local Services" };

export default function ServicesPage() {
  return (
    <SectionShell
      title="Local Services"
      description="Request quotes for building, plumbing, cleaning, landscaping, and property maintenance — matched to verified businesses by coverage area."
    >
      <div className="max-w-2xl space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          Tell us what you need and where you are based. We route enquiries to member businesses
          that cover your town, with consent and audit records built in from the start.
        </p>
        <p>
          You can also browse the{" "}
          <LinkButton href="/business" variant="link" className="h-auto p-0 text-primary">
            business directory
          </LinkButton>{" "}
          to contact members directly.
        </p>
        <LinkButton href="/services/request" size="lg" className="mt-4">
          Request a service
        </LinkButton>
      </div>
    </SectionShell>
  );
}