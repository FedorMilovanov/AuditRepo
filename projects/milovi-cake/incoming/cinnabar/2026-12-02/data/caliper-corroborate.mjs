import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath=await Chromium.executablePath();
const browser=await playwright.launch({executablePath,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
for (const width of [390,1440]) {
 const context=await browser.newContext({viewport:{width,height:844},isMobile:width<768,hasTouch:width<768});
 const page=await context.newPage();
 await page.goto('http://127.0.0.1:8081/svadebnye-torty/',{waitUntil:'load'});
 await page.waitForTimeout(1200);
 const before=await page.evaluate(()=>({choice:localStorage.getItem('milovi_analytics_consent_v1'),overlay:[...document.querySelectorAll('.mc-consent-overlay')].map(e=>({hidden:e.hidden,open:e.classList.contains('is-open'),rect:e.getBoundingClientRect().toJSON()})),bodyOverflow:getComputedStyle(document.body).overflow,focus:document.activeElement?.className,dialog:document.querySelector('.mc-consent-dialog')?.getBoundingClientRect().toJSON(),h1:document.querySelector('h1')?.getBoundingClientRect().toJSON(),status:document.querySelector('.mc-consent-status-value')?.textContent}));
 let blocked=false; try { await page.locator('h1').click({timeout:1000}); } catch(e) {blocked=true;}
 const after=await page.evaluate(()=>({active:document.activeElement?.className,choice:localStorage.getItem('milovi_analytics_consent_v1')}));
 await page.evaluate(()=>{document.querySelector('.mc-consent-overlay')?.remove();document.body.classList.remove('mc-consent-open')});
 const boxes=await page.evaluate(()=>[...document.querySelectorAll('.lp-faq-item summary')].map(e=>({tag:e.tagName,cls:e.className,text:e.textContent.trim().slice(0,80),rect:e.getBoundingClientRect().toJSON()})));
 console.log(JSON.stringify({width,before,blockedAttempt:blocked,after,faq:boxes},null,2));
 await context.close();
}
await browser.close();
