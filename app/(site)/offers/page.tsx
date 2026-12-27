import { SectionShell } from "@/components/layout/section-shell";

export const metadata = { title: "Local Offers" };

export default function OffersPage() {
  return (
    <SectionShell
      title="Local Offers"
      description="Member promotions with expiry dates, redemption guidance, and sponsored placement options."
      stageNote="Stage 3: business-published offers; loyalty extensions planned later."
    />
  );
}