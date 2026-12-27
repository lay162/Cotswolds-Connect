"use server";

import { redirect } from "next/navigation";
import {
  clearSession,
  getCurrentUser,
  setSession,
} from "@/lib/platform/session";
import { readLocalStore } from "@/lib/platform/local/store";
import { usesLocalDatabase } from "@/lib/platform/runtime";

export type AuthResult =
  | { ok: true }
  | { ok: false; message: string };

export async function signIn(
  _prev: AuthResult | null,
  formData: FormData,
): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const next = String(formData.get("next") ?? "/").trim() || "/";

  if (!email) {
    return { ok: false, message: "Enter your email address." };
  }

  if (!usesLocalDatabase()) {
    return {
      ok: false,
      message: "Supabase authentication is not configured yet.",
    };
  }

  const user = readLocalStore().users.find(
    (u) => u.email.toLowerCase() === email,
  );
  if (!user) {
    return {
      ok: false,
      message:
        "No account found for that email. Use a local development account listed below.",
    };
  }

  await setSession(user.id);
  redirect(next.startsWith("/") ? next : "/");
}

export async function signOut() {
  await clearSession();
  redirect("/");
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}