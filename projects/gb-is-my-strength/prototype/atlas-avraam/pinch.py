from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(390,844),(844,390),(1440,1010)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=True,reduced_motion='no-preference')
  p.goto(Path(sys.argv[1] if len(sys.argv)>1 else 'Abraham.html').resolve().as_uri())
  p.wait_for_timeout(850)
  delta=p.evaluate("""()=>{
    map.flyTo(950,715,450,0)
    const el=main.querySelector('.me-canvas'),r=el.getBoundingClientRect()
    const X=Math.round(r.x+r.width*.36),Y=Math.round(r.y+r.height*.42)
    const point=new DOMPoint(X,Y).matrixTransform(camera.getScreenCTM().inverse())
    function send(type,d,x,y,n){
     const touches=[-1,1].slice(0,n).map((sign,i)=>new Touch({identifier:i,target:el,clientX:x+sign*d,clientY:y}))
     el.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches}))
     const now=point.matrixTransform(camera.getScreenCTM())
     return Math.hypot(now.x-x,now.y-y)
    }
    send('touchstart',24,X,Y,2)
    const errors=[send('touchmove',48,X,Y,2),send('touchmove',41,X+19,Y-13,2),send('touchmove',21,X,Y,2)]
    send('touchend',24,X,Y,1);send('touchend',24,X,Y,0)
    return errors
  }""")
  print(w,'pinch errors',delta)
  if len(sys.argv)==1:assert max(delta)<.1
  p.click('#begin');p.wait_for_timeout(800);p.click('#next');p.wait_for_timeout(820)
  p.click('#sequence');p.locator('#steps section').nth(3).locator('button:not(.start)').first.click()
  p.wait_for_timeout(350)
  if len(sys.argv)==1:assert p.evaluate('current===-1 && journey.hidden')
  p.close()
