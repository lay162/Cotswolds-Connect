import type { ZodError } from "zod";

const FIELD_LABELS: Record<string, string> = {
  email: "Email",
  password: "Password",
  currentPassword: "Current password",
  newPassword: "New password",
  confirmPassword: "Confirm password",
  displayName: "Display name",
  contactName: "Contact name",
  contactEmail: "Contact email",
  contactPhone: "Phone",
  description: "Description",
  title: "Title",
  body: "Review text",
  rating: "Rating",
  businessId: "Business",
  serviceCategorySlug: "Service type",
  townSlug: "Town or village",
  category: "Category",
  message: "Message",
  businessName: "Business name",
  companyNumber: "Company number",
  documentType: "Document type",
};

export function formatFieldLabel(field: string): string {
  return FIELD_LABELS[field] ?? field.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase());
}

function labelFor(field: string): string {
  return formatFieldLabel(field);
}

export type ValidationFailure = {
  ok: false;
  message: string;
  fieldErrors: Record<string, string[]>;
};

export function validationFailure(
  error: ZodError,
  fallback = "Please correct the fields below.",
): ValidationFailure {
  const fieldErrors = error.flatten().fieldErrors as Record<string, string[]>;
  const firstEntry = Object.entries(fieldErrors).find(([, messages]) => messages?.length);
  const message = firstEntry
    ? `${labelFor(firstEntry[0])}: ${firstEntry[1]![0]}`
    : fallback;
  return { ok: false, message, fieldErrors };
}