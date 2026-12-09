# Reproduction fixtures from W26 and W27 (rerun W28).
# Requires Python playwright and Chromium at /usr/bin/chromium.
# These are isolated SVG/CSS/browser input probes, not a Product suite or live witness.
from playwright.sync_api import sync_playwright
import json, math

def w26():
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
        page.set_content('''<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0}#canvas{position:fixed;inset:0;touch-action:none}svg{width:100%;height:100%;display:block}</style><div id="canvas"><svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid meet"><circle cx="600" cy="400" r="4"/></svg></div>''')
        print('SVG actual CTM scale vs width formula:')
        for w,h in [(390,844),(844,390),(844,316),(1000,800),(1200,800)]:
            page.set_viewport_size({'width':w,'height':h})
            print(page.evaluate('''()=>{let s=document.querySelector('svg'),r=s.getBoundingClientRect(),m=s.getScreenCTM(),v=s.viewBox.baseVal;return {w:r.width,h:r.height,actual:m.a,old:r.width/v.width,errorPct:100*(r.width/v.width/m.a-1)}}'''))
        page.set_viewport_size({'width':390,'height':844})
        page.evaluate('''()=>{const canvas=document.querySelector('#canvas'),svg=canvas.firstElementChild;let view={x:300,y:300,w:390,h:844},pinchDist0=0,pinchView0=null;const clamp=(n,a,b)=>Math.min(Math.max(n,a),b);const cfg={W0:1900,H0:1430,padX:450,padY:380,maxW:2600};const activeMinViewWidth=()=>100;const viewHeightForWidth=w=>w*canvas.getBoundingClientRect().height/canvas.getBoundingClientRect().width;function applyViewBox(){svg.setAttribute('viewBox',`${view.x} ${view.y} ${view.w} ${view.h}`)};applyViewBox();window.getWorld=(x,y)=>new DOMPoint(x,y).matrixTransform(svg.getScreenCTM().inverse()).toJSON();window.getScreen=(x,y)=>new DOMPoint(x,y).matrixTransform(svg.getScreenCTM()).toJSON();canvas.addEventListener('touchstart',e=>{if(e.touches.length===2){e.preventDefault();pinchDist0=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);pinchView0={...view}}},{passive:false});canvas.addEventListener('touchmove',e=>{if(e.touches.length===2&&pinchView0){e.preventDefault();const dist=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);const scale=pinchDist0/Math.max(1,dist);const nw=clamp(pinchView0.w*scale,activeMinViewWidth(),cfg.maxW);const cx=pinchView0.x+pinchView0.w/2;const cy=pinchView0.y+pinchView0.h/2;view.w=nw;view.h=viewHeightForWidth(nw);view.x=clamp(cx-view.w/2,-cfg.padX,cfg.W0+cfg.padX-view.w);view.y=clamp(cy-view.h/2,-cfg.padY,cfg.H0+cfg.padY-view.h);applyViewBox()}},{passive:false});}''')
        cdp=page.context.new_cdp_session(page)
        for x,y in [(100,220)]:
            before=page.evaluate('([x,y])=>getWorld(x,y)',[x,y])
            for typ,pts in [('touchStart',[{'x':x-25,'y':y,'id':0},{'x':x+25,'y':y,'id':1}]),('touchMove',[{'x':x-50,'y':y,'id':0},{'x':x+50,'y':y,'id':1}]),('touchEnd',[])]:
                cdp.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':pts})
            after=page.evaluate('p=>getScreen(p.x,p.y)',before)
            print('Pinch midpoint',x,y,'world anchor after',after,'drift',((after['x']-x)**2+(after['y']-y)**2)**.5)
        page.set_content('''<button id="before">Before</button><div class="me-stage-dot" data-stage="0">Stage</div><button id="after">After</button><script>window.count=0;document.querySelector('.me-stage-dot').addEventListener('click',()=>count++);</script>''')
        page.locator('#before').focus()
        page.keyboard.press('Tab')
        print('Stage tab result',page.evaluate('document.activeElement.id'))
        page.locator('.me-stage-dot').click()
        print('Stage click count',page.evaluate('count'))
        page.set_content('''<button id="zoom">+</button><script>window.zoom=0;window.tour=0;document.querySelector('button').addEventListener('click',()=>zoom++);document.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Spacebar'){e.preventDefault();tour++;return}})</script>''')
        page.locator('#zoom').focus()
        page.keyboard.press('Space')
        print('Space on focused button',page.evaluate('({zoom,tour})'))
        page.keyboard.press('Enter')
        print('Enter on focused button',page.evaluate('({zoom,tour})'))
        b.close()

def lum(rgb):
    v=[c/255 for c in rgb]
    return sum(w*(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for w,x in zip([.2126,.7152,.0722],v))
def ratio(a,b):
    x,y=sorted([lum(a),lum(b)])
    return round((y+.05)/(x+.05),3)
def rgb(s): return tuple(int(s[i:i+2],16) for i in [0,2,4])
def blend(f,b,o): return tuple(round(o*a+(1-o)*c) for a,c in zip(f,b))
def w27():
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
        print('browser',b.version)
        page=b.new_page(viewport={'width':844,'height':390},device_scale_factor=1)
        page.set_content('''<style>.me-map{background:#e4d8c1;color:#2e2418;position:relative;width:844px;height:316px}.me-map[data-map-theme="light"] .me-scale{color:#655846}</style><div class="me-map" data-map-theme="light"><div id="scale" style="position:absolute;bottom:22px;right:60px;z-index:10;display:flex;align-items:center;gap:6px;pointer-events:none"><div id="me-scale-line" style="height:4px;background:rgba(255,255,255,.3);border-radius:2px;transition:width .3s ease;min-width:40px"></div><span id="me-scale-label" style="font-size:9px;color:rgba(255,255,255,.4);white-space:nowrap">200 km</span></div></div>''')
        print('scale',page.evaluate('''() => {let e=document.querySelector('#me-scale-label');let before={matched:document.querySelectorAll('.me-scale').length,color:getComputedStyle(e).color};document.querySelector('#scale').className='me-scale';return {before,after:{matched:document.querySelectorAll('.me-scale').length,color:getComputedStyle(e).color,parentColor:getComputedStyle(e.parentElement).color}}}'''))
        for bg in ['070a10','e4d8c1','d8c9aa','9db9b8']:
            back=rgb(bg)
            fg=blend((255,255,255),back,.4)
            print('contrast',bg,fg,ratio(fg,back))
        page.set_content('''<svg width="300" height="160" viewBox="0 0 300 160"><g opacity="0"><text x="20" y="30">Hidden parent opacity</text></g><g visibility="hidden"><text x="20" y="60">Hidden visibility</text></g><g><text x="20" y="90">Visible</text></g></svg>''')
        print('visibility',page.evaluate('''() => [...document.querySelectorAll('text')].map(el=>{const style=getComputedStyle(el),r=el.getBoundingClientRect();const baseline=!el.hidden&&style.display!=='none'&&style.visibility!=='hidden'&&Number(style.opacity||1)>.02&&r.width>.5&&r.height>.5;return {text:el.textContent,baseline,check:el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),opacity:style.opacity,parentOpacity:getComputedStyle(el.parentElement).opacity}})'''))
        print('semantic',page.evaluate('''() => {const svg=document.querySelector('svg');svg.setAttribute('width','844');svg.setAttribute('height','316');svg.setAttribute('viewBox','0 0 300 650');let box=svg.getBoundingClientRect(),m=svg.getScreenCTM();let estimate=300/box.width,actual=1/Math.hypot(m.a,m.b);const bucket=d=>d>=1.25?'overview':d<=.72?'detail':'region';return {estimate,actual,old:bucket(estimate),trueBucket:bucket(actual)}}'''))
        b.close()

if __name__ == '__main__':
    w26()
    w27()
