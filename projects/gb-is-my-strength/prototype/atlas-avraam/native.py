from playwright.sync_api import sync_playwright
from pathlib import Path
import os,subprocess
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 p=b.new_page(viewport=dict(width=1440,height=1010))
 p.goto(Path('Abraham.html').resolve().as_uri())
 p.evaluate('document.fonts.ready');p.wait_for_timeout(800)
 p.evaluate("""window.addEventListener('beforeprint',()=>window.observed=[chosen,document.querySelector('#relief').getAttribute('href')===images[5]])""")
 p.pdf(path='native.pdf',prefer_css_page_size=True,print_background=True)
 p.wait_for_timeout(200)
 print('native',p.evaluate('[observed,chosen]'))
 assert p.evaluate('observed[0]===5&&observed[1]&&chosen===6')
 assert 'км' in subprocess.check_output(['pdftotext','native.pdf','-']).decode()
 for w,h in [(390,844),(844,390),(1280,720),(320,568),(1024,768),(1440,1010)]:
  p.set_viewport_size(dict(width=w,height=h))
  p.evaluate("map.flyTo(780,870,560,0)");p.wait_for_timeout(350)
  values=p.evaluate("""()=>{let e=document.querySelector('#ruler i'),r=e.getBoundingClientRect();return [r.width,parseFloat(e.style.width),r.top,r.right,r.bottom]}""")
  assert values[0]>0 and abs(values[0]-values[1])<.1 and values[2]>=0 and values[3]<=w and values[4]<=h,values
  print(w,'rotated OK',values)
