#!/usr/bin/env python3
"""Portable document tool smoke: vector PDF, table extraction, PDFium, Pandoc."""
import hashlib
import json
import os
import zipfile
from pathlib import Path

WORK = Path(os.environ.get("WORK", "/tmp/arena-w13-cont"))
OUT = WORK / "documents"
OUT.mkdir(parents=True, exist_ok=True)

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Table, TableStyle
import pdfplumber
import pypdfium2 as pdfium
import pypandoc

pdf = OUT / "table-smoke.pdf"
doc = SimpleDocTemplate(str(pdf), pagesize=letter)
styles = getSampleStyleSheet()
t = Table([["Item", "Qty", "Total"], ["Widget", "2", "10"], ["Gadget", "3", "15"]])
t.setStyle(TableStyle([("GRID", (0, 0), (-1, -1), 0.5, colors.black)]))
doc.build([Paragraph("W13 table extraction smoke", styles["Title"]), t])
with pdfplumber.open(str(pdf)) as p:
    page = p.pages[0]
    tables = page.extract_tables()
    text = page.extract_text()

d = pdfium.PdfDocument(str(pdf))
bitmap = d[0].render(scale=1)
png = OUT / "table-smoke.png"
bitmap.to_pil().save(png)

md = pypandoc.convert_text("<h1>W13 Pandoc</h1><p><strong>portable</strong> binary <code>smoke</code></p>", "md", format="html")
docx = OUT / "pandoc.docx"
pypandoc.convert_text("# W13 Pandoc\n\nPortable **DOCX** smoke.\n", "docx", format="md", outputfile=str(docx))
with zipfile.ZipFile(docx) as z:
    has_text = "W13 Pandoc" in z.read("word/document.xml").decode("utf-8")
try:
    pypandoc.convert_text("# W13\n", "pdf", format="md", outputfile=str(OUT / "pandoc.pdf"))
    pdf_engine = {"status": "VERIFIED_SESSION_SPECIFIC"}
except Exception as e:
    pdf_engine = {"status": "BLOCKED", "errorType": type(e).__name__, "error": str(e)[:220]}

print(json.dumps({
    "status": "VERIFIED_SESSION_SPECIFIC",
    "pdfBytes": pdf.stat().st_size,
    "pdfSha256": hashlib.sha256(pdf.read_bytes()).hexdigest(),
    "textPrefix": text[:60],
    "tables": tables,
    "pdfiumPages": len(d),
    "pngBytes": png.stat().st_size,
    "pngSha256": hashlib.sha256(png.read_bytes()).hexdigest(),
    "pandocVersion": pypandoc.get_pandoc_version(),
    "pandocHtmlToMarkdown": md.strip(),
    "docxBytes": docx.stat().st_size,
    "docxHasText": has_text,
    "pandocPdfEngine": pdf_engine,
}, ensure_ascii=False))
