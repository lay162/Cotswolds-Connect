export function formatPlanPrice(pence: number | null): string {
  if (pence === null) return "Admin-configured pricing";
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(pence / 100);
}