import os
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 p=b.new_page(viewport=dict(width=1068,height=710),reduced_motion="reduce")
 p.emulate_media(media="print")
 p.goto(Path('Abraham.html').resolve().as_uri())
 p.wait_for_timeout(900)
 p.pdf(path='Abraham.pdf',prefer_css_page_size=True,print_background=True)
