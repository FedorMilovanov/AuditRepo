import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
const browser = await puppeteer.launch({
  executablePath: await chromium.executablePath(),
  args: [...chromium.args, '--no-sandbox', '--disable-setuid-sandbox'],
  headless: 'shell', defaultViewport: { width: 1440, height: 1000 },
  env: { ...process.env, LD_LIBRARY_PATH: '/tmp/al2023-libs/lib' },
});
const page = await browser.newPage();
await page.goto('file:///tmp/lab742/cartography-atlas.html', { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise(r => setTimeout(r, 3000));
const out = await page.evaluate(() => {
  const leaves = [];
  const ownText = el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').trim();
  for (const el of document.querySelectorAll('body *')) {
    const t = ownText(el);
    if (t.length < 2) continue;
    if (typeof el.checkVisibility === 'function' && !el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true, contentVisibilityAuto: true })) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.bottom < -50 || r.top > innerHeight + 50) continue;
    const path = [];
    let n = el;
    while (n && n !== document.body) { path.push(n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + (n.className && typeof n.className === 'string' ? '.' + n.className.split(' ').filter(Boolean).slice(0,2).join('.') : '')); n = n.parentElement; }
    leaves.push({ t: t.slice(0, 36), r, path: path.slice(0, 4).join('<') });
  }
  const ov = [];
  for (let i = 0; i < leaves.length; i++) for (let j = i + 1; j < leaves.length; j++) {
    const a = leaves[i], b = leaves[j];
    if (a.path.includes === b.path) continue;
    const ae = document.querySelector ? null : null;
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
    const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (w > 1 && h > 1) ov.push({ area: Math.round(w * h), a: a.t, ap: a.path, b: b.t, bp: b.path });
  }
  ov.sort((x, y) => y.area - x.area);
  return ov;
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
