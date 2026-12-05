import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
import fs from "node:fs";
const G="/tmp/gbs";
const cssOrder=["nagornaya/tw.min.css","css/site.css","css/floating-cluster.css","css/nagornaya-mobile-toc.css","css/command-palette.css","css/mobile-hotfix.css"];
const styles=cssOrder.map(p=>`<style>${fs.readFileSync(`${G}/${p}`,"utf8")}</style>`).join("\n");
const btn=(id)=>`<button id="${id}" aria-label="Открыть меню" class="p-2 rounded-lg bg-stone-800 hover:bg-stone-700 transition-colors"><div class="w-5 space-y-1"><div class="bar h-0.5 bg-white transition-all"></div><div class="bar h-0.5 bg-white transition-all"></div><div class="bar h-0.5 bg-white transition-all"></div></div></button>`;
const html=`<!doctype html><html><head><meta charset="utf-8"><title>fc2</title>${styles}</head><body class="gbs-world nagornaya-page" style="margin:0;padding:16px;background:#fff"><a id="first" href="#x">first</a><header style="display:flex;gap:24px;padding:8px">${btn("menuBtnCtrl")}${btn("menuBtn")}</header></body></html>`;
const browser=await playwright.launch({executablePath:await Chromium.executablePath(),headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const out={};
try{
  const page=await browser.newPage({viewport:{width:390,height:700},deviceScaleFactor:1});
  await page.setContent(html,{waitUntil:"load"}); await page.waitForTimeout(200);
  const dark=(png)=>page.evaluate(async(b64)=>{const img=new Image();img.src="data:image/png;base64,"+b64;await img.decode();const c=document.createElement("canvas");c.width=img.width;c.height=img.height;const ctx=c.getContext("2d");ctx.drawImage(img,0,0);const d=ctx.getImageData(0,0,c.width,c.height).data;let darkPx=0;for(let i=0;i<d.length;i+=4){if(Math.max(d[i],d[i+1],d[i+2])<128)darkPx++;}return {w:c.width,h:c.height,darkPixels:darkPx,total:c.width*c.height};},png.toString("base64"));
  for(const mode of ["none","active"]){
    await page.emulateMedia({forcedColors:mode}); await page.waitForTimeout(200);
    out[mode]={};
    for(const id of ["menuBtnCtrl","menuBtn"]){const png=await page.locator("#"+id).screenshot();out[mode][id]=await dark(png);}
    // keyboard focus: Tab from #first → control → test
    await page.focus("#first"); await page.keyboard.press("Tab"); await page.keyboard.press("Tab");
    out[mode].focus=await page.evaluate(()=>{const el=document.activeElement;const s=getComputedStyle(el);return {active:el.id,outline:s.outlineStyle+" "+s.outlineWidth+" "+s.outlineColor,matchesFocusVisible:el.matches(":focus-visible")};});
    if(mode==="active"){await page.locator("#menuBtn").screenshot({path:"/tmp/arena-browser/evidence/nagornaya-fc-menuBtn-focused.png"});}
  }
  console.log(JSON.stringify(out,null,1)); fs.writeFileSync("/tmp/arena-browser/evidence/nagornaya-forced-colors-focus.json",JSON.stringify(out,null,2));
}finally{await browser.close();}
