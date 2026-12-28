"use server";

import { revalidatePath } from "next/cache";
import { assertSuperAdmin } from "@/lib/admin/access";
import { listAdminRegions } from "@/lib/admin/regions";
import { assignAdminRegions } from "@/lib/repositories/users";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { assertSafeServerActionOrigin } from "@/lib/security/server-action-origin";

async function requireSuper() {
  await assertSafeServerActionOrigin();
  if (!localDevAuthEnabled()) throw new Error("Forbidden");
  const user = await getCurrentUser();
  if (!user) throw new Error("Forbidden");
  assertSuperAdmin(user);
  return user;
}

/** Region slugs are fixed server-side — ignore tampered form fields beyond checkboxes. */
export async function assignRegionalAdminRegionsAction(formData: FormData) {
  const actor = await requireSuper();
  const targetUserId = String(formData.get("userId") ?? "").trim();
  if (!targetUserId) return;

  const regionSlugs = listAdminRegions()
    .map((r) => r.slug)
    .filter((slug) => formData.get(`region_${slug}`) === "on");

  await assignAdminRegions(actor, targetUserId, regionSlugs);
  revalidatePath("/admin/regions");
}