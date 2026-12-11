// Box-level overlap probe: interactive/card boxes (not just leaf text).
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({
  executablePath: await chromium.executablePath(),
  args: [...chromium.args, '--no-sandbox', '--disable-setuid-sandbox'],
  headless: 'shell', defaultViewport: { width: 1440, height: 1000 },
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023-libs/lib' },
});
const run = async (label, vp, clickText, dark) => {
  const page = await browser.newPage();
  await page.setViewport(vp);
  const errors = [];
  page.on('pageerror', e => errors.push(String(e).slice(0, 150)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0, 150)); });
  await page.goto('http://127.0.0.1:4322/rodosloviye/?atlas=svg', { waitUntil: 'networkidle2', timeout: 120000 });
  await page.waitForSelector('[data-g09-exit-spatial]', { timeout: 45000 });
  await new Promise(r => setTimeout(r, 3500));
  await page.evaluate(() => {
    const t = document.querySelector('[data-genealogy-atlas-mode]');
    if (t) window.scrollTo(0, Math.max(0, t.getBoundingClientRect().top + window.scrollY - 8));
  });
  await new Promise(r => setTimeout(r, 2500));
  if (dark) { for (let i=0;i<4;i++){ const ok = await page.evaluate(() => { if (document.documentElement.classList.contains('dark')) return true; const btn=[...document.querySelectorAll('button')].find(x=>(x.getAttribute('aria-label')||'').includes('Переключить тему')||(x.textContent||'').includes('Ночь')); if(btn){btn.click();} return false; }); await new Promise(r=>setTimeout(r,900)); if (ok || await page.evaluate(()=>document.documentElement.classList.contains('dark'))) break; } }
  if (clickText) {
    await page.evaluate(txt => {
      const g = [...document.querySelectorAll('g[data-g09-cluster-node], [data-spatial-hit]')].find(n => (n.getAttribute('aria-label')||'').includes(txt));
      g && g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }, clickText);
    await new Promise(r => setTimeout(r, 4000));
  }
  const res = await page.evaluate(() => {
    const sel = '[data-spatial-hit], .g09-card, .g09-person-card, .g09-cluster-card, button, [role="button"]';
    const els = [...document.querySelectorAll(sel)].filter(el => {
      if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
      const r = el.getBoundingClientRect();
      return r.width > 6 && r.height > 6 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    });
    const boxes = els.map(el => ({ el, r: el.getBoundingClientRect(),
      tag: el.tagName, label: (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g,' ').trim().slice(0, 45) }));
    const pairs = [];
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (w > 2 && h > 2) pairs.push({ area: Math.round(w*h), a: a.label, b: b.label, at: a.tag, bt: b.tag });
    }
    pairs.sort((x, y) => y.area - x.area);
    return { boxes: boxes.length, overlaps: pairs.length, top: pairs.slice(0, 8),
      overflow: document.documentElement.scrollWidth - innerWidth };
  });
  console.log(JSON.stringify({ label, errors: errors.length, ...res }));
  await page.close();
};
await run('l0-desktop', { width: 1440, height: 1000 }, null, false);
await run('l0-desktop-dark', { width: 1440, height: 1000 }, null, true);
await run('l1-tribes', { width: 1440, height: 1000 }, '12 колен', false);
await run('l1-family', { width: 1440, height: 1000 }, 'Семья Авраама', false);
await run('l0-mobile', { width: 390, height: 844 }, null, false);
await run('l1-tribes-mobile', { width: 390, height: 844 }, '12 колен', false);
await browser.close();
