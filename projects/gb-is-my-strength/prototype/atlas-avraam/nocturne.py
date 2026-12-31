"""Standalone night plate, rendered from the interactive sheet and its projected labels."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 p=b.new_page(viewport=dict(width=1280,height=1056),device_scale_factor=2,reduced_motion="reduce")
 p.goto(Path('Abraham.html').resolve().as_uri())
 p.wait_for_function("document.querySelector('#detailDem')?.getAttribute('href')?.startsWith('data:image/webp')")
 p.evaluate("""async()=>{await Promise.all([images[7],detail[7]].map(src=>{let i=new Image();i.src=src;return i.decode()}))}""")
 p.add_style_tag(content="""html body[data-art=H]{display:grid;grid-template-columns:1216px;grid-template-rows:83px 915px 58px;background:#101b25;padding:0 32px;gap:0;box-sizing:border-box}
 body[data-art=H] #rail,body[data-art=H] nav,#stage :is(.me-header,.me-zoom,.me-layers,.me-theme-btn,.me-shortcuts,#finder,#restoreFrame){display:none!important}
 body[data-art=H] #stage{grid-area:2/1;outline:1px solid #bba175;position:relative;width:1216px;height:915px;border:0}
 #stage .me-canvas{position:absolute;inset:0;width:100%;height:100%}
 body[data-art=H] #plateHead{display:flex;align-items:center;justify-content:space-between;color:#efdbb4;grid-area:1/1;font:700 49px cormorant-garamond}
 #plateHead span{color:#c7dce5;letter-spacing:3px;font:15px pt-sans;letter-spacing:3px}
 body[data-art=H] footer{display:flex;grid-area:3/1;background:none;justify-content:space-between;border:none;font:14px pt-sans;padding:0;color:#dce6ee}
 body[data-art=H] footer #ruler{position:static;color:#eee0bc;display:flex;margin:0;padding:0;min-width:170px}""")
 p.evaluate("""()=>{let h=document.createElement('header');h.id='plateHead';h.innerHTML='<span>GB　 /　 АТЛАС</span>Путь Авраама<span>БЫТИЕ　 11 — 25</span>';document.body.prepend(h)}""")
 p.evaluate('document.fonts.ready')
 p.wait_for_timeout(500)
 p.evaluate("map.flyTo(950,715,1900,0);map.refreshLabels()")
 p.wait_for_timeout(1000)
 p.evaluate("document.querySelector('footer').append(document.querySelector('#ruler'))")
 p.wait_for_timeout(300)
 print(p.evaluate("[chosen,camera.getAttribute('viewBox'),main.clientWidth,main.clientHeight,document.querySelectorAll('.etch:not([hidden])').length]"))
 assert p.evaluate("Math.abs(document.querySelector('#ruler i').getBoundingClientRect().width-parseFloat(document.querySelector('#ruler i').style.width))<.1")
 p.screenshot(path='Nocturne.png')
