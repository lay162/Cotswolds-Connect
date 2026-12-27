import { SectionShell } from "@/components/layout/section-shell";

export const metadata = { title: "Website terms" };

export default function TermsPage() {
  return (
    <SectionShell
      title="Website terms of use"
      description="Placeholder terms governing access to the Cotswolds Connect website and community features."
    >
      <div className="max-w-3xl space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          By using this site you agree to use it lawfully and respectfully. Content is provided
          for general information; we do not guarantee completeness. Business listings and offers
          are published by members who remain responsible for their accuracy and compliance with
          UK consumer and advertising law.
        </p>
        <p>
          We may suspend accounts or remove material that breaches these terms or our community
          guidelines. These terms are governed by the laws of England and Wales; courts in England
          shall have exclusive jurisdiction (placeholder).
        </p>
      </div>
    </SectionShell>
  );
}