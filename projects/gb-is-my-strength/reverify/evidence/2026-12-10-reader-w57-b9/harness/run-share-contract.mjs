import {spawn} from 'node:child_process';
import {serve} from './scripts/lib/a04-contract.mjs';
const {server,base}=await serve();
const child=spawn(process.execPath,['scripts/reader-share-browser-outcome-chromium-only.cjs'],{cwd:process.cwd(),env:{...process.env,AUDIT_BASE:base,GB_SHARE_BROWSERS:'chromium'},stdio:'inherit'});
const code=await new Promise((resolve,reject)=>{child.on('error',reject);child.on('exit',c=>resolve(c??1));});
await new Promise(resolve=>server.close(resolve));
process.exitCode=code;
