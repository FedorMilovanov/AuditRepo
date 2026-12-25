import {spawn} from 'node:child_process';
import {serve} from './scripts/lib/a04-contract.mjs';
const {server,base}=await serve();
const child=spawn(process.execPath,['scripts/reader-play-size-consistency-chromium-only.cjs'],{cwd:process.cwd(),env:{...process.env,READER_LOCAL_URL:base},stdio:'inherit'});
const code=await new Promise((resolve,reject)=>{child.on('error',reject);child.on('exit',c=>resolve(c??1));});
await new Promise(resolve=>server.close(resolve));
process.exitCode=code;
