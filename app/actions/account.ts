"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { listTowns } from "@/lib/data/catalog";
import { updateOwnProfile } from "@/lib/repositories/users";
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
    return {
      ok: false,
      message: "Check the form fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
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