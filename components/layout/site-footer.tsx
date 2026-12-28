import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { legalNav, primaryNav, siteTagline } from "@/lib/navigation";
import { Separator } from "@/components/ui/separator";

export function SiteFooter({
  sessionUser,
}: {
  sessionUser?: { displayName: string } | null;
}) {
  return (
    <footer className="border-t bg-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.2fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">
              {siteTagline} A premium local platform for community, commerce,
              and discovery — starting in the Cotswolds.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Explore
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              {primaryNav.slice(1, 7).map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-muted-foreground hover:text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Company
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              {primaryNav.slice(9).map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-muted-foreground hover:text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                {sessionUser ? (
                  <Link
                    href="/account"
                    className="text-muted-foreground hover:text-primary"
                  >
                    {sessionUser.displayName.split(" ")[0]} · Account
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    className="text-muted-foreground hover:text-primary"
                  >
                    Sign in
                  </Link>
                )}
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Legal
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              {legalNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-muted-foreground hover:text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <Separator className="my-8" />
        <p className="text-xs text-muted-foreground">
          © 2026 Cotswolds Connect. Registered in England and Wales
          (placeholder).
        </p>
      </div>
    </footer>
  );
}