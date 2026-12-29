/**
 * Stage C6 — automated accessibility (axe) on representative routes and roles.
 */
import { test } from "@playwright/test";
import { loginAs } from "./helpers/auth";
import { expectNoSeriousAxeViolations } from "./helpers/axe-scan";
import { resetLocalStore } from "./helpers/reset-store";
import { setViewport } from "./helpers/viewports";

test.beforeAll(() => {
  resetLocalStore();
});

test.describe("C6 axe — public routes", () => {
  test("C6-A1 Home", async ({ page }) => {
    await page.goto("/");
    await expectNoSeriousAxeViolations(page, "/");
  });

  test("C6-A2 Login and join", async ({ page }) => {
    await page.goto("/login");
    await expectNoSeriousAxeViolations(page, "/login");
    await page.goto("/join");
    await expectNoSeriousAxeViolations(page, "/join");
  });

  test("C6-A3 Business directory and profile", async ({ page }) => {
    await page.goto("/business");
    await expectNoSeriousAxeViolations(page, "/business");
    await page.goto("/business/cotswold-plumbing-heating");
    await expectNoSeriousAxeViolations(page, "/business/cotswold-plumbing-heating");
  });

  test("C6-A4 Search and legal privacy", async ({ page }) => {
    await page.goto("/search?q=plumbing&kinds=businesses");
    await expectNoSeriousAxeViolations(page, "/search");
    await page.goto("/legal/privacy");
    await expectNoSeriousAxeViolations(page, "/legal/privacy");
  });
});

test.describe("C6 axe — authenticated roles", () => {
  test("C6-A5 Resident account and service request", async ({ page }) => {
    await loginAs(page, "resident@demo.cotswoldsconnect.local", "/account");
    await expectNoSeriousAxeViolations(page, "/account");
    await page.goto("/services/request");
    await expectNoSeriousAxeViolations(page, "/services/request");
  });

  test("C6-A6 Business dashboard", async ({ page }) => {
    await loginAs(page, "business@demo.cotswoldsconnect.local", "/dashboard");
    await expectNoSeriousAxeViolations(page, "/dashboard");
  });

  test("C6-A7 Super admin hub", async ({ page }) => {
    await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin");
    await expectNoSeriousAxeViolations(page, "/admin");
  });

  test("C6-A8 Regional admin hub", async ({ page }) => {
    await loginAs(page, "regional@demo.cotswoldsconnect.local", "/admin");
    await expectNoSeriousAxeViolations(page, "/admin regional");
  });

  test("C6-A9 Moderator hub", async ({ page }) => {
    await loginAs(page, "moderator@demo.cotswoldsconnect.local", "/admin");
    await expectNoSeriousAxeViolations(page, "/admin moderator");
  });
});

test.describe("C6 axe — mobile viewport", () => {
  test("C6-A10 Home and admin at 390px", async ({ page }) => {
    await setViewport(page, "phone");
    await page.goto("/");
    await expectNoSeriousAxeViolations(page, "/ @390");
    await loginAs(page, "admin@demo.cotswoldsconnect.local", "/admin");
    await expectNoSeriousAxeViolations(page, "/admin @390");
  });
});