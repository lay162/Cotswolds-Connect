import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionShell } from "@/components/layout/section-shell";
import { CommunityPostForm } from "@/components/community/post-form";
import { getCurrentUser } from "@/lib/platform/session";
import { cotswoldsTowns } from "@/lib/navigation";

export const metadata = { title: "New community post" };

export default async function NewCommunityPostPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/community/new");

  return (
    <SectionShell
      title="Start a discussion"
      description="Posts are reviewed by moderators before they appear on the community feed."
    >
      <Link href="/community" className="text-sm text-primary hover:underline">
        ← Community
      </Link>
      <div className="mt-6 max-w-xl">
        <CommunityPostForm towns={[...cotswoldsTowns]} />
      </div>
    </SectionShell>
  );
}