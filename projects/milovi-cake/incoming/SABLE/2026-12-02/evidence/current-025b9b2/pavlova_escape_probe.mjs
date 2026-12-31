import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const cities = ['gatchina','kolpino','krasnoe-selo','kronshtadt','kudrovo','lomonosov','murino','pavlovsk','peterhof','pushkin','sestroretsk','shushary','tosno','vsevolozhsk'];
const routes = ['/', ...cities.map(city => `/prigorody/${city}/`)];
const out = [];
for (const route of routes) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await context.addInitScript(() => { try { localStorage.setItem('milovi_analytics_consent_v1', 'denied'); } catch {}
  });
  const page = await context.newPage();
  await page.goto('http://localhost:8091' + route, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.getElementById('catalog')?.scrollIntoView());
  await page.waitForTimeout(700);
  const data = await page.evaluate(() => {
    const card = document.getElementById('card-5');
    const imgs = [...(card?.querySelectorAll('img') ?? [])].map(img => img.getAttribute('alt'));
    const buttons = [...(card?.querySelectorAll('.slide-btn') ?? [])].map(button => button.getAttribute('aria-label'));
    const malformed = [];
    if (card) {
      for (const el of card.querySelectorAll('*')) {
        for (const attr of el.attributes) {
          if (/Павлова/.test(attr.name)) malformed.push({ tag: el.tagName, name: attr.name, value: attr.value });
        }
      }
    }
    return {
      cardPresent: Boolean(card),
      h3: document.getElementById('name-5')?.textContent ?? null,
      imgs,
      buttons,
      malformedAttributeCount: malformed.length,
      malformed,
    };
  });
  out.push({ route, ...data });
  await page.close();
  await context.close();
}
await browser.close();
console.log(JSON.stringify({
  schema: 'sable-pavlova-attribute-escape-probe-v1',
  productSha: '025b9b241c0d51156157f54f7f65320918dc7179',
  origin: 'http://localhost:8091',
  browser: 'Chromium 153.0.8010.0 / Playwright 1.64.1',
  viewport: '390x844 mobile touch',
  checkedAt: new Date().toISOString(),
  routesChecked: out.length,
  results: out,
}, null, 2));
