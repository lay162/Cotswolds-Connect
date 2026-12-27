import { SectionShell } from "@/components/layout/section-shell";

export const metadata = { title: "Property" };

export default function PropertyPage() {
  return (
    <SectionShell
      title="Property"
      description="Homes to rent and buy across Cotswolds towns and villages — integrated search in a later milestone."
      stageNote="Future milestone: listings feed or partner API — not in Stage 1 scope."
    />
  );
}