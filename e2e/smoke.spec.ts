import { expect, test } from "@playwright/test";

test.describe("public smoke", () => {
  test("home has skip link and main landmark", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('a.skip-link[href="#main"]')).toBeAttached();
    await expect(page.locator("main#main")).toBeVisible();
    await expect(page.getByRole("link", { name: "Callum" })).toBeVisible();
  });

  test("search form is labeled", async ({ page }) => {
    await page.goto("/search");
    await expect(page.getByLabel(/search/i).first()).toBeVisible();
  });

  test("report form exposes reason select and policy link", async ({ page }) => {
    await page.goto("/report");
    await expect(page.getByLabel("Reason")).toBeVisible();
    await expect(page.getByRole("link", { name: "content policy", exact: true })).toBeVisible();
  });

  test("watch grid loads", async ({ page }) => {
    await page.goto("/watch");
    await expect(page.getByRole("heading", { name: /watch/i }).first()).toBeVisible();
  });
});

test.describe("admin smoke", () => {
  test("login rejects bad credentials", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel(/email/i).fill("nobody@example.com");
    await page.getByLabel(/password/i).fill("not-the-password");
    await page.getByRole("button", { name: /sign in|log in|login/i }).click();
    await expect(page.getByText(/invalid|error|failed/i).first()).toBeVisible({
      timeout: 10_000,
    });
  });
});
