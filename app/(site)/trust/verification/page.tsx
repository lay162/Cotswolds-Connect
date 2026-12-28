import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { VerificationBadgeExplainer } from "@/components/verification/verification-badges";

export const metadata = {
  title: "Trust & verification",
  description:
    "How Cotswolds Connect verifies businesses, owners and insurance — without government endorsement.",
};

export default function TrustVerificationPage() {
  return (
    <SectionShell
      title="Trust & verification"
      description="Automated checks first; administrators help with exceptions. This is not government or HMRC approval."
    >
      <div className="prose prose-neutral dark:prose-invert max-w-3xl">
        <p>
          We verify listings across the Cotswolds using structure-specific rules designed to scale
          UK-wide. Each check keeps its own result — we do not hide failures behind a single tick.
        </p>
        <h2>What each badge means</h2>
        <VerificationBadgeExplainer />
        <h2>Checks we run</h2>
        <ul>
          <li>
            <strong>Business existence</strong> — trading entity appears genuine (register, invoices,
            or contracts depending on structure).
          </li>
          <li>
            <strong>Legal registration</strong> — Companies House API when configured; local fixtures
            in development are clearly labelled and are not independent verification.
          </li>
          <li>
            <strong>Owner identity & authority</strong> — evidence that the person managing the profile
            may represent the business; director listings alone are not treated as ID proof.
          </li>
          <li>
            <strong>Insurance</strong> — certificate metadata, dates and consistency; the Insurance
            Verified badge requires insurer confirmation or administrator approval, not upload alone.
          </li>
        </ul>
        <h2>What we do not claim</h2>
        <p>
          Badges do not mean HMRC has verified a sole trader, that Companies House endorses the
          platform, or that every document is authentic. Confidence scores and automated parsing are
          never the final word on fraud — those cases go to trained administrators.
        </p>
        <p>
          <Link href="/" className="text-primary">
            ← Back to home
          </Link>
        </p>
      </div>
    </SectionShell>
  );
}