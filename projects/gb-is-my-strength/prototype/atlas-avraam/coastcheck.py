"""Measure label centres across themes and test actual marine ink against the two source masks."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import numpy as np, os,io,json
from PIL import Image
world=np.asarray(Image.open('all-mask.png'))
local=np.asarray(Image.open('local-mask.png'))
def land(x,y):
    # Projected points -> nearest cells in the same frame as the backdrop.
    def at(mask,x,y):
        h,w=mask.shape
        return mask[np.clip((y*h).astype(int),0,h-1),np.clip((x*w).astype(int),0,w-1)]>127
    u=(x-6.4*1900/23)/(4*1900/23)
    v=(y-6.8*98.49957636)/(5.1*98.49957636)
    return np.where((u>=0)&(u<1)&(v>=0)&(v<1),at(local,u,v),at(world,x/1900,y/1430))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 p=b.new_page(viewport=dict(width=739,height=666),reduced_motion="reduce")
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(Path('Abraham.html').resolve().as_uri())
 p.evaluate('document.fonts.ready');p.wait_for_timeout(800)
 rows=[];bad=set()
 for region in [0,1,2,3,4]:
  p.select_option('#area',index=region);p.wait_for_timeout(500)
  for style in range(8):
   p.select_option('#artwork',index=style);p.wait_for_timeout(210)
   found=p.evaluate("""()=>{
    const list=[]
    for(const n of camera.querySelectorAll('.geo,.script,.seaName')){
     if(!n.getBoundingClientRect().width||!n.checkVisibility({opacityProperty:true,visibilityProperty:true})||n.closest('[data-label-declutter=hidden]'))continue
     const m=camera.getScreenCTM().inverse().multiply(n.getScreenCTM())
     const xy=[]
     for(let i=0;i<n.getNumberOfChars();i++){
      if(!n.textContent[i]?.trim())continue
      const r=n.getExtentOfChar(i),q=new DOMPoint(r.x+r.width/2,r.y+r.height/2).matrixTransform(m)
      xy.push([q.x,q.y])
     }
     if(xy.length)list.push([n.textContent,n.matches('.g1,.marine,.seaName')?'sea':n.matches('.g8,.g9,.g10,.g17,.water,.g24')?'river':'land',xy])
    }
    return list
   }""")
   names=[]
   for name,kind,xy in found:
    names.append(name)
    if kind=='river':continue
    fail=land(*np.array(xy).T)==(kind=='sea')
    if fail.any() and style==0:print('DIAG',name,region,xy)
    if fail.any():bad.add((style,name,int(fail.sum())))
   rows.append([style,region,names])
   if style in (0,7) and region in (0,2,4):p.screenshot(path=f'waters-{style}-{region}.png')
 print(len(rows),'views',sum(len(r[-1]) for r in rows),'label instances',sorted(bad))
 Path('labels.json').write_text(json.dumps(rows,ensure_ascii=False))
 # Keep the SVG transforms, typefaces, dimensions and paint order. Isolate text on black.
 p.set_viewport_size(dict(width=1440,height=1010));p.wait_for_timeout(500)
 p.add_style_tag(content="""#stage .me-canvas{background:black!important}#stage .me-canvas svg *{visibility:hidden!important}
 #stage .me-canvas svg :is(.seaName,.seaName tspan,.marine,.marine textPath,.g1){visibility:visible!important;fill:white!important;stroke:white!important;stroke-opacity:1!important;opacity:1!important}
 #stage>:not(.me-canvas){visibility:hidden!important}""")
 for sea,x,y,width in [('red',646,1380,780),('gulf',1826,1205,900),('salt',702,950,145),('galilee',710,826,72),('med',242,654,1100)]:
  for i in ([0,7] if sea=='med' else [7]):
   p.evaluate('([x,y,w,i])=>{art(i);map.flyTo(x,y,w,0);map.refreshLabels()}',[x,y,width,i]);p.wait_for_timeout(550)
   sel=('.g1' if i==0 else '.marine') if sea=='med' else '[data-sea='+sea+']'
   rect=p.locator('#me-base-geo '+sel).first.bounding_box()
   if not rect:print(sea,'not displayed');errors.append(sea);continue
   m=p.evaluate('()=>{const {a,d,e,f}=camera.getScreenCTM();return [a,d,e,f]}')
   l,t=[int(rect[k])-3 for k in ('x','y')]
   raw=p.screenshot(clip=dict(x=l,y=t,width=int(rect['width'])+7,height=int(rect['height'])+7))
   pix=np.asarray(Image.open(io.BytesIO(raw)).convert('L'))
   yy,xx=np.where(pix>6)
   off=int(land((xx+l+.5-m[2])/m[0],(yy+t+.5-m[3])/m[1]).sum())
   print(sea,i,len(xx),'pixels',off,'land',m[0])
   if not len(xx) or off:errors.append(sea)
 assert not errors and not bad,(errors,bad)
