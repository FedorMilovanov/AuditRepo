import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const ANALYTICS = /(google-analytics\.com|googletagmanager\.com|mc\.yandex\.ru|analytics\.google\.com|doubleclick\.net)/;
const BASE = "http://localhost:8080";
const routes = ["/", "/gallery/", "/bento-torty/"];
const out = { anchor: "025b9b2 local _site", viewport: "390x844 DPR2 mobile", base: BASE, runs: [] };

async function newPage(track) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const hosts = [];
  page.on("request", (r) => { if (ANALYTICS.test(r.url())) hosts.push({ phase: track.phase, url: r.url().slice(0, 96) }); });
  return { ctx, page, hosts };
}
const state = (page) => page.evaluate(() => ({
  stored: localStorage.getItem("milovi_analytics_consent_v1"),
  overlayOpen: Boolean(document.querySelector(".mc-consent-overlay.is-open")),
  overlayPresent: Boolean(document.querySelector(".mc-consent-overlay")),
  gaDisable: window["ga-disable-G-94ZZ5B8YNY"],
  triggers: document.querySelectorAll(".mc-consent-trigger").length,
  dataLayer: (window.dataLayer || []).map((a) => (a && a[0] === "event" ? { ev: a[1], keys: Object.keys(a[2] || {}) } : { cmd: String(a[0]).slice(0, 20), arg: String(a[1]).slice(0, 40) })),
}));

for (const route of routes) {
  // ---- A: cold load, no interaction at all
  const A = await newPage({ phase: "beforeChoice" });
  await A.page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 60000 });
  await A.page.waitForTimeout(3000);
  const cold = await state(A.page);
  const beforeCount = A.hosts.length;
  // ---- B: deny
  A.track = { phase: "afterDeny" };
  await A.page.locator(".mc-consent-button--deny").click({ timeout: 8000 }).catch(() => {});
  await A.page.waitForTimeout(2500);
  const afterDeny = await state(A.page);
  const denyCount = A.hosts.length - beforeCount;
  // ---- C: reload same context -> does the dialog come back?
  A.track = { phase: "secondLoad" };
  await A.page.reload({ waitUntil: "domcontentloaded" });
  await A.page.waitForTimeout(2500);
  const second = await state(A.page);
  const secondLoadCount = A.hosts.length;
  await A.ctx.close();

  // ---- D: fresh context, allow
  const D = await newPage({ phase: "beforeChoice" });
  await D.page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 60000 });
  await D.page.waitForTimeout(2500);
  const beforeAllow = D.hosts.length;
  D.track = { phase: "afterAllow" };
  await D.page.locator(".mc-consent-button--allow").click({ timeout: 8000 }).catch(() => {});
  await D.page.waitForTimeout(4500);
  const afterAllow = await state(D.page);
  const allowRequests = D.hosts.slice(beforeAllow);
  await D.ctx.close();

  out.runs.push({
    route,
    coldLoad: { analyticsRequestsBeforeChoice: beforeCount, stored: cold.stored, overlayOpen: cold.overlayOpen, overlayPresent: cold.overlayPresent, gaDisable: cold.gaDisable, triggers: cold.triggers },
    deny: { newAnalyticsRequests: denyCount, stored: afterDeny.stored, overlayOpen: afterDeny.overlayOpen, gaDisable: afterDeny.gaDisable, triggers: afterDeny.triggers, dataLayer: afterDeny.dataLayer },
    secondLoadSameContext: { stored: second.stored, overlayOpen: second.overlayOpen, analyticsRequestsTotal: secondLoadCount, triggers: second.triggers },
    allow: { newAnalyticsRequests: allowRequests.length, requestHosts: [...new Set(allowRequests.map((r) => r.url.split("/")[2]))], stored: afterAllow.stored, gaDisable: afterAllow.gaDisable, triggers: afterAllow.triggers, dataLayer: afterAllow.dataLayer },
  });
}
console.log(JSON.stringify(out, null, 1));
await browser.close();
