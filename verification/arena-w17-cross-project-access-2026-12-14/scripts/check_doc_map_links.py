#!/usr/bin/env python3
"""Verify one minimal central-tooling pointer in every project DOC_MAP."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from w17_common import ROOT, now, write_receipt  # noqa: E402

MARK = "## Arena tooling (W17, 2026-12-14)"
EXPECTED = [
    "../../README.md",
    "../../references/ARENA_AGENT_MASTER_PROMPT.md",
    "../../references/CAPABILITY_MATRIX.md",
]
LINK = re.compile(r"\[[^\]]*\]\(([^)]+)\)")


def strip_html_comments(text: str) -> str:
    # W16-AUDIT-24: static link checks count the visible route, not an example
    # or legacy URL hidden inside an HTML comment.
    return re.sub(r"<!--.*?-->", "", text, flags=re.S)


def visible_links(section: str) -> list[str]:
    return [u.strip().split()[0] for u in LINK.findall(strip_html_comments(section))]


def main() -> int:
    files = sorted((ROOT / "projects").glob("*/DOC_MAP.md"))
    rows = []
    for p in files:
        rel = p.relative_to(ROOT).as_posix()
        text = p.read_text(encoding="utf-8")
        section = text.split(MARK, 1)[1] if MARK in text else ""
        links = visible_links(section)
        resolved = []
        for url in links:
            target = (p.parent / url.split("#", 1)[0]).resolve()
            resolved.append({"url": url, "exists": target.exists(), "resolved": str(target)})
        checks = {
            "markerPresent": MARK in text,
            "threeExpectedLinks": all(u in links for u in EXPECTED),
            "allSectionLinksResolve": all(x["exists"] for x in resolved),
            "noRestoreCommandCopy": "restore --profiles" not in text and "arena_runtime_manager.py" not in text,
            "noStatusRegistryCopy": "## 0.1 Status vocabulary reconciliation" not in text,
        }
        rows.append({"file": rel, "checks": checks, "links": resolved})
    ok = len(files) == 10 and all(all(r["checks"].values()) for r in rows)
    receipt = {
        "schemaVersion": "2026-12-14-w17-doc-map-links-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if ok else "PARTIAL",
        "generatedAt": now(),
        "docMapCount": len(files),
        "expectedCentralLinks": EXPECTED,
        "rows": rows,
        "ok": ok,
        "limits": "Static visible-relative-link and boundary check on ten AuditRepo project DOC_MAP files; HTML-comment links are ignored; no project source repository, CI or acceptance gate was touched.",
    }
    write_receipt("doc-map-links.json", receipt)
    print(json.dumps({"status": receipt["status"], "docMapCount": len(files), "ok": ok}, ensure_ascii=False))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
