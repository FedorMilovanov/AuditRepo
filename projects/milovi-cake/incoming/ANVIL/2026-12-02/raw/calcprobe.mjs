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
  question: "PROBIT wave 10 (no-JS homepage FAQ) and wave 11 (calculator as a faithful consumer of products[]) re-measured with real clicks",
  nojs: {},
  calc: {},
};

/* ---------------------------------------------------------------- A. JS OFF */
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  const faqCount = () => page.evaluate(() => {
    const vis = (el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none" && Number(cs.opacity) !== 0;
    };
    const q = [...document.querySelectorAll(".cb-faq-q")];
    const a = [...document.querySelectorAll(".cb-faq-a")];
    const det = [...document.querySelectorAll("details")];
    const detAns = [...document.querySelectorAll("details > *:not(summary)")];
    return {
      questions: q.length,
      questionsVisible: q.filter(vis).length,
      answers: a.length,
      answersVisible: a.filter(vis).length,
      answerSampleClass: a[0] ? a[0].className : null,
      answerSampleHeight: a[0] ? Math.round(a[0].getBoundingClientRect().height) : null,
      answerSampleOverflow: a[0] ? getComputedStyle(a[0]).overflow : null,
      answerSampleMaxHeight: a[0] ? getComputedStyle(a[0]).maxHeight : null,
      details: det.length,
      detailsOpen: det.filter((d) => d.open).length,
      detailsAnswerNodes: detAns.length,
      detailsAnswersVisible: detAns.filter(vis).length,
      docHeight: Math.round(document.documentElement.scrollHeight),
    };
  });

  await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(1200);
  out.nojs.home = await faqCount();

  await page.goto(BASE + "/bento-torty/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(900);
  out.nojs.bento = await faqCount();

  await page.goto(BASE + "/gallery/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(900);
  out.nojs.gallery = await page.evaluate(() => ({
    cards: document.querySelectorAll("#galleryGrid .card").length,
    photoCount: (document.getElementById("photoCount") || {}).textContent,
    videoCount: (document.getElementById("videoCount") || {}).textContent,
    counterRowLive: (document.querySelector(".gx-counter-row") || {}).getAttribute?.("aria-live"),
    firstCardAlt: (document.querySelector("#galleryGrid img") || {}).alt,
    firstCardTitle: (document.querySelector("#galleryGrid .card-title") || {}).textContent,
  }));
  await ctx.close();
}

/* ------------------------------------------------------- B. CALCULATOR, JS ON */
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => {
    try { localStorage.setItem("milovi_analytics_consent_v1", "denied"); } catch (_) {}
  });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(2500);

  const state = () => page.evaluate(() => {
    const g = (id) => document.getElementById(id);
    const txt = (id) => (g(id) ? g(id).textContent.trim() : null);
    const sel = g("calcType") ? g("calcType").querySelector(".calc-opt.selected") : null;
    return {
      type: (typeof _cakeType !== 'undefined' ? _cakeType : null) ?? (sel ? sel.dataset.type : null),
      selectedCard: sel ? sel.dataset.type : null,
      selectedCardDataPrice: sel ? sel.dataset.price : null,
      weight: (typeof _calcWeight !== 'undefined' ? _calcWeight : null),
      qty: (typeof _calcQty !== 'undefined' ? _calcQty : null),
      weightVal: txt("calcWeightVal"),
      qtyVal: txt("calcQtyVal"),
      minusDisabled: g("calcWeightMinus") ? g("calcWeightMinus").disabled : null,
      plusDisabled: g("calcWeightPlus") ? g("calcWeightPlus").disabled : null,
      qtyMinusDisabled: g("calcQtyMinus") ? g("calcQtyMinus").disabled : null,
      qtyPlusDisabled: g("calcQtyPlus") ? g("calcQtyPlus").disabled : null,
      result: txt("calcResult"),
      collapsed: txt("calcResultCollapsed"),
      note: txt("calcNote"),
      decorSelected: (() => {
        const d = document.querySelector("#calcDecor .selected");
        return d ? { label: (d.querySelector(".opt-label") || d).textContent.trim().slice(0, 30), price: d.dataset.price } : null;
      })(),
      fillSelected: (() => {
        const f = document.querySelector("#calcFill .selected, #calcFillBento .selected, #calcFill3d .selected");
        return f ? { label: (f.querySelector(".opt-label") || f).textContent.trim().slice(0, 30), price: f.dataset.price } : null;
      })(),
      cart: (typeof cart !== 'undefined' && cart) ? JSON.parse(JSON.stringify(cart)) : null,
    };
  });

  const click = async (sel, label) => {
    try {
      await page.click(sel, { timeout: 4000 });
      await page.waitForTimeout(320);
      return true;
    } catch (e) {
      out.calc["clickFailed:" + label] = String(e).split("\n")[0].slice(0, 120);
      return false;
    }
  };

  // inventory of the calculator's own markup
  out.calc.markup = await page.evaluate(() => ({
    typeCards: [...document.querySelectorAll("#calcType .calc-opt")].map((c) => ({ type: c.dataset.type, dataPrice: c.dataset.price, hasOnclick: !!c.getAttribute("onclick") })),
    decorOptions: [...document.querySelectorAll("#calcDecor .calc-opt")].map((c) => ({ label: (c.querySelector(".opt-label") || c).textContent.trim().slice(0, 28), dataPrice: c.dataset.price })),
    fillGroups: ["calcFill", "calcFillBento", "calcFill3d"].map((g) => ({
      group: g,
      n: document.querySelectorAll("#" + g + " .calc-opt").length,
      nonzero: [...document.querySelectorAll("#" + g + " .calc-opt")].filter((c) => Number(c.dataset.price) > 0).length,
    })),
    productsArrayPrices: (typeof products !== 'undefined' ? products : []).map((p) => ({ id: p.id, name: p.name, price: p.price, priceNum: p.priceNum, minKg: p.minKg ?? null, minQty: p.minQty ?? null })),
    cakeConfigs: (typeof CAKE_CONFIGS !== 'undefined') ? JSON.parse(JSON.stringify(CAKE_CONFIGS)) : 'not exposed',
  }));

  out.calc.initial = await state();

  // 1. biscuit floor: click minus until disabled
  await click('#calcType .calc-opt[data-type="biscuit"]', "biscuit");
  let guard = 0;
  while (guard++ < 30) {
    const s = await state();
    if (s.minusDisabled) break;
    if (!(await click("#calcWeightMinus", "minus"))) break;
  }
  out.calc.biscuitFloor = await state();

  // 2. one step up = 0.5 kg
  await click("#calcWeightPlus", "plus");
  out.calc.biscuitHalfStep = await state();

  // 3. decor surcharge on biscuit -> does the tilde appear?
  const decorPriced = await page.evaluate(() => {
    const opts = [...document.querySelectorAll("#calcDecor .calc-opt")];
    const paid = opts.find((c) => Number(c.dataset.price) > 0);
    return paid ? { index: opts.indexOf(paid), price: paid.dataset.price, label: (paid.querySelector(".opt-label") || paid).textContent.trim().slice(0, 30) } : null;
  });
  out.calc.decorPricedOption = decorPriced;
  if (decorPriced) {
    await click(`#calcDecor .calc-opt:nth-child(${decorPriced.index + 1})`, "decor-paid");
    out.calc.biscuitWithDecor = await state();
  }

  // 4. 3D at 4 kg
  await click('#calcType .calc-opt[data-type="cake3d"]', "cake3d");
  guard = 0;
  while (guard++ < 12) {
    const s = await state();
    if (Number(s.weight) >= 4 || s.plusDisabled) break;
    if (!(await click("#calcWeightPlus", "plus3d"))) break;
  }
  out.calc.cake3d4kg = await state();

  // 5. bento qty 2
  await click('#calcType .calc-opt[data-type="bento"]', "bento");
  await click("#calcQtyPlus", "qtyPlus");
  out.calc.bento2pcs = await state();

  // 6. bentomaxi qty floor (stepQty hardcodes 1..20; CAKE_CONFIGS.weightMin is 3)
  await click('#calcType .calc-opt[data-type="bentomaxi"]', "bentomaxi");
  guard = 0;
  while (guard++ < 12) {
    const s = await state();
    if (s.qtyMinusDisabled) break;
    if (!(await click("#calcQtyMinus", "qtyMinus"))) break;
  }
  out.calc.bentomaxiFloor = await state();

  // 7. cart handoff for 3D 4 kg
  await click('#calcType .calc-opt[data-type="cake3d"]', "cake3d-again");
  guard = 0;
  while (guard++ < 12) {
    const s = await state();
    if (Number(s.weight) >= 4 || s.plusDisabled) break;
    if (!(await click("#calcWeightPlus", "plus3d-again"))) break;
  }
  const addBtn = await page.evaluate(() => {
    const c = ["calcAddBtn", "calcOpenCartBtn"];
    for (const id of c) if (document.getElementById(id)) return id;
    const b = document.querySelector(".calc-add-btn, #calcAddBtn");
    return b ? (b.id || b.className) : null;
  });
  out.calc.addBtnId = addBtn;
  if (addBtn) await click(addBtn.startsWith(".") ? addBtn : "#" + addBtn, "addToCart");
  out.calc.afterAddToCart = await state();
  out.calc.cartDrawerLines = await page.evaluate(() => {
    const d = document.getElementById("cartDrawer");
    if (!d) return null;
    return [...d.querySelectorAll("[class*=cart-item], [class*=cart-line], li")].slice(0, 6).map((n) => n.textContent.replace(/\s+/g, " ").trim().slice(0, 110));
  });

  // 8. COUNTERFACTUAL: is the type card's data-price read at all?
  out.calc.dataPriceCounterfactual = await page.evaluate(() => {
    const before = (document.getElementById("calcResult") || {}).textContent;
    const card = document.querySelector('#calcType .calc-opt[data-type="biscuit"]');
    const orig = card.dataset.price;
    card.dataset.price = "9999";
    if (typeof window.selectCakeType === "function") window.selectCakeType(card, "biscuit");
    if (typeof window.updateCalc === "function") window.updateCalc();
    const after = (document.getElementById("calcResult") || {}).textContent;
    card.dataset.price = orig;
    if (typeof window.selectCakeType === "function") window.selectCakeType(card, "biscuit");
    if (typeof window.updateCalc === "function") window.updateCalc();
    const restored = (document.getElementById("calcResult") || {}).textContent;
    return { original: orig, mutatedTo: "9999", resultBefore: before, resultAfterMutation: after, resultRestored: restored, unchanged: before === after };
  });

  // 9. does CAKE_CONFIGS agree with products[] by reference or by copy?
  out.calc.sourceIdentity = await page.evaluate(() => {
    const cfg = (typeof CAKE_CONFIGS !== 'undefined') ? CAKE_CONFIGS : null;
    const pr = (typeof products !== 'undefined') ? products : [];
    if (!cfg || !pr.length) return "not exposed as globals";
    const byId = Object.fromEntries(pr.map((p) => [p.id, p]));
    const rows = [];
    for (const [k, v] of Object.entries(cfg)) {
      const map = { biscuit: 1, bento: 2, bentomaxi: 2, cake3d: 3 }[k];
      const p = byId[map];
      const variant = k === "bentomaxi" && p ? p.maxiVariant : p;
      rows.push({
        config: k,
        configPrice: v.pricePerKg !== null ? v.pricePerKg : v.fixedPrice,
        productId: map,
        productPriceNum: variant ? variant.priceNum : null,
        productMinKg: variant ? (variant.minKg ?? null) : null,
        productMinQty: variant ? (variant.minQty ?? null) : null,
        configWeightMin: v.weightMin,
        agree: variant ? (v.pricePerKg !== null ? v.pricePerKg : v.fixedPrice) === variant.priceNum : null,
      });
    }
    return rows;
  });

  await ctx.close();
}

console.log(JSON.stringify(out, null, 1));
await browser.close();
