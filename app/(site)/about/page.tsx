import { SectionShell } from "@/components/layout/section-shell";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <SectionShell
      title="About Cotswolds Connect"
      description="We are building a production-minded platform for local life and local business — starting in the Cotswolds with architecture ready for UK-wide regions."
      stageNote="Commercial company trajectory: multi-county expansion, regional admins, and native apps on the roadmap."
    />
  );
}