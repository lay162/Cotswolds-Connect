import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getCurrentUser } from "@/lib/platform/session";
import { Suspense } from "react";

/** Local store and session reads need runtime rendering with cacheComponents enabled. */
export const instant = false;

async function SiteHeaderWithSession() {
  const user = await getCurrentUser();
  return (
    <SiteHeader
      sessionUser={user ? { displayName: user.displayName, role: user.role } : null}
    />
  );
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="h-16 border-b bg-background" />}>
        <SiteHeaderWithSession />
      </Suspense>
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}