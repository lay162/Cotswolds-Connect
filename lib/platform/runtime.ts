import { isSupabaseConfigured } from "@/lib/supabase/env";

/** Local JSON persistence mirrors production schema until Supabase env vars are set. */
export function usesLocalDatabase(): boolean {
  return !isSupabaseConfigured();
}

export function databaseLabel(): "local" | "supabase" {
  return usesLocalDatabase() ? "local" : "supabase";
}