import { signInFromForm } from "@/app/actions/auth";
import { LOCAL_DEMO_PASSWORD } from "@/lib/security/password";
import { Button } from "@/components/ui/button";

const LOCAL_ACCOUNTS = [
  { email: "admin@demo.cotswoldsconnect.local", role: "Super admin" },
  { email: "moderator@demo.cotswoldsconnect.local", role: "Moderator" },
  { email: "resident@demo.cotswoldsconnect.local", role: "Resident" },
  { email: "business@demo.cotswoldsconnect.local", role: "Business owner" },
] as const;

/** Rendered only when localDevAuthEnabled() on the login page (development). */
export function LocalDevAccountShortcuts({ next }: { next: string }) {
  return (
    <div className="rounded-2xl border bg-muted/30 p-6">
      <h2 className="font-heading text-lg font-semibold">Local development</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        When running <code className="text-xs">npm run dev</code> on your own
        machine, use a seed email from the README with password{" "}
        <code className="text-xs">{LOCAL_DEMO_PASSWORD}</code>.
      </p>
      <ul className="mt-4 space-y-2">
        {LOCAL_ACCOUNTS.map((acc) => (
          <li key={acc.email}>
            <form
              action={signInFromForm}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background px-3 py-2"
            >
              <input type="hidden" name="next" value={next} />
              <input type="hidden" name="email" value={acc.email} />
              <input type="hidden" name="password" value={LOCAL_DEMO_PASSWORD} />
              <div>
                <p className="text-sm font-medium">{acc.role}</p>
                <p className="text-xs font-mono text-muted-foreground">
                  {acc.email}
                </p>
              </div>
              <Button type="submit" size="sm" variant="secondary">
                Use account
              </Button>
            </form>
          </li>
        ))}
      </ul>
    </div>
  );
}