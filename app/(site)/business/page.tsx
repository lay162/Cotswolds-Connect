import { SectionShell } from "@/components/layout/section-shell";

export const metadata = { title: "Business Directory" };

export default function BusinessDirectoryPage() {
  return (
    <SectionShell
      title="Business Directory"
      description="Searchable marketplace across builders, hospitality, beauty, professional services, and more — filter by town, category, and membership."
      stageNote="Stage 2: live directory schema, verification, reviews, and claim flows. Demo cards on the homepage are not indexed here yet."
    />
  );
}