import { ResidentSignupForm } from "@/components/acquisition/resident-signup-form";
import { listInterestTopics, listTowns } from "@/lib/data/catalog";
import { usesLocalDatabase } from "@/lib/platform/runtime";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getCurrentUser } from "@/lib/platform/session";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Join the community",
  description:
    "Register as a Cotswolds Connect resident — choose your town, interests, and optional newsletter.",
};

export default async function JoinPage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/account?notice=already-signed-in");
  }

  const [towns, interests] = await Promise.all([
    listTowns(),
    listInterestTopics(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-2xl mb-8">
        <h1 className="font-heading text-4xl font-semibold">Resident acquisition</h1>
        <p className="mt-3 text-muted-foreground">
          Open to residents across the Cotswolds. Select your town or village and
          optional newsletter — we store consent wording and date from day one.
        </p>
        {usesLocalDatabase() ? (
          <p className="mt-4 rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground">
            Local development — registration creates your account immediately. You can sign in on
            any device sharing this JSON store.
          </p>
        ) : !isSupabaseConfigured() ? (
          <p className="mt-4 rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground">
            Preview mode — connect Supabase to store registrations and consent records.
          </p>
        ) : null}
      </div>
      <ResidentSignupForm
        towns={towns.map((t) => ({
          id: t.id,
          name: t.name,
          countyName: t.countyName,
        }))}
        interests={interests}
      />
    </div>
  );
}