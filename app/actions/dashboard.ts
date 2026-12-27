"use server";

import { revalidatePath } from "next/cache";
import { updateBusinessProfile } from "@/lib/repositories/businesses";
import { getCurrentUser } from "@/lib/platform/session";

export async function saveBusinessProfileAction(formData: FormData): Promise<void> {
  const user = await getCurrentUser();
  if (!user?.businessId) return;

  await updateBusinessProfile(
    user.businessId,
    {
      tagline: String(formData.get("tagline") ?? ""),
      description: String(formData.get("description") ?? ""),
      phone: String(formData.get("phone") ?? "") || undefined,
      email: String(formData.get("email") ?? "") || undefined,
      website: String(formData.get("website") ?? "") || undefined,
      openingHours: String(formData.get("openingHours") ?? "") || undefined,
    },
    user.id,
  );

  revalidatePath("/dashboard");
  revalidatePath(`/business/${formData.get("slug")}`);
}