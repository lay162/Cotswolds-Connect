import { SectionShell } from "@/components/layout/section-shell";

export const metadata = { title: "Privacy policy" };

export default function PrivacyPolicyPage() {
  return (
    <SectionShell
      title="Privacy policy"
      description="This placeholder notice describes how Cotswolds Connect Ltd intends to handle personal data under UK GDPR and the Data Protection Act 2018."
    >
      <div className="prose prose-sm max-w-3xl text-muted-foreground">
        <p>
          We will publish a full privacy policy before launch. In summary: we process account,
          enquiry, and usage data to operate the platform, match service requests to member
          businesses, and meet legal obligations. You will have rights of access, rectification,
          erasure, restriction, portability, and objection, and may complain to the Information
          Commissioner&apos;s Office (ICO).
        </p>
        <p className="mt-4">
          Contact: privacy@cotswoldsconnect.example (placeholder). Data controller: Cotswolds
          Connect Ltd, United Kingdom.
        </p>
      </div>
    </SectionShell>
  );
}