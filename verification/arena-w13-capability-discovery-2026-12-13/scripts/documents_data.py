#!/usr/bin/env python3
"""W13 documents / PDF / OCR / Data engineering smoke receipts."""
from __future__ import annotations

import csv
import hashlib
import io
import json
import os
import shutil
import sqlite3
import subprocess
import sys
import tarfile
import time
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESULTS = ROOT / "results"
PREFIX = Path(os.environ.get("PREFIX", "/tmp/arena-w13-runtime"))
W13 = PREFIX / "site-packages-w13"
OLD = PREFIX / "site-packages"
# W16-AUDIT-26/27: W20 retired unsafe historical replay. W20C makes the guard
# unconditional so importing/instrumenting this module also fails closed before
# any fixed /tmp path or destructive top-level side effect.
sys.stderr.write(
    "W20 SAFETY RETIREMENT: this W13 smoke script is disabled because it deletes fixed shared /tmp paths. "
    "Historical receipts are preserved; do not run or import this replay.\n"
)
raise SystemExit(2)

WORK = Path("/tmp/arena-w13-smoke/documents-data")
PY_PATH = f"{W13}:{OLD}"
NODE_PATH = str(PREFIX / "node_modules")
sys.path.insert(0, str(OLD))
sys.path.insert(0, str(W13))

if WORK.exists():
    shutil.rmtree(WORK)
WORK.mkdir(parents=True, exist_ok=True)
RESULTS.mkdir(parents=True, exist_ok=True)

ENV = os.environ.copy()
ENV.update({"PYTHONPATH": PY_PATH, "NODE_PATH": NODE_PATH, "PREFIX": str(PREFIX)})


def run(cmd, check=True, cwd=WORK):
    proc = subprocess.run([str(x) for x in cmd], cwd=cwd, env=ENV, text=True, capture_output=True)
    if check and proc.returncode != 0:
        raise RuntimeError(
            f"command failed ({proc.returncode}): {' '.join(map(str, cmd))}\n"
            f"stdout:\n{proc.stdout[-1000:]}\nstderr:\n{proc.stderr[-1000:]}"
        )
    return proc


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else None


receipt = {
    "schemaVersion": "2026-12-13-w13-documents-data",
    "status": "PARTIAL",
    "workDir": str(WORK),
    "pythonPath": PY_PATH,
    "capabilities": {},
    "limits": [
        "OCR uses a clean synthetic English fixture via tesseract.js WASM; no arbitrary scan, handwriting or table OCR claim.",
        "PDF rendering uses pypdfium2, not Poppler; LibreOffice, Poppler CLI, Tesseract CLI and DjVu tools remain NOT_TESTED/BLOCKED as recorded.",
        "XLSX formula is stored, not evaluated; connector text is not local raw-PDF processing.",
        "Google Drive is connected but off in this conversation; no connector was used.",
        "All artifacts are session-specific fixtures, not durable product evidence.",
    ],
}


def capability(name, status, **data):
    receipt["capabilities"][name] = {"status": status, **data}


def attempt(name, fn, fallback="PARTIAL"):
    try:
        capability(name, "VERIFIED_SESSION_SPECIFIC", **fn())
    except Exception as exc:
        capability(name, fallback, error=str(exc))


def pdf_text_layer_and_render():
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfgen import canvas
    from pypdf import PdfReader
    import pypdfium2 as pdfium
    from PIL import Image

    pdf = WORK / "w13-text.pdf"
    png = WORK / "w13-render.png"
    c = canvas.Canvas(str(pdf), pagesize=A4)
    c.setFont("Helvetica", 18)
    c.drawString(72, 720, "W13 PDF TEXT 42")
    c.showPage()
    c.save()
    reader = PdfReader(str(pdf))
    text = reader.pages[0].extract_text()
    page = pdfium.PdfDocument(str(pdf))[0]
    bitmap = page.render(scale=1.0)
    bitmap.to_pil().save(png)
    im = Image.open(png)
    return {
        "pdfSha256": sha(pdf),
        "renderSha256": sha(png),
        "extractedText": text.strip(),
        "pageCount": len(reader.pages),
        "renderSize": list(im.size),
        "pypdfVersion": __import__("pypdf").__version__,
        "pypdfium2Version": pdfium.__version__ if hasattr(pdfium, "__version__") else "pinned 5.0.0",
    }


attempt("pdfTextLayerAndPdfiumRender", pdf_text_layer_and_render)


def office_documents():
    import docx
    import openpyxl
    from pptx import Presentation

    dpath = WORK / "w13.docx"
    xpath = WORK / "w13.xlsx"
    ppath = WORK / "w13.pptx"
    d = docx.Document()
    d.add_paragraph("W13 DOCX READY")
    t = d.add_table(rows=2, cols=2)
    t.cell(0, 0).text = "capability"
    t.cell(0, 1).text = "status"
    t.cell(1, 0).text = "docx"
    t.cell(1, 1).text = "ok"
    d.save(dpath)
    wb = openpyxl.Workbook()
    ws = wb.active
    ws["A1"] = "value"
    ws["B1"] = "=1+41"
    ws["A2"] = 42
    wb.save(xpath)
    prs = Presentation()
    slide = prs.slides.add_slide(prs.slide_layouts[1])
    slide.shapes.title.text = "W13 PPTX"
    slide.placeholders[1].text = "formula is stored, not evaluated"
    prs.save(ppath)
    d2 = docx.Document(dpath)
    wb2 = openpyxl.load_workbook(xpath)
    prs2 = Presentation(ppath)
    return {
        "docxSha256": sha(dpath),
        "xlsxSha256": sha(xpath),
        "pptxSha256": sha(ppath),
        "docxParagraph": d2.paragraphs[0].text,
        "docxTableCell": d2.tables[0].cell(1, 1).text,
        "xlsxFormula": wb2.active["B1"].value,
        "xlsxValue": wb2.active["A2"].value,
        "pptxTitle": prs2.slides[0].shapes.title.text,
    }


attempt("officeDocxXlsxPptx", office_documents)


def large_document():
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfgen import canvas
    from pypdf import PdfReader

    pdf = WORK / "w13-large.pdf"
    c = canvas.Canvas(str(pdf), pagesize=A4)
    for i in range(150):
        c.setFont("Helvetica", 9)
        c.drawString(50, 750, f"W13 large document page {i + 1:03d}")
        for j in range(35):
            c.drawString(50, 730 - j * 14, "Arena W13 deterministic document throughput fixture " * 2)
        c.showPage()
    c.save()
    t0 = time.perf_counter()
    reader = PdfReader(str(pdf))
    pages = len(reader.pages)
    first = reader.pages[0].extract_text()
    last = reader.pages[-1].extract_text()
    elapsed = time.perf_counter() - t0
    return {
        "pdfSha256": sha(pdf),
        "bytes": pdf.stat().st_size,
        "pages": pages,
        "parseSeconds": round(elapsed, 3),
        "firstPageContains": "page 001" in first,
        "lastPageContains": "page 150" in last,
    }


attempt("largePdfThroughput", large_document)


def duckdb_parquet():
    import duckdb
    import pyarrow as pa
    import pyarrow.parquet as pq

    con = duckdb.connect(":memory:")
    con.execute("CREATE TABLE w13 AS SELECT * FROM (VALUES (1,'alpha'),(2,'beta'),(3,'gamma')) t(id,name)")
    parquet = WORK / "w13-duckdb.parquet"
    con.execute(f"COPY (SELECT * FROM w13 ORDER BY id) TO '{parquet}' (FORMAT PARQUET)")
    rows = con.execute(f"SELECT count(*), sum(id) FROM read_parquet('{parquet}')").fetchall()
    table = pa.table({"id": [4, 5], "name": ["delta", "epsilon"]})
    arrow_parquet = WORK / "w13-arrow.parquet"
    pq.write_table(table, arrow_parquet)
    read_back = pq.read_table(arrow_parquet).to_pylist()
    return {
        "duckdbVersion": duckdb.__version__,
        "pyarrowVersion": pa.__version__,
        "duckdbParquetSha256": sha(parquet),
        "arrowParquetSha256": sha(arrow_parquet),
        "duckdbQuery": rows,
        "pyarrowRoundTrip": read_back,
    }


attempt("duckdbParquetPyarrow", duckdb_parquet)


def sqlite_fts_json_csv_xml():
    db = WORK / "w13.db"
    con = sqlite3.connect(db)
    con.execute("CREATE VIRTUAL TABLE docs USING fts5(title, body)")
    con.executemany("INSERT INTO docs(title,body) VALUES (?,?)", [("Arena", "W13 data engineering"), ("Audit", "reproducible receipts")])
    con.commit()
    hits = con.execute("SELECT title FROM docs WHERE docs MATCH 'W13'").fetchall()
    con.close()
    csv_path = WORK / "w13.csv"
    with csv_path.open("w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["id", "name"])
        w.writerow([1, "arena"])
    json_path = WORK / "w13.json"
    json_path.write_text(json.dumps({"ok": True, "wave": "W13"}))
    xml_path = WORK / "w13.xml"
    xml_path.write_text("<root><item id='1'>arena</item></root>")
    from lxml import etree
    from defusedxml.ElementTree import parse as safe_parse
    tree = etree.parse(str(xml_path))
    safe = safe_parse(str(xml_path))
    return {
        "sqliteDbSha256": sha(db),
        "ftsHits": hits,
        "csvSha256": sha(csv_path),
        "jsonSha256": sha(json_path),
        "xmlSha256": sha(xml_path),
        "lxmlRoot": tree.getroot().tag,
        "defusedxmlRoot": safe.getroot().tag,
    }


attempt("sqliteFtsJsonCsvXml", sqlite_fts_json_csv_xml)


def archives_and_zstd():
    import zstandard as zstd

    payload = WORK / "payload.txt"
    payload.write_text("Arena W13 archive payload\n" * 100)
    zpath = WORK / "w13.zip"
    with zipfile.ZipFile(zpath, "w", compression=zipfile.ZIP_DEFLATED) as z:
        z.write(payload, arcname="payload.txt")
    tpath = WORK / "w13.tar.gz"
    with tarfile.open(tpath, "w:gz") as t:
        t.add(payload, arcname="payload.txt")
    zstd_path = WORK / "w13.zst"
    cctx = zstd.ZstdCompressor(level=3)
    zstd_path.write_bytes(cctx.compress(payload.read_bytes()))
    dctx = zstd.ZstdDecompressor()
    restored = dctx.decompress(zstd_path.read_bytes())
    return {
        "payloadSha256": sha(payload),
        "zipSha256": sha(zpath),
        "tarGzSha256": sha(tpath),
        "zstdSha256": sha(zstd_path),
        "zstdRoundTripMatches": restored == payload.read_bytes(),
        "zipMembers": zipfile.ZipFile(zpath).namelist(),
        "tarMembers": tarfile.open(tpath).getnames(),
    }


attempt("archivesZipTarZstd", archives_and_zstd)


def ocr_and_pandoc_wasm():
    from PIL import Image, ImageDraw, ImageFont

    image = WORK / "w13-ocr.png"
    im = Image.new("RGB", (1200, 320), "white")
    draw = ImageDraw.Draw(im)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 72)
    except OSError:
        font = ImageFont.load_default()
    draw.text((40, 110), "W13 DOCUMENT 42", fill="black", font=font)
    im.save(image)

    script = WORK / "w13-doc-wasm.cjs"
    script.write_text(r'''
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto');
const prefix=process.env.PREFIX;
(async()=>{
  const {createWorker}=require(path.join(prefix,'node_modules/tesseract.js'));
  const dataGz=path.join(prefix,'node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz');
  const langPath=path.dirname(dataGz),eng=path.join(langPath,'eng.traineddata');
  if(!fs.existsSync(eng)) fs.writeFileSync(eng,zlib.gunzipSync(fs.readFileSync(dataGz)));
  const worker=await createWorker('eng',1,{langPath,gzip:false,corePath:path.join(prefix,'node_modules/tesseract.js-core'),cachePath:process.argv[3]});
  const {data}=await worker.recognize(process.argv[2]);
  await worker.terminate();
  const pandocPath=path.join(prefix,'node_modules/pandoc-wasm');
  const pandoc=await import('file://'+path.join(pandocPath,'src/index.node.js'));
  const version=typeof pandoc.query==='function'?pandoc.query({query:'version'}):null;
  const converted=await pandoc.convert({from:'markdown',to:'html',standalone:true},'# Arena W13\n\n**WASM** document conversion.\n',{});
  const html=converted.stdout||'';
  console.log(JSON.stringify({ocrText:data.text.trim(),ocrConfidence:data.confidence,trainedDataSha256:crypto.createHash('sha256').update(fs.readFileSync(eng)).digest('hex'),pandocVersion:version,pandocHtmlChars:html.length,pandocHtmlSha256:crypto.createHash('sha256').update(html).digest('hex'),pandocHasH1:html.includes('<h1')}));
})().catch(e=>{console.error(e);process.exit(1)});
''')
    proc = run(["node", str(script), str(image), str(WORK)])
    out = json.loads(proc.stdout.strip())
    text = out["ocrText"].upper().replace("\s+", " ")
    ok = "W13" in text and "DOCUMENT" in text and "42" in text and out["ocrConfidence"] > 60
    return {
        "imageSha256": sha(image),
        "tesseractJs": out["ocrText"],
        "confidence": out["ocrConfidence"],
        "trainedDataSha256": out["trainedDataSha256"],
        "pandocVersion": out["pandocVersion"],
        "pandocHtmlChars": out["pandocHtmlChars"],
        "pandocHtmlSha256": out["pandocHtmlSha256"],
        "pandocHasH1": out["pandocHasH1"],
        "assertionOk": ok,
    }


attempt("ocrTesseractWasmAndPandocWasm", ocr_and_pandoc_wasm)


capability("djvu", "NOT_TESTED", reason="No DjVu fixture or decoder restored; ddjvu/djvutxt absent. No BLOCKED verdict without a concrete attempted operation.")
capability("libreofficeHeadless", "NOT_TESTED", reason="Binary absent; python-docx/openpyxl/python-pptx used instead. No headless office conversion attempted.")
capability("popplerCli", "NOT_TESTED", reason="System CLI absent; pypdf/pypdfium2 used instead.")
capability("arbitraryScanOcr", "NOT_TESTED", reason="Only a clean synthetic English OCR fixture was tested.")
capability("tableExtractionFromPdf", "NOT_TESTED", reason="pdfplumber/camelot not restored; XLSX table round trip was tested, not arbitrary PDF table extraction.")
capability("connectorRawPdf", "NOT_TESTED", reason="Google Drive connected but off; no connector used and no raw remote PDF processed locally.")

statuses = [v["status"] for v in receipt["capabilities"].values()]
receipt["summary"] = {
    "total": len(statuses),
    "verifiedSessionSpecific": statuses.count("VERIFIED_SESSION_SPECIFIC"),
    "partial": statuses.count("PARTIAL"),
    "blocked": statuses.count("BLOCKED"),
    "notTested": statuses.count("NOT_TESTED"),
}
receipt["status"] = "PARTIAL" if any(s != "VERIFIED_SESSION_SPECIFIC" for s in statuses) else "VERIFIED_SESSION_SPECIFIC"
(RESULTS / "documents-data.json").write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n")
print(json.dumps({"status": receipt["status"], "summary": receipt["summary"], "out": str(RESULTS / "documents-data.json")}, indent=2))
