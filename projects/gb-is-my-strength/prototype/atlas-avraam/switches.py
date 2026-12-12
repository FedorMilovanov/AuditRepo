from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(390,844),(1440,1010)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="reduce")
  p.goto(Path('Abraham.html').resolve().as_uri())
  p.set_default_timeout(3900)
  p.wait_for_timeout(800)
  p.click('.me-layers__summary')
  for i in [7,6,5]:
   p.select_option('#artwork',index=i)
   for theme in ['light','dark']:
    p.evaluate('t=>map.applyMapTheme(t)',theme);p.wait_for_timeout(300)
    toggle=p.locator('.me-layers__toggle[aria-pressed=false]').first
    btn=toggle.element_handle()
    assert btn.is_visible()
    assert btn.evaluate("e=>getComputedStyle(e,'::before').backgroundColor")=='rgb(70, 86, 101)'
    p.screenshot(path=f'layers{w}-{theme}-{i}.png')
    btn.click();p.wait_for_timeout(250)
    assert btn.get_attribute('aria-pressed')=='true' and '✓' in btn.evaluate("e=>getComputedStyle(e,'::after').content")
    btn.click()
    assert btn.get_attribute('aria-pressed')=='false'
    print(w,theme,i,'switch OK')
  p.close()
