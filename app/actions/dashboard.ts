"use server";

import { revalidatePath } from "next/cache";
import { updateBusinessProfile } from "@/lib/repositories/businesses";
import { getCurrentUser } from "@/lib/platform/session";
import { localDevAuthEnabled } from "@/lib/platform/runtime";
import { normalizeHttpsWebsite } from "@/lib/validations/http-url";

export async function saveBusinessProfileAction(formData: FormData): Promise<void> {
  if (!localDevAuthEnabled()) return;
  const user = await getCurrentUser();
  if (!user?.businessId) return;

  const serviceTownSlugs = String(formData.get("serviceTownSlugs") ?? "")
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const categorySlugs = String(formData.get("categorySlugs") ?? "")
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
  const galleryUrls = String(formData.get("galleryUrls") ?? "")
    .split(/\n/)
    .map((s) => s.trim())
    .filter((u) => u.startsWith("http"));

  await updateBusinessProfile(
    user.businessId,
    {
      tagline: String(formData.get("tagline") ?? ""),
      description: String(formData.get("description") ?? ""),
      phone: String(formData.get("phone") ?? "") || undefined,
      email: String(formData.get("email") ?? "") || undefined,
      website: normalizeHttpsWebsite(String(formData.get("website") ?? "")),
      openingHours: String(formData.get("openingHours") ?? "") || undefined,
      addressLine: String(formData.get("addressLine") ?? "") || undefined,
      postcode: String(formData.get("postcode") ?? "") || undefined,
      primaryTownSlug: String(formData.get("primaryTownSlug") ?? "") || undefined,
      serviceTownSlugs: serviceTownSlugs.length ? serviceTownSlugs : undefined,
      categorySlugs: categorySlugs.length ? categorySlugs : undefined,
      logoUrl: String(formData.get("logoUrl") ?? "") || undefined,
      coverUrl: String(formData.get("coverUrl") ?? "") || undefined,
      galleryUrls: galleryUrls.length ? galleryUrls : undefined,
    },
    user.id,
    user,
  );

  revalidatePath("/dashboard");
  revalidatePath(`/business/${formData.get("slug")}`);
}