import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  showWordmark = true,
}: {
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2.5 group", className)}
    >
      <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary shadow-sm ring-1 ring-primary/20">
        <svg
          viewBox="0 0 40 40"
          aria-hidden
          className="h-7 w-7 text-primary-foreground"
        >
          <path
            fill="currentColor"
            d="M8 28c0-8 6-14 12-14s12 6 12 14v2H8v-2z"
            opacity="0.35"
          />
          <path
            fill="currentColor"
            d="M10 26c2-5 6-8 10-8s8 3 10 8H10z"
          />
          <circle cx="28" cy="12" r="3" fill="var(--brand-gold)" />
        </svg>
      </span>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="font-heading text-lg font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors">
            Cotswolds
          </span>
          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
            Connect
          </span>
        </span>
      )}
    </Link>
  );
}