// Run from the GB root. Record actual overview strokes without drawing
// people or measuring fonts. Each edge must be a segment of one course.
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const {published}=await import(pathToFileURL(resolve('scripts/avraam-edition-source.mjs')))
const js=readFileSync('karty/avraam/atlas-edition.js','utf8')
const source=js.slice(js.indexOf('function project('),js.indexOf('async function loadPlate',js.indexOf('function project(')))+
  js.slice(js.indexOf('function passageBlend('),js.indexOf('// Entry points share'))
const edges=new Set()
const key=(x,y)=>Math.round(x*1e6)+','+Math.round(y*1e6)
let traces,segments=0,partial=0,paths=0,current
class Recorder{
  constructor(){this.lines=[]}
  moveTo(x,y){this.p={x,y}}
  lineTo(x,y){assert(this.p);this.lines.push([this.p,{x,y}]);this.moveTo(x,y)}
}
const noop=()=>{}
const ctx={setTransform:noop,clearRect:noop,setLineDash:noop,beginPath:noop,arc:noop,fill:noop,
  createRadialGradient:()=>({addColorStop:noop}),fillRect:noop,stroke(path){
    if(!path||!path.lines.length||traces.has(path))return
    traces.add(path)
    paths++
    for(const [a,b] of path.lines){
      const k0=key(a.x,a.y),k1=key(b.x,b.y)
      if(k0===k1)continue
      segments++
      if(edges.has(k0+'|'+k1))continue
      const ends=current.points.slice(current.pos.i,current.pos.i+2)
      const midpoint=key(current.pos.x,current.pos.y)
      assert(ends.length===2&&(
        k1===midpoint&&k0===key(ends[0].x,ends[0].y)||
        k0===midpoint&&k1===key(ends[1].x,ends[1].y)
      ),'Bridge or unrecognised ink '+[current.tick,k0,k1])
      partial++
    }
  }}
const canvas={style:{},getContext:()=>ctx,getBoundingClientRect:()=>({width:1920,height:1440,left:0,top:0})}
const camera={getScreenCTM:()=>({a:1,d:1,e:0,f:0})}
const api=runInNewContext(source+'; drawCompany=()=>{}; ({drawMapCompany,journeyPath,storyBeat})',
  {Path2D:Recorder,window:{devicePixelRatio:1},document:{getElementById:()=>canvas,querySelectorAll:()=>[]}})
const story=api.journeyPath(published.places)
for(const route of story.tracks){
  const pts=route.points
  for(let i=1;i<pts.length;i++)edges.add(key(pts[i-1].x,pts[i-1].y)+'|'+key(pts[i].x,pts[i].y))
}
for(let tick=0;tick<=2640;tick++){
  const t=tick/120,scene=api.storyBeat(t),route=story.track(scene)
  current={pos:route.at(scene),points:route.points,tick}
  traces=new Set()
  api.drawMapCompany(canvas,camera,route,scene,true,t,1,story,[])
  assert(traces.size>=3,'Expected three distinct courses '+tick)
}
console.log(JSON.stringify({ticks:2641,paths,segments,partial,bridges:0}))
