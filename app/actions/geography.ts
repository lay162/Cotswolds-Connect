"use server";

import { revalidatePath } from "next/cache";
import { assertRegionalScopeForTownOverride } from "@/lib/admin/scope-guard";
import { upsertTownAdminNotes } from "@/lib/repositories/admin";
import { canAccessAdmin, getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";

export async function saveTownAdminNotesAction(formData: FormData) {
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) throw new Error("Forbidden");

  const slug = String(formData.get("townSlug") ?? "").trim();
  const adminNotes = String(formData.get("adminNotes") ?? "").trim();
  if (!slug) return;
  assertRegionalScopeForTownOverride(user, slug);

  await upsertTownAdminNotes(slug, adminNotes, user.id);
  revalidatePath("/admin/geography");
  revalidatePath("/admin");
}