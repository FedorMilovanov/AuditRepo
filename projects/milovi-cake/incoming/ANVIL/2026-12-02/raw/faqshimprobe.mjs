import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";

const browser = await chromium.launch({
  executablePath: await Chromium.executablePath(),
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const BASE = "http://localhost:8080";
const out = {
  anchor: "025b9b2 local _site",
  question: "PROBIT wave 10: does the v20-faq-fix.js shim really give the homepage FAQ items role/tabindex/aria-expanded, and do the answers open on click and on Enter?",
  home: {},
  detailsPage: {},
};

const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => {
  try { localStorage.setItem("milovi_analytics_consent_v1", "denied"); } catch (_) {}
});
const page = await ctx.newPage();

const faq = () => page.evaluate(() => {
  const vis = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none";
  };
  const items = [...document.querySelectorAll(".cb-faq-item")];
  const q = [...document.querySelectorAll(".cb-faq-q")];
  const a = [...document.querySelectorAll(".cb-faq-a")];
  return {
    items: items.length,
    questions: q.length,
    answers: a.length,
    answersVisible: a.filter(vis).length,
    qWithRoleButton: q.filter((n) => n.getAttribute("role") === "button").length,
    qWithTabindex0: q.filter((n) => n.getAttribute("tabindex") === "0").length,
    qWithAriaExpanded: q.filter((n) => n.hasAttribute("aria-expanded")).length,
    qAriaExpandedValues: q.map((n) => n.getAttribute("aria-expanded")),
    itemCarryingRole: items.filter((n) => n.hasAttribute("role")).length,
    itemCarryingTabindex: items.filter((n) => n.hasAttribute("tabindex")).length,
    itemCarryingAriaLabel: items.filter((n) => n.hasAttribute("aria-label")).length,
    openItems: items.filter((n) => n.classList.contains("cb-open")).length,
    cbFaqExported: typeof window.cbFaq,
    detailsOnPage: document.querySelectorAll("details").length,
  };
});

await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(1000);
out.home.beforeShimTick = await faq();
await page.waitForTimeout(2500);
out.home.afterLoad = await faq();

// click the first question with a real mouse click
const firstQ = page.locator(".cb-faq-q").first();
await firstQ.scrollIntoViewIfNeeded();
await firstQ.click({ timeout: 5000 });
await page.waitForTimeout(900);
out.home.afterClick = await faq();
out.home.firstAnswerText = await page.evaluate(() => {
  const a = document.querySelector(".cb-faq-a");
  return a ? { text: a.textContent.replace(/\s+/g, " ").trim().slice(0, 90), height: Math.round(a.getBoundingClientRect().height), maxHeight: getComputedStyle(a).maxHeight } : null;
});

// keyboard: focus the second question and press Enter
await page.evaluate(() => {
  const q = document.querySelectorAll(".cb-faq-q");
  if (q[1]) q[1].focus();
});
await page.keyboard.press("Enter");
await page.waitForTimeout(900);
out.home.afterEnterOnSecond = await faq();
out.home.focusedElement = await page.evaluate(() => {
  const e = document.activeElement;
  return e ? { tag: e.tagName, cls: e.className.slice(0, 40), role: e.getAttribute("role"), tabindex: e.getAttribute("tabindex"), ariaExpanded: e.getAttribute("aria-expanded") } : null;
});

// a <details> page for contrast: native disclosure, no shim needed
await page.goto(BASE + "/bento-torty/", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(2000);
out.detailsPage.beforeClick = await page.evaluate(() => {
  const d = [...document.querySelectorAll("details")];
  const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const ans = [...document.querySelectorAll("details > *:not(summary)")];
  return {
    details: d.length, open: d.filter((x) => x.open).length,
    summaries: d.filter((x) => x.querySelector("summary")).length,
    answers: ans.length, answersVisible: ans.filter(vis).length,
    cbFaqItems: document.querySelectorAll(".cb-faq-item").length,
    firstSummaryText: d[0] && d[0].querySelector("summary") ? d[0].querySelector("summary").textContent.replace(/\s+/g, " ").trim().slice(0, 80) : null,
  };
});
await page.locator("details summary").first().click({ timeout: 5000 });
await page.waitForTimeout(700);
out.detailsPage.afterClick = await page.evaluate(() => {
  const d = [...document.querySelectorAll("details")];
  const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const ans = [...document.querySelectorAll("details > *:not(summary)")];
  return { details: d.length, open: d.filter((x) => x.open).length, answers: ans.length, answersVisible: ans.filter(vis).length };
});

console.log(JSON.stringify(out, null, 1));
await browser.close();
