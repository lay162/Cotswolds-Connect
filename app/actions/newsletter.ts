"use server";

import { logAudit } from "@/lib/platform/local/store";
import { usesLocalDatabase } from "@/lib/platform/runtime";
import { CONSENT_VERSION } from "@/lib/data/consent";

export type NewsletterResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

export async function subscribeNewsletter(
  _prev: NewsletterResult | null,
  formData: FormData,
): Promise<NewsletterResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const consent = formData.get("consent") === "on";

  if (!email || !email.includes("@")) {
    return { ok: false, message: "Enter a valid email address." };
  }
  if (!consent) {
    return { ok: false, message: "Please agree to receive updates." };
  }

  if (!usesLocalDatabase()) {
    return {
      ok: false,
      message: "Newsletter signup will persist once Supabase is connected.",
    };
  }

  await logAudit({
    action: "newsletter_subscribe",
    entity: "newsletter",
    entityId: email,
    detail: CONSENT_VERSION,
  });

  return {
    ok: true,
    message: "You are subscribed — look out for Cotswolds Connect updates.",
  };
}