import os
from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for width,height in [(320,568),(390,844),(1440,1010),(844,390)]:
  p=b.new_page(viewport=dict(width=width,height=height),reduced_motion="reduce")
  p.on('pageerror',lambda e: print(e))
  p.goto(Path('Abraham.html').resolve().as_uri())
  p.wait_for_function("""document.querySelector('#detailDem')?.getAttribute('href')?.startsWith('data:image/webp')""")
  p.wait_for_timeout(950)
  for region in [-1,1,2,0]:
   if region>=0:
    p.select_option('#area',index=region);p.wait_for_timeout(1050)
   out=p.evaluate("""()=>{
    const visible=x=>x.checkVisibility({opacityProperty:true,visibilityProperty:true})&&!x.closest('[data-label-declutter=hidden],[data-me-layer-hidden="1"]')
    const list=sel=>[...document.querySelectorAll(sel)].filter(visible).map(x=>[x.textContent||x.parentNode.dataset.placeId||'wp',x.getBoundingClientRect()]).filter(([k,r])=>r.width>0&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight)
    let labels=list('.me-place-label'),pins=list('.me-marker-dot,#me-waypoints circle'),bad=[];
    labels.forEach(([n,r],i)=>{for(const [m,s] of labels.slice(i+1).concat(pins))if(Math.min(s.right,r.right)-Math.max(s.left,r.left)>0&&Math.min(s.bottom,r.bottom)-Math.max(s.top,r.top)>0)bad.push([n,m])})
    return [labels.length,bad]
   }""")
   print(width,region,out);assert not out[1],out
   if region==-1 or width==390:
    name='view'+str(width)+'_'+str(region)+'.png';p.screenshot(path=name);a=Image.open(name);a.thumbnail((900,800));a.save('sm'+name)
  p.close()
