"""Print the same MapEngine twice, preserving the original page coordinate systems."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter
import os, io
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 p=b.new_page(viewport=dict(width=1070,height=740),reduced_motion="reduce")
 p.emulate_media(media="print")
 p.goto(Path('Abraham.html').resolve().as_uri())
 p.evaluate("art(5)")
 p.wait_for_function("document.querySelector('#detailDem')?.getAttribute('href')?.startsWith('data:image/webp')")
 p.evaluate('document.fonts.ready')
 p.evaluate("""async()=>{await Promise.all([images[chosen],detail[chosen]].map(src=>{let i=new Image();i.src=src;return i.decode()}))}""")
 p.add_style_tag(content='@media print{body{width:282mm!important;height:188mm!important} #stage{min-height:0} #stage .me-canvas{height:100%}}')
 writer=PdfWriter()
 def sheet():
  p.wait_for_timeout(650)
  pdf=PdfReader(io.BytesIO(p.pdf(prefer_css_page_size=True,print_background=True)))
  assert len(pdf.pages)==1
  writer.add_page(pdf.pages[0])
 sheet()
 p.add_style_tag(content="""body{grid-template-columns: 59% 41%;grid-template-rows:13mm minmax(0,1fr) auto}
 nav,footer{grid-column:1/-1}#stage{grid-row:2;grid-column:1}
 #index{margin:0;border:0;grid-column:2;grid-row:2;background:#123d38;color:#fcf2d9;padding:16px 21px}
 #index h2{font:26px Georgia;margin:0 0 7px}
 #index p{font:14px/1.4 Georgia;color:#f2dda8;margin:0 0 10px}
 #index div{display:flex;gap:7px;align-items:center;font:13.5px Georgia;padding:3px 0;border-top:1px solid #ffffff27}
 #index b{font:12px Arial;color:#eac48b;width:17px}
 #index small{font:12px Arial;color:#eac48b;margin-left:auto;white-space:nowrap}""")
 p.evaluate("""()=>{
 document.querySelector('nav strong').textContent='Ханаан и окрестности'
 const panel=document.createElement('section')
 panel.id='index'
 panel.innerHTML='<h2>Путь Авраама</h2><p>Все события по порядку повествования. Числа справа указывают главу и стихи книги Бытие.</p>'
 sequence.forEach(([id,label,ref],i)=>{
 const row=document.createElement('div')
 row.innerHTML='<b>'+String(i+1).padStart(2,'0')+'</b>'+label+'<small>'+ref+'</small>'
 panel.append(row)
 })
 document.querySelector('footer').before(panel)
 }""")
 p.wait_for_timeout(300)
 p.evaluate('map.flyTo(689,893,418,0)')
 sheet()
 assert p.evaluate("document.querySelector('#index').scrollHeight<=document.querySelector('#index').clientHeight+1")
 from museum import exhibits
 from typefaces import css
 import json,html
 items=exhibits(p.evaluate('({places:data.places.map(({id,renderSinglePoint})=>({id,renderSinglePoint:renderSinglePoint!==false}))})'))
 out=['<meta charset="utf-8"><style>'+css()+"""
 @page{size:A4 landscape;margin:9mm}
 *{box-sizing:border-box;print-color-adjust:exact}
 body{margin:0;color:#243f39;background:#fff9ed;font:17px/1.26 alegreya}
 header{display:flex;align-items:baseline;gap:25px;border-bottom:1px solid #af8252;padding:8px 18px}
 h1{font:700 33px cormorant-garamond;margin:0}
 main{display:grid;grid-template-columns:1fr 1fr;column-gap:20px;padding:0 15px}
 article{display:grid;grid-template-columns:111px auto;gap:15px;align-items:center;height:120px;border-bottom:.7px solid #dbceac}
 svg{width:111px}
 small{color:#8f4323;font:700 12px pt-sans;letter-spacing:.025em}
 h2{margin:1px 0 2px;font:700 20px/1.02 alegreya}
 p{margin:0;font:14px/1.21 pt-sans}a{color:#285a61;font:13px pt-sans}
 footer{padding:10px 18px;color:#664736;font:13px pt-sans}
 </style><header><h1>Музей на карте</h1>Десять сюжетов · Археология и повествование</header><main>"""]
 for i,it in enumerate(items):
  first=it['text'].split('. ')[0].rstrip('.')+'.'
  desc={'babylon':'Вавилон — адресат золота. Архив таблички связывают с Сиппаром.', 'gerar':'Найден черепок со знаками. Целый сосуд показан условно.', 'hebron':'Шатёр и дерево передают библейский рассказ. Место шатра неизвестно.', 'kadesh':'Крепости железного века у источника относятся к разным слоям.'}.get(it['id'],first)
  out.append(f"""<article>{it['svg']}<div><small>{i+1:02}　{it['town']}　·　{it['group']}</small><h2>{it['title']}</h2><p>{desc}</p><a href="{html.escape(it['url'])}">{it['ref']}　·　Источник ↗</a></div></article>""")
 out.append('</main><footer>Рисунки передают облик и мотивы в свободной интерпретации. Предметы относятся к разным эпохам. Ссылки открывают источники.</footer>')
 p=b.new_page(viewport=dict(width=1054,height=718))
 p.emulate_media(media='print')
 p.set_content(''.join(out))
 p.evaluate('document.fonts.ready')
 assert p.evaluate('[...document.querySelectorAll("article")].every(e=>e.scrollHeight<=e.clientHeight+2)')
 sheet()
 writer.add_metadata({'/Title':'Путь Авраама · Карты и музей'})
 writer.write('Abraham.pdf')
