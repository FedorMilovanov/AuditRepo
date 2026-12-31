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
  question: "PROBIT wave 11: does the cart receive the calculator's number, and is the type card's data-price read at all?",
  steps: [],
};

const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => {
  try { localStorage.setItem("milovi_analytics_consent_v1", "denied"); } catch (_) {}
});
const page = await ctx.newPage();
await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(2500);

const read = () => page.evaluate(() => {
  const t = (id) => { const e = document.getElementById(id); return e ? e.textContent.trim() : null; };
  const sel = document.querySelector("#calcType .calc-opt.selected");
  const dec = document.querySelector("#calcDecor .selected");
  const fill = document.querySelector("#calcFill .selected, #calcFillBento .selected, #calcFill3d .selected");
  const ls = {};
  for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); ls[k] = (localStorage.getItem(k) || "").slice(0, 400); }
  return {
    type: sel ? sel.dataset.type : null,
    typeCardDataPrice: sel ? sel.dataset.price : null,
    weightVal: t("calcWeightVal"), qtyVal: t("calcQtyVal"),
    result: t("calcResult"), collapsed: t("calcResultCollapsed"), note: t("calcNote"),
    decor: dec ? { label: (dec.querySelector(".opt-label") || dec).textContent.trim(), price: dec.dataset.price } : null,
    fill: fill ? { label: (fill.querySelector(".opt-label") || fill).textContent.trim(), price: fill.dataset.price } : null,
    minusDisabled: (document.getElementById("calcWeightMinus") || {}).disabled,
    plusDisabled: (document.getElementById("calcWeightPlus") || {}).disabled,
    qtyMinusDisabled: (document.getElementById("calcQtyMinus") || {}).disabled,
    cartBadge: t("cartCount") || t("cartBadge"),
    localStorageKeys: Object.keys(ls), cartLikeStorage: ls,
  };
});

const click = async (sel, label) => {
  try { await page.click(sel, { timeout: 4000 }); await page.waitForTimeout(300); return true; }
  catch (e) { out.steps.push({ step: "click:" + label, error: String(e).split("\n")[0].slice(0, 110) }); return false; }
};

const cartLines = () => page.evaluate(() => {
  const d = document.getElementById("cartDrawer");
  if (!d) return { drawer: false };
  const txt = d.textContent.replace(/\s+/g, " ").trim();
  const rows = [...d.querySelectorAll("*")].filter((n) => n.children.length === 0 && /₽/.test(n.textContent)).map((n) => n.textContent.replace(/\s+/g, " ").trim()).slice(0, 14);
  return { drawer: true, visibility: getComputedStyle(d).visibility, display: getComputedStyle(d).display, open: d.className, priceNodes: rows, totalMatch: (txt.match(/Итого[^₽]{0,20}₽/) || [null])[0], snippet: txt.slice(0, 320) };
});

/* ---- 1. reproduce PROBIT's 3D 4 kg case: базовый декор + Молочная девочка ---- */
await click('#calcType .calc-opt[data-type="cake3d"]', "type:cake3d");
// walk weight to exactly 4 kg using the visible label
for (let i = 0; i < 8; i++) {
  const s = await read();
  const w = parseFloat((s.weightVal || "").replace(",", "."));
  if (Number.isFinite(w) && w >= 4) break;
  if (!(await click("#calcWeightPlus", "plus"))) break;
}
// pick fill «Молочная девочка» inside the 3D fill group
await page.evaluate(() => {
  const opts = [...document.querySelectorAll("#calcFill3d .calc-opt")];
  const want = opts.find((o) => /Молочная девочка/.test(o.textContent));
  if (want) want.click();
});
await page.waitForTimeout(300);
// ensure basic decor (price 0)
await page.evaluate(() => {
  const opts = [...document.querySelectorAll("#calcDecor .calc-opt")];
  const base = opts.find((o) => Number(o.dataset.price) === 0);
  if (base) base.click();
});
await page.waitForTimeout(350);
out.steps.push({ step: "1. 3D at 4 kg, basic decor", state: await read() });

/* ---- 2. add to cart with the real button ---- */
out.steps.push({ step: "2. add-button markup", markup: await page.evaluate(() => {
  const b = document.querySelector(".calc-add-btn");
  return b ? { text: b.textContent.replace(/\s+/g, " ").trim().slice(0, 40), onclick: b.getAttribute("onclick"), id: b.id } : null;
}) });
await click(".calc-add-btn", "addToCart");
out.steps.push({ step: "3. after add to cart", state: await read() });
await click("#calcOpenCartBtn", "openCart");
await page.waitForTimeout(600);
out.steps.push({ step: "4. cart drawer after 3D 4kg", drawer: await cartLines() });

/* ---- 3. bentomaxi at qty 1 (calculator floor) → does the cart keep it? ---- */
await click('#calcType .calc-opt[data-type="bentomaxi"]', "type:bentomaxi");
for (let i = 0; i < 6; i++) {
  const s = await read();
  if (s.qtyMinusDisabled) break;
  if (!(await click("#calcQtyMinus", "qtyMinus"))) break;
}
out.steps.push({ step: "5. bentomaxi at its quantity floor", state: await read() });
await click(".calc-add-btn", "addToCartMaxi");
await page.waitForTimeout(400);
out.steps.push({ step: "6. after adding bentomaxi qty 1", state: await read() });
await click("#calcOpenCartBtn", "openCart2");
await page.waitForTimeout(600);
out.steps.push({ step: "7. cart drawer with both lines", drawer: await cartLines() });

/* ---- 4. persistence: reload and see whether both lines survive validation ---- */
await page.reload({ waitUntil: "domcontentloaded" });
await page.waitForTimeout(2200);
out.steps.push({ step: "8. after reload (cart restore validation main.js:520-545)", state: await read() });
await click("#calcOpenCartBtn", "openCart3");
await page.waitForTimeout(600);
out.steps.push({ step: "9. cart drawer after reload", drawer: await cartLines() });

/* ---- 5. clean counterfactual: is the type card's data-price read at all? ---- */
out.steps.push({ step: "10. data-price counterfactual at a FIXED type", cf: await page.evaluate(() => {
  const card = document.querySelector('#calcType .calc-opt[data-type="biscuit"]');
  if (typeof selectCakeType === "function") selectCakeType(card, "biscuit");
  if (typeof updateCalc === "function") updateCalc();
  const before = document.getElementById("calcResult").textContent.trim();
  const orig = card.dataset.price;
  card.dataset.price = "9999";
  if (typeof selectCakeType === "function") selectCakeType(card, "biscuit");
  if (typeof updateCalc === "function") updateCalc();
  const mutated = document.getElementById("calcResult").textContent.trim();
  card.dataset.price = orig;
  if (typeof selectCakeType === "function") selectCakeType(card, "biscuit");
  if (typeof updateCalc === "function") updateCalc();
  const restored = document.getElementById("calcResult").textContent.trim();
  return { type: "biscuit", originalAttr: orig, mutatedAttr: "9999", before, mutated, restored, mutationHadEffect: before !== mutated };
}) });

/* ---- 6. and the fill/decor data-price, which IS read ---- */
out.steps.push({ step: "11. decor data-price counterfactual (the attribute that IS read)", cf2: await page.evaluate(() => {
  const opts = [...document.querySelectorAll("#calcDecor .calc-opt")];
  const paid = opts.find((o) => Number(o.dataset.price) > 0);
  if (!paid) return "no paid decor option";
  paid.click();
  if (typeof updateCalc === "function") updateCalc();
  const before = document.getElementById("calcResult").textContent.trim();
  const orig = paid.dataset.price;
  paid.dataset.price = "7000";
  if (typeof updateCalc === "function") updateCalc();
  const mutated = document.getElementById("calcResult").textContent.trim();
  paid.dataset.price = orig;
  if (typeof updateCalc === "function") updateCalc();
  const restored = document.getElementById("calcResult").textContent.trim();
  return { decorLabel: (paid.querySelector(".opt-label") || paid).textContent.trim(), originalAttr: orig, mutatedAttr: "7000", before, mutated, restored, mutationHadEffect: before !== mutated };
}) });

console.log(JSON.stringify(out, null, 1));
await browser.close();
