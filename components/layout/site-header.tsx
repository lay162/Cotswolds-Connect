"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { primaryNav, siteTagline } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export type HeaderSessionUser = {
  displayName: string;
  role: string;
};

export function SiteHeader({ sessionUser }: { sessionUser?: HeaderSessionUser | null }) {
  const pathname = usePathname();
  const signedIn = Boolean(sessionUser);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />
        <p className="hidden text-xs text-muted-foreground xl:block max-w-[10rem] leading-snug">
          {siteTagline}
        </p>
        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Primary"
        >
          {primaryNav.slice(1, 9).map((item) => (
            <NavLink key={item.href} item={item} active={pathname === item.href} />
          ))}
          <MoreNav activePath={pathname} />
        </nav>
        <div className="flex items-center gap-2">
          {signedIn ? (
            <LinkButton href="/account" variant="ghost" size="sm" className="hidden sm:inline-flex">
              {sessionUser!.displayName.split(" ")[0] ?? "Account"}
            </LinkButton>
          ) : (
            <>
              <LinkButton
                href="/login"
                variant="ghost"
                size="sm"
                className="hidden sm:inline-flex"
              >
                Sign in
              </LinkButton>
              <LinkButton href="/join" variant="ghost" size="sm" className="hidden md:inline-flex">
                Join
              </LinkButton>
            </>
          )}
          <LinkButton
            href="/for-businesses/recruit"
            size="sm"
            className="hidden sm:inline-flex"
          >
            List your business
          </LinkButton>
          <Sheet>
            <SheetTrigger
              className={cn(
                buttonVariants({ variant: "outline", size: "icon" }),
                "lg:hidden",
              )}
            >
              <Menu className="h-5 w-5" />
              <span className="sr-only">Open menu</span>
            </SheetTrigger>
            <SheetContent side="right" className="w-full max-w-sm overflow-y-auto">
              <SheetHeader>
                <SheetTitle className="font-heading text-left">
                  Explore Cotswolds Connect
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-6 flex flex-col gap-1" aria-label="Mobile">
                {primaryNav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      pathname === item.href
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted",
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-8 flex flex-col gap-2 border-t pt-6">
                {signedIn ? (
                  <LinkButton href="/account" variant="outline" className="w-full">
                    Account
                  </LinkButton>
                ) : (
                  <LinkButton href="/login" variant="outline" className="w-full">
                    Sign in
                  </LinkButton>
                )}
                <LinkButton href="/for-businesses" className="w-full">
                  For businesses
                </LinkButton>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function NavLink({
  item,
  active,
}: {
  item: (typeof primaryNav)[number];
  active: boolean;
}) {
  return (
    <Link
      href={item.href}
      className={cn(
        "rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors",
        active
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:text-foreground hover:bg-muted/80",
      )}
    >
      {item.label}
    </Link>
  );
}

function MoreNav({ activePath }: { activePath: string }) {
  const more = primaryNav.slice(9);
  const moreActive = more.some((m) => m.href === activePath);

  return (
    <details className="relative group">
      <summary
        className={cn(
          "list-none cursor-pointer rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors [&::-webkit-details-marker]:hidden",
          moreActive
            ? "bg-primary/10 text-primary"
            : "text-muted-foreground hover:text-foreground hover:bg-muted/80",
        )}
      >
        More
      </summary>
      <div className="absolute right-0 top-full z-50 mt-2 min-w-[12rem] rounded-xl border bg-popover p-2 shadow-lg">
        {more.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "block rounded-lg px-3 py-2 text-sm font-medium",
              activePath === item.href
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted",
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </details>
  );
}