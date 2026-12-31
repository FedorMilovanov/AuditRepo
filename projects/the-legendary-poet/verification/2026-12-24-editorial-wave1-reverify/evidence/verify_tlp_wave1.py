#!/usr/bin/env python3
"""Reproducible current-HEAD editorial & corpus verifier for FedorMilovanov/TheLegendaryPoet.

Target HEAD: 941d945d7af3b004128d1768d016f9d85b7ab73f (main)
Default clone path: /tmp/tlp-current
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

REPO_ROOT = pathlib.Path(os.environ.get("TLP_REPO", "/tmp/tlp-current"))
OUT_DIR = pathlib.Path(__file__).resolve().parent
EXPECTED_HEAD = "941d945d7af3b004128d1768d016f9d85b7ab73f"

OPEN_PR_OVERLAPS: dict[str, list[str]] = {
    "src/data/essays/brikCase.ts": ["PR #676"],
    "src/data/essays/essayCitations.ts": ["PR #676"],
    "src/data/essays/mayakovskyGromovoy.ts": ["PR #676"],
    "src/data/essays/mayakovskyPartOne.ts": ["PR #676"],
    "src/data/essays/mayakovskyPartTwoVisual.ts": ["PR #676"],
    "src/data/essays/yeseninKutezhi.ts": ["PR #672"],
    "src/data/essays/yeseninPartTwoPublic.ts": ["PR #672"],
    "src/data/library/alexanderBlok.ts": ["PR #727"],
    "src/data/library/valeryBryusov.ts": ["PR #727"],
    "src/data/library/sergeiYesenin.ts": ["PR #628"],
    "src/data/library/musicTracks.ts": ["PR #628"],
    "src/data/runtime/supplementaryPoets.generated.ts": ["PR #727", "PR #628"],
    "src/data/essays/simonovSonArtilleristaDraft.ts": ["PR #669"],
    "src/data/essays/index.ts": ["PR #676", "PR #678"],
}


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def read_lines(rel_path: str) -> tuple[pathlib.Path, list[str]]:
    full = REPO_ROOT / rel_path
    lines = full.read_text(encoding="utf-8").splitlines()
    return full, lines


def find_line_matches(lines: list[str], pattern: str) -> list[int]:
    rx = re.compile(pattern)
    return [i for i, line in enumerate(lines, 1) if rx.search(line)]


def build_inventory() -> dict[str, Any]:
    lib_dir = REPO_ROOT / "src/data/library"
    essay_dir = REPO_ROOT / "src/data/essays"

    poets_inventory = []
    for p in sorted(lib_dir.glob("*.ts")):
        if p.name in ("index.ts", "musicTracks.ts"):
            continue
        rel = str(p.relative_to(REPO_ROOT))
        text = p.read_text(encoding="utf-8")
        lines = text.splitlines()
        poem_titles = re.findall(r'(?:"title"|title):\s*[\'"]([^\'"]+)[\'"]', text)
        # Filter out video titles inside videos array by checking poem-level rating presence or id
        poem_ids = re.findall(r'(?:"id"|id):\s*[\'"]([^\'"]+)[\'"]', text)
        poet_id_m = re.search(r'(?:"id"|id):\s*[\'"]([^\'"]+)[\'"]', text)
        poet_id = poet_id_m.group(1) if poet_id_m else p.stem
        testimony_count = len(re.findall(r"kind:\s*['\"](?:contemporary|historian|spiritual|christian)['\"]", text))
        trunc_lines = find_line_matches(lines, r"<\.\.\.>|\[…\]|\[\.\.\.\]")
        hold_verified_lines = find_line_matches(lines, r"\bHOLD\b|\bVERIFIED\b|PR #\d+|Google Drive")
        djvu_lines = find_line_matches(lines, r"djvu\.online")
        fragment_id_lines = find_line_matches(lines, r'-fragment[\'"]')
        poets_inventory.append({
            "file": rel,
            "sha256": sha256_file(p),
            "poet_id": poet_id,
            "lines": len(lines),
            "testimony_count": testimony_count,
            "truncation_lines": trunc_lines,
            "internal_workflow_note_lines": hold_verified_lines,
            "djvu_mirror_lines": djvu_lines,
            "fragment_poem_id_lines": fragment_id_lines,
            "open_pr_overlap": OPEN_PR_OVERLAPS.get(rel, []),
        })

    idx_text = (essay_dir / "index.ts").read_text(encoding="utf-8")
    m = re.search(r"export const essays:.*?=\s*publishEssayCatalog\(\[(.*?)\]\);", idx_text, re.S)
    published_entries = []
    if m:
        for raw in m.group(1).splitlines():
            s = raw.strip().rstrip(",")
            if s:
                published_entries.append(s)

    essay_files = []
    for p in sorted(essay_dir.glob("*.ts")):
        rel = str(p.relative_to(REPO_ROOT))
        text = p.read_text(encoding="utf-8")
        lines = text.splitlines()
        essay_files.append({
            "file": rel,
            "sha256": sha256_file(p),
            "lines": len(lines),
            "open_pr_overlap": OPEN_PR_OVERLAPS.get(rel, []),
        })

    return {
        "repo": "FedorMilovanov/TheLegendaryPoet",
        "head_commit": EXPECTED_HEAD,
        "poet_count": len(poets_inventory),
        "published_essay_count": len(published_entries),
        "published_essay_expressions": published_entries,
        "poets": poets_inventory,
        "essay_source_files": essay_files,
    }


def make_candidate(
    cid: str,
    wave: str,
    rel_path: str,
    line_nums: list[int],
    category: str,
    severity: str,
    disposition: str,
    summary: str,
    pattern: str,
    extra_evidence: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    full, lines = read_lines(rel_path)
    matched = find_line_matches(lines, pattern) if pattern else line_nums
    if not matched:
        raise AssertionError(f"{cid}: pattern {pattern!r} not found in {rel_path}")
    snippet_line = matched[0]
    snippet = lines[snippet_line - 1].strip()
    if len(snippet) > 220:
        snippet = snippet[:217] + "..."
    overlaps = OPEN_PR_OVERLAPS.get(rel_path, [])
    if extra_evidence:
        for ev in extra_evidence:
            for pr in OPEN_PR_OVERLAPS.get(ev["file"], []):
                if pr not in overlaps:
                    overlaps.append(pr)
    return {
        "id": cid,
        "wave": wave,
        "status": "CONFIRMED_CURRENT",
        "category": category,
        "severity": severity,
        "disposition": disposition,
        "file": rel_path,
        "sha256": sha256_file(full),
        "matched_lines": matched,
        "line_range": f"L{min(matched)}-L{max(matched)}" if len(matched) > 1 else f"L{matched[0]}",
        "verbatim_snippet": snippet,
        "open_pr_overlap": overlaps,
        "summary": summary,
        "extra_evidence": extra_evidence or [],
    }


def main() -> int:
    head = subprocess.check_output(["git", "-C", str(REPO_ROOT), "rev-parse", "HEAD"], text=True).strip()
    if head != EXPECTED_HEAD:
        print(f"ERROR: expected HEAD {EXPECTED_HEAD}, got {head}", file=sys.stderr)
        return 1

    inventory = build_inventory()
    (OUT_DIR / "tlp-inventory.json").write_text(json.dumps(inventory, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Build extra file evidence helpers
    _, ms_lines = read_lines("src/data/essays/mayakovskySources.ts")
    ms_sha = sha256_file(REPO_ROOT / "src/data/essays/mayakovskySources.ts")
    _, mg_lines = read_lines("src/data/essays/mayakovskyGromovoy.ts")
    mg_sha = sha256_file(REPO_ROOT / "src/data/essays/mayakovskyGromovoy.ts")
    _, af_lines = read_lines("src/data/library/afanasyFet.ts")
    af_sha = sha256_file(REPO_ROOT / "src/data/library/afanasyFet.ts")

    candidates: list[dict[str, Any]] = [
        # --- Wave 1 Items 1-4 from AuditRepo PR #787 ---
        make_candidate(
            "TLP-W1-01A",
            "Wave1-Item1",
            "src/data/essays/fetSiyalaNochEssay.ts",
            [27, 51, 68, 71],
            "internal_production_metadata_leak",
            "S2",
            "Admit (editorial)",
            "Published Fet essay exposes raw Suno v6 generation specs (date 30 Nov 2026, BPM/key/time-stamps, generation ID cff21722-..., 'машинный анализ, а не человеческое прослушивание') and owner-note coverCredit ('явно выбранная владельцем') in reader-facing copy; source tlp-suno-generation (L68) has no url, and bible-1corinthians-15 (L71) declares 1 Кор. 15:20–22 while linking to 1co/15%3A20-23.",
            r"Suno v6|явно выбранная владельцем|cff21722",
        ),
        make_candidate(
            "TLP-W1-01B",
            "Wave1-Item1",
            "src/data/essays/fetSiyalaNochEssay.ts",
            [7],
            "missing_full_poem_in_essay",
            "S3",
            "Admit (editorial)",
            "Essay kicked as 'История одного стихотворения' contains only a 1-line epigraph without a poem block for Fet's 16-line 'Сияла ночь...'; full text lives only on poet profile (afanasyFet.ts:81-102, fet-3).",
            r"type: 'epigraph'.*Ты пела до зари",
            extra_evidence=[{
                "file": "src/data/library/afanasyFet.ts",
                "sha256": af_sha,
                "lines": find_line_matches(af_lines, r"id: 'fet-3'"),
                "note": "Full 16-line poem exists in poet profile (fet-3) with academic reading 'чтоб, звука не роняя'.",
            }],
        ),
        make_candidate(
            "TLP-W1-02A",
            "Wave1-Item2",
            "src/data/essays/yeseninKutezhi.ts",
            [562, 648],
            "internal_repo_url_leak",
            "S1",
            "Hold for PR #672",
            "Published essay sources (rendered via yeseninKutezhiVisual -> yeseninKutezhiPublished) link directly to internal repository FedorMilovanov/Research (04_THEOLOGICAL_ANTHROPOLOGY_HEART_WILL_NATURE.md) and reference 'Материалы серии «Сердце»' in prose.",
            r"FedorMilovanov/Research|Материалы серии «Сердце»",
        ),
        make_candidate(
            "TLP-W1-02B",
            "Wave1-Item2",
            "src/data/essays/yeseninKutezhi.ts",
            [114, 731],
            "poem_attribution_and_bible_source_mismatch",
            "S2",
            "Hold for PR #672",
            "Poem 'Я обманывать себя не стану...' (written 1922) is mis-titled 'Москва кабацкая' with year 1924 (title of the collection); of 13 embedded poem blocks, 9 use '<...>' omissions, 3 are unmarked short excerpts ('Москва кабацкая' 1 stanza, 'Русь советская' 2 lines, 'Чёрный человек' 7 lines), and only 1 ('До свиданья, друг мой, до свиданья') is complete; generic Wikisource Bible entry lists 8 verses (5 absent from text) while omitting prose-cited Рим. 1:25 (L497) and 2 Кор. 7:10 (L618).",
            r"title:\s*'Москва кабацкая'|Синодальный_перевод",
        ),
        make_candidate(
            "TLP-W1-03A",
            "Wave1-Item3",
            "src/data/essays/brikCase.ts",
            [193, 215],
            "declared_bible_reference_not_in_essay",
            "S2",
            "Hold for PR #676",
            "Published brikCase sources (both brikCase.ts:215 and active index.ts override brikDocumentSources in mayakovskySources.ts:720-726) declare '1 Кор. 13:5–6', which is never cited or discussed anywhere in brikCase reflection/prose; URL points to root Wikisource Синодальный_перевод.",
            r"1 Кор\. 13:5–6",
            extra_evidence=[{
                "file": "src/data/essays/mayakovskySources.ts",
                "sha256": ms_sha,
                "lines": find_line_matches(ms_lines, r"bible-brik|1 Кор\. 13:5–6"),
                "note": "Active source list for brikCasePublished in index.ts.",
            }],
        ),
        make_candidate(
            "TLP-W1-03B",
            "Wave1-Item3",
            "src/data/essays/mayakovskySources.ts",
            [496, 501],
            "bible_source_mismatch_mayakovsky_part2",
            "S2",
            "Hold for PR #676",
            "mayakovskyLateSources (synodal-bible-mayakovsky) lists Лк. 23:40–43 vs prose Лк. 23:40–42 and omits 2 Кор. 6:2 and Мф. 11:28 which are explicitly cited in mayakovskyGromovoy.ts.",
            r"Лк\. 23:40–43",
            extra_evidence=[{
                "file": "src/data/essays/mayakovskyGromovoy.ts",
                "sha256": mg_sha,
                "lines": find_line_matches(mg_lines, r"2 Кор\. 6:2|Мф\. 11:28|Лк\. 23:40–42"),
                "note": "Verse citations in published Mayakovsky Part II prose.",
            }],
        ),
        make_candidate(
            "TLP-W1-04A",
            "Wave1-Item4",
            "src/data/library/nikolayGumilev.ts",
            [65, 134],
            "internal_drive_note_and_truncated_poem",
            "S2",
            "Admit (editorial)",
            "Gumilev profile exposes internal workflow note 'из Google Drive' in rendered poem.textualNote (gumilev-1) and truncates canonical poem 'Слово' (gumilev-3) with '<...>' omitting stanzas 3–4.",
            r"из Google Drive|<\.\.\.>",
        ),
        make_candidate(
            "TLP-W1-04B",
            "Wave1-Item4",
            "src/data/library/marinaTsvetaeva.ts",
            [23, 33, 44],
            "missing_testimonies_fragment_ids_weak_sources",
            "S2",
            "Admit (editorial)",
            "Tsvetaeva profile has no testimonies (0 vs validate-library target 5–9), retains '-fragment' poem IDs on complete poems, uses vague 'она погибла' in fullBio without stating documented 31 Aug 1941 suicide, and cites weak/unlocalized mirrors (poets.org, ru.djvu.online, punycode aggregator).",
            r"-fragment|ru\.djvu\.online|погибла",
        ),
        # --- Broad Corpus Sweep Findings on remaining 14 poets / 10 essays ---
        make_candidate(
            "TLP-BROAD-01",
            "BroadSweep",
            "src/data/library/alexanderPushkin.ts",
            [153, 188, 200],
            "internal_verification_hold_in_public_textualNote",
            "S2",
            "Admit (editorial)",
            "Rendered PoemCard textualNote across Pushkin (7), Tyutchev (7), Yesenin (4, overlaps PR #628), and Bryusov (1 'Google Drive', overlaps PR #727) exposes internal editorial/QA workflow tokens ('VERIFIED', 'publication HOLD', 'PR #592 всё ещё HOLD', 'SHA-256 ...', 'Google Drive').",
            r"PR #592|publication HOLD|VERIFIED",
            extra_evidence=[
                {
                    "file": "src/data/library/fyodorTyutchev.ts",
                    "sha256": sha256_file(REPO_ROOT / "src/data/library/fyodorTyutchev.ts"),
                    "lines": find_line_matches(read_lines("src/data/library/fyodorTyutchev.ts")[1], r"HOLD|VERIFIED"),
                    "note": "Tyutchev textualNote workflow leaks.",
                },
                {
                    "file": "src/data/library/sergeiYesenin.ts",
                    "sha256": sha256_file(REPO_ROOT / "src/data/library/sergeiYesenin.ts"),
                    "lines": find_line_matches(read_lines("src/data/library/sergeiYesenin.ts")[1], r"HOLD"),
                    "note": "Yesenin textualNote workflow leaks (file also touched by PR #628).",
                },
                {
                    "file": "src/data/library/valeryBryusov.ts",
                    "sha256": sha256_file(REPO_ROOT / "src/data/library/valeryBryusov.ts"),
                    "lines": find_line_matches(read_lines("src/data/library/valeryBryusov.ts")[1], r"Google Drive"),
                    "note": "Bryusov textualNote Google Drive leak (file also touched by PR #727).",
                },
            ],
        ),
        make_candidate(
            "TLP-BROAD-02",
            "BroadSweep",
            "src/data/library/borisPasternak.ts",
            [105],
            "truncated_canonical_poems_other_profiles",
            "S2",
            "Admit (editorial)",
            "Additional canonical poet profiles truncate poems with '<...>' in Poem.text: Pasternak ('Зимняя ночь', L105) and Mayakovsky ('Лиличка!', L114/L127/L136).",
            r"<\.\.\.>",
            extra_evidence=[{
                "file": "src/data/library/vladimirMayakovsky.ts",
                "sha256": sha256_file(REPO_ROOT / "src/data/library/vladimirMayakovsky.ts"),
                "lines": find_line_matches(read_lines("src/data/library/vladimirMayakovsky.ts")[1], r"<\.\.\.>"),
                "note": "Mayakovsky 'Лиличка!' <...> omissions.",
            }],
        ),
        make_candidate(
            "TLP-BROAD-03",
            "BroadSweep",
            "src/data/library/alekseyKonstantinovichTolstoy.ts",
            [23, 32],
            "missing_testimonies_and_fragment_ids_corpus",
            "S3",
            "Admit (editorial)",
            "5 additional poet profiles lack testimonies altogether (A. K. Tolstoy, Simonov, Nekrasov, Mandelstam, Bryusov [PR #727]), and 4 share '-fragment' poem IDs.",
            r"-fragment",
        ),
        make_candidate(
            "TLP-BROAD-04",
            "BroadSweep",
            "src/data/library/mikhailLermontov.ts",
            [188, 299],
            "unofficial_djvu_mirror_citations",
            "S3",
            "Admit (editorial)",
            "5 poet profiles cite 39 unofficial djvu.online / ru.djvu.online URLs in sourceUrl/textualSourceUrl (Fet:1, Tsvetaeva:1, Lermontov:9, Blok:14 [PR #727], Yesenin:14 [PR #628]); additionally fetNewYearEssay.ts:19 cites royallib.com for Ranchin instead of the RUDN academic PDF used in fetSiyalaNochEssay.ts.",
            r"djvu\.online",
            extra_evidence=[{
                "file": "src/data/essays/fetNewYearEssay.ts",
                "sha256": sha256_file(REPO_ROOT / "src/data/essays/fetNewYearEssay.ts"),
                "lines": find_line_matches(read_lines("src/data/essays/fetNewYearEssay.ts")[1], r"royallib\.com"),
                "note": "Unofficial royallib mirror for Ranchin guide in fetNewYearEssay.ts.",
            }],
        ),
        make_candidate(
            "TLP-BROAD-05",
            "BroadSweep",
            "src/data/essays/index.ts",
            [93, 327],
            "internal_docs_ledger_in_published_sources",
            "S4",
            "Optional",
            "Published yeseninPartTwoPublished exposes docs/research/YESENIN_PART_II_PUBLICATION_SOURCE_LEDGER_2026-08.md via GitHub blob URL in reader-facing sources (public repo, but internal editorial ledger).",
            r"YESENIN_PART_II_PUBLICATION_SOURCE_LEDGER",
        ),
    ]

    with (OUT_DIR / "tlp-wave1-candidates.jsonl").open("w", encoding="utf-8") as fh:
        for row in candidates:
            fh.write(json.dumps(row, ensure_ascii=False) + "\n")

    summary = {
        "repo": "FedorMilovanov/TheLegendaryPoet",
        "head_commit": EXPECTED_HEAD,
        "inventory_counts": {
            "poets": inventory["poet_count"],
            "published_essays": inventory["published_essay_count"],
            "poets_missing_testimonies": sum(1 for p in inventory["poets"] if p["testimony_count"] == 0),
            "poets_with_truncations": sum(1 for p in inventory["poets"] if p["truncation_lines"]),
            "poets_with_workflow_leaks": sum(1 for p in inventory["poets"] if p["internal_workflow_note_lines"]),
            "poets_with_djvu_mirrors": sum(1 for p in inventory["poets"] if p["djvu_mirror_lines"]),
        },
        "candidate_counts": {
            "total": len(candidates),
            "confirmed_current": sum(1 for c in candidates if c["status"] == "CONFIRMED_CURRENT"),
            "wave1": sum(1 for c in candidates if c["wave"].startswith("Wave1")),
            "broad_sweep": sum(1 for c in candidates if c["wave"] == "BroadSweep"),
            "by_disposition": {
                d: sum(1 for c in candidates if c["disposition"] == d)
                for d in sorted({c["disposition"] for c in candidates})
            },
        },
    }
    (OUT_DIR / "tlp-wave1-summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
