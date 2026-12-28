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
import { findUserByEmail, recordPasswordResetRequest } from "@/lib/repositories/users";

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

export type ForgotPasswordResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

/** Records intent only — no email delivery until provider is approved (see LOCAL_PASSWORD_RECOVERY.md). */
export async function requestPasswordResetAction(
  _prev: ForgotPasswordResult | null,
  formData: FormData,
): Promise<ForgotPasswordResult> {
  await assertSafeServerActionOrigin();
  if (!localDevAuthEnabled()) {
    return {
      ok: false,
      message: "Password recovery is not available in this environment yet.",
    };
  }
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return { ok: false, message: "Enter the email address on your account." };
  }
  await recordPasswordResetRequest(email);
  return {
    ok: true,
    message:
      "If an account exists for that email, we will send reset instructions once transactional email is enabled. Email is not connected yet — contact support via /contact or change your password while signed in at /account.",
  };
}