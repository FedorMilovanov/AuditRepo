'use strict';
// node story-stages.cjs /path/to/gb-is-my-strength
// Run against the checked-out and trusted product branch. No browser or external requests.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(process.argv[2] || '.');
const source = name => fs.readFileSync(path.join(root,name),'utf8');
const read = name => JSON.parse(source(name));
const engine = require(path.join(root,'karty/_engine/map-engine.js'));
function project(slug,route) {
  if(slug==='avraam'){
    const env={window:{},document:{getElementById:()=>({clientWidth:1440,clientHeight:900})},innerWidth:1440};
    vm.runInNewContext(source('karty/avraam/atlas-edition.js'),env);
    env.window.abrahamAtlasEdition.mapOptions(route,{study:{corpus:{}}});
  }
  if(slug==='ishod'){
    const markup=source('src/components/karty/ishod/IshodMap.astro');
    const js=markup.split('<script is:inline>').find(part=>part.includes('function adaptRoute(')).split('</script>')[0];
    let cfg;
    vm.runInNewContext(js,{window:{MapEngine:engine,GBMapRuntime:{bootEngineRoute:config=>{cfg=config}}}});
    route=cfg.transformRoute(route,{authority:read('karty/ishod/pihahiroth-authority.json')});
    const p=route.places.find(p=>p.id==='pihahiroth');
    assert.equal(p.stage,null);
    assert.equal(engine.hasRenderablePoint(p),false);
    assert.equal(route.stages[1].km,undefined);
    assert.equal(route.meta.connectWaypoints,false);
  }
  return route;
}
const slugs=["avraam","ishod","shvatim","shoftim","melachim","maccabim","yeshua","early-church","pavel","revelation","nachalo"];
const counts={routes:0,stories:0,steps:0,unresolvedBefore:0,unresolvedAfter:0};
const maps=slugs.map(slug=>{
  const file=slug==='avraam'?'public/karty/avraam/atlas-w13/route-befe35f89de6b1ee.json':'karty/'+slug+'/route.json';
  const route=project(slug,read(file));
  assert.equal(engine.auditStoryDefinitions(route).ok,true,slug);
  counts.routes++;
  const stories=(route.stories||[]).map(story=>{
    counts.stories++;
    const state=engine.getStoryState(route,story.id);
    const subset=route.places.filter(p=>!state.placeIds||state.placeIds.includes(p.id));
    const ordered=state.stageIds||route.stages.map((_,i)=>i);
    const steps=ordered.map(index=>{
      const before=subset.find(p=>p.stage===index)?.id??null;
      const after=subset.find(p=>engine.getStageForPlace(route,p,story.id)===route.stages[index])?.id??null;
      counts.steps++;
      if(!before)counts.unresolvedBefore++;
      if(!after)counts.unresolvedAfter++;
      if(before)assert.equal(after,before,slug+' / '+story.id+' / '+index);
      if(after)assert.equal(engine.getPanelModel(route,after,story.id).stage,route.stages[index]);
      return {index,before,after};
    });
    return {story:story.id,steps};
  });
  return {slug,file,stories};
});
assert.equal(counts.routes,11);
assert.equal(counts.stories,52);
assert.equal(counts.steps,90);
assert.equal(counts.unresolvedAfter,0);
const changes=maps.flatMap(m=>m.stories.flatMap(s=>s.steps.filter(step=>step.before!==step.after).map(t=>[m.slug,s.story,t.index,t.after])));
assert.deepEqual(changes,[['avraam','lot',3,'bethel'],['ishod','main',1,'pihahiroth'],['ishod','departure',1,'pihahiroth'],['melachim','judah',3,'jerusalem_kings']]);
process.stdout.write(JSON.stringify({counts,changes,maps},null,2)+'\n');
