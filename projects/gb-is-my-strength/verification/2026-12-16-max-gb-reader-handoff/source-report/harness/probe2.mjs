import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const base = "http://127.0.0.1:8090";
const routes = [
  "/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/",
  "/articles/lot-i-sodom/",
  "/articles/kod-da-vinchi/",
  "/nagornaya/chast-2/",
  "/articles/dzhon-gill-chast-1-chelovek/",
  "/articles/sovest-vnutrenniy-sud/",
  "/articles/novoe-serdce/",
  "/karty/avraam/",
  "/map/",
];
const ctx = await browser.newContext({ viewport:{width:390,height:844}, hasTouch:true, isMobile:true, deviceScaleFactor:2,
  userAgent:"Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Mobile Safari/537.36", serviceWorkers:"block" });
try {
for (const r of routes) {
  const page = await ctx.newPage();
  await page.goto(base+r, { waitUntil:"load" });
  await page.waitForTimeout(1500);
  const out = await page.evaluate(() => {
    const q=s=>document.querySelector(s);
    const txt=el=>el?(el.textContent||"").replace(/\s+/g," ").trim().slice(0,120):"";
    const ph=document.getElementById("quizPlaceholder");
    const study=document.getElementById("gbAnalyticsStudy");
    return {
      quizCfgQuestions: (window.SITE_CONFIG && window.SITE_CONFIG.quiz && Array.isArray(window.SITE_CONFIG.quiz.questions)) ? window.SITE_CONFIG.quiz.questions.length : null,
      quizEnabled: !!(window.SITE_CONFIG && window.SITE_CONFIG.quiz && window.SITE_CONFIG.quiz.enabled),
      study: !!study,
      studyData: study ? (study.getAttribute("data-study")||"").slice(0,160) : null,
      phHTML: ph ? ph.innerHTML.replace(/\s+/g," ").trim().slice(0,260) : null,
      phInStudy: ph && study ? ph.contains(study) : null,
      inlineLaunch: txt(document.querySelector(".gb-study-inline-launch")),
      launchBtn: txt(document.querySelector(".quiz-launch, #quizLaunch")),
      quizHost: ph ? ph.classList.contains("gb-quiz-host") : null,
      articleInteractions: document.documentElement.dataset.gbArticleInteractionsReady || null,
      gillSettings: !!document.getElementById("gillSettingsOverlay"),
      hmSettings: !!document.getElementById("hmSettings"),
      partTocOverlay: !!document.getElementById("partTocOverlay"),
      seriesTocOverlay: !!document.getElementById("seriesTocOverlay"),
      studyOverlay: !!document.getElementById("studyOverlay"),
      navTop: q('.mobile-top-bar') ? q('.mobile-top-bar').id || q('.mobile-top-bar').className.slice(0,60) : null,
      gbStudySheet: !!document.querySelector('[data-gb-study-sheet], .gb-study-sheet'),
      idsWithStudy: [...document.querySelectorAll('[id*="study" i]')].map(e=>e.id).slice(0,10),
      btoc: !!document.getElementById("btocOverlay"),
      meCanvas: !!q(".me-canvas"), atlas: !!q("#atlasCanvas"),
      zoomBucket: q(".me-map") ? q(".me-map").getAttribute("data-zoom-bucket") : null,
      atlasScale: q("#atlasCanvas") ? (getComputedStyle(q("#atlasCanvas")).transform||"") : null,
    };
  });
  console.log(JSON.stringify({route:r, ...out}));
  await page.close();
}
} finally { await browser.close(); }
