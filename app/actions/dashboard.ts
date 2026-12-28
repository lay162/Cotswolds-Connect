"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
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

  const patch: Parameters<typeof updateBusinessProfile>[1] = {
    tagline: String(formData.get("tagline") ?? ""),
    description: String(formData.get("description") ?? ""),
    phone: String(formData.get("phone") ?? "") || undefined,
    email: String(formData.get("email") ?? "") || undefined,
    website: normalizeHttpsWebsite(String(formData.get("website") ?? "")),
    openingHours: String(formData.get("openingHours") ?? "") || undefined,
    addressLine: String(formData.get("addressLine") ?? "") || undefined,
    postcode: String(formData.get("postcode") ?? "") || undefined,
    primaryTownSlug: String(formData.get("primaryTownSlug") ?? "") || undefined,
  };
  if (serviceTownSlugs.length) patch.serviceTownSlugs = serviceTownSlugs;
  if (categorySlugs.length) patch.categorySlugs = categorySlugs;
  const logoUrl = String(formData.get("logoUrl") ?? "") || undefined;
  const coverUrl = String(formData.get("coverUrl") ?? "") || undefined;
  if (logoUrl) patch.logoUrl = logoUrl;
  if (coverUrl) patch.coverUrl = coverUrl;
  if (galleryUrls.length) patch.galleryUrls = galleryUrls;

  await updateBusinessProfile(user.businessId, patch, user.id, user);

  const slug = String(formData.get("slug") ?? "");
  revalidatePath("/dashboard");
  if (slug) revalidatePath(`/business/${slug}`);
  redirect("/dashboard?profileSaved=1");
}