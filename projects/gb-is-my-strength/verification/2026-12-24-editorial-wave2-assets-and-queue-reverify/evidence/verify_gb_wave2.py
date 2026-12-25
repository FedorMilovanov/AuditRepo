#!/usr/bin/env python3
"""Reproducible GB Wave 2 asset, bundle-ratchet & sitemap parity verifier.

Target HEAD: 1a9b1ecc492639e521ecacff04434e5443861110 (FedorMilovanov/gb-is-my-strength main)
Default clone path: /tmp/gb-current
"""

from __future__ import annotations

import hashlib
import json
import os
import pathlib
import re
import subprocess
import sys
from typing import Any

REPO_ROOT = pathlib.Path(os.environ.get("GB_REPO", "/tmp/gb-current"))
OUT_DIR = pathlib.Path(__file__).resolve().parent
EXPECTED_HEAD = "1a9b1ecc492639e521ecacff04434e5443861110"


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    head = subprocess.check_output(["git", "-C", str(REPO_ROOT), "rev-parse", "HEAD"], text=True).strip()
    if head != EXPECTED_HEAD:
        print(f"ERROR: expected HEAD {EXPECTED_HEAD}, got {head}", file=sys.stderr)
        return 1

    # 1. MDX ogImage existence check across all 71 MDX files
    mdx_dir = REPO_ROOT / "src/content/articles"
    mdx_files = sorted(mdx_dir.glob("*.mdx"))
    missing_og: list[dict[str, Any]] = []
    for p in mdx_files:
        text = p.read_text(encoding="utf-8")
        for i, line in enumerate(text.splitlines(), 1):
            m = re.match(r"^ogImage:\s*['\"]?(/[^'\"\n]+)", line)
            if m:
                rel = m.group(1).strip().lstrip("/")
                if not (REPO_ROOT / rel).exists() and not (REPO_ROOT / "public" / rel).exists():
                    missing_og.append({
                        "file": str(p.relative_to(REPO_ROOT)),
                        "line": i,
                        "ogImage": "/" + rel,
                        "sha256": sha256_file(p),
                    })

    # 2. Glossary JS bundle ratchet measurement (cap 12,000 bytes from WORK_QUEUE)
    glossary_path = REPO_ROOT / "js/glossary.js"
    glossary_bytes = glossary_path.stat().st_size

    # 3. llms.txt vs sitemap.xml route parity
    sm_text = (REPO_ROOT / "sitemap.xml").read_text(encoding="utf-8")
    sm_urls = set(re.findall(r"<loc>https://gospod-bog\.ru([^<]+)</loc>", sm_text))
    llms_text = (REPO_ROOT / "llms.txt").read_text(encoding="utf-8")
    llms_urls = set(re.findall(r"https://gospod-bog\.ru(/[^\s\)\],`\"'>]+)", llms_text))
    llms_missing_in_sm = sorted(
        u for u in llms_urls if u not in sm_urls and not u.endswith((".xml", ".txt", ".json"))
    )

    # 4. Plain http:// external URLs in src/ and data/
    plain_http: list[dict[str, Any]] = []
    for sub in ["src", "data", "karty"]:
        sp = REPO_ROOT / sub
        if not sp.exists():
            continue
        for p in sorted(sp.rglob("*")):
            if not p.is_file() or p.suffix not in (".ts", ".tsx", ".astro", ".mdx", ".json", ".html"):
                continue
            for i, line in enumerate(p.read_text(encoding="utf-8", errors="ignore").splitlines(), 1):
                for m in re.finditer(r"http://[^\s'\"`<>)]+", line):
                    u = m.group(0)
                    if any(x in u for x in ("localhost", "127.0.0.1", "w3.org", "schema.org")):
                        continue
                    plain_http.append({
                        "file": str(p.relative_to(REPO_ROOT)),
                        "line": i,
                        "url": u,
                    })

    summary = {
        "repo": "FedorMilovanov/gb-is-my-strength",
        "head_commit": EXPECTED_HEAD,
        "mdx_count": len(mdx_files),
        "missing_mdx_og_images": missing_og,
        "glossary_js_bytes": glossary_bytes,
        "glossary_js_under_12000_cap": glossary_bytes <= 12000,
        "sitemap_url_count": len(sm_urls),
        "llms_url_count": len(llms_urls),
        "llms_missing_in_sitemap": llms_missing_in_sm,
        "plain_http_external_urls": plain_http,
    }
    (OUT_DIR / "gb-wave2-summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
