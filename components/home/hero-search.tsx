import { Search, MapPin } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cotswoldsTowns } from "@/lib/navigation";

export function HeroSearch() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-primary text-primary-foreground">
      <div className="absolute inset-0">
        <Image
          src="/images/seed/hero.jpg"
          alt="Cotswolds stone villages and countryside (development placeholder photograph)"
          fill
          priority
          className="object-cover opacity-40 mix-blend-luminosity"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/95 to-primary/80" />
      </div>
      <div className="relative px-6 py-14 sm:px-10 sm:py-20 lg:px-14 lg:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary-foreground/80">
          Cotswolds launch region
        </p>
        <h1 className="mt-3 max-w-3xl font-heading text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
          Local Life. Local Business.
        </h1>
        <p className="mt-4 max-w-xl text-base text-primary-foreground/90 sm:text-lg">
          Community, directory, events, offers, and trusted local services —
          one premium platform for the Cotswolds.
        </p>
        <form
          action="/search"
          method="get"
          className="mt-8 max-w-2xl rounded-2xl bg-background/95 p-3 shadow-xl ring-1 ring-black/5 backdrop-blur"
          aria-label="Search businesses and services"
        >
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                name="q"
                placeholder="Businesses, services, trades…"
                className="h-11 pl-9 bg-background text-foreground"
                aria-label="Search term"
              />
            </div>
            <div className="relative sm:w-48">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <select
                name="town"
                className="h-11 w-full appearance-none rounded-md border border-input bg-background pl-9 pr-3 text-sm text-foreground"
                defaultValue=""
                aria-label="Town or village"
              >
                <option value="">All Cotswolds</option>
                {cotswoldsTowns.map((town) => (
                  <option key={town.slug} value={town.slug}>
                    {town.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="hidden sm:block sm:w-40">
              <select
                name="category"
                className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
                defaultValue=""
                aria-label="Category"
              >
                <option value="">All categories</option>
                <option value="plumbing">Plumbing</option>
                <option value="food">Food & drink</option>
                <option value="building">Building</option>
                <option value="hospitality">Hospitality</option>
              </select>
            </div>
            <Button type="submit" size="lg" className="h-11 shrink-0">
              Search
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}