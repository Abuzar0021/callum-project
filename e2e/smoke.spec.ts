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

  test("demo clip displayed duration matches HTML5 media", async ({ page }) => {
    await page.goto("/video/amber-room-study");
    await dismissAgeGate(page);
    const video = page.locator("article video").first();
    await expect(video).toBeVisible({ timeout: 15_000 });
    await video.evaluate((el) => {
      const media = el as HTMLVideoElement;
      return new Promise<void>((resolve, reject) => {
        if (media.readyState >= 1) {
          resolve();
          return;
        }
        media.addEventListener("loadedmetadata", () => resolve(), { once: true });
        media.addEventListener("error", () => reject(new Error("media error")), { once: true });
      });
    });
    const mediaDuration = await video.evaluate((el) => (el as HTMLVideoElement).duration);
    expect(Number.isFinite(mediaDuration)).toBeTruthy();
    expect(mediaDuration).toBeGreaterThan(0);
    expect(mediaDuration).toBeLessThan(15);

    const displayed = page.locator("article").getByText(/^\d+:\d{2}$/).first();
    await expect(displayed).toBeVisible();
    const label = (await displayed.textContent())?.trim() ?? "";
    expect(label).not.toMatch(/^14:/);
    const [mins, secs] = label.split(":").map((n) => Number(n));
    const displayedSeconds = mins * 60 + secs;
    expect(Math.abs(displayedSeconds - Math.round(mediaDuration))).toBeLessThanOrEqual(1);

    const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(jsonLd.join("\n")).not.toMatch(/PT14M/);
  });

  test("categories index and category detail load", async ({ page }) => {
    await page.goto("/categories");
    await dismissAgeGate(page);
    await expect(page.getByRole("heading", { name: /^Categories$/i }).first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByRole("link", { name: /Editorial/i }).first()).toBeVisible();
    await page.getByRole("link", { name: /Editorial/i }).first().click();
    await expect(page).toHaveURL(/\/category\/editorial/);
    await expect(page.getByRole("heading", { name: /Editorial/i }).first()).toBeVisible({
      timeout: 15_000,
    });
  });

  test("categories nav points at /categories", async ({ page }) => {
    await page.goto("/");
    await dismissAgeGate(page);
    const categories = page.getByRole("link", { name: /^Categories$/i }).first();
    await expect(categories).toHaveAttribute("href", "/categories");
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


test.describe("editorial workflow safeguards", () => {
  test("keyword-to-draft mutation requires admin authentication", async ({ request }) => {
    const response = await request.post("/api/admin/keywords", {
      data: { action: "create-draft", id: "not-a-real-keyword" },
    });
    expect(response.status()).toBe(401);
  });

  test("media and SEO editing requires admin authentication", async ({ request }) => {
    const response = await request.patch("/api/admin/video/nonexistent-id", {
      data: {
        title: "Authorized editorial sample",
        description: "Approved test content",
        seoTitle: "Authorized sample",
        seoDescription: "Approved editorial clip",
        thumbnailUrl: "", posterUrl: "", streamUrl: "", categoryId: "",
      },
    });
    expect(response.status()).toBe(401);
  });

  test("edit screens redirect guests to login", async ({ page }) => {
    await page.goto("/admin/video/nonexistent-id/edit");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});

test("four-view lets visitors toggle loop, replace media, and switch layout", async ({ page }) => {
  await page.goto("/watch");
  await dismissAgeGate(page);
  await expect(page.locator(".grid-slot")).toHaveCount(4, { timeout: 15_000 });
  const first = page.locator(".grid-slot").first();
  const loop = first.getByRole("button", { name: /Loop (on|off)/i });
  await expect(loop).toBeVisible();
  const previous = await loop.getAttribute("aria-pressed");
  await loop.click();
  await expect(loop).toHaveAttribute("aria-pressed", previous === "true" ? "false" : "true");

  // Native library slots: exclusive audio — unmute one, others stay muted.
  const slots = page.locator(".grid-slot");
  const firstMute = first.getByRole("button", { name: /Mute audio|Unmute audio/i });
  await expect(firstMute).toBeVisible();
  if ((await firstMute.getAttribute("aria-pressed")) !== "true") {
    await firstMute.click();
  }
  await expect(firstMute).toHaveAttribute("aria-pressed", "true");
  const secondMute = slots.nth(1).getByRole("button", { name: /Mute audio|Unmute audio/i });
  await secondMute.click();
  await expect(secondMute).toHaveAttribute("aria-pressed", "true");
  await expect(firstMute).toHaveAttribute("aria-pressed", "false");

  await first.getByRole("button", { name: "Replace", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Replace slot" });
  await expect(dialog).toBeVisible();
  // Dialog autofocuses Close; Tab reaches library picker items.
  await expect(dialog.getByRole("button", { name: "Close", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.locator(".grid-picker-item").first()).toBeFocused();
  const choice = dialog.locator(".grid-picker-item").filter({ hasText: "North Window" }).first();
  await expect(choice).toBeVisible();
  await choice.click();
  await expect(page.locator(".grid-slot").first().getByText(/North Window/i)).toBeVisible();

  await page.getByRole("button", { name: "Single", exact: true }).click();
  await expect(page.locator(".grid-slot")).toHaveCount(1);
  await page.getByRole("button", { name: "Grid", exact: true }).click();
  await expect(page.locator(".grid-slot")).toHaveCount(4);

  // Honest copy: external embeds are provider-audio managed (no fake exclusive claim).
  await expect(page.getByText(/External embeds start muted/i)).toBeVisible();
});
