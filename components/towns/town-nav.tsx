import Link from "next/link";
import { cn } from "@/lib/utils";

const links = [
  { suffix: "", label: "Overview" },
  { suffix: "/businesses", label: "Businesses" },
  { suffix: "/events", label: "Events" },
  { suffix: "/news", label: "News" },
  { suffix: "/services", label: "Services" },
] as const;

export function TownNav({
  townSlug,
  active,
}: {
  townSlug: string;
  active: string;
}) {
  return (
    <nav
      className="flex flex-wrap gap-2 border-b pb-4"
      aria-label="Town sections"
    >
      {links.map((item) => {
        const href = `/cotswolds/${townSlug}${item.suffix}`;
        return (
          <Link
            key={item.suffix}
            href={href}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              active === item.suffix
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}