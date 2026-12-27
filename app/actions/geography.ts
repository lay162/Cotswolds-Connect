"use server";

import { revalidatePath } from "next/cache";
import { upsertTownAdminNotes } from "@/lib/repositories/admin";
import { canAccessAdmin, getCurrentUser } from "@/lib/platform/session";

export async function saveTownAdminNotesAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user || !canAccessAdmin(user.role)) throw new Error("Forbidden");

  const slug = String(formData.get("townSlug") ?? "").trim();
  const adminNotes = String(formData.get("adminNotes") ?? "").trim();
  if (!slug) return;

  await upsertTownAdminNotes(slug, adminNotes, user.id);
  revalidatePath("/admin/geography");
  revalidatePath("/admin");
}