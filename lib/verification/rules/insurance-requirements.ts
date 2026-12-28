/** Categories where public liability insurance is expected (not mandatory for badge everywhere) */
const PLI_RECOMMENDED_CATEGORY_SLUGS = new Set([
  "trades",
  "plumbing",
  "electrical",
  "building",
  "cleaning",
  "catering",
  "food-drink",
  "events",
  "childcare",
  "health-beauty",
]);

export type InsurancePolicyExpectation = {
  /** If false, insurance badge is optional for this business profile */
  publicLiabilityExpected: boolean;
  note: string;
};

export function insuranceExpectationForCategory(
  categorySlug: string | undefined,
): InsurancePolicyExpectation {
  if (!categorySlug) {
    return {
      publicLiabilityExpected: false,
      note: "Insurance is optional supporting evidence unless your activity requires cover.",
    };
  }
  const expected = PLI_RECOMMENDED_CATEGORY_SLUGS.has(categorySlug);
  return {
    publicLiabilityExpected: expected,
    note: expected
      ? "Public liability (or equivalent) is commonly expected for your sector; upload only if you hold cover."
      : "Insurance is optional for your sector unless regulations or contracts require it.",
  };
}