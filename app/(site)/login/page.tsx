import Link from "next/link";
import { SectionShell } from "@/components/layout/section-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata = { title: "Sign in" };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { next = "/" } = await searchParams;

  return (
    <SectionShell
      title="Sign in"
      description="Residents, business owners, and staff use role-based access. Sign out any time from your account menu to switch users in local development."
    >
      <LoginForm next={next} />
      <p className="mt-8 text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/join" className="text-primary hover:underline">
          Join the community
        </Link>{" "}
        or{" "}
        <Link href="/for-businesses" className="text-primary hover:underline">
          list your business
        </Link>
        .
      </p>
    </SectionShell>
  );
}