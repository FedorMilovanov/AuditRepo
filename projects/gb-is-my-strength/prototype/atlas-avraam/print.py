"""Print the same MapEngine twice, preserving the original page coordinate systems."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter
import os, io
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 p=b.new_page(viewport=dict(width=1068,height=710),reduced_motion="reduce")
 p.emulate_media(media="print")
 p.goto(Path('Abraham.html').resolve().as_uri())
 p.wait_for_function("document.querySelector('#detailDem')?.getAttribute('href')?.startsWith('data:image/webp')")
 p.evaluate("""async()=>{await Promise.all([images[chosen],detail[chosen]].map(src=>{let i=new Image();i.src=src;return i.decode()}))}""")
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
 writer.add_metadata({'/Title':'Путь Авраама · Обзор и Ханаан'})
 writer.write('Abraham.pdf')
