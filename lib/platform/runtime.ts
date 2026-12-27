import { isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Local JSON persistence for development only. Hosted production builds do not
 * use the writable store unless ALLOW_LOCAL_DATABASE=true (local testing).
 */
export function usesLocalDatabase(): boolean {
  if (isSupabaseConfigured()) return false;
  if (process.env.NODE_ENV === "production") {
    return process.env.ALLOW_LOCAL_DATABASE === "true";
  }
  return true;
}

/**
 * Local signed sessions and seed accounts — only on a developer machine
 * (`npm run dev`), never on the hosted production build.
 */
export function localDevAuthEnabled(): boolean {
  if (process.env.NODE_ENV === "production") return false;
  return usesLocalDatabase();
}

/** Admin/dashboard routes and mutating local actions. */
export function privilegedAppAccessEnabled(): boolean {
  return localDevAuthEnabled();
}

export function databaseLabel(): "local" | "supabase" {
  return usesLocalDatabase() ? "local" : "supabase";
}