"use server";

import { redirect } from "next/navigation";
import {
  clearSession,
  getCurrentUser,
  setSession,
} from "@/lib/platform/session";
import { readLocalStore } from "@/lib/platform/local/store";
import { localDevAuthEnabled, usesLocalDatabase } from "@/lib/platform/runtime";
import { safeRedirectPath } from "@/lib/security/safe-redirect";

export type AuthResult =
  | { ok: true }
  | { ok: false; message: string };

export async function signIn(
  _prev: AuthResult | null,
  formData: FormData,
): Promise<AuthResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const next = safeRedirectPath(String(formData.get("next") ?? "/"));

  if (!email) {
    return { ok: false, message: "Enter your email address." };
  }

  if (!localDevAuthEnabled()) {
    return {
      ok: false,
      message: usesLocalDatabase()
        ? "Sign-in is not available in this environment yet."
        : "Supabase authentication is not configured yet.",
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
  redirect(next);
}

/** Plain form action (no useActionState). */
export async function signInFromForm(formData: FormData) {
  await signIn(null, formData);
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