import { SectionShell } from "@/components/layout/section-shell";

export const metadata = { title: "Jobs" };

export default function JobsPage() {
  return (
    <SectionShell
      title="Jobs"
      description="Local roles from Cotswolds employers and member businesses."
      stageNote="Stage 3+: job posts linked to business accounts with moderation."
    />
  );
}