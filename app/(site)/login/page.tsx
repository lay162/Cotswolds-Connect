import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <SectionShell
      title="Sign in"
      description="Residents, business owners, contributors, and staff use secure accounts with role-based access."
      stageNote="Stage 2: Supabase Auth with resident and business registration flows."
    >
      <Button disabled className="mt-4">
        Authentication — Stage 2
      </Button>
      <p className="mt-4 text-sm text-muted-foreground">
        <Link href="/for-businesses" className="text-primary hover:underline">
          Business membership
        </Link>{" "}
        onboarding arrives alongside accounts.
      </p>
    </SectionShell>
  );
}