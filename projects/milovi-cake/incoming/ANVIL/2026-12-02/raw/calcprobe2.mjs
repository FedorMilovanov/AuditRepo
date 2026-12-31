import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";

const browser = await chromium.launch({
  executablePath: await Chromium.executablePath(),
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const BASE = "http://localhost:8080";
const out = {
  anchor: "025b9b2 local _site (built assets; window.updateCalc is NOT exported, so counterfactuals must go through exported entry points)",
  exports: {},
  steps: [],
};

const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
await ctx.addInitScript(() => {
  try { localStorage.setItem("milovi_analytics_consent_v1", "denied"); } catch (_) {}
});
const page = await ctx.newPage();
await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(2500);

out.exports = await page.evaluate(() => ({
  updateCalc: typeof window.updateCalc,
  calcDecorSurcharge: typeof window.calcDecorSurcharge,
  CAKE_CONFIGS: typeof window.CAKE_CONFIGS,
  products: typeof window.products,
  selectCakeType: typeof window.selectCakeType,
  selectOpt: typeof window.selectOpt,
  stepQty: typeof window.stepQty,
  stepWeight: typeof window.stepWeight,
  addCalcToCartOnly: typeof window.addCalcToCartOnly,
  closeCart: typeof window.closeCart,
}));

const read = () => page.evaluate(() => {
  const t = (id) => { const e = document.getElementById(id); return e ? e.textContent.trim() : null; };
  const sel = document.querySelector("#calcType .calc-opt.selected");
  const dec = document.querySelector("#calcDecor .selected");
  return {
    type: sel ? sel.dataset.type : null,
    typeCardDataPrice: sel ? sel.dataset.price : null,
    weightVal: t("calcWeightVal"), qtyVal: t("calcQtyVal"),
    result: t("calcResult"), collapsed: t("calcResultCollapsed"), note: t("calcNote"),
    decor: dec ? { label: (dec.querySelector(".opt-label") || dec).textContent.trim(), price: dec.dataset.price } : null,
    minusDisabled: (document.getElementById("calcWeightMinus") || {}).disabled,
    plusDisabled: (document.getElementById("calcWeightPlus") || {}).disabled,
    qtyMinusDisabled: (document.getElementById("calcQtyMinus") || {}).disabled,
    qtyPlusDisabled: (document.getElementById("calcQtyPlus") || {}).disabled,
    qtyMinusAttrDisabled: (() => { const b = document.getElementById("calcQtyMinus"); return b ? b.hasAttribute("disabled") : null; })(),
    weightRowHidden: (() => { const r = document.getElementById("calcWeightRow"); return r ? r.className : null; })(),
    cartBadge: t("cartCount"),
  };
});

const click = async (sel, label) => {
  try { await page.click(sel, { timeout: 4000 }); await page.waitForTimeout(300); return true; }
  catch (e) { out.steps.push({ step: "click:" + label, error: String(e).split("\n")[0].slice(0, 110) }); return false; }
};

/* ---- A. VALID decor counterfactual, driven through the exported selectOpt ---- */
out.steps.push({ step: "A0 baseline", state: await read() });
out.steps.push({ step: "A1 decor data-price counterfactual (via window.selectOpt, a real exported entry point)", cf: await page.evaluate(() => {
  const opts = [...document.querySelectorAll("#calcDecor .calc-opt")];
  const base = opts.find((o) => Number(o.dataset.price) === 0);
  const paid = opts.find((o) => Number(o.dataset.price) > 0);
  if (!base || !paid) return "decor options not found";
  const log = [];
  const snap = (tag) => log.push({ tag, result: document.getElementById("calcResult").textContent.trim(), paidAttr: paid.dataset.price });
  window.selectOpt(base, "calcDecor"); snap("base decor");
  window.selectOpt(paid, "calcDecor"); snap("paid decor, attr as authored");
  const orig = paid.dataset.price;
  paid.dataset.price = "7000";
  window.selectOpt(base, "calcDecor"); window.selectOpt(paid, "calcDecor"); snap("paid decor, attr mutated to 7000");
  paid.dataset.price = orig;
  window.selectOpt(base, "calcDecor"); window.selectOpt(paid, "calcDecor"); snap("restored");
  return { originalAttr: orig, mutatedAttr: "7000", log, mutationHadEffect: log[2].result !== log[1].result };
}) });

/* ---- B. VALID type-card data-price counterfactual (selectCakeType is exported) ---- */
out.steps.push({ step: "B1 type-card data-price counterfactual (via window.selectCakeType)", cf: await page.evaluate(() => {
  const card = document.querySelector('#calcType .calc-opt[data-type="biscuit"]');
  const orig = card.dataset.price;
  const log = [];
  const snap = (tag) => log.push({ tag, result: document.getElementById("calcResult").textContent.trim(), attr: card.dataset.price });
  window.selectCakeType(card, "biscuit"); snap("attr as authored (2800)");
  card.dataset.price = "9999";
  window.selectCakeType(card, "biscuit"); snap("attr mutated to 9999");
  card.dataset.price = orig;
  window.selectCakeType(card, "biscuit"); snap("restored");
  return { originalAttr: orig, log, mutationHadEffect: log[1].result !== log[0].result };
}) });

/* ---- C. quantity floor for both fixed-price types, drawer closed first ---- */
for (const type of ["bento", "bentomaxi"]) {
  await page.evaluate(() => { if (typeof window.closeCart === "function") window.closeCart(); });
  await page.waitForTimeout(300);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  const ok = await click(`#calcType .calc-opt[data-type="${type}"]`, "type:" + type);
  const floorLog = [];
  for (let i = 0; i < 8; i++) {
    const s = await read();
    floorLog.push({ press: i, qtyVal: s.qtyVal, result: s.result, qtyMinusDisabled: s.qtyMinusDisabled, weightRow: s.weightRowHidden });
    if (s.qtyMinusDisabled) break;
    if (!(await click("#calcQtyMinus", "qtyMinus"))) break;
  }
  out.steps.push({ step: "C " + type + " quantity floor walk (click ok=" + ok + ")", walk: floorLog, final: await read() });
}

/* ---- D. cart handoff: does the tilde survive into the cart line? ---- */
await page.evaluate(() => { if (typeof window.closeCart === "function") window.closeCart(); });
await page.keyboard.press("Escape");
await page.waitForTimeout(300);
await click('#calcType .calc-opt[data-type="cake3d"]', "type:cake3d");
await page.evaluate(() => {
  const opts = [...document.querySelectorAll("#calcDecor .calc-opt")];
  const base = opts.find((o) => Number(o.dataset.price) === 0);
  if (base) window.selectOpt(base, "calcDecor");
});
for (let i = 0; i < 8; i++) {
  const s = await read();
  const w = parseFloat((s.weightVal || "").replace(",", "."));
  if (Number.isFinite(w) && w >= 4) break;
  if (!(await click("#calcWeightPlus", "plus"))) break;
}
out.steps.push({ step: "D0 calculator at 3D 4 kg, basic decor", state: await read() });
await click(".calc-add-btn", "addToCart");
await page.waitForTimeout(400);
await click("#calcOpenCartBtn", "openCart");
await page.waitForTimeout(700);
out.steps.push({ step: "D1 cart drawer text (looking for the tilde)", drawer: await page.evaluate(() => {
  const d = document.getElementById("cartDrawer");
  if (!d) return { drawer: false };
  const txt = d.textContent.replace(/\s+/g, " ").trim();
  return {
    drawer: true,
    hasTilde: txt.includes("~"),
    tildeContexts: (txt.match(/.{0,28}~.{0,28}/g) || []).slice(0, 6),
    priceNodes: [...d.querySelectorAll("*")].filter((n) => n.children.length === 0 && /₽/.test(n.textContent)).map((n) => n.textContent.replace(/\s+/g, " ").trim()).slice(0, 12),
    total: (txt.match(/Итого[^₽]{0,24}₽/) || [null])[0],
    disclaimer: (txt.match(/Окончательная[^.]{0,120}\./) || [null])[0],
  };
}) });
out.steps.push({ step: "D2 persisted cart", storage: await page.evaluate(() => localStorage.getItem("milovicake_cart")) });

/* ---- E. weight bounds: does CAKE_CONFIGS.weightMax hold at runtime? ---- */
await page.evaluate(() => { if (typeof window.closeCart === "function") window.closeCart(); });
await page.keyboard.press("Escape");
await page.waitForTimeout(300);
await click('#calcType .calc-opt[data-type="biscuit"]', "type:biscuit");
let n = 0;
while (n++ < 30) {
  const s = await read();
  if (s.plusDisabled) break;
  if (!(await click("#calcWeightPlus", "plus"))) break;
}
out.steps.push({ step: "E biscuit walked to its ceiling", state: await read(), clicks: n });
await click('#calcType .calc-opt[data-type="cake3d"]', "type:cake3d-ceil");
n = 0;
while (n++ < 30) {
  const s = await read();
  if (s.plusDisabled) break;
  if (!(await click("#calcWeightPlus", "plus"))) break;
}
out.steps.push({ step: "E2 cake3d walked to its ceiling", state: await read(), clicks: n });


/* ---- F. 3D walked DOWN to its floor (PROBIT claims 3 kg, minus disabled) ---- */
await page.evaluate(() => { if (typeof window.closeCart === "function") window.closeCart(); });
await page.keyboard.press("Escape");
await page.waitForTimeout(300);
await click('#calcType .calc-opt[data-type="cake3d"]', "type:cake3d-floor");
const fwalk = [];
for (let i = 0; i < 30; i++) {
  const s2 = await read();
  fwalk.push({ press: i, weightVal: s2.weightVal, result: s2.result, minusDisabled: s2.minusDisabled });
  if (s2.minusDisabled) break;
  if (!(await click("#calcWeightMinus", "minus"))) break;
}
out.steps.push({ step: "F cake3d walked down to its floor", walk: fwalk, final: await read() });

/* ---- G. the [r32] rule end to end: bento with a PAID decor selected must not add the surcharge ---- */
await page.evaluate(() => { if (typeof window.closeCart === "function") window.closeCart(); });
await page.keyboard.press("Escape");
await page.waitForTimeout(300);
await page.evaluate(() => { const k = localStorage.getItem("milovicake_cart"); if (k) localStorage.removeItem("milovicake_cart"); });
await page.reload({ waitUntil: "domcontentloaded" });
await page.waitForTimeout(2200);
await click('#calcType .calc-opt[data-type="bento"]', "type:bento");
await click("#calcQtyPlus", "qtyPlus");
await page.evaluate(() => {
  const opts = [...document.querySelectorAll("#calcDecor .calc-opt")];
  const paid = opts.find((o) => Number(o.dataset.price) > 0);
  if (paid) window.selectOpt(paid, "calcDecor");
});
await page.waitForTimeout(400);
out.steps.push({ step: "G0 bento 2 pcs with paid decor selected", state: await read() });
await click(".calc-add-btn", "addToCartBento");
await page.waitForTimeout(400);
out.steps.push({ step: "G1 persisted cart for bento+paid decor", storage: await page.evaluate(() => localStorage.getItem("milovicake_cart")) });
await click("#calcOpenCartBtn", "openCartG");
await page.waitForTimeout(700);
out.steps.push({ step: "G2 cart drawer for bento+paid decor (r32: surcharge must be excluded)", drawer: await page.evaluate(() => {
  const d = document.getElementById("cartDrawer");
  if (!d) return { drawer: false };
  const txt = d.textContent.replace(/\s+/g, " ").trim();
  return { drawer: true, hasTilde: txt.includes("~"), priceNodes: [...d.querySelectorAll("*")].filter((n) => n.children.length === 0 && /\u20bd/.test(n.textContent)).map((n) => n.textContent.replace(/\s+/g, " ").trim()).slice(0, 12), total: (txt.match(/\u0418\u0442\u043e\u0433\u043e[^\u20bd]{0,24}\u20bd/) || [null])[0], snippet: txt.slice(0, 260) };
}) });

console.log(JSON.stringify(out, null, 1));
await browser.close();
