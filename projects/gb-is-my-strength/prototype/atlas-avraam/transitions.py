from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(1440,1010),(390,844),(568,320),(844,390)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="reduce")
  p.set_default_timeout(3700)
  p.goto(Path('Abraham.html').resolve().as_uri());p.wait_for_timeout(650)
  for button,name in [('sequence','Путь Авраама'),('profile','Профиль рельефа')]:
   p.click('#'+button)
   assert p.get_by_role('dialog',name=name).is_visible()
   p.keyboard.press('Escape')
  p.click('#begin')
  assert p.is_visible('#brief')
  for i,key in [(17,'next'),(1,'previous')]:
   p.evaluate('i=>travel(i)',i)
   p.focus('#'+key);p.keyboard.press('Enter')
   assert p.evaluate("document.activeElement.id")== 'jump'
  p.focus('#end');p.keyboard.press('Enter')
  assert p.evaluate("document.activeElement.id")=='begin'
  p.select_option('#sites','ur')
  p.click('.me-tab[data-tab=arch]')
  assert p.locator('.map-arch-projection .map-arch-card').count()>0
  p.evaluate('map.close()')
  p.select_option('#area',index=0);p.wait_for_timeout(640)
  for i in range(7):
   p.select_option('#artwork',index=i);p.wait_for_timeout(350)
   problems=p.evaluate("""()=>{
    const bounds=s=>[...document.querySelectorAll(s)].filter(n=>n.checkVisibility({opacityProperty:true,visibilityProperty:true})&&!n.closest('[data-label-declutter=hidden],[data-me-layer-hidden="1"]')).map(n=>n.getBoundingClientRect()).filter(r=>r.width>0)
    const collides=(a,b)=>a.some(r=>b.some(s=>Math.min(r.right,s.right)>Math.max(r.left,s.left)&&Math.min(r.bottom,s.bottom)>Math.max(r.top,s.top)))
    return [collides(bounds('[data-place-id=hebron] .me-place-label'),bounds('[data-place-id=bethel] .me-marker-dot')),collides(bounds('.g2'),bounds('.g9'))]
   }""")
   assert not any(problems),(w,i,problems)
  print(w,'keyboard, GB projection, 7 styles OK')
  p.close()
