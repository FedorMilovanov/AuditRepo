from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
rows=json.load(open('originals.json'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 p=b.new_page(viewport=dict(width=1180,height=820),reduced_motion="reduce",offline=True)
 p.set_default_timeout(6200)
 p.goto(Path('Abraham.html').resolve().as_uri())
 p.wait_for_timeout(800)
 p.click('#museum');p.wait_for_timeout(350);p.screenshot(path='entry.png')
 p.click('#dismiss')
 for id in sorted(set(k for r in rows for k in r['places'])):
  p.select_option('#sites',id);p.wait_for_timeout(580)
  links=p.locator('#stage .photographs button')
  assert links.count()==sum(id in r['places'] for r in rows),id
  print(id,links.count())
  if id in ['hebron','mari']:p.screenshot(path=id+'Album.png')
  p.keyboard.press('Escape');p.wait_for_timeout(200)
