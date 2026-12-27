import { SectionShell } from "@/components/layout/section-shell";

export const metadata = { title: "Community" };

export default function CommunityPage() {
  return (
    <SectionShell
      title="Community"
      description="Village discussions, recommendations, lost & found, and local announcements — moderated for quality and safety."
      stageNote="Stage 3: posts, reactions, reporting, and moderator tools with spam prevention."
    />
  );
}