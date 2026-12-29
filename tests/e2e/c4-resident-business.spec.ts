/**
 * Stage C4 — resident & business experience (browser journeys).
 */
import { expect, test } from "@playwright/test";
import { loginAs, DEMO_PASSWORD } from "./helpers/auth";
import { resetLocalStore } from "./helpers/reset-store";
import { captureC4, ensureC4ScreenshotDir } from "./helpers/screenshots-c4";

test.describe.configure({ mode: "serial" });

const TEMP_PASSWORD = "CotswoldsTempC4_99!";
const ORIGINAL_DISPLAY = "Jordan Resident";

test.beforeAll(() => {
  resetLocalStore();
  ensureC4ScreenshotDir();
});

test("C4.1 Footer — session-aware account link", async ({ page }) => {
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/");
  await expect(page.getByRole("link", { name: /Jordan · Account/i })).toBeVisible();
  await captureC4(page, "c4-01-footer-session-aware.png");
});

test("C4.2 Join — signed-in redirect and account notice", async ({ page }) => {
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/account");
  await page.goto("/join");
  await expect(page).toHaveURL(/\/account\?notice=already-signed-in/);
  await expect(page.getByRole("status")).toContainText(/already signed in/i);
  await captureC4(page, "c4-02-join-notice.png");
});

test("C4.3 Resident — empty messages state", async ({ page }) => {
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/account/messages");
  await expect(page.getByText("No conversations yet.")).toBeVisible();
  await captureC4(page, "c4-03-messages-empty.png");
});

test("C4.4 Service enquiry — field validation", async ({ page }) => {
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/services/request");
  await page.getByRole("button", { name: /submit enquiry/i }).click();
  await expect(page.getByText(/describe what you need/i).first()).toBeVisible();
  await captureC4(page, "c4-04-service-validation.png");
});

test("C4.5 Service enquiry — submit and persist on enquiries", async ({ page }) => {
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/services/request");
  await page.locator("#serviceCategorySlug").selectOption("plumbing");
  await page.locator("#townSlug").selectOption("stow-on-the-wold");
  await page.locator("#description").fill(
    "C4 browser test — need a boiler service check before winter in Stow.",
  );
  await page.locator("#contactName").fill("Jordan Resident");
  await page.locator("#contactEmail").fill("resident@demo.cotswoldsconnect.local");
  await page.locator('input[name="consent"]').check();
  await page.getByRole("button", { name: /submit enquiry/i }).click();
  await expect(page.getByText(/thank you — your enquiry has been sent/i)).toBeVisible({
    timeout: 15_000,
  });
  await page.goto("/account/enquiries");
  await expect(page.getByText(/boiler service check before winter/i)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/boiler service check before winter/i)).toBeVisible();
  await captureC4(page, "c4-05-enquiry-persists.png");
});

test("C4.6 Account profile — save and reload", async ({ page }) => {
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/account");
  const nameInput = page.locator("#displayName");
  await nameInput.fill("Jordan Resident (C4 test)");
  await page.getByRole("button", { name: /save profile/i }).click();
  await expect(page.getByText(/profile saved/i)).toBeVisible();
  await page.reload();
  await expect(nameInput).toHaveValue("Jordan Resident (C4 test)");
  await nameInput.fill(ORIGINAL_DISPLAY);
  await page.getByRole("button", { name: /save profile/i }).click();
  await expect(page.getByText(/profile saved/i)).toBeVisible();
  await captureC4(page, "c4-06-profile-persists.png");
});

test("C4.7 Community post — submit success", async ({ page }) => {
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/community/new");
  await page.locator("#title").fill("C4 demo discussion post");
  await page.locator("#body").fill(
    "Browser verification post body with enough characters for moderation queue.",
  );
  await page.getByRole("button", { name: /submit for moderation/i }).click();
  await expect(page.getByText(/submitted for moderation/i)).toBeVisible();
  await captureC4(page, "c4-07-community-post-success.png");
});

test("C4.8 Review — submit on Lark's Coffee House", async ({ page }) => {
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/business/the-larks-coffee-house");
  await page.locator("#body").fill(
    "Lovely demo café visit — great cake and friendly staff by the river.",
  );
  await page.getByRole("button", { name: /submit review/i }).click();
  await expect(page.getByText(/submitted for moderation/i)).toBeVisible();
  await captureC4(page, "c4-08-review-submitted.png");
});

test("C4.9 Review — duplicate rejected on Burford", async ({ page }) => {
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/business/burford-craft-supplies-demo");
  await page.locator("#body").fill(
    "Attempting a second review should fail because one already exists for this account.",
  );
  await page.getByRole("button", { name: /submit review/i }).click();
  await expect(page.getByText(/already submitted a review/i)).toBeVisible();
  await captureC4(page, "c4-09-review-duplicate-error.png");
});

test("C4.10 Message business — thread in inbox after reload", async ({ page }) => {
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/business/cotswold-plumbing-heating");
  await page.locator("#message-subject").fill("C4 test question about heating");
  await page.locator("#message-body").fill("Hello — checking availability for a service visit next week.");
  await page.getByRole("button", { name: /send message/i }).click();
  await expect(page).toHaveURL(/\/account\/messages\?thread=/);
  await page.reload();
  await expect(page.getByText("C4 test question about heating")).toBeVisible();
  await captureC4(page, "c4-10-message-thread.png");
});

test("C4.11 Resident — admin access denied", async ({ page }) => {
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/admin");
  await expect(page).toHaveURL(/access-denied/);
  await captureC4(page, "c4-11-resident-denied-admin.png");
});

test("C4.12 Business — profile save persists on public listing", async ({ page }) => {
  await loginAs(page, "business@demo.cotswoldsconnect.local", "/dashboard");
  const tagline = page.locator("#tagline");
  await expect(tagline).toBeVisible();
  const original = await tagline.inputValue();
  const updated = `${original} [C4 verified]`;
  await tagline.fill(updated);
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page).toHaveURL(/profileSaved=1/);
  await expect(page.getByText(/profile saved/i)).toBeVisible();
  await page.goto("/business/cotswold-plumbing-heating");
  await expect(page.getByText(updated)).toBeVisible();
  await page.reload();
  await expect(page.getByText(updated)).toBeVisible();
  await loginAs(page, "business@demo.cotswoldsconnect.local", "/dashboard");
  await page.locator("#tagline").fill(original);
  await page.getByRole("button", { name: "Save profile" }).click();
  await captureC4(page, "c4-12-business-profile-persists.png");
});

test("C4.13 Business — submit event (pending list)", async ({ page }) => {
  await loginAs(page, "business@demo.cotswoldsconnect.local", "/dashboard/events");
  await page.locator("#title").fill("C4 open day demo event");
  await page.locator("#description").fill(
    "Demonstration event submission for moderation before What's On listing.",
  );
  await page.locator("#startsAt").fill("2027-09-10T14:00");
  await page.getByRole("button", { name: /save event/i }).click();
  await expect(page.getByText(/sent for moderation/i)).toBeVisible();
  await expect(page.getByText("C4 open day demo event")).toBeVisible();
  await page.reload();
  await expect(page.getByText("C4 open day demo event")).toBeVisible();
  await captureC4(page, "c4-13-event-pending-persists.png");
});

test("C4.14 Business — review response workflow", async ({ page }) => {
  await loginAs(page, "business@demo.cotswoldsconnect.local", "/dashboard/reviews");
  await expect(page.getByText(/published demo review/i)).toBeVisible();
  const replyField = page.getByPlaceholder(/professional reply/i);
  if (await replyField.isVisible()) {
    await replyField.fill("Thanks for the kind words — glad we could help (C4).");
    await page.getByRole("button", { name: "Submit" }).click();
    await page.reload();
  }
  await expect(page.getByText(/Awaiting moderation/i)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Awaiting moderation/i)).toBeVisible();
  await captureC4(page, "c4-14-review-response-pending.png");
});

test("C4.15 Business — leads inbox shows resident enquiry", async ({ page }) => {
  await loginAs(page, "business@demo.cotswoldsconnect.local", "/dashboard/leads");
  await expect(page.getByText(/boiler service check before winter/i)).toBeVisible();
  await captureC4(page, "c4-15-business-leads.png");
});

test("C4.16 Business — admin access denied", async ({ page }) => {
  await loginAs(page, "business@demo.cotswoldsconnect.local", "/admin");
  await expect(page).toHaveURL(/access-denied/);
  await captureC4(page, "c4-16-business-denied-admin.png");
});

test("C4.17 Mobile 390px — service request and account", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/services/request");
  await expect(page.getByLabel(/service type/i)).toBeVisible();
  await page.goto("/account");
  await expect(page.getByRole("heading", { name: /your account/i })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
  expect(overflow).toBe(false);
  await captureC4(page, "c4-17-mobile-resident.png");
});

test("C4.18 Password change — success and restore demo password", async ({ page }) => {
  await loginAs(page, "resident@demo.cotswoldsconnect.local", "/account");
  await page.locator("#currentPassword").fill(DEMO_PASSWORD);
  await page.locator("#newPassword").fill(TEMP_PASSWORD);
  await page.locator("#confirmPassword").fill(TEMP_PASSWORD);
  await page.getByRole("button", { name: /update password/i }).click();
  await expect(page.getByText(/password updated/i)).toBeVisible();
  await page.context().clearCookies();
  await page.goto("/login?next=/account");
  await page.getByLabel(/email/i).fill("resident@demo.cotswoldsconnect.local");
  await page.getByLabel(/password/i).fill(TEMP_PASSWORD);
  await Promise.all([
    page.waitForURL(/\/account/),
    page.getByRole("button", { name: /sign in/i }).click(),
  ]);
  await page.locator("#currentPassword").fill(TEMP_PASSWORD);
  await page.locator("#newPassword").fill(DEMO_PASSWORD);
  await page.locator("#confirmPassword").fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: /update password/i }).click();
  await expect(page.getByText(/password updated/i)).toBeVisible();
  await captureC4(page, "c4-18-password-change-restore.png");
});