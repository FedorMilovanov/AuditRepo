
"""Five facsimile plates. Same register and coordinates as the interactive map."""
import os,json,subprocess
from pathlib import Path as P
from typefaces import css
from playwright.sync_api import sync_playwright
from pypdf import PdfReader,PdfWriter
import io
rows=json.loads(P('originals.json').read_text())
marks=json.loads(subprocess.check_output(['node','-e',P('margins.js').read_text()+'\nconsole.log(JSON.stringify(concordance))']))
style=css()+"""
@page{size:A4 landscape;margin:0}*{box-sizing:border-box}body{margin:0;color:#142f3b;background:#fffcf4}
main{width:297mm;height:210mm;page-break-after:always;display:grid;grid-template-columns:162mm 1fr}
main:last-child{page-break-after:auto}
aside{display:grid;place-items:center;background:#142431}
figure{height:168mm;position:relative;margin:0}
figure img{height:100%;display:block}
i{border:.42mm solid #a74821;box-shadow:0 0 0 .22mm #fff3d9;position:absolute;border-radius:.7mm}
i em{font:bold 10pt pt-sans;position:absolute;left:100%;transform:translate(.55mm,-50%);top:50%;text-align:center;line-height:5mm;color:white;background:#9c441c;border-radius:50%;width:5mm;height:5mm}
article{padding:14mm 13mm 12mm;display:flex;flex-direction:column}
header,footer{font:10.4pt pt-sans;color:#824525}
header{letter-spacing:.33mm;border-bottom:.2mm solid #c9ab7f;padding-bottom:4mm}
h1{font:700 29pt/1 cormorant-garamond;margin:6mm 0 3mm}
strong{font:700 12pt pt-sans;color:#854322}
section{margin-top:5mm}
h2{font:700 16pt alegreya;margin:0;display:flex;align-items:baseline;gap:3mm}
h2 span{color:#934417;font:700 11pt pt-sans}
b{margin-left:auto;font:18pt serif}
p{margin:1mm 0 0;font:12pt/1.2 alegreya}
footer{margin-top:auto;padding-top:4mm;border-top:.2mm solid #c9ab7f;line-height:1.32}
a{color:#285264;text-underline-offset:2px}
"""
html='<meta charset=utf-8><title>Путь Авраама · Читаем рукопись</title><style>'+style+'</style>'
for j,(key,items) in enumerate(marks.items(),1):
 row=next(r for r in rows if P(r['file']).stem==key)
 w,h=map(int,subprocess.check_output(['identify','-format','%w %h',row['file']]).split())
 scale=100*w/(1600*h)
 html+=f"""<main><aside><figure><img src="{(P('masters')/row['raw'].split('/')[-1]).resolve().as_uri()}">"""
 for n,(_,_,_,_,x,y,width,_) in enumerate(items,1):
  html+=f'<i style="left:{x/16}%;top:{(y-20)*scale}%;width:{width/16}%;height:{40*scale}%"><em>{n}</em></i>'
 html+=f"""</figure></aside><article><header>GB ATLAS　/　ЧИТАЕМ РУКОПИСЬ　 ·　0{j} / 05</header>
 <h1>{row['title']}</h1><strong>Лист {key}　 ·　{row['date'].split(' · ')[0]}</strong>"""
 for n,(_,title,ref,word,x,y,width,note) in enumerate(items,1):
  html+=f'<section><h2><span>0{n}</span>{title}<span>Быт. {ref}</span><b dir="rtl">{word}</b></h2><p>{note}</p></section>'
 html+=f"""<section><p>{row['note']}</p></section><footer>РНБ · Ленинградский кодекс · начало XI века<br>
 <a href="{row['url']}">Факсимиле · Wikimedia Commons · Public Domain</a><br>Рамки и нумерация добавлены в атласе. Слова справа приведены без огласовок и знаков кантилляции.</footer></article></main>"""
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 p=b.new_page(offline=True)
 writer=PdfWriter()
 header,*leaves=html.split('<main>')
 for leaf in leaves:
  tmp=P('folio-print.tmp.html');tmp.write_text(header+'<main>'+leaf);p.goto(tmp.resolve().as_uri());tmp.unlink()
  p.evaluate('document.fonts.ready')
  p.evaluate('document.images[0].decode()')
  doc=PdfReader(io.BytesIO(p.pdf(prefer_css_page_size=True,print_background=True)))
  assert len(doc.pages)==1
  writer.add_page(doc.pages[0])
 writer.write('Folio.pdf')
 pages=PdfReader('Folio.pdf').pages
 assert len(pages)==5
 print(len(pages),'pages',sum(len(p.get('/Annots',[])) for p in pages),'links')
