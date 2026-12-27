import { SectionShell } from "@/components/layout/section-shell";

export const metadata = { title: "Local Services" };

export default function ServicesPage() {
  return (
    <SectionShell
      title="Local Services"
      description="Request quotes for building, plumbing, cleaning, landscaping, and property maintenance — matched to verified businesses by coverage area."
      stageNote="Stage 3: full enquiry workflow with consent, allocation rules, and audit trail. We never fabricate customer leads."
    />
  );
}