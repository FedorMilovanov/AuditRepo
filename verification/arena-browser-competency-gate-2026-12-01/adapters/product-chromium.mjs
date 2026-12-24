import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const repo=process.env.PRODUCT_REPO;
const runtime=process.env.CHROMIUM_RUNTIME;
if(!repo||!runtime) throw new Error('PRODUCT_REPO and CHROMIUM_RUNTIME are required');
const require=createRequire(pathToFileURL(path.join(repo,'scripts/reader-controls-residual-browser-contract.mjs')));
const real=require(path.join(repo,'node_modules/playwright'));
const chromiumPackage=await import(pathToFileURL(path.join(runtime,'node_modules/@sparticuz/chromium/build/index.js')).href);
const Chromium=chromiumPackage.default;
export const chromium={launch:async(options={})=>{
 const executablePath=await Chromium.executablePath();
 return real.chromium.launch({...options,executablePath,args:['--no-sandbox','--disable-dev-shm-usage']});
}};
export const webkit=real.webkit;
