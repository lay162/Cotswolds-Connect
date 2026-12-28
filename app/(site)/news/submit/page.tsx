import Link from "next/link";
import { redirect } from "next/navigation";
import { NewsSubmitForm } from "@/components/news/news-submit-form";
import { SectionShell } from "@/components/layout/section-shell";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { cotswoldsTowns } from "@/lib/navigation";

export const metadata = { title: "Submit news" };

export default async function NewsSubmitPage() {
  if (!localDevAuthEnabled()) {
    return (
      <SectionShell title="Submit news" description="Contributor submissions require local dev sign-in.">
        <Link href="/news" className="text-sm text-primary hover:underline">
          ← News
        </Link>
      </SectionShell>
    );
  }
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/news/submit");

  return (
    <SectionShell
      title="Submit local news"
      description="Stories are held as pending until an editor publishes or rejects them."
    >
      <Link href="/news" className="text-sm text-primary hover:underline">
        ← News
      </Link>
      <NewsSubmitForm towns={[...cotswoldsTowns]} />
    </SectionShell>
  );
}