/** Companies House company_status values that allow automatic register confirmation */
export function isActiveRegisterStatus(status: string): boolean {
  return status.toLowerCase() === "active";
}

export function describeRegisterStatusRisk(status: string): string {
  const s = status.toLowerCase();
  if (s === "active") return "active";
  if (s === "dissolved") return "dissolved";
  if (s === "liquidation") return "in liquidation";
  if (s === "administration") return "in administration";
  return `status: ${status}`;
}