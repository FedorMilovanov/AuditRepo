#!/usr/bin/env node
/**
 * Read-only Chromium probe for the current-main Search/Scripture surfaces.
 * It records exploratory behavior only; it is not an acceptance certificate.
 *
 * Required environment: BASE, SOURCE_SHA, OUT, CHROMIUM_BIN.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright-core");

const BASE = (process.env.BASE || "http://127.0.0.1:8788").replace(/\/$/, "");
const SOURCE_SHA = process.env.SOURCE_SHA || "";
const ARCHIVE_SHA = process.env.ARCHIVE_SHA256 || null;
const AUDIT_DATE = process.env.AUDIT_DATE || null;
const BUILD_INSTANT = process.env.GB_BUILD_INSTANT || null;
const OUT = path.resolve(process.env.OUT || ".");
const CHROMIUM_BIN = process.env.CHROMIUM_BIN || "/tmp/chromium";
if (!/^[0-9a-f]{40}$/.test(SOURCE_SHA)) throw new Error("SOURCE_SHA must be the exact 40-character Product SHA");
fs.mkdirSync(OUT, { recursive: true });

const route = "/articles/dzhon-gill-chast-1-chelovek/?reader-pilot=1";
const query = "Иоанна 3:16";
const errors = [];
const responseErrors = [];
const trim = (value, max = 420) => String(value || "").replace(/\s+/g, " ").trim().slice(0, max);

const browser = await chromium.launch({
  headless: true,
  executablePath: CHROMIUM_BIN,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await context.newPage();
page.on("console", (message) => { if (message.type() === "error") errors.push(`console:${message.text()}`); });
page.on("pageerror", (error) => errors.push(`page:${error.message}`));
page.on("response", (response) => { if (response.status() >= 400) responseErrors.push(`${response.status()} ${response.url()}`); });

const result = {
  generatedAt: AUDIT_DATE,
  base: BASE,
  sourceSha: SOURCE_SHA,
  archiveSha256: ARCHIVE_SHA,
  buildInstant: BUILD_INSTANT,
  anchor: "Product current main exact codeload archive; read-only production-like dist; exploratory Chromium-only Search/Scripture probe",
  method: {
    historicalEvidenceImported: false,
    acceptanceCertificate: false,
    currentMainRequired: true,
    browserIdentityRequired: true,
    viewport: { width: 390, height: 844 },
    route,
    query,
  },
  engine: {},
  allScope: null,
  scriptureScope: null,
  errors,
  responseErrors,
};

await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 45000 });
await page.waitForTimeout(800);
const searchButton = page.locator(".reader-mobile-top-search");
if (await searchButton.count() !== 1) throw new Error("mobile search control not found");
await searchButton.click();
await page.waitForTimeout(500);
const input = page.locator(".cp-input");
if (await input.count() !== 1) throw new Error("search input not found");

const capture = () => page.evaluate(() => ({
  query: document.querySelector(".cp-input")?.value,
  scope: {
    active: [...document.querySelectorAll(".cp-scope-chip")].filter((item) => item.getAttribute("aria-pressed") === "true").map((item) => (item.innerText || "").replace(/\s+/g, " ").trim()),
    scriptureDataScopeCount: document.querySelectorAll('[data-scope="scripture"]').length,
  },
  options: [...document.querySelectorAll("[role=option]")].map((item) => ({
    ariaLabel: item.getAttribute("aria-label"),
    text: (item.innerText || "").replace(/\s+/g, " ").trim().slice(0, 420),
  })),
}));

await input.fill(query);
await page.waitForTimeout(1500);
result.allScope = await capture();
// The current UI labels the Scripture occurrence scope as ССЫЛКИ and exposes
// data-scope="scripture"; use the data contract, not visible-text guessing.
const scriptureScope = page.locator('[data-scope="scripture"]').first();
if (await scriptureScope.count() !== 1) throw new Error("scripture scope control not found");
await scriptureScope.click();
await page.waitForTimeout(300);
await input.fill(query);
await page.waitForTimeout(1500);
result.scriptureScope = await capture();

result.engine = { name: "chromium", version: browser.version(), executable: CHROMIUM_BIN };
result.errors = errors;
result.responseErrors = responseErrors;
await browser.close();
const output = path.join(OUT, "search-scripture-chromium143.json");
fs.writeFileSync(output, `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ output, engine: result.engine, allScopeOptions: result.allScope.options.length, scriptureScopeOptions: result.scriptureScope.options.length, errors, responseErrors }, null, 2));
