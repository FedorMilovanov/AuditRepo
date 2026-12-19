from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
srv=ThreadingHTTPServer(("127.0.0.1",8299),partial(SimpleHTTPRequestHandler,directory="../gb/dist"))
Thread(target=srv.serve_forever,daemon=True).start()
import os
from playwright.sync_api import sync_playwright
url='http://127.0.0.1:8299/karty/avraam/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for key,label in [('?place=ur','Ур'),('#place=shechem','Сихем'),('?place=egypt','Египет'),('?place=mari','Мари')]:
  p=b.new_page(viewport=dict(width=1170,height=820),reduced_motion='reduce')
  p.goto(url+key,wait_until='domcontentloaded')
  p.wait_for_timeout(1450)
  opened=p.locator('.me-panel--open')
  print(key,opened.count(),label in opened.first.inner_text() if opened.count() else False,p.url)
  p.close()
