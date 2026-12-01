import { expect, test } from "@playwright/test";

async function dismissAgeGate(page: import("@playwright/test").Page) {
  const enter = page.getByRole("button", { name: /^enter$/i });
  if (await enter.isVisible().catch(() => false)) {
    await enter.click();
  }
}

test.describe("public smoke", () => {
  test("home has brand, skip link, and catalog", async ({ page }) => {
    await page.goto("/");
    await dismissAgeGate(page);
    await expect(page.locator('a.skip-link[href="#main"]')).toBeAttached();
    await expect(page.locator("main#main")).toBeVisible();
    await expect(page.getByText(/VELAFOUR|Callum/i).first()).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Discover videos\. Watch your way\./i }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: /Featured picks/i })).toBeVisible();
    await expect(page.getByText(/^DEMO$/i).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /Amber Room Study/i }).first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("search form is labeled and filters", async ({ page }) => {
    await page.goto("/search");
    await dismissAgeGate(page);
    await expect(page.getByLabel(/search/i).first()).toBeVisible();
    await page.getByLabel(/search/i).first().fill("window");
    await page.locator("main#main").getByRole("button", { name: /^search$/i }).click();
    await expect(page.getByRole("link", { name: /North Window/i }).first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("report form exposes reason select and policy link", async ({ page }) => {
    await page.goto("/report");
    await expect(page.getByLabel("Reason")).toBeVisible();
    await expect(page.getByRole("link", { name: "content policy", exact: true })).toBeVisible();
  });

  test("watch grid loads four slots", async ({ page }) => {
    await page.goto("/watch");
    await dismissAgeGate(page);
    await expect(page.getByRole("heading", { name: /watch/i }).first()).toBeVisible();
    await expect(page.locator(".grid-slot")).toHaveCount(4, { timeout: 15_000 });
  });

  test("video detail loads", async ({ page }) => {
    await page.goto("/video/amber-room-study");
    await dismissAgeGate(page);
    await expect(page.getByRole("heading", { name: /Amber Room Study/i }).first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("category page loads", async ({ page }) => {
    await page.goto("/category/editorial");
    await dismissAgeGate(page);
    await expect(page.getByRole("heading", { name: /Editorial/i }).first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("robots.txt is served", async ({ request }) => {
    const res = await request.get("/robots.txt");
    expect(res.ok()).toBeTruthy();
    const body = await res.text();
    expect(body.length).toBeGreaterThan(0);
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

const viewports = [
  { name: "mobile-390", width: 390, height: 844 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1440", width: 1440, height: 900 },
] as const;

for (const vp of viewports) {
  test.describe(`viewport ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test("home renders without horizontal overflow", async ({ page }) => {
      await page.goto("/");
      await dismissAgeGate(page);
      await expect(page.locator("main#main")).toBeVisible();
      const overflow = await page.evaluate(() => {
        const doc = document.documentElement;
        return doc.scrollWidth > doc.clientWidth + 1;
      });
      expect(overflow).toBeFalsy();
    });
  });
}
