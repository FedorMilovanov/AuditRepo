import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const cities = ['gatchina','kolpino','krasnoe-selo','kronshtadt','kudrovo','lomonosov','murino','pavlovsk','peterhof','pushkin','sestroretsk','shushary','tosno','vsevolozhsk'];
const routes = ['/', ...cities.map(city => `/prigorody/${city}/`)];
const out = [];
for (const route of routes) {
  // Deliberately do not pre-seed consent state: this is an independent fresh-profile runtime path.
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Accessibility.enable');
  await page.goto('http://localhost:8090' + route, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.getElementById('catalog')?.scrollIntoView());
  await page.waitForTimeout(700);
  const { nodes } = await cdp.send('Accessibility.getFullAXTree');
  const cardNodeIds = await page.locator('#card-5 *').evaluateAll(els => els.map((_, i) => i));
  const ax = nodes.filter(n => !n.ignored && (n.role?.value === 'image' || n.role?.value === 'button'))
    .map(n => ({ role: n.role?.value, name: n.name?.value ?? null }));
  const dom = await page.evaluate(() => {
    const card = document.getElementById('card-5');
    return {
      h3: document.getElementById('name-5')?.textContent ?? null,
      alts: [...(card?.querySelectorAll('img') ?? [])].map(x => x.alt),
      labels: [...(card?.querySelectorAll('.slide-btn') ?? [])].map(x => x.getAttribute('aria-label')),
      malformed: card ? [...card.querySelectorAll('*')].flatMap(el => [...el.attributes].filter(a => a.name.includes('Павлова')).map(a => ({tag:el.tagName,name:a.name,value:a.value}))) : [],
    };
  });
  out.push({ route, ax, dom, cardNodeIds: cardNodeIds.length });
  await context.close();
}
await browser.close();
console.log(JSON.stringify({schema:'sable-independent-ax-cdp-v1', method:'CDP Accessibility.getFullAXTree plus fresh-profile DOM cross-check; no consent pre-seed', productSha:'c02678ae8229ccae88116e71231e2d97c0748b7b', checkedAt:new Date().toISOString(), routesChecked:out.length, results:out}, null, 2));
