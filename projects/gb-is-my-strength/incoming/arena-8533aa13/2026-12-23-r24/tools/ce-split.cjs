const fs=require('fs'),path=require('path'),http=require('http');const {webkit}=require('playwright');
const INSTALL=process.env.ARENA_WEBKIT_INSTALL,DIST=process.env.DIST_DIR;const LAUNCHER=path.join(INSTALL,'launcher.sh');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.woff':'font/woff'};
function serve(root){return http.createServer((req,res)=>{let p=decodeURIComponent((req.url||'/').split('?')[0]);let f=path.join(root,p);
 if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f))f=path.join(root,p,'index.html');
 if(!fs.existsSync(f)){res.statusCode=404;return res.end('nf');}res.setHeader('content-type',MIME[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res);});}
(async()=>{const server=serve(DIST);await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base=`http://127.0.0.1:${server.address().port}`;
 const env={...process.env,NODE_PATH:path.join(INSTALL,'node/node_modules'),PLAYWRIGHT_BROWSERS_PATH:path.join(INSTALL,'browsers'),
  ARENA_WEBKIT_LIBS_ROOT:path.join(INSTALL,'libs'),ARENA_WEBKIT_BROWSER_DIR:path.join(INSTALL,'browsers/webkit-2388'),ARENA_WEBKIT_STATE_DIR:path.join(INSTALL,'.cache')};
 const browser=await webkit.launch({executablePath:LAUNCHER,headless:true,timeout:180000,env});
 const ctx=await browser.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 await p.goto(`${base}/rodosloviye/?atlas=svg`,{waitUntil:'networkidle',timeout:60000});
 await p.waitForSelector('[data-g09-spatial]',{timeout:30000});await p.waitForTimeout(800);
 // find split trigger
 const triggers = await p.evaluate(()=>[...document.querySelectorAll('button,a')].map(b=>({t:(b.textContent||'').trim().slice(0,40),al:b.getAttribute('aria-label')||'',dg:[...b.attributes].filter(a=>a.name.startsWith('data-')).map(a=>a.name).join(',')})).filter(x=>/родословн|сравн|split/i.test(x.t+x.al)));
 const dialogs0 = await p.evaluate(()=>[...document.querySelectorAll('[role=dialog]')].map(d=>({name:d.getAttribute('aria-label')||d.getAttribute('aria-labelledby'),visible:!!(d.offsetWidth||d.offsetHeight)})));
 console.log(JSON.stringify({triggers, dialogs0, errs},null,1));
 // try click the split trigger if found
 for (const el of await p.$$('button,a')) { const t=(await el.textContent())||''; if(/Две родословные|родословные Христа/i.test(t)) { try{await el.evaluate(e=>e.dispatchEvent(new MouseEvent('click',{bubbles:true})));}catch(e){} break; } }
 await p.waitForTimeout(1500);
 const dialogs1 = await p.evaluate(()=>[...document.querySelectorAll('[role=dialog]')].map(d=>({name:d.getAttribute('aria-label')||d.getAttribute('aria-labelledby'),visible:!!(d.offsetWidth||d.offsetHeight),txt:(d.textContent||'').trim().slice(0,60)})));
 console.log(JSON.stringify({dialogsAfter:dialogs1, errs},null,1));
 await ctx.close();await browser.close();server.close();})().catch(e=>{console.error('FATAL',e);process.exit(1);});
