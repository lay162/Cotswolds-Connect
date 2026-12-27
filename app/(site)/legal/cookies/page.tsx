import { SectionShell } from "@/components/layout/section-shell";

export const metadata = { title: "Cookie policy" };

export default function CookiesPage() {
  return (
    <SectionShell
      title="Cookie policy"
      description="How we use cookies and similar technologies on cotswoldsconnect (UK PECR placeholder)."
    >
      <div className="max-w-3xl space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          Strictly necessary cookies keep you signed in and secure the site. Analytics cookies,
          if used, help us understand usage in aggregated form. Marketing cookies are not planned
          for the initial release.
        </p>
        <p>
          You can control non-essential cookies through your browser settings and, where required,
          via our consent banner. For questions contact privacy@cotswoldsconnect.example
          (placeholder).
        </p>
      </div>
    </SectionShell>
  );
}