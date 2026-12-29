import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/** Fail on serious/critical axe violations (WCAG 2.x A/AA ruleset). */
export async function expectNoSeriousAxeViolations(page: Page, context?: string): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "best-practice"])
    .analyze();

  const serious = results.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical",
  );

  if (serious.length > 0) {
    const summary = serious
      .map(
        (v) =>
          `${v.id} (${v.impact}): ${v.help} — ${v.nodes.length} node(s) e.g. ${v.nodes[0]?.target?.join(" ")}`,
      )
      .join("\n");
    expect(serious, `Axe violations${context ? ` on ${context}` : ""}:\n${summary}`).toEqual([]);
  }
}