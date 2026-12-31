from typefaces import css,faces
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 p=b.new_page(viewport={'width':1050,'height':520})
 p.set_content('<style>'+css(True)+'''body{padding:18px;background:#fcf5e1;color:#2d221d}section{display:grid;grid-template-columns:170px 265px 280px 1fr;align-items:center;border-bottom:1px solid #cbb490;height:85px}small{font:16px Arial;color:#674c30}b{letter-spacing:.13em;font-size:23px}span{font-size:16px}i{font-size:20px;color:#114966}</style>'''+''.join(f'<section style="font-family:{f};font-weight:{600 if f in ["lora","alegreya"] else 700}"><small>{f}</small><b>ХАНААН</b><span>Беэр-Шева · Ур Халдейский</span><i>Мёртвое море · Иордан</i></section>' for f in faces))
 p.evaluate('document.fonts.ready')
 for f in faces:assert p.evaluate('async f=>(await document.fonts.load("bold 16px "+f,"ЁйщХанаан")).length>0',f)
 p.screenshot(path='type-proof.png')
