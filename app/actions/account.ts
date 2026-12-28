"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { validationFailure } from "@/lib/form/zod-feedback";
import { getCurrentUser, setSession } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { listTowns } from "@/lib/data/catalog";
import { changeOwnPassword, updateOwnProfile } from "@/lib/repositories/users";
import { assertPasswordStrength } from "@/lib/security/password";
import { assertSafeServerActionOrigin } from "@/lib/security/server-action-origin";

const profileSchema = z.object({
  displayName: z.string().trim().min(1, "Enter your name").max(120),
  townId: z.string().uuid().optional().or(z.literal("")),
  interestSlugs: z.array(z.string()).default([]),
});

export type AccountProfileResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

export async function updateAccountProfileAction(
  _prev: AccountProfileResult | null,
  formData: FormData,
): Promise<AccountProfileResult> {
  await assertSafeServerActionOrigin();
  if (!localDevAuthEnabled()) {
    return { ok: false, message: "Account editing is not available here." };
  }
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Sign in to update your profile." };

  const interestSlugs = formData.getAll("interestSlugs").map(String);
  const parsed = profileSchema.safeParse({
    displayName: formData.get("displayName"),
    townId: formData.get("townId") || "",
    interestSlugs,
  });
  if (!parsed.success) {
    return validationFailure(parsed.error);
  }

  let homeTownSlug: string | undefined = user.homeTownSlug;
  if (parsed.data.townId) {
    const towns = await listTowns();
    homeTownSlug = towns.find((t) => t.id === parsed.data.townId)?.slug ?? homeTownSlug;
  } else {
    homeTownSlug = undefined;
  }

  try {
    await updateOwnProfile(user.id, user.id, {
      displayName: parsed.data.displayName,
      homeTownSlug,
      interests: parsed.data.interestSlugs,
    });
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : "Could not save profile.",
    };
  }

  revalidatePath("/account");
  return { ok: true, message: "Profile saved." };
}

export type ChangePasswordResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

export async function changePasswordAction(
  _prev: ChangePasswordResult | null,
  formData: FormData,
): Promise<ChangePasswordResult> {
  await assertSafeServerActionOrigin();
  if (!localDevAuthEnabled()) {
    return { ok: false, message: "Password changes are not available here." };
  }
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Sign in to change your password." };

  const currentPassword = String(formData.get("currentPassword") ?? "");
  const newPassword = String(formData.get("newPassword") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!currentPassword) return { ok: false, message: "Enter your current password." };
  const strength = assertPasswordStrength(newPassword);
  if (strength) return { ok: false, message: strength };
  if (newPassword !== confirmPassword) {
    return { ok: false, message: "New password and confirmation do not match." };
  }

  try {
    await changeOwnPassword(user.id, currentPassword, newPassword);
    await setSession(user.id);
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : "Could not change password.",
    };
  }

  revalidatePath("/account");
  return {
    ok: true,
    message: "Password updated. Other browsers were signed out automatically.",
  };
}