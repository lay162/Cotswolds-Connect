import { SectionShell } from "@/components/layout/section-shell";

export const metadata = {
  title: "Local News",
};

export default function NewsPage() {
  return (
    <SectionShell
      title="Local News"
      description="Trusted Cotswolds stories, parish updates, and business features — published through editorial workflows with contributor roles."
      stageNote="Stage 2–4: CMS publishing, categories, and admin approval. No articles are live yet."
    />
  );
}