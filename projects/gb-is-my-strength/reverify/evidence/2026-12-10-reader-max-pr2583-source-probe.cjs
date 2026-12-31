#!/usr/bin/env node
'use strict';
const {execFileSync}=require('node:child_process');
const path=require('node:path');
const productGit=process.env.PRODUCT_GIT||'/tmp/gb-reader-audit';
const refs={main:process.env.MAIN_REF||'refs/remotes/origin/main',checkpoint:process.env.CHECKPOINT_REF||'refs/remotes/origin/checkpoint-reader',candidate:process.env.CANDIDATE_REF||'refs/remotes/origin/pr2583'};
const files={
 mobileBar:'src/components/article-pilots/gill-series/GillSeriesMobileBar.astro',
 mobileCss:'src/styles/reader-mobile-canonical.css',
 analytics:'src/components/article-pilots/gill-series/GillAnalyticsStudy.astro',
 w57Css:'research/reader-w57-pilot/assets/reader_argon_first.css',
 a11y:'scripts/reader-controls-a11y-browser-contract.mjs',
 play:'scripts/reader-play-size-consistency-browser-contract.cjs',
 w57qa:'scripts/reader-w57-browser-visual-qa.mjs',
 quiz:'scripts/series-quiz-source-handoff-browser-contract.mjs',
};
function show(ref,file){return execFileSync('git',['-C',productGit,'show',`${ref}:${file}`],{encoding:'utf8'});}
function has(text,re){return re.test(text);}
function matches(text,re){return [...text.matchAll(re)].map(m=>m[0]);}
function rateValues(){return [375,390,414,430,456].map(width=>({width,clampRateWidth:Math.max(24,Math.min(44,width/2-184))}));}
const out={productGit,refs,files,rateValues:rateValues(),surfaces:{}};
for(const [name,ref] of Object.entries(refs)){
 const bar=show(ref,files.mobileBar), analytics=show(ref,files.analytics), w57=show(ref,files.w57Css), a11y=show(ref,files.a11y), play=show(ref,files.play), w57qa=show(ref,files.w57qa), quiz=show(ref,files.quiz);
 out.surfaces[name]={
  mobileBar:{
   fixedRateWidth:has(bar,/\.mobile-top-bar\s*\{\s*--rate-width:44px/),
   baseRateTarget44:has(bar,/\.reader-mobile-speed-badge[\s\S]{0,260}flex:0 0 44px[\s\S]{0,180}width:44px;height:44px/),
   clampRateWidth:has(bar,/--rate-width:clamp\(24px,50vw - 184px,44px\)/),
   rateWidthDeclarations:matches(bar,/--rate-width:[^;]+;/g),
   saveBreakpoint:(bar.match(/matchMedia\('\(max-width:(\d+)px\)'\)/)||[])[1]||null,
   analyticsGapDeclarations:matches(bar,/\.reader-mobile-menu-trigger \{gap:\d+px!important\}/g),
   fullLabelHiddenBelow374:has(bar,/@media\(max-width:374px\)[\s\S]{0,220}\.reader-mobile-menu-trigger span\s*\{\s*display:none/),
  },
  analytics:{
   boundedDrawer:has(analytics,/--study-limit|min\(56dvh|column-reverse|overflow:auto/),
   finalCardSource:has(quiz,/checkLastCard|final Analytics card reachable above open quiz/),
   currentHasStudyLimit:has(analytics,/--study-limit/),
  },
  desktopW57:{
   min1121:has(w57,/@media screen and \(min-width:1121px\)/),
   min1360:has(w57,/@media screen and \(min-width:1360px\)/),
   seriesChromeGeometry:has(w57,/railWidth>=290|paper remains centered|rate ink must be vertically centered/),
  },
  contracts:{
   a11yRateMin44:has(a11y,/rateWidth >= 43\.5|rateWidth>=43\.5|tight\.widths\[0\] >= 43\.5/),
   playRateFixed44:has(play,/const rateWidth=44/),
   w57Checks1121:has(w57qa,/\[1359,1360,1121/),
   w57FinalCard:has(quiz,/final Analytics card reachable above open quiz/),
  },
 };
}
out.sourceOnlyConclusion={
 currentMainDeclaresBase44RateTarget:out.surfaces.main.mobileBar.baseRateTarget44,
 checkpointIntroducesTemporaryClamp:out.surfaces.checkpoint.mobileBar.clampRateWidth,
 candidateKeepsFull44RateTarget:out.surfaces.candidate.mobileBar.fixedRateWidth && out.surfaces.candidate.contracts.a11yRateMin44 && out.surfaces.candidate.contracts.playRateFixed44,
 candidateAddsBoundedQuizDrawer:out.surfaces.candidate.analytics.boundedDrawer && out.surfaces.candidate.analytics.finalCardSource,
 candidateAdds1121W57Coverage:out.surfaces.candidate.desktopW57.min1121 && out.surfaces.candidate.contracts.w57Checks1121,
};
process.stdout.write(JSON.stringify(out,null,2)+'\n');
