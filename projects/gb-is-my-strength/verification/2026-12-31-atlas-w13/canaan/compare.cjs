const fs=require('node:fs'),assert=require('node:assert/strict'),{PNG}=require('pngjs')
const frames=require('./detail.json')
assert.deepEqual(frames,require('./original.json'))
const tests={galilee:[35.58,32.81],judea:[35.50,31.54],'dead-sea':[35.50,31.54],'seam-s':[35.49,31.32]}
const states={}
for(const [name,[view,w,h,palette]] of Object.entries(frames)){
 const [a,b]=['original','detail'].map(m=>PNG.sync.read(fs.readFileSync(__dirname+'/shots/'+name+'-'+m+'.png')))
 assert.equal(a.width,b.width);assert.equal(a.height,b.height)
 const [x0,y0,dx,dy]=view.split(' ').map(Number)
 let count=0,total=0
 const mask=fs.readFileSync(__dirname+'/shots/'+name+'.mask')
 const regions={water:{pixels:0,changed:0,max:0},ground:{pixels:0,changed:0,max:0},coast:{pixels:0,changed:0,max:0}}
 const over=tests[name]
 const sample=over?[(over[0]-27)*1900/23,(41.2-over[1])*1900/23/Math.cos(33*Math.PI/180)]:null
 let sum=0,bad=0
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(y*w+x)
  const d=[0,1,2].reduce((r,j)=>r+Math.abs(a.data[i+j]-b.data[i+j]),0)
  const group=regions[['water','ground','coast'][mask[i/4]]]
  group.pixels++
  group.max=Math.max(group.max,d)
  if(d>0)group.changed++
  if(d>12)count++
  total++
  if(sample&&Math.hypot((sample[0]-x0)*w/dx-x,(sample[1]-y0)*h/dy-y)<12){
   sum++
   if(d!==0)bad++
  }
 }
 states[name]={view,w,h,palette,total,changedByMoreThan12:count,regions}
 if(sample)states[name].sample={lonlat:over,radius:12,pixels:sum,changed:bad}
}
console.log(JSON.stringify(states,null,2))
