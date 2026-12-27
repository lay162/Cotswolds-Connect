"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  businessInterestSchema,
  callbackRequestSchema,
  foundingApplicationSchema,
  residentSignupSchema,
} from "@/lib/validations/acquisition";

export type ActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

function fail(message: string, fieldErrors?: Record<string, string[]>): ActionResult {
  return { ok: false, message, fieldErrors };
}

export async function submitBusinessInterest(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = businessInterestSchema.safeParse({
    businessName: formData.get("businessName"),
    contactName: formData.get("contactName"),
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
    townId: formData.get("townId") || "",
    categorySlug: formData.get("categorySlug") || undefined,
    message: formData.get("message") || undefined,
    wantsFounding: formData.get("wantsFounding") === "on",
  });

  if (!parsed.success) {
    return fail("Check the form fields.", parsed.error.flatten().fieldErrors);
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: true,
      message:
        "Preview mode: database not connected. Configure Supabase env vars to store submissions.",
    };
  }

  const supabase = await createClient();
  if (!supabase) return fail("Service unavailable.");

  const { error } = await supabase.from("business_interest_submissions").insert({
    business_name: parsed.data.businessName,
    contact_name: parsed.data.contactName,
    email: parsed.data.email,
    phone: parsed.data.phone ?? null,
    town_id: parsed.data.townId || null,
    message: parsed.data.message ?? null,
    wants_founding: parsed.data.wantsFounding,
  });

  if (error) return fail("Could not save your interest. Please try again.");

  revalidatePath("/for-businesses/recruit");
  return {
    ok: true,
    message: "Thank you — we have recorded your interest. Our team will be in touch.",
  };
}

export async function submitCallbackRequest(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = callbackRequestSchema.safeParse({
    contactName: formData.get("contactName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    preferredTimes: formData.get("preferredTimes") || undefined,
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return fail("Check the form fields.", parsed.error.flatten().fieldErrors);
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: true,
      message: "Preview mode: callback request validated (database not connected).",
    };
  }

  const supabase = await createClient();
  if (!supabase) return fail("Service unavailable.");

  const { error } = await supabase.from("business_callback_requests").insert({
    contact_name: parsed.data.contactName,
    email: parsed.data.email,
    phone: parsed.data.phone,
    preferred_times: parsed.data.preferredTimes ?? null,
    notes: parsed.data.notes ?? null,
  });

  if (error) return fail("Could not save your callback request.");

  return { ok: true, message: "Callback request received — we will contact you shortly." };
}

export async function submitFoundingApplication(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = foundingApplicationSchema.safeParse({
    businessName: formData.get("businessName"),
    contactName: formData.get("contactName"),
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
    townId: formData.get("townId") || "",
    website: formData.get("website") || "",
    pitch: formData.get("pitch"),
  });

  if (!parsed.success) {
    return fail("Check the form fields.", parsed.error.flatten().fieldErrors);
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: true,
      message:
        "Preview mode: founding application validated (database not connected).",
    };
  }

  const supabase = await createClient();
  if (!supabase) return fail("Service unavailable.");

  const { data: programme } = await supabase
    .from("founding_programmes")
    .select("id")
    .eq("slug", "founding-2026")
    .eq("is_active", true)
    .maybeSingle();

  if (!programme) return fail("Founding programme is not open.");

  const { error } = await supabase.from("founding_applications").insert({
    programme_id: programme.id,
    business_name: parsed.data.businessName,
    contact_name: parsed.data.contactName,
    email: parsed.data.email,
    phone: parsed.data.phone ?? null,
    town_id: parsed.data.townId || null,
    website: parsed.data.website || null,
    pitch: parsed.data.pitch,
    status: "pending",
  });

  if (error) return fail("Could not submit founding application.");

  return {
    ok: true,
    message:
      "Founding application received. An administrator will review it — you will not be charged automatically.",
  };
}

export async function submitResidentSignup(
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const interestSlugs = formData.getAll("interestSlugs").map(String);
  const parsed = residentSignupSchema.safeParse({
    email: formData.get("email"),
    displayName: formData.get("displayName") || undefined,
    townId: formData.get("townId"),
    interestSlugs,
    newsletterOptIn: formData.get("newsletterOptIn") === "on",
    consentVersion: formData.get("consentVersion"),
    acceptPrivacy: formData.get("acceptPrivacy") === "on" ? true : undefined,
  });

  if (!parsed.success) {
    return fail("Check the form fields.", parsed.error.flatten().fieldErrors);
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: true,
      message: "Preview mode: resident signup validated (database not connected).",
    };
  }

  const supabase = await createClient();
  if (!supabase) return fail("Service unavailable.");

  const { data: signup, error } = await supabase
    .from("resident_signups")
    .insert({
      email: parsed.data.email,
      display_name: parsed.data.displayName ?? null,
      town_id: parsed.data.townId,
      newsletter_opt_in: parsed.data.newsletterOptIn,
      consent_version: parsed.data.consentVersion,
    })
    .select("id")
    .single();

  if (error) return fail("Could not complete signup.");

  if (parsed.data.newsletterOptIn) {
    await supabase.from("newsletter_consents").insert({
      email: parsed.data.email,
      opted_in: true,
      consent_version: parsed.data.consentVersion,
      lawful_basis: "consent",
      source: "resident_signup",
      resident_signup_id: signup.id,
    });
  }

  revalidatePath("/join");
  return {
    ok: true,
    message: "Welcome to Cotswolds Connect — your community registration is saved.",
  };
}