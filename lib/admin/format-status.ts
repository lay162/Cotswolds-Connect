const VERIFICATION_LABELS: Record<string, string> = {
  unverified: "Not verified",
  pending: "Verification in progress",
  verified: "Verified",
};

export function formatVerificationStatus(
  status: string | undefined,
): string {
  if (!status) return "Not verified";
  return VERIFICATION_LABELS[status] ?? status;
}