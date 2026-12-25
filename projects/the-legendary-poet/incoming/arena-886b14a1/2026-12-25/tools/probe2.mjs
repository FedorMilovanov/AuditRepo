import { chromium as core } from "playwright-core";
import chromium from "@sparticuz/chromium";
process.env.LD_LIBRARY_PATH = "/tmp/al2023/lib:" + (process.env.LD_LIBRARY_PATH ?? "");
const BASE = "http://127.0.0.1:4173";
const browser = await core.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
// theme buttons visibility on desktop and mobile
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const c = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
  const p = await c.newPage();
  await p.goto(BASE + "/", { waitUntil: "load" }); await p.waitForTimeout(700);
  const t = await p.evaluate(() => [...document.querySelectorAll("button")].filter((b) => /светлую тему/.test(b.getAttribute("aria-label") || "")).map((b) => ({ visible: b.offsetParent !== null && b.getBoundingClientRect().width > 0, label: b.getAttribute("aria-label"), pressed: b.getAttribute("aria-pressed"), tag: b.closest("header, nav, footer, div")?.className?.toString().slice(0, 40) })));
  console.log("theme", w, JSON.stringify(t));
  const m = p.locator("button[aria-label='Открыть поиск и все разделы']").first();
  if (w === 390) {
    await m.click(); await p.waitForTimeout(600);
    const info = await p.evaluate(() => ({ expanded: document.querySelector("button[aria-label='Открыть поиск и все разделы']")?.getAttribute("aria-expanded"), dialog: !!document.querySelector("[role=dialog]"), activeLabel: document.activeElement?.getAttribute("aria-label") || document.activeElement?.tagName }));
    console.log("menu-open", JSON.stringify(info));
    await p.keyboard.press("Escape"); await p.waitForTimeout(500);
    const after = await p.evaluate(() => ({ dialog: !!document.querySelector("[role=dialog]"), expanded: document.querySelector("button[aria-label='Открыть поиск и все разделы']")?.getAttribute("aria-expanded"), activeLabel: document.activeElement?.getAttribute("aria-label") || document.activeElement?.tagName }));
    console.log("menu-after-esc", JSON.stringify(after));
  }
  await c.close();
}
// poets empty state DOM
{
  const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const p = await c.newPage();
  await p.goto(BASE + "/poets/", { waitUntil: "load" }); await p.waitForTimeout(700);
  await p.locator("input").first().fill("zzqxqx"); await p.waitForTimeout(600);
  const r = await p.evaluate(() => ({ text: document.querySelector("main")?.innerText.slice(0, 0) , bodyHasEmpty: /Никого|ничего не|не найдено|Попробуйте|Сбросить|Очистить/i.test(document.querySelector("main")?.innerText ?? ""), mainSnippet: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 400) }));
  console.log("poets-empty", JSON.stringify(r));
  await c.close();
}
await browser.close();
