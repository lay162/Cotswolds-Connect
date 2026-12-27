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

/** Passwordless seed accounts — local development only, never on hosted production. */
export function localDevAuthEnabled(): boolean {
  return usesLocalDatabase() && process.env.NODE_ENV !== "production";
}

export function databaseLabel(): "local" | "supabase" {
  return usesLocalDatabase() ? "local" : "supabase";
}