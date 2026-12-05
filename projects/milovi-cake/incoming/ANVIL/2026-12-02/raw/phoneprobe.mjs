import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
await page.addInitScript(() => {
  try { localStorage.setItem("milovi_analytics_consent_v1", "denied"); } catch {}
  window.__opened = [];
  window.open = (u) => { window.__opened.push(u); return { opener: "stub", closed: false, close() {} }; };
});
await page.route(/(?:wa\.me|whatsapp\.com|googletagmanager\.com|google-analytics\.com|mc\.yandex\.ru)/, r => r.abort());
await page.goto("http://localhost:8080/", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(2500);
// dismiss the consent overlay if it is open (it intercepts pointer events)
const overlay = page.locator(".mc-consent-overlay.is-open");
if (await overlay.count()) {
  await page.locator(".mc-consent-button--deny").click({ timeout: 5000 }).catch(async () => {
    await page.evaluate(() => { const o = document.querySelector(".mc-consent-overlay"); if (o) { o.classList.remove("is-open"); o.setAttribute("hidden",""); } document.body.classList.remove("mc-consent-open"); });
  });
  await page.waitForTimeout(500);
}
const consentState = await page.evaluate(() => ({ open: !!document.querySelector(".mc-consent-overlay.is-open") }));
const inputs = ["8911903888", "9119038886", "00000000000", "11111111111", "12345678901",
                "891190388861", "+1 415 555 0100", "+7 911 555 44 33", "8 (911) 903-88-86"];
const out = [];
for (const v of inputs) {
  await page.evaluate(() => { window.__opened.length = 0; });
  await page.locator("#fname").fill("Тест");
  await page.locator("#fphone").fill(v);
  await page.locator("#fcomment").fill("проверка");
  await page.locator("form:has(#fphone) button[type=submit]").click();
  await page.waitForTimeout(700);
  const r = await page.evaluate(() => ({
    opened: [...window.__opened],
    toast: (document.getElementById("toast") || {}).textContent || "",
    toastShown: (document.getElementById("toast") || {}).classList?.contains("show") || false,
    recoveryVisible: !!document.querySelector("#contactHandoffRecovery") &&
      getComputedStyle(document.querySelector("#contactHandoffRecovery")).display !== "none"
  }));
  const digits = v.replace(/\D/g, "");
  let forwarded = "";
  if (r.opened.length) { try { forwarded = decodeURIComponent(r.opened[0].split("?text=")[1] || "").split("\n").find(l => l.startsWith("Телефон:")) || ""; } catch {} }
  out.push({ input: v, digits: digits.length, verdict: r.opened.length ? "ACCEPTED+FORWARDED" : (r.toastShown ? "REJECTED(toast)" : "NO-OP"),
             toast: r.toast.trim(), forwarded, recoveryPanel: r.recoveryVisible });
  await page.evaluate(() => { const t = document.getElementById("toast"); if (t) t.classList.remove("show"); });
}
console.log(JSON.stringify({ anchor: "025b9b2 local _site", route: "/", callSite: "#fphone (homepage, main.js:1146)", consent: consentState, results: out }, null, 1));
await browser.close();
