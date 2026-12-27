import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <SectionShell
      title="Contact"
      description="Reach the Cotswolds Connect team for editorial, membership, and partnership enquiries."
    >
      <div className="max-w-xl space-y-6 text-sm leading-relaxed">
        <div className="rounded-2xl border bg-card p-6 space-y-3">
          <p className="font-medium text-foreground">Cotswolds Connect Ltd (placeholder)</p>
          <p className="text-muted-foreground">
            Example House, Market Place
            <br />
            Cirencester, Gloucestershire
            <br />
            GL7 2AA, United Kingdom
          </p>
          <p>
            Email:{" "}
            <a href="mailto:hello@cotswoldsconnect.example" className="text-primary underline">
              hello@cotswoldsconnect.example
            </a>
          </p>
          <p className="text-muted-foreground">
            Telephone: +44 (0)1285 000000 (placeholder)
          </p>
        </div>
        <p className="text-muted-foreground">
          For service quotes, please use the{" "}
          <Link href="/services/request" className="text-primary underline">
            service request form
          </Link>{" "}
          so we can match you with the right members.
        </p>
      </div>
    </SectionShell>
  );
}