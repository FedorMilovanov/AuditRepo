#!/usr/bin/env python3
"""
Reproducible Wave 3 scholarly, theological, and editorial audit script covering
remaining live families of gb-is-my-strength (main @ 475e575d, read-only):
  - Sermon on the Mount (nagornaya/*)
  - Baptists of Russia (9 chapters + reference)
  - Biblical archaeology & 1 Enoch / 1 Pet 3-4 / Jude 6-7 & Genesis-6 hard texts
  - Teen / adult-children pastoral family (teen-double-life)
  - Steven Lawson 19.6k-word longform
  - Remaining TGC prompt leaks in Apostasy series
"""
from __future__ import annotations

import argparse
import glob
import json
import os
import re
from collections import Counter
from pathlib import Path


def strip_html(html: str) -> str:
    clean = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", " ", html, flags=re.S | re.I)
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", clean)).strip()


def wc(text: str) -> int:
    return len(re.findall(r"[А-ЯЁа-яёA-Za-z0-9-]+", text))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--repo", default="/tmp/gb-product")
    parser.add_argument(
        "--out",
        default="projects/gb-is-my-strength/verification/2026-12-28-editorial-wave3-remaining-corpus/evidence/editorial-wave3-findings.json",
    )
    args = parser.parse_args()
    root = Path(args.repo).resolve()

    # 1. Nagornaya series
    nag_parts = []
    for sub in ["chast-1", "chast-2", "chast-3", "chast-4", "chast-5", "istochniki", "nakhodki"]:
        files = sorted((root / "src/components/nagornaya" / sub).glob("*.astro"))
        # Sum section/main text
        shell = [f for f in files if "MainShell" in f.name]
        txt = shell[0].read_text(encoding="utf-8") if shell else ""
        plain = strip_html(txt)
        nag_parts.append(
            {
                "part": sub,
                "wordsMainShell": wc(plain),
                "hasPromptLeak": any(
                    k in txt.lower() for k in ["level a", "поисковым прогоном", "без сверки локатора", "tgc не"]
                ),
            }
        )

    ch4_sec1 = (root / "src/components/nagornaya/chast-4/NagornayaChast4SectionI.astro").read_text(encoding="utf-8")

    # 2. Baptists of Russia (all 9 Body + Reference)
    bap_parts = []
    for fp in sorted((root / "src/components/baptisty-rossii").glob("*Body.astro")):
        txt = fp.read_text(encoding="utf-8")
        plain = strip_html(txt)
        words = wc(plain)
        anti = len(re.findall(r"\bне\s+(?:просто|только)\b[^.?!]{2,90}\b(?:а|но)\b", plain, flags=re.I))
        has_workplan_note = bool(
            re.search(r"нужен оригинал или факсимиле|доступный PDF не объявляется", plain, flags=re.I)
        )
        bap_parts.append(
            {
                "file": fp.name,
                "words": words,
                "antithesisPer1k": round(anti * 1000 / max(1, words), 2),
                "hasWorkplanGapNote": has_workplan_note,
                "hasPromptLeak": any(
                    k in txt.lower() for k in ["level a", "поисковым прогоном", "без сверки локатора", "tgc не"]
                ),
            }
        )

    # 3. Enoch / 1 Pet / Jude + teen-double-life + archaeology
    target_mdx = [
        "nebo-sarsekim-jeremiah-39.mdx",
        "enoh-prorochestvoval-iuda-14-15-4q204.mdx",
        "kniga-enoha-kotoroy-ne-bylo-kak-raznye-proizvedeniya-stali-korpusom.mdx",
        "mozhno-li-doveryat-1-enohu-kanonicheskiy-audit.mdx",
        "angely-pod-mrakom-iuda-6-7-2-petra-2.mdx",
        "blagovestie-mertvym-1-petra-4-5-6.mdx",
        "duhi-v-temnice-noi-kreshchenie-pobeda.mdx",
        "vzroslaya-doch-otets-brak-soglasie-granitsy-vlasti.mdx",
        "sovershennoletie-roditelskaya-vlast-chto-menyaetsya.mdx",
        "vzroslyy-rebenok-doma-dengi-pomoshch-posledstviya.mdx",
        "vzroslyy-rebenok-ushel-kontakt-pokayanie-vozvrashchenie.mdx",
        "podrostok-za-kadrom-chto-delat-tserkvi.mdx",
        "kogda-chelovek-uhodit-ot-very.mdx",
        "petr-i-iuda-padenie-ili-otstuplenie.mdx",
        "otstupniki-biblii-iuda-saul-ierovoam-dimas.mdx",
    ]
    mdx_stats = []
    for fn in target_mdx:
        raw = (root / "src/content/articles" / fn).read_text(encoding="utf-8")
        body = re.sub(r"^---\n.*?\n---\n", "", raw, flags=re.S)
        paras = [
            p.strip()
            for p in re.split(r"\n\s*\n", body)
            if p.strip() and not p.strip().startswith("#") and not p.strip().startswith("<")
        ]
        short_p = sum(1 for p in paras if len(p.split()) <= 20)
        mdx_stats.append(
            {
                "file": fn,
                "words": wc(body),
                "paragraphs": len(paras),
                "shortParagraphPct": round(short_p * 100 / max(1, len(paras)), 1),
                "hasTgcPromptLeak": bool(re.search(r"TGC не (?:рассматривается|используется)", raw)),
                "hasUntranslatedHades": bool(re.search(r"\bHades\b", body)),
            }
        )

    # 4. Steven Lawson 19.6k longform
    lawson_raw = (root / "src/content/articles/steven-lawson-samoobman-i-publichnyy-golos.mdx").read_text(encoding="utf-8")
    lawson_body = re.sub(r"^---\n.*?\n---\n", "", lawson_raw, flags=re.S)
    lawson_plain = strip_html(lawson_body)
    h2_count = len(re.findall(r"<h2\b", lawson_raw, flags=re.I))
    words_ru = re.findall(r"[а-яё]{3,}", lawson_plain.lower())
    ng5 = Counter(" ".join(words_ru[i : i + 5]) for i in range(len(words_ru) - 4))
    rep5 = [{"ngram": k, "count": v} for k, v in ng5.most_common(12) if v >= 3]
    internal_draft_refs = re.findall(r"\d+_ARTICLE_RU_[^\s)\]]+", lawson_raw)

    report = {
        "productCommitHint": "475e575d387399f5a846abfe44b98f1610378f2d",
        "nagornaya": {
            "parts": nag_parts,
            "chast4KereyaSpelling": "керейя" in ch4_sec1,
        },
        "baptistyRossii": bap_parts,
        "mdxFamilies": mdx_stats,
        "stevenLawson": {
            "words": wc(lawson_plain),
            "h2Sections": h2_count,
            "topRepeated5Grams": rep5,
            "leakedInternalDraftFilenames": internal_draft_refs,
        },
    }

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "ok": True,
        "nagornayaParts": len(nag_parts),
        "baptistParts": len(bap_parts),
        "tgcLeaksCount": sum(1 for m in mdx_stats if m["hasTgcPromptLeak"]),
        "lawsonWords": report["stevenLawson"]["words"],
        "lawsonH2": h2_count,
        "lawsonInternalRefs": internal_draft_refs,
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
