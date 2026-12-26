"""Owner viewport. Preserve SVG text and halo, isolate the actual painted pixels."""
from pathlib import Path
import numpy as np,io,os
from PIL import Image
from playwright.sync_api import sync_playwright
mask=np.asarray(Image.open('all-mask.png'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 p=b.new_page(viewport=dict(width=739,height=666),device_scale_factor=2,reduced_motion="reduce")
 p.goto(Path('Abraham.html').resolve().as_uri())
 p.evaluate('document.fonts.ready');p.wait_for_timeout(650)
 p.select_option('#area',index=0);p.wait_for_timeout(600)
 for i in range(8):
  p.select_option('#artwork',index=i);p.wait_for_timeout(420)
  title=p.locator('[data-sea=red]')
  assert title.evaluate("n=>n.checkVisibility({opacityProperty:true,visibilityProperty:true}) && !n.closest('[data-label-declutter=hidden]')")
  r=title.bounding_box()
  assert r and r['height']>=15
  clip=dict(x=int(r['x'])-3,y=int(r['y'])-3,width=int(r['width'])+7,height=int(r['height'])+7)
  if i in (0,7):p.screenshot(path=f'red{i}.png')
  m=p.evaluate('()=>{const {a,d,e,f}=camera.getScreenCTM();return [a,d,e,f]}')
  css=p.add_style_tag(content="""#stage .me-canvas{background:black!important}#stage .me-canvas svg *{visibility:hidden!important}
   #stage .me-canvas svg [data-sea=red],#stage .me-canvas svg [data-sea=red] tspan{visibility:visible!important;fill:white!important;stroke:white!important;opacity:1!important;stroke-opacity:1!important}""")
  raw=p.screenshot(clip=clip)
  css.evaluate('n=>n.remove()')
  yy,xx=np.where(np.asarray(Image.open(io.BytesIO(raw)).convert('L'))>5)
  X=(clip['x']+(xx+.5)/2-m[2])/m[0];Y=(clip['y']+(yy+.5)/2-m[3])/m[1]
  assert max(Y)<1430
  off=int((mask[(Y*mask.shape[0]/1430).astype(int),(X*mask.shape[1]/1900).astype(int)]>127).sum())
  print(i,len(xx),'pixels',off,'land')
  assert len(xx)>100 and not off
 p.evaluate('map.flyTo(620,1300,455,0)');p.wait_for_timeout(900)
 p.screenshot(path='south.png')
