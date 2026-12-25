import { chromium as core } from "playwright-core";
import chromium from "@sparticuz/chromium";
process.env.LD_LIBRARY_PATH = "/tmp/al2023/lib:" + (process.env.LD_LIBRARY_PATH ?? "");
const BASE = "http://127.0.0.1:4173";
const browser = await core.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const out = [];
const log = (k, v) => { out.push([k, v]); console.log(k, JSON.stringify(v).slice(0, 300)); };
async function ctx(w, h) { const c = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" }); return [c, await c.newPage()]; }

// 1. Poets search: empty state and recovery
{
  const [c, p] = await ctx(1440, 900);
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(BASE + "/poets/", { waitUntil: "load" }); await p.waitForTimeout(600);
  const input = p.locator("input[type=search], input[type=text]").first();
  const before = await p.locator("[role=status]").first().innerText().catch(() => "");
  await input.fill("zzqxqx"); await p.waitForTimeout(500);
  const empty = await p.getByText(/ничего|не найден|пуст/i).count();
  const status = await p.locator("[role=status]").first().innerText().catch(() => "");
  await input.fill(""); await p.waitForTimeout(400);
  const after = await p.locator("[role=status]").first().innerText().catch(() => "");
  log("poets-search", { before, emptyTextMatches: empty, statusWhileEmpty: status, statusAfterClear: after, pageErrors: errs });
  await c.close();
}
// 2. Mobile menu open/close + Escape + focus
{
  const [c, p] = await ctx(390, 844);
  await p.goto(BASE + "/", { waitUntil: "load" }); await p.waitForTimeout(500);
  const toggle = p.locator("button[aria-label*='меню' i], button[aria-controls], button[aria-expanded]").first();
  const tCount = await toggle.count();
  let r = { toggleFound: tCount };
  if (tCount) {
    r.expandedBefore = await toggle.getAttribute("aria-expanded");
    await toggle.click({ timeout: 3000 }).catch((e) => (r.clickErr = e.message.slice(0, 120)));
    await p.waitForTimeout(500);
    r.expandedAfterClick = await toggle.getAttribute("aria-expanded");
    await p.keyboard.press("Escape"); await p.waitForTimeout(400);
    r.expandedAfterEsc = await toggle.getAttribute("aria-expanded");
    r.focusOnToggleAfterEsc = await p.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.tagName);
  }
  log("mobile-menu", r);
  await c.close();
}
// 3. Ratings page: sort and URL state
{
  const [c, p] = await ctx(1440, 900);
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(BASE + "/ratings/", { waitUntil: "load" }); await p.waitForTimeout(800);
  const h = await p.locator("h1").first().innerText();
  const sortBtns = await p.locator("button, select").allInnerTexts();
  log("ratings", { h1: h, controls: sortBtns.slice(0, 25).map((s) => s.slice(0, 40)), pageErrors: errs, url: p.url() });
  await c.close();
}
// 4. Unknown route
{
  const [c, p] = await ctx(1440, 900);
  const resp = await p.goto(BASE + "/this-page-does-not-exist-xyz/", { waitUntil: "load" });
  await p.waitForTimeout(400);
  log("unknown-route", { status: resp?.status(), h1: await p.locator("h1").first().innerText().catch(() => "-"), title: await p.title(), robots: await p.locator("meta[name=robots]").getAttribute("content").catch(() => null) });
  await c.close();
}
// 5. Essay: a TOC/section anchor and reading progress
{
  const [c, p] = await ctx(1440, 900);
  const errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(BASE + "/essays/brik-case/", { waitUntil: "load" }); await p.waitForTimeout(800);
  const anchors = await p.locator("a[href^='#']").evaluateAll((as) => as.map((a) => a.getAttribute("href")).slice(0, 30));
  let hashOk = null;
  if (anchors.length) {
    const target = anchors[0];
    await p.locator(`a[href='${target}']`).first().click().catch(() => {});
    await p.waitForTimeout(900);
    hashOk = { target, url: p.url().replace(BASE, ""), targetExists: await p.evaluate((t) => !!document.querySelector(t.slice(1)), target) };
  }
  log("essay-anchors", { count: anchors.length, hashOk, pageErrors: errs });
  await c.close();
}
await browser.close();
