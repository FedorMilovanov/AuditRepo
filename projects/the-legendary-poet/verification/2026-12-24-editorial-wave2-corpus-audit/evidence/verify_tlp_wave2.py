#!/usr/bin/env python3
"""Reproducible Wave 2 current-HEAD editorial corpus verifier for FedorMilovanov/TheLegendaryPoet.

Target HEAD: 267d40f66cb54ec7e9374cb7e34d9604f9c83ee6 (main; src/data unchanged vs 941d945d)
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
EXPECTED_HEAD = "267d40f66cb54ec7e9374cb7e34d9604f9c83ee6"

OPEN_PR_OVERLAPS: dict[str, list[str]] = {
    "src/data/essays/simonovSonArtilleristaDraft.ts": ["PR #669"],
    "src/data/essays/index.ts": ["PR #676", "PR #678"],
    "src/data/library/sergeiYesenin.ts": ["PR #628"],
    "src/data/library/musicTracks.ts": ["PR #628"],
    "src/data/library/alexanderBlok.ts": ["PR #727"],
    "src/data/library/valeryBryusov.ts": ["PR #727"],
}


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def read_lines(rel_path: str) -> tuple[pathlib.Path, list[str]]:
    full = REPO_ROOT / rel_path
    return full, full.read_text(encoding="utf-8").splitlines()


def find_line_matches(lines: list[str], pattern: str) -> list[int]:
    rx = re.compile(pattern)
    return [i for i, line in enumerate(lines, 1) if rx.search(line)]


def make_candidate(
    cid: str,
    rel_path: str,
    category: str,
    severity: str,
    disposition: str,
    summary: str,
    pattern: str,
    extra_evidence: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    full, lines = read_lines(rel_path)
    matched = find_line_matches(lines, pattern)
    if not matched:
        raise AssertionError(f"{cid}: pattern {pattern!r} not found in {rel_path}")
    snippet = lines[matched[0] - 1].strip()
    if len(snippet) > 220:
        snippet = snippet[:217] + "..."
    overlaps = list(OPEN_PR_OVERLAPS.get(rel_path, []))
    for ev in extra_evidence or []:
        for pr in OPEN_PR_OVERLAPS.get(ev["file"], []):
            if pr not in overlaps:
                overlaps.append(pr)
    return {
        "id": cid,
        "wave": "Wave2",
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


def verify_parity_invariants() -> dict[str, Any]:
    data_root = REPO_ROOT / "src/data"
    http_hits: list[str] = []
    for sub in ["essays", "library", "collections", "memory-places"]:
        for p in sorted((data_root / sub).rglob("*")):
            if p.is_file() and p.suffix in (".ts", ".json"):
                if re.search(r"http://[^\s'\"`),]+", p.read_text(encoding="utf-8")):
                    http_hits.append(str(p.relative_to(REPO_ROOT)))

    # musicTrack integrity
    mt_text = (data_root / "library/musicTracks.ts").read_text(encoding="utf-8")
    mc_text = (data_root / "musicCatalog.ts").read_text(encoding="utf-8")
    track_ids = set(re.findall(r"\bid:\s*['\"]([^'\"]+)['\"]", mt_text)) | set(re.findall(r"\bid:\s*['\"]([^'\"]+)['\"]", mc_text))
    broken_tracks: list[str] = []
    for p in sorted((data_root / "library").glob("*.ts")):
        for m in re.finditer(r"relatedMusicTrackIds:\s*\[([^\]]+)\]", p.read_text(encoding="utf-8")):
            for tid in re.findall(r"['\"]([^'\"]+)['\"]", m.group(1)):
                if tid not in track_ids:
                    broken_tracks.append(f"{p.name}:{tid}")

    # poetConnections & memory-places poetId integrity
    poet_ids = set()
    for p in (data_root / "library").glob("*.ts"):
        if p.name in ("index.ts", "musicTracks.ts"):
            continue
        m = re.search(r'(?:"id"|id):\s*[\'"]([^\'"]+)[\'"]', p.read_text(encoding="utf-8"))
        if m:
            poet_ids.add(m.group(1))
    pc = (data_root / "poetConnections.ts").read_text(encoding="utf-8")
    conn_ids = set(re.findall(r"(?:from|to|poetId|source|target):\s*['\"]([a-z0-9-]+)['\"]", pc))
    broken_poet_refs = sorted(conn_ids - poet_ids)
    for p in sorted((data_root / "memory-places").glob("*.ts")):
        m_ids = set(re.findall(r"poetId:\s*['\"]([^'\"]+)['\"]", p.read_text(encoding="utf-8")))
        for bad in sorted(m_ids - poet_ids):
            broken_poet_refs.append(f"{p.name}:{bad}")

    return {
        "plain_http_files": http_hits,
        "broken_music_track_refs": broken_tracks,
        "broken_poet_refs": broken_poet_refs,
        "track_ids_indexed": len(track_ids),
        "poet_ids_indexed": len(poet_ids),
    }


def main() -> int:
    head = subprocess.check_output(["git", "-C", str(REPO_ROOT), "rev-parse", "HEAD"], text=True).strip()
    if head != EXPECTED_HEAD:
        print(f"ERROR: expected HEAD {EXPECTED_HEAD}, got {head}", file=sys.stderr)
        return 1

    parity = verify_parity_invariants()
    assert not parity["plain_http_files"], f"Unexpected http:// hits: {parity['plain_http_files']}"
    assert not parity["broken_music_track_refs"], f"Broken track refs: {parity['broken_music_track_refs']}"
    assert not parity["broken_poet_refs"], f"Broken poet refs: {parity['broken_poet_refs']}"

    candidates = [
        make_candidate(
            "TLP-W2-01",
            "src/data/essays/simonovSonArtilleristaPublished.ts",
            "raw_markdown_backticks_and_qa_hashes_in_published_essay",
            "S2",
            "Hold for PR #669",
            "simonovSonArtilleristaPublished.ts leaves raw Markdown backticks (`10800112`) in reader prose (richText.tsx only parses **gold**), plus internal legal-QA caveat (L66) and PDF byte-size + SHA-256 digest (L102) in public SourceLibrary; draft source overlaps PR #669.",
            r"`10800112`|SHA-256:|происхождения отдельных цифровых копий",
            extra_evidence=[{
                "file": "src/data/essays/simonovSonArtilleristaDraft.ts",
                "sha256": sha256_file(REPO_ROOT / "src/data/essays/simonovSonArtilleristaDraft.ts"),
                "lines": find_line_matches(read_lines("src/data/essays/simonovSonArtilleristaDraft.ts")[1], r"`10800112`|Exact locator:"),
                "note": "Draft origin touched by PR #669.",
            }],
        ),
        make_candidate(
            "TLP-W2-02",
            "src/data/essays/benislavskayaPublished.ts",
            "internal_sprint_budget_note_in_published_sources",
            "S2",
            "Admit (editorial)",
            "Published Benislavskaya bibliography (ben-1995-book) exposes internal sprint/budget scoping note to readers: 'Полный платный скан для v1 не требуется и не заказывается.'",
            r"для v1 не требуется",
        ),
        make_candidate(
            "TLP-W2-03",
            "src/data/essays/index.ts",
            "english_audit_jargon_in_russian_reader_copy",
            "S3",
            "Hold for PR #676/#678",
            "Published Russian source titles/notes expose English audit jargon ('witness', 'page witness', 'cover witness', 'named memoir witness', 'copy-text') across 5 files (index.ts, yeseninPartOnePublic.ts, yeseninPartTwoExpansion.ts, yeseninPartTwoSupplement.ts, sergeiYesenin.ts).",
            r"академический witness",
            extra_evidence=[
                {
                    "file": "src/data/essays/yeseninPartOnePublic.ts",
                    "sha256": sha256_file(REPO_ROOT / "src/data/essays/yeseninPartOnePublic.ts"),
                    "lines": find_line_matches(read_lines("src/data/essays/yeseninPartOnePublic.ts")[1], r"\bwitness\b"),
                    "note": "page witness / named memoir witness in Yesenin Part I.",
                },
                {
                    "file": "src/data/essays/yeseninPartTwoExpansion.ts",
                    "sha256": sha256_file(REPO_ROOT / "src/data/essays/yeseninPartTwoExpansion.ts"),
                    "lines": find_line_matches(read_lines("src/data/essays/yeseninPartTwoExpansion.ts")[1], r"\bwitness\b"),
                    "note": "cover witness in Yesenin Part II expansion.",
                },
                {
                    "file": "src/data/essays/yeseninPartTwoSupplement.ts",
                    "sha256": sha256_file(REPO_ROOT / "src/data/essays/yeseninPartTwoSupplement.ts"),
                    "lines": find_line_matches(read_lines("src/data/essays/yeseninPartTwoSupplement.ts")[1], r"\bwitness\b"),
                    "note": "минимальный/прямой witness in Yesenin Part II supplement.",
                },
                {
                    "file": "src/data/library/sergeiYesenin.ts",
                    "sha256": sha256_file(REPO_ROOT / "src/data/library/sergeiYesenin.ts"),
                    "lines": find_line_matches(read_lines("src/data/library/sergeiYesenin.ts")[1], r"copy-text"),
                    "note": "copy-text in Yesenin PoemCard textualNote (overlaps PR #628).",
                },
                {
                    "file": "src/data/collections/fetNewYear.ts",
                    "sha256": sha256_file(REPO_ROOT / "src/data/collections/fetNewYear.ts"),
                    "lines": find_line_matches(read_lines("src/data/collections/fetNewYear.ts")[1], r"печатный свидетель"),
                    "note": "Literal calque 'печатный свидетель 1901 года' (from 'printed witness') propagated into fetNewYearEssay.ts.",
                },
            ],
        ),
        make_candidate(
            "TLP-W2-04",
            "src/data/library/musicTracks.ts",
            "internal_suno_pro_license_note_in_music_card",
            "S3",
            "Hold for PR #628",
            "musicTracks.ts (fet-siyala-noch) exposes internal Suno Pro commercial-license hedging ('при активном Suno Pro — по условиям Suno; охрана ИИ-элементов зависит от юрисдикции') and 'Suno v6' in public track metadata; overlaps PR #628.",
            r"Suno Pro|Suno v6",
        ),
        make_candidate(
            "TLP-W2-05",
            "src/data/library/osipMandelstam.ts",
            "public_domain_fragment_id_mismatch_and_low_testimonies",
            "S3",
            "Admit (editorial)",
            "Complete public-domain poems carry legacy '-fragment' IDs in Mandelstam ('Дано мне тело...', 1909), Nekrasov (2 poems; authorCommentary calls them complete), A.K. Tolstoy (2), and Bryusov (2, PR #727), whereas Simonov and Mandelstam's 1933 epigram are intentionally excerpted under GK RF Art. 1281; additionally annaAkhmatova.ts has only 3 testimonies and truncates 'Реквием' ('...'), and alexanderBlok.ts cites royallib.com (L661, L693, PR #727).",
            r"mandelstam-dano-mne-telo-fragment",
            extra_evidence=[
                {
                    "file": "src/data/library/nikolayNekrasov.ts",
                    "sha256": sha256_file(REPO_ROOT / "src/data/library/nikolayNekrasov.ts"),
                    "lines": find_line_matches(read_lines("src/data/library/nikolayNekrasov.ts")[1], r"-fragment"),
                    "note": "Complete 1848/1855 poems still named -fragment.",
                },
                {
                    "file": "src/data/library/annaAkhmatova.ts",
                    "sha256": sha256_file(REPO_ROOT / "src/data/library/annaAkhmatova.ts"),
                    "lines": find_line_matches(read_lines("src/data/library/annaAkhmatova.ts")[1], r"^\.\.\.$|частного исследовательского архива"),
                    "note": "3 testimonies, truncated 'Реквием' ('...'), and 'из частного исследовательского архива' note.",
                },
                {
                    "file": "src/data/library/alexanderBlok.ts",
                    "sha256": sha256_file(REPO_ROOT / "src/data/library/alexanderBlok.ts"),
                    "lines": find_line_matches(read_lines("src/data/library/alexanderBlok.ts")[1], r"royallib\.com"),
                    "note": "Pirate/aggregator mirror royallib.com (overlaps PR #727).",
                },
            ],
        ),
    ]

    with (OUT_DIR / "tlp-wave2-candidates.jsonl").open("w", encoding="utf-8") as fh:
        for row in candidates:
            fh.write(json.dumps(row, ensure_ascii=False) + "\n")

    summary = {
        "repo": "FedorMilovanov/TheLegendaryPoet",
        "head_commit": EXPECTED_HEAD,
        "head_note": "Advances 941d945d -> 267d40f6 via PR #730 (suno/clips/PROMO.md only; src/data unchanged)",
        "parity_invariants": parity,
        "candidate_counts": {
            "total": len(candidates),
            "confirmed_current": sum(1 for c in candidates if c["status"] == "CONFIRMED_CURRENT"),
            "by_disposition": {
                d: sum(1 for c in candidates if c["disposition"] == d)
                for d in sorted({c["disposition"] for c in candidates})
            },
        },
    }
    (OUT_DIR / "tlp-wave2-summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
