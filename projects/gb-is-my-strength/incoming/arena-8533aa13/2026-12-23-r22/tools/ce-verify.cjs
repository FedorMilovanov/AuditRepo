/* ce-verify.cjs — independent CE verification probe for the G09 Spatial Atlas.
 * Built for GRANDMASTER wave 24: verifies TACTILE 1941df6ca (and any later head)
 * against the yakor readability/floor contracts WITHOUT trusting colleague
 * numbers. READ-ONLY research: needs a built dist/ of gb-is-my-strength.
 *
 * Infra (documented AuditRepo procedure, original Playwright WebKit 2388):
 *   1. python3 verification/arena-webkit-original-2026-12-13/fetch-material-from-github.py --out /tmp/webkit-material
 *   2. ./reinstall.sh --material /tmp/webkit-material --target /tmp/webkit-install
 *   3. NODE_PATH=/tmp/webkit-install/node/node_modules ARENA_WEBKIT_INSTALL=/tmp/webkit-install \
 *        DIST_DIR=/tmp/gb-cand/dist node ce-verify.cjs
 * Build note: astro requires Node >=22.23.4; a process.version shim
 * (NODE_OPTIONS='--require /tmp/node-ver.cjs') is the documented workaround.
 *
 * Checks: CE-R1 (1024x768 readable zoom + name heights + zoom controls),
 *         CE-R2 (REF09 landscape cards + honest "21 из N" scope),
 *         CE-R4 (REF06 tribes-12 card/name sizes),
 *         CE-A1 (WAI-ARIA combobox wiring + ArrowDown behaviour at runtime).
 * Floors (yakor fit-policy): minTextPx=12, minCardPx=36.
 */
const fs = require('fs'), path = require('path'), http = require('http');
const { webkit } = require('playwright');
const INSTALL = process.env.ARENA_WEBKIT_INSTALL, DIST = process.env.DIST_DIR;
const LAUNCHER = path.join(INSTALL, 'launcher.sh');
const OUT = process.env.OUT_JSON || '/tmp/ce-verify-result.json';
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.svg':'image/svg+xml', '.png':'image/png', '.woff2':'font/woff2', '.woff':'font/woff' };
function serve(root){ return http.createServer((req,res)=>{ let p=decodeURIComponent((req.url||'/').split('?')[0]); let f=path.join(root,p);
  if(fs.existsSync(f)&&fs.statSync(f).isDirectory()) f=path.join(f,'index.html'); if(!fs.existsSync(f)) f=path.join(root,p,'index.html');
  if(!fs.existsSync(f)){res.statusCode=404;return res.end('nf');} res.setHeader('content-type',MIME[path.extname(f)]||'application/octet-stream'); fs.createReadStream(f).pipe(res); }); }
const out = { tool: 'ce-verify', dist: DIST, startedAt: new Date().toISOString(), floors: { minTextPx: 12, minCardPx: 36 }, checks: {} };
(async () => {
  const server = serve(DIST); await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const env = { ...process.env, NODE_PATH: path.join(INSTALL, 'node/node_modules'), PLAYWRIGHT_BROWSERS_PATH: path.join(INSTALL, 'browsers'),
    ARENA_WEBKIT_LIBS_ROOT: path.join(INSTALL, 'libs'), ARENA_WEBKIT_BROWSER_DIR: path.join(INSTALL, 'browsers/webkit-2388'), ARENA_WEBKIT_STATE_DIR: path.join(INSTALL, '.cache') };
  const browser = await webkit.launch({ executablePath: LAUNCHER, headless: true, timeout: 180000, env });
  out.browserVersion = browser.version();
  async function newPage(w,h){ const ctx=await browser.newContext({viewport:{width:w,height:h}}); const p=await ctx.newPage();
    await p.goto(`${base}/rodosloviye/?atlas=svg`,{waitUntil:'networkidle',timeout:60000}); await p.waitForSelector('[data-g09-spatial]',{timeout:30000}); await p.waitForTimeout(800); return {ctx,p}; }
  const jclick = async (el) => { try { await el.evaluate(e => e.dispatchEvent(new MouseEvent('click', { bubbles: true }))); } catch (e) {} };
  try {
    { const {ctx,p}=await newPage(1024,768);
      out.checks['CE-R1'] = await p.evaluate(() => {
        const dump=(sel)=>[...document.querySelectorAll(sel)].flatMap(n=>[...n.querySelectorAll('text')].map(t=>({txt:(t.textContent||'').slice(0,22),fs:parseFloat(t.getAttribute('font-size')||'0'),h:Math.round(t.getBoundingClientRect().height*100)/100})));
        // citations carry \d+:\d and are excluded; wave-25 fix: Числ/Руф/1Цар etc. passed the old prefix list
        const nameLike=(rows)=>rows.filter(t=>/^[А-ЯЁ][а-яё]+/.test(t.txt.trim())&&!/\d+:\d/.test(t.txt)&&!/^(Быт|Исх|Лев|Числ|Втор|Нав|Суд|Руф|[1-4]?Цар|[1-2]?Пар|Езд|Нее|Есф|Иов|Пс|Прит|Екк|Ис|Иер|Иез|Дан|Ос|Ам|Мих|Авв|Соф|Агг|Зах|Мал|Мф|Мк|Лк|Ин|Деян|Рим|[1-2]Кор|Гал|Еф|Фил|Кол|[1-2]Фес|[1-2]Тим|Тит|Евр|Иак|[1-2]Пет|[1-3]Ин|Иуд|Откр)/.test(t.txt));
        const fan=nameLike(dump('[data-g09-fan-person]')), anchors=nameLike(dump('[data-g09-anchor]')), clusters=nameLike(dump('[data-g09-cluster-node]'));
        const allNames=[...fan,...anchors,...clusters];
        return { zoom: document.querySelector('[data-g09-camera-zoom]')?.getAttribute('data-g09-camera-zoom'),
          stageMode: document.querySelector('[data-g09-spatial]')?.getAttribute('data-g09-stage-mode'),
          minNameH: allNames.length?Math.min(...allNames.map(n=>n.h)):null,
          fanMinNameH: fan.length?Math.min(...fan.map(n=>n.h)):null,
          anchorMinNameH: anchors.length?Math.min(...anchors.map(n=>n.h)):null,
          clusterMinNameH: clusters.length?Math.min(...clusters.map(n=>n.h)):null,
          minFanLeafH: (()=>{const r=[...document.querySelectorAll('[data-g09-fan-person] rect')].map(e=>e.getBoundingClientRect().height).filter(h=>h>0);return r.length?Math.min(...r):null;})(),
          zoomBtns: [...document.querySelectorAll('button')].map(b=>b.getAttribute('aria-label')||'').filter(a=>/Приблизить|Отдалить|Вместить/i.test(a)),
          fan, anchors: anchors.slice(0,12), clusters: clusters.slice(0,10) };
      });
      await ctx.close(); }
    { const {ctx,p}=await newPage(844,390);
      for (const el of await p.$$('[data-g09-cluster-node]')) { const t=(await el.textContent())||''; if(/Авраам/i.test(t)){ await jclick(el); break; } }
      await p.waitForTimeout(1000);
      out.checks['CE-R2'] = await p.evaluate(() => {
        const fam=[...document.querySelectorAll('[data-g09-family-person]')];
        const cards=fam.map(f=>f.querySelector('rect')?.getBoundingClientRect()).filter(Boolean).map(r=>({w:Math.round(r.width*10)/10,h:Math.round(r.height*10)/10}));
        const scope=(document.body.innerText.match(/21 из\s*\d+[^\n]*/)||[])[0]||null;
        const names=[...document.querySelectorAll('[data-g09-scene] text')].filter(t=>/^[А-ЯЁ][а-яё]+$/.test((t.textContent||'').trim()))
          .map(t=>({txt:(t.textContent||'').trim().slice(0,18),fs:parseFloat(t.getAttribute('font-size')||'0'),h:Math.round(t.getBoundingClientRect().height*100)/100}));
        return { zoom: document.querySelector('[data-g09-camera-zoom]')?.getAttribute('data-g09-camera-zoom'),
          stageMode: document.querySelector('[data-g09-spatial]')?.getAttribute('data-g09-stage-mode'),
          level: document.querySelector('[data-g09-spatial]')?.getAttribute('data-g09-level'),
          cardsCount: cards.length, minCardH: cards.length?Math.min(...cards.map(c=>c.h)):null, scope,
          minNameH: names.length?Math.min(...names.map(n=>n.h)):null,
          zoomBtns: [...document.querySelectorAll('button')].map(b=>b.getAttribute('aria-label')||'').filter(a=>/Приблизить|Отдалить|Вместить/i.test(a)) };
      });
      await ctx.close(); }
    { const {ctx,p}=await newPage(1440,1000);
      for (const el of await p.$$('[data-g09-quick-cluster]')) { const t=(await el.textContent())||''; if(/колен/i.test(t)){ await jclick(el); break; } }
      await p.waitForTimeout(1000);
      out.checks['CE-R4'] = await p.evaluate(() => {
        const sons=[...document.querySelectorAll('[data-g09-tribe-son]')];
        const rows=sons.map(s=>{ const texts=[...s.querySelectorAll('text')].map(t=>({txt:(t.textContent||'').slice(0,20),fs:parseFloat(t.getAttribute('font-size')||'0'),h:Math.round(t.getBoundingClientRect().height*100)/100}));
          const name=texts.slice().sort((a,b)=>b.fs-a.fs)[0]; const rect=s.querySelector('rect')?.getBoundingClientRect();
          return {id:s.getAttribute('data-g09-tribe-son'),name,cardW:rect?Math.round(rect.width*10)/10:null,cardH:rect?Math.round(rect.height*10)/10:null}; });
        return { zoom: document.querySelector('[data-g09-camera-zoom]')?.getAttribute('data-g09-camera-zoom'),
          level: document.querySelector('[data-g09-spatial]')?.getAttribute('data-g09-level'),
          sonCount: sons.length, nameFs: rows[0]?.name?.fs, nameBboxH: rows[0]?.name?.h,
          minNameBboxH: rows.length?Math.min(...rows.map(r=>r.name.h)):null, first: rows[0] };
      });
      await ctx.close(); }
    { const {ctx,p}=await newPage(1440,1000);
      const input = await p.$('#g09-spatial-search');
      const before = await p.evaluate(() => { const i=document.querySelector('#g09-spatial-search'); return i?{role:i.getAttribute('role'),autocomplete:i.getAttribute('aria-autocomplete'),expanded:i.getAttribute('aria-expanded'),controls:i.getAttribute('aria-controls'),activedescendant:i.getAttribute('aria-activedescendant')}:null; });
      if (input) { await input.click(); await input.type('Авра'); } await p.waitForTimeout(500);
      const open = await p.evaluate(() => { const i=document.querySelector('#g09-spatial-search'); const lb=document.querySelector('[role="listbox"]'); const opts=[...document.querySelectorAll('[role="option"]')];
        return { expanded:i?.getAttribute('aria-expanded'), controls:i?.getAttribute('aria-controls'), listboxId:lb?.id, listboxRole:lb?.getAttribute('role'),
          optionCount:opts.length, optionRoles:opts.map(o=>o.getAttribute('role')), optionIds:opts.map(o=>o.id).slice(0,3),
          activedescendant:i?.getAttribute('aria-activedescendant'), selected:opts.filter(o=>o.getAttribute('aria-selected')==='true').length }; });
      await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await p.waitForTimeout(300);
      const afterArrows = await p.evaluate(() => { const i=document.querySelector('#g09-spatial-search'); const opts=[...document.querySelectorAll('[role="option"]')];
        return { activedescendant:i?.getAttribute('aria-activedescendant'), selected:opts.filter(o=>o.getAttribute('aria-selected')==='true').map(o=>o.id) }; });
      out.checks['CE-A1'] = { before, open, afterArrows };
      await ctx.close(); }
  } finally { await browser.close(); server.close(); }
  out.finishedAt = new Date().toISOString();
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 2));
})().catch(e => { console.error('FATAL', e); process.exit(1); });
