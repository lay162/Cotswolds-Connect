import { SectionShell } from "@/components/layout/section-shell";
import { ServiceRequestForm } from "@/components/services/request-form";
import { listCategories } from "@/lib/repositories";
import { cotswoldsTowns } from "@/lib/navigation";

export const metadata = { title: "Request a service" };

export default async function ServiceRequestPage() {
  const categories = await listCategories();

  return (
    <SectionShell
      title="Request a service"
      description="Submit a brief and we will share it with eligible member businesses in your area. Please read our privacy notice before sending personal details."
    >
      <ServiceRequestForm
        categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
        towns={[...cotswoldsTowns]}
      />
    </SectionShell>
  );
}