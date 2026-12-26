from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(1440,1010),(390,844),(320,568),(844,390)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce')
  p.set_default_timeout(3000)
  p.goto(Path('Abraham.html').resolve().as_uri())
  p.evaluate("document.fonts.ready")
  p.wait_for_timeout(600)
  for i,row in enumerate(json.load(open('collection.json'))):
   p.evaluate('i=>collection.inspect(i)',i)
   p.click('#reveal');p.wait_for_timeout(340)
   button=p.locator('.etch[data-site="'+row[0]+'"]')
   ok=button.is_visible() and button.evaluate('e=>{let r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}')
   print(w,row[0],ok)
   if not ok:
    print(p.locator('#me-markers [data-place-id="'+row[0]+'"]').evaluate('e=>[e.dataset,e.getBoundingClientRect()]'))
    p.screenshot(path=f'missing-{w}-{i}.png')
   assert ok,(w,row[0])
   button.click()
   assert row[3]==p.inner_text('#galleryTitle')
   p.keyboard.press('Escape')
  p.close()
