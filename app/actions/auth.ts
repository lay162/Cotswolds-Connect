"use server";

import { redirect } from "next/navigation";
import {
  clearSession,
  getCurrentUser,
  setSession,
} from "@/lib/platform/session";
import { localDevAuthEnabled, usesLocalDatabase } from "@/lib/platform/runtime";
import { safeRedirectPath } from "@/lib/security/safe-redirect";
import { verifyPassword } from "@/lib/security/password";
import {
  checkLoginAllowed,
  recordLoginFailure,
  recordLoginSuccess,
} from "@/lib/security/login-rate-limit";
import { assertSafeServerActionOrigin } from "@/lib/security/server-action-origin";
import { findUserByEmail } from "@/lib/repositories/users";

export type AuthResult =
  | { ok: true }
  | { ok: false; message: string };

export async function signIn(
  _prev: AuthResult | null,
  formData: FormData,
): Promise<AuthResult> {
  await assertSafeServerActionOrigin();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeRedirectPath(String(formData.get("next") ?? "/"));

  if (!email) {
    return { ok: false, message: "Enter your email address." };
  }
  if (!password) {
    return { ok: false, message: "Enter your password." };
  }

  const rateLimited = checkLoginAllowed(email);
  if (rateLimited) {
    return { ok: false, message: rateLimited };
  }

  if (!localDevAuthEnabled()) {
    return {
      ok: false,
      message: usesLocalDatabase()
        ? "Sign-in is not available in this environment yet."
        : "Supabase authentication is not configured yet.",
    };
  }

  const user = findUserByEmail(email);
  if (!user) {
    return {
      ok: false,
      message:
        "No account found for that email. Register as a resident or use a demo account below.",
    };
  }
  if (!user.passwordHash || !verifyPassword(password, user.passwordHash)) {
    recordLoginFailure(email);
    return { ok: false, message: "Incorrect email or password." };
  }

  recordLoginSuccess(email);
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