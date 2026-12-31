#!/usr/bin/env python3
"""
Reproducible Wave 2 scholarly, theological, and editorial audit script for
gb-is-my-strength (anchored to main @ 475e575d, read-only).

Outputs JSON evidence on:
1. HermenevtikaBody.astro: swallowed prose inside tooltip footnotes, unresolved
   short surname footnotes, NT translation-note mismatches, and calque/transition density.
2. AntisovetovBody.astro: duplicated cross-references, word count, and binary-antithesis rhythm.
3. Heart Series (24 Body.astro + MDX counterparts): structural template repetition
   ("Твёрдо, но не дубинкой"), leaked internal verification prompts ("Level A",
   "без сверки локатора", "поисковым прогоном", "не превращаются в уверенное суждение"),
   antithesis density, and specific doctrinal errors in OsvobozhdennoeBody.astro.
4. Apostasy Series (.mdx): machine-translation calques ("историю профессии"),
   leaked editorial prompt ("TGC не рассматривается"), and telegraphic paragraph fragmentation.
5. Positive control: BaptistyRossiiDvaSezda1884Body.astro.
"""
from __future__ import annotations

import argparse
import glob
import json
import os
import re
from pathlib import Path


def strip_html(html: str) -> str:
    clean = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", " ", html, flags=re.S | re.I)
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", clean)).strip()


def word_count(text: str) -> int:
    return len(re.findall(r"[А-ЯЁа-яёA-Za-z0-9-]+", text))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--repo", default="/tmp/gb-product")
    parser.add_argument(
        "--out",
        default="projects/gb-is-my-strength/verification/2026-12-28-editorial-deep-scholarly-theological-audit/evidence/editorial-wave2-findings.json",
    )
    args = parser.parse_args()
    root = Path(args.repo).resolve()

    # 1. HermenevtikaBody.astro
    herm_path = root / "src/components/article-pilots/hermenevtika/HermenevtikaBody.astro"
    herm_raw = herm_path.read_text(encoding="utf-8")
    herm_lines = herm_raw.splitlines()
    herm_plain = strip_html(herm_raw)

    swallowed_footnotes = []
    short_unresolved = []
    for idx, ln in enumerate(herm_lines, 1):
        for m in re.finditer(
            r'<span aria-label="Показать сноску"[^>]*>(\d*)<span class="tooltip">(.*?)</span></span>',
            ln,
        ):
            num = m.group(1) or "trans"
            body = strip_html(m.group(2))
            if num != "trans" and re.match(
                r"^[A-Z][a-zA-Z’'-]+(?:;\s*[A-Z][a-zA-Z’'-]+)*\.\s+[А-ЯЁ]", body
            ):
                swallowed_footnotes.append(
                    {
                        "line": idx,
                        "footnote": num,
                        "chars": len(body),
                        "excerpt": body[:220],
                    }
                )
            if (
                num != "trans"
                and len(body) <= 32
                and not body.startswith("Ibid")
                and "." in body
                and "," not in body
            ):
                short_unresolved.append({"line": idx, "footnote": num, "text": body})

    luke24_quote = re.findall(r"«во всем Писании[^»]{0,40}»", herm_plain)

    # 2. AntisovetovBody.astro
    anti_path = root / "src/components/article-pilots/antisovetov/AntisovetovBody.astro"
    anti_raw = anti_path.read_text(encoding="utf-8")
    anti_clean = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", " ", anti_raw, flags=re.S | re.I)
    anti_paras = [strip_html(p) for p in re.findall(r"<p\b[^>]*>(.*?)</p>", anti_clean, flags=re.S | re.I)]
    dup_mirror_refs = [
        {"paragraphIndex": i, "text": p}
        for i, p in enumerate(anti_paras)
        if "подробнее об этом в блоке" in p.lower()
    ]

    # 3. Heart Series template & prompt leak scan
    heart_dirs = [
        "chto-bibliya-nazyvaet-serdcem",
        "kak-hranit",
        "kak-menyaetsya",
        "krajne",
        "myslennaya",
        "ne-v-odinochku",
        "novoe-serdce",
        "osvobozhdennoe",
        "religioznoe",
        "rimlyanam7",
        "serdce-hrista",
        "serdce-iduh",
        "serdce-iskushenie",
        "serdce-skorb",
        "serdce-sokrovishche",
        "serdce-spravochnik",
        "serdce-telo",
        "serdce-yazyk",
        "skrytye-idoly",
        "sovest",
        "starye-dorozhki",
        "strah-bozhij",
        "svoboda-vo-hriste",
        "tma-na-serdce",
    ]
    leak_patterns = {
        "level_a": r"Level\s+A",
        "no_locator_guard": r"без сверки локатора",
        "search_run": r"поисковым прогоном",
        "no_confident_claim": r"не превращаются в уверенное суждение",
        "tgc_rule": r"TGC не рассматривается",
    }

    heart_summary = []
    for d in heart_dirs:
        for fp in sorted((root / "src/components/article-pilots" / d).glob("*Body.astro")):
            txt = fp.read_text(encoding="utf-8")
            clean = re.sub(r"<(script|style)\b[^>]*>.*?</\1>", " ", txt, flags=re.S | re.I)
            hds = [strip_html(h) for h in re.findall(r"<h[23]\b[^>]*>(.*?)</h[23]>", clean, flags=re.S | re.I)]
            plain = strip_html(clean)
            wc = word_count(plain)
            anti_cnt = len(
                re.findall(
                    r"\bне\s+(?:просто|только)\b[^.?!]{2,90}\b(?:а|но)\b",
                    plain,
                    flags=re.I,
                )
            )
            leaks = [k for k, pat in leak_patterns.items() if re.search(pat, txt, flags=re.I)]
            heart_summary.append(
                {
                    "dir": d,
                    "file": str(fp.relative_to(root)),
                    "words": wc,
                    "hasDubinkaHeading": any("дубинкой" in h.lower() for h in hds),
                    "hasVyhodHeading": any(h.lower().startswith("выход") for h in hds),
                    "hasSourcesHeading": any("источники и сверка" in h.lower() for h in hds),
                    "antithesisPer1k": round(anti_cnt * 1000 / max(1, wc), 2),
                    "leakedPromptMarkers": leaks,
                }
            )

    osv_raw = (root / "src/components/article-pilots/osvobozhdennoe/OsvobozhdennoeBody.astro").read_text(encoding="utf-8")
    osv_plain = strip_html(osv_raw)

    # All leaked prompt markers across entire src/
    all_leaks = {}
    for fp in sorted(glob.glob(str(root / "src/**/*.*"), recursive=True)):
        if not fp.endswith((".mdx", ".astro", ".md")):
            continue
        txt = Path(fp).read_text(encoding="utf-8", errors="ignore")
        hits = [k for k, pat in leak_patterns.items() if re.search(pat, txt, flags=re.I)]
        if hits:
            all_leaks[str(Path(fp).relative_to(root))] = hits

    # 4. Apostasy series .mdx
    apostasy_files = [
        "otreklis-ot-hrista-istoriya-cerkvi.mdx",
        "otstupniki-biblii-iuda-saul-ierovoam-dimas.mdx",
        "anatomiya-padeniya-pyat-stadiy.mdx",
        "petr-i-iuda-padenie-ili-otstuplenie.mdx",
        "otstuplenie-chto-govorit-bibliya.mdx",
    ]
    apostasy_metrics = []
    for fn in apostasy_files:
        raw = (root / "src/content/articles" / fn).read_text(encoding="utf-8")
        body = re.sub(r"^---\n.*?\n---\n", "", raw, flags=re.S)
        paras = [
            p.strip()
            for p in re.split(r"\n\s*\n", body)
            if p.strip() and not p.strip().startswith("#") and not p.strip().startswith("<figure")
        ]
        short_paras = sum(1 for p in paras if len(p.split()) <= 20)
        apostasy_metrics.append(
            {
                "file": f"src/content/articles/{fn}",
                "words": word_count(body),
                "paragraphs": len(paras),
                "shortParagraphsLe20Words": short_paras,
                "shortParagraphPct": round(short_paras * 100 / max(1, len(paras)), 1),
                "hasProfessionCalque": bool(re.search(r"професси(?:и|ей)\b", body, flags=re.I)),
            }
        )

    # 5. Positive control: BaptistyRossiiDvaSezda1884Body.astro
    bap_raw = (root / "src/components/baptisty-rossii/BaptistyRossiiDvaSezda1884Body.astro").read_text(encoding="utf-8")
    bap_plain = strip_html(bap_raw)

    report = {
        "productCommitHint": "475e575d387399f5a846abfe44b98f1610378f2d",
        "hermenevtika": {
            "file": str(herm_path.relative_to(root)),
            "words": word_count(herm_plain),
            "swallowedProseFootnotesCount": len(swallowed_footnotes),
            "swallowedProseFootnotes": swallowed_footnotes,
            "unresolvedSurnameOnlyFootnotes": short_unresolved,
            "luke2427TextMismatch": luke24_quote,
        },
        "antisovetov": {
            "file": str(anti_path.relative_to(root)),
            "words": word_count(strip_html(anti_clean)),
            "paragraphs": len(anti_paras),
            "duplicatedMirrorRefCount": len(dup_mirror_refs),
            "duplicatedMirrorRefs": dup_mirror_refs,
            "neProstoCount": len(re.findall(r"\bне\s+просто\b", strip_html(anti_clean), flags=re.I)),
            "etoNeCount": len(re.findall(r"\bэто\s+не\b", strip_html(anti_clean), flags=re.I)),
        },
        "heartSeries": {
            "totalParts": len(heart_summary),
            "dubinkaHeadingParts": sum(1 for x in heart_summary if x["hasDubinkaHeading"]),
            "vyhodHeadingParts": sum(1 for x in heart_summary if x["hasVyhodHeading"]),
            "sourcesHeadingParts": sum(1 for x in heart_summary if x["hasSourcesHeading"]),
            "partsWithLeakedPromptMarkers": sum(1 for x in heart_summary if x["leakedPromptMarkers"]),
            "osvobozhdennoeEternalStruggleBug": "Борьба здесь — вечная, но не бесконечная" in osv_plain,
            "osvobozhdennoeAugustineOrderBug": "posse peccare → non posse non peccare → posse non peccare → non posse peccare" in osv_plain,
            "parts": heart_summary,
        },
        "allLeakedPromptFilesCount": len(all_leaks),
        "allLeakedPromptFiles": all_leaks,
        "apostasySeries": apostasy_metrics,
        "positiveControl": {
            "file": "src/components/baptisty-rossii/BaptistyRossiiDvaSezda1884Body.astro",
            "words": word_count(bap_plain),
            "leakedPromptMarkers": [k for k, pat in leak_patterns.items() if re.search(pat, bap_raw, flags=re.I)],
        },
    }

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "ok": True,
        "hermSwallowed": len(swallowed_footnotes),
        "hermShortSurnameOnly": len(short_unresolved),
        "antiDupMirrorRefs": len(dup_mirror_refs),
        "heartDubinka": f"{report['heartSeries']['dubinkaHeadingParts']}/{len(heart_summary)}",
        "allLeakedPromptFilesCount": len(all_leaks),
        "osvEternalBug": report["heartSeries"]["osvobozhdennoeEternalStruggleBug"],
        "osvAugustineBug": report["heartSeries"]["osvobozhdennoeAugustineOrderBug"],
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
