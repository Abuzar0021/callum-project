/**
 * Deployed browser audit for non-explicit demo UI.
 * Captures screenshots at 390/768/1440/1920 after age-gate dismiss.
 * Usage:
 *   PLAYWRIGHT_BASE_URL=<preview> node scripts/browser-ui-audit.mjs
 */
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync, copyFileSync } from "node:fs";
import { resolve } from "node:path";

const baseURL =
  process.env.PLAYWRIGHT_BASE_URL ||
  process.env.JOURNEY_BASE_URL ||
  "http://127.0.0.1:3000";

const outDir =
  process.env.AUDIT_EVIDENCE_DIR ||
  "/cursor/stores/self/media/mvp-finish/acceptance/browser-ui-audit";

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const shotDir = resolve(outDir, `shots-${stamp}`);
mkdirSync(shotDir, { recursive: true });

const viewports = [
  { name: "390", width: 390, height: 844 },
  { name: "768", width: 768, height: 1024 },
  { name: "1440", width: 1440, height: 900 },
  { name: "1920", width: 1920, height: 1080 },
];

const routes = [
  { id: "home", path: "/" },
  { id: "search", path: "/search?q=window" },
  { id: "categories", path: "/categories" },
  { id: "category-editorial", path: "/category/editorial" },
  { id: "video-amber", path: "/video/amber-room-study" },
  { id: "watch4", path: "/watch" },
  { id: "admin-login", path: "/admin/login" },
];

const report = {
  at: new Date().toISOString(),
  baseURL: baseURL.replace(/([?&]_vercel_share=)[^&]+/, "$1REDACTED"),
  shotDir,
  viewports: viewports.map((v) => v.name),
  results: [],
  summary: {
    consoleErrors: 0,
    imageFailures: 0,
    overflowFailures: 0,
    durationMismatches: 0,
    durationFailures: 0,
    httpFailures: 0,
    keyboardOk: null,
  },
};

async function dismissAgeGate(page) {
  const enter = page.getByRole("button", { name: /^enter$/i });
  if (await enter.isVisible().catch(() => false)) {
    await enter.click();
    await page.waitForTimeout(300);
  }
}

async function collectConsole(page, bucket) {
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      bucket.push({ type: "console", text: msg.text().slice(0, 300) });
    }
  });
  page.on("pageerror", (err) => {
    bucket.push({ type: "pageerror", text: String(err.message || err).slice(0, 300) });
  });
}

async function brokenImages(page) {
  return page.evaluate(() => {
    const imgs = [...document.images];
    return imgs
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => ({
        src: (img.currentSrc || img.src || "").slice(0, 200),
        alt: img.alt || "",
      }));
  });
}

async function hasHorizontalOverflow(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    return {
      overflow: doc.scrollWidth > window.innerWidth + 1,
      scrollWidth: doc.scrollWidth,
      innerWidth: window.innerWidth,
    };
  });
}

async function checkDemoDuration(page) {
  const video = page.locator("article video").first();
  if (!(await video.count())) {
    throw new Error("expected demo video element is missing");
  }
  await video.evaluate((el) => {
    const media = el;
    return new Promise((resolve, reject) => {
      if (media.readyState >= 1 && Number.isFinite(media.duration)) return resolve();
      const timeout = setTimeout(
        () => reject(new Error("timed out waiting for playable media metadata")),
        8000,
      );
      media.addEventListener("loadedmetadata", () => {
        clearTimeout(timeout);
        if (Number.isFinite(media.duration)) resolve();
        else reject(new Error("loaded metadata has no finite media duration"));
      }, { once: true });
      media.addEventListener("error", () => {
        clearTimeout(timeout);
        reject(new Error("media error"));
      }, { once: true });
    });
  });
  const mediaDuration = await video.evaluate((el) => el.duration);
  const displayed = page.locator("article").getByText(/^\d+:\d{2}$/).first();
  const label = (await displayed.textContent().catch(() => ""))?.trim() || "";
  const [mins, secs] = label.split(":").map((n) => Number(n));
  const displayedSeconds = Number.isFinite(mins) ? mins * 60 + secs : null;
  const jsonLd = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(
    "\n",
  );
  const jsonLdSnippet = jsonLd.match(/"duration"\s*:\s*"((?:PT)(?:\d+H)?(?:\d+M)?(?:\d+S)?)"/)?.[1] || null;
  const durationParts = jsonLdSnippet?.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  const jsonLdSeconds = durationParts
    ? Number(durationParts[1] || 0) * 3600 +
      Number(durationParts[2] || 0) * 60 +
      Number(durationParts[3] || 0)
    : null;
  const mediaSeconds = Number.isFinite(mediaDuration) ? Math.round(mediaDuration) : null;
  const displayMatches = displayedSeconds != null && mediaSeconds != null &&
    Math.abs(displayedSeconds - mediaSeconds) <= 1;
  const jsonLdMatches = jsonLdSeconds != null && mediaSeconds != null &&
    Math.abs(jsonLdSeconds - mediaSeconds) <= 1;
  return {
    present: true,
    mediaDuration,
    label,
    displayedSeconds,
    mediaSeconds,
    jsonLdSnippet,
    jsonLdSeconds,
    displayMatches,
    jsonLdMatches,
    match: displayMatches && jsonLdMatches,
  };
}

async function keyboardWatchCheck(page) {
  await page.goto(withShare("/watch"), { waitUntil: "domcontentloaded" });
  await dismissAgeGate(page);
  await page.waitForSelector(".grid-slot", { timeout: 15000 });
  const first = page.locator(".grid-slot").first();
  const loop = first.getByRole("button", { name: /Loop (on|off)/i });
  await expectVisible(loop);
  await loop.focus();
  const before = await loop.getAttribute("aria-pressed");
  await page.keyboard.press("Space");
  await page.waitForTimeout(250);
  const afterSpace = await loop.getAttribute("aria-pressed");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(250);
  const afterEnter = await loop.getAttribute("aria-pressed");
  return {
    focused: true,
    toggledWithSpace: before !== afterSpace,
    toggledWithEnter: afterSpace !== afterEnter,
    before,
    afterSpace,
    afterEnter,
  };
}

async function expectVisible(locator) {
  await locator.waitFor({ state: "visible", timeout: 15000 });
}

function withShare(path) {
  const u = new URL(path, baseURL);
  try {
    const share = new URL(baseURL).searchParams.get("_vercel_share");
    if (share) u.searchParams.set("_vercel_share", share);
  } catch {
    /* ignore */
  }
  return u.toString();
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const vp of viewports) {
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        deviceScaleFactor: 1,
      });
      const page = await context.newPage();
      const errors = [];
      await collectConsole(page, errors);

      for (const route of routes) {
        const entry = {
          viewport: vp.name,
          route: route.id,
          path: route.path,
          status: null,
          overflow: null,
          brokenImages: [],
          consoleErrors: [],
          duration: null,
          screenshot: null,
        };
        try {
          const res = await page.goto(withShare(route.path), {
            waitUntil: "domcontentloaded",
            timeout: 45000,
          });
          entry.status = res?.status() ?? null;
          await dismissAgeGate(page);
          await page.waitForTimeout(500);

          entry.overflow = await hasHorizontalOverflow(page);
          entry.brokenImages = await brokenImages(page);
          entry.consoleErrors = [...errors];
          errors.length = 0;

          if (route.id === "video-amber") {
            entry.duration = await checkDemoDuration(page).catch((e) => ({
              present: false,
              error: String(e.message || e).slice(0, 200),
            }));
            if (!entry.duration.present || entry.duration.match !== true) {
              report.summary.durationFailures += 1;
            }
          }

          const file = `${vp.name}-${route.id}.png`;
          const full = resolve(shotDir, file);
          await page.screenshot({ path: full, fullPage: true });
          entry.screenshot = full;

          if (entry.status == null || entry.status < 200 || entry.status >= 400) {
            report.summary.httpFailures += 1;
          }
          if (entry.overflow?.overflow) report.summary.overflowFailures += 1;
          if (entry.brokenImages.length) report.summary.imageFailures += 1;
          if (entry.consoleErrors.length) report.summary.consoleErrors += entry.consoleErrors.length;
          if (entry.duration && entry.duration.present && entry.duration.match === false) {
            report.summary.durationMismatches += 1;
          }
        } catch (e) {
          entry.error = String(e.message || e).slice(0, 400);
          report.summary.httpFailures += 1;
        }
        report.results.push(entry);
        console.log(
          `OK ${vp.name} ${route.id}`,
          JSON.stringify({
            status: entry.status,
            overflow: entry.overflow?.overflow,
            broken: entry.brokenImages.length,
            console: entry.consoleErrors.length,
          }),
        );
      }

      await context.close();
    }

    // Keyboard check once at desktop width
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    });
    const page = await context.newPage();
    try {
      report.summary.keyboardOk = await keyboardWatchCheck(page);
      console.log("OK keyboard-watch", JSON.stringify(report.summary.keyboardOk));
    } catch (e) {
      report.summary.keyboardOk = { error: String(e.message || e).slice(0, 300) };
      console.log("FAIL keyboard-watch", report.summary.keyboardOk.error);
    }
    await context.close();
  } finally {
    await browser.close();
  }

  const reportPath = resolve(outDir, `browser-ui-audit-${stamp}.json`);
  writeFileSync(reportPath, JSON.stringify(report, null, 2) + "\n");
  // Stable pointer for handover
  copyFileSync(reportPath, resolve(outDir, "browser-ui-audit-latest.json"));
  console.log("REPORT", reportPath);
  console.log("SHOTS", shotDir);
  console.log(
    "SUMMARY",
    JSON.stringify({
      ...report.summary,
      routes: report.results.length,
      shotDir,
    }),
  );
  const keyboardFailed =
    !report.summary.keyboardOk ||
    report.summary.keyboardOk.error ||
    !report.summary.keyboardOk.toggledWithSpace ||
    !report.summary.keyboardOk.toggledWithEnter;
  const failed =
    report.summary.consoleErrors > 0 ||
    report.summary.imageFailures > 0 ||
    report.summary.overflowFailures > 0 ||
    report.summary.durationMismatches > 0 ||
    report.summary.durationFailures > 0 ||
    report.summary.httpFailures > 0 ||
    keyboardFailed;
  if (failed) {
    console.error("FAIL acceptance audit: one or more required checks failed");
    process.exitCode = 1;
  } else {
    console.log("PASS acceptance audit: all required checks passed");
  }
}

main().catch((err) => {
  console.error("FAIL unexpected", err instanceof Error ? err.message : err);
  process.exit(99);
});
