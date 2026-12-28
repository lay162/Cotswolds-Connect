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

async function SiteFooterWithSession() {
  const user = await getCurrentUser();
  return (
    <SiteFooter
      sessionUser={user ? { displayName: user.displayName } : null}
    />
  );
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-lg focus:ring-2 focus:ring-primary"
      >
        Skip to main content
      </a>
      <Suspense fallback={<div className="h-16 border-b bg-background" />}>
        <SiteHeaderWithSession />
      </Suspense>
      <main id="main-content" className="flex-1" tabIndex={-1}>
        {children}
      </main>
      <Suspense fallback={<SiteFooter />}>
        <SiteFooterWithSession />
      </Suspense>
    </>
  );
}