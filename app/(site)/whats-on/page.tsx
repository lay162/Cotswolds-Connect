import { SectionShell } from "@/components/layout/section-shell";

export const metadata = { title: "What's On" };

export default function WhatsOnPage() {
  return (
    <SectionShell
      title="What's On"
      description="Discover fairs, markets, gigs, and village events with calendar and location filters."
      stageNote="Stage 3: resident and business submissions with admin approval."
    />
  );
}