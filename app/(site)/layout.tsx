import { SiteFooter } from "@/components/layout/site-footer";
import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";

/** Local store and session reads need runtime rendering with cacheComponents enabled. */
export const instant = false;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<div className="h-16 border-b bg-background" />}>
        <SiteHeader />
      </Suspense>
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}