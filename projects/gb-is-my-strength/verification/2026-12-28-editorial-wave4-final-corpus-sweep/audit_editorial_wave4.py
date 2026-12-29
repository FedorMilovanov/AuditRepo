#!/usr/bin/env python3
"""
Reproducible Wave 4 audit script completing the remaining corpus sweep of
gb-is-my-strength (main @ 475e575d, read-only):
  - pastor-series MDX (Parts III-IX: teksty, disciplina, vernye, kogda-uhodit,
    nesovershennyy, priznaki, sem-tipov)
  - Hebrews 6 / Jude longform (otstuplenie-ot-very-iuda-evreyam-6.mdx) + TGC policy paradox
  - teen-double-life trilogy (podrostok-za-kadrom-*) + internal Research comment traces
  - 1 Enoch canonical & structural corpus (kniga-enoha-*, mozhno-li-doveryat-1-enohu-*)
  - Corpus-wide live quality tier census
"""
from __future__ import annotations

import argparse
import glob
import json
import re
from pathlib import Path


def wc(text: str) -> int:
    return len(re.findall(r"[А-ЯЁа-яёA-Za-z0-9-]+", text))


def mdx_metrics(path: Path) -> dict:
    raw = path.read_text(encoding="utf-8")
    body = re.sub(r"^---\n.*?\n---\n", "", raw, flags=re.S)
    comments = re.findall(r"\{/\*.*?\*/\}", raw, flags=re.S)
    paras = [
        p.strip()
        for p in re.split(r"\n\s*\n", body)
        if p.strip()
        and not p.strip().startswith("#")
        and not p.strip().startswith("<")
        and not p.strip().startswith("{/*")
    ]
    short_p = sum(1 for p in paras if len(p.split()) <= 20)
    words = wc(body)
    anti = len(re.findall(r"\bне\s+(?:просто|только)\b[^.?!]{2,90}\b(?:а|но)\b", body, flags=re.I))
    tgc_urls = len(re.findall(r"thegospelcoalition\.org", raw, flags=re.I))
    return {
        "file": path.name,
        "words": words,
        "paragraphs": len(paras),
        "shortParagraphPct": round(short_p * 100 / max(1, len(paras)), 1),
        "antithesisPer1k": round(anti * 1000 / max(1, words), 2),
        "mdxComments": len(comments),
        "tgcUrlCount": tgc_urls,
        "hasTgcPromptLeak": bool(re.search(r"TGC не (?:рассматривается|используется)", raw)),
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--repo", default="/tmp/gb-product")
    parser.add_argument(
        "--out",
        default="projects/gb-is-my-strength/verification/2026-12-28-editorial-wave4-final-corpus-sweep/evidence/editorial-wave4-findings.json",
    )
    args = parser.parse_args()
    root = Path(args.repo).resolve()
    art_dir = root / "src/content/articles"

    pastor_files = [
        "teksty-pisaniya-kotorymi-manipuliruyut.mdx",
        "cerkovnaya-disciplina-vlast-granicy-zashchita.mdx",
        "kogda-uhodit-kogda-ostavatsya.mdx",
        "vernye-i-neizvestnye-zdorovoe-pastyrstvo.mdx",
        "priznaki-zdorovoy-cerkvi.mdx",
        "nesovershennyy-chelovek-v-nesovershennoy-cerkvi.mdx",
        "sem-tipov-razlichenie-uchiteley.mdx",
    ]
    teen_files = [
        "podrostok-za-kadrom-dvoynaya-zhizn.mdx",
        "podrostok-za-kadrom-roditelyam-posle-razoblacheniya.mdx",
        "podrostok-za-kadrom-chto-delat-tserkvi.mdx",
    ]
    enoch_heb_files = [
        "otstuplenie-ot-very-iuda-evreyam-6.mdx",
        "kniga-enoha-kotoroy-ne-bylo-kak-raznye-proizvedeniya-stali-korpusom.mdx",
        "mozhno-li-doveryat-1-enohu-kanonicheskiy-audit.mdx",
    ]

    all_mdx = sorted(art_dir.glob("*.mdx"))
    total_mdx_nonempty = sum(1 for p in all_mdx if wc(re.sub(r"^---\n.*?\n---\n", "", p.read_text(encoding="utf-8"), flags=re.S)) > 50)
    total_body_astro = len(list((root / "src/components").glob("**/*Body.astro")))

    report = {
        "productCommitHint": "475e575d387399f5a846abfe44b98f1610378f2d",
        "corpusTotals": {
            "nonEmptyMdxFiles": total_mdx_nonempty,
            "bodyAstroComponents": total_body_astro,
        },
        "pastorSeries": [mdx_metrics(art_dir / f) for f in pastor_files],
        "teenTrilogy": [mdx_metrics(art_dir / f) for f in teen_files],
        "hebrews6AndEnoch": [mdx_metrics(art_dir / f) for f in enoch_heb_files],
    }

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "ok": True,
        "nonEmptyMdx": total_mdx_nonempty,
        "bodyAstro": total_body_astro,
        "heb6TgcUrls": report["hebrews6AndEnoch"][0]["tgcUrlCount"],
        "pastorShortRange": [
            min(x["shortParagraphPct"] for x in report["pastorSeries"]),
            max(x["shortParagraphPct"] for x in report["pastorSeries"]),
        ],
        "teenShortRange": [x["shortParagraphPct"] for x in report["teenTrilogy"]],
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
