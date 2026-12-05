#!/usr/bin/env python3
"""Self-check for this intake's evidence bundle.

Why this exists
---------------
Revision 19 silently truncated `scripture-and-copy-findings.jsonl` from 48 records
to 1: the file was rewritten instead of appended, every validator stayed green
(they do not count evidence records), and the loss was invisible until an
independent reader opened the file. The package is supposed to be verifiable by
someone who does not trust the prose, so the checks that would have caught it are
now executable.

What it checks
--------------
1. every `evidence/*.json` parses;
2. the JSONL parses per line, ids are unique, and each record carries the keys the
   report promises;
3. the ids in `evidence/admission-table.json` are exactly the ids of the §12 table;
4. the counts paragraph in §12 names exactly the ids of the table (no extras, no
   omissions) — the aggregate and the rows cannot drift apart silently.

Exit code 0 = consistent, 1 = a check failed. Stdlib only.
"""

from __future__ import annotations

import json
import pathlib
import re
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
INTAKE = HERE.parent
REPORT = INTAKE / 'REPORT.md'
JSONL = HERE / 'scripture-and-copy-findings.jsonl'
ADMISSION = HERE / 'admission-table.json'
REQUIRED_JSONL_KEYS = {'id', 'anchor'}
ID_IN_TABLE = re.compile(r'\| (C4-[0-9]{2}[a-z]?) \|')
ID_IN_COUNTS = re.compile(r'\bC4-[0-9]{2}[a-z]?\b')



def has_number(line: str, value) -> bool:
    """True when `value` occurs as a standalone number, not inside another one.

    Proved: substring matching let "177" satisfy a check for "7", so a gate that
    compared §13 numbers passed on a mutated file. A number is a token, not a
    substring.
    """
    return re.search(rf'(?<!\d){re.escape(str(value))}(?!\d)', line) is not None


def fail(msg: str, errors: list) -> None:
    errors.append(msg)


MASTER = INTAKE.parents[2] / 'verified' / 'MASTER_BUG_MATRIX.md'
MATRIX_ID = re.compile(r'\b(?:GBS|SYS|GILL)-[A-Z0-9-]{6,}\b')
FINDING_ID = re.compile(r'^C4-\d{2}[a-z]?(-[a-z-]+)?$')
DECLARED_NOT_IN_MASTER = ('не принят', 'ждёт admission', 'WORK_QUEUE', 'not admitted')


def check_matrix_citations(table_rows, errors):
    """Every MASTER id named in a row must exist in MASTER unless the row says why not.

    C4-16 originally attached itself to `GBS-READING-TIME-CARRIER-DIVERGENCE`, an id
    proposed by a peer package and absent from MASTER; C4-15 duplicates a WORK_QUEUE
    item, not a matrix row. Both were phrased as if the row existed. This check makes
    that class visible instead of relying on a careful reader.
    """
    if not MASTER.is_file():
        fail('MASTER_BUG_MATRIX.md not found; cannot verify citations', errors)
        return
    master = MASTER.read_text(encoding='utf-8')
    for row in table_rows:
        bucket = row.get('bucket', '')
        locator = row.get('locator', '')
        for ident in set(MATRIX_ID.findall(bucket)) | set(MATRIX_ID.findall(locator)):
            if ident in master:
                continue
            declared = any(marker in bucket for marker in DECLARED_NOT_IN_MASTER) or \
                any(marker in locator for marker in ('WORK_QUEUE.md',))
            if not declared:
                fail(
                    f'{row["id"]}: cites {ident}, which is not in MASTER and is not '
                    'declared as proposed or as a WORK_QUEUE item',
                    errors,
                )


def check_jsonl_against_table(table_rows, records, errors):
    """A finding's own record must not contradict the admission table.

    C4-20 kept `class: FALSE POSITIVE (closed)` in the JSONL after revision 26
    narrowed it to "signature proven, drafting not", and the metadata row still
    said revision 19. Both were caught by a reviewer reading the files, which is
    exactly the class of drift this script is supposed to surface.
    """
    buckets = {row['id']: row.get('bucket', '') for row in table_rows}
    table_ids = set(buckets)
    for record in records:
        rid = record.get('id', '')
        # Only C4-xx records are admission findings; NEG-/QUANT- records are the
        # negative checks and correction notes that deliberately have no row.
        if not FINDING_ID.match(rid):
            continue
        base_match = re.match(r'^(C4-\d{2})', rid)
        base = base_match.group(1) if base_match else rid
        if rid not in table_ids and base not in table_ids:
            fail(f'jsonl {rid}: no matching admission row', errors)
            continue
        key = rid if rid in table_ids else base
        bucket = buckets[key].lower()
        cls = str(record.get('class', '')).lower()
        narrowed = 'частично закрыт' in bucket or 'узкая' in bucket
        if narrowed and 'false positive' in cls:
            fail(f'jsonl {rid}: still claims FALSE POSITIVE while the admission row is narrowed', errors)
        if 'retracted' in bucket and 'retract' not in cls and 'снято' not in cls:
            fail(f'jsonl {rid}: admission says RETRACTED, record does not', errors)


def check_no_orphan_files(errors):
    """Every file in the package must be reachable from the report or the handoff."""
    texts = []
    for name in ('REPORT.md', 'HANDOFF.md'):
        f = INTAKE / name
        texts.append(f.read_text(encoding='utf-8') if f.is_file() else '')
    blob = '\n'.join(texts)
    orphans = [str(p.relative_to(INTAKE)) for p in INTAKE.rglob('*')
               if p.is_file() and p.name not in ('REPORT.md', 'HANDOFF.md')
               and str(p.relative_to(INTAKE)) not in blob]
    if orphans:
        fail(f'files not referenced by REPORT.md or HANDOFF.md: {sorted(orphans)}', errors)


def check_article_like_split(report_text, errors):
    """The §1 breakdown must match the stored kind counts.

    The total (82) was right while the split was wrong for an unknown number of
    revisions — a sum can be checked and still hide a broken decomposition.
    """
    path = INTAKE / 'evidence' / 'article-like-census-and-groups.json'
    if not path.is_file():
        fail('evidence/article-like-census-and-groups.json: missing', errors)
        return
    data = json.loads(path.read_text(encoding='utf-8'))
    kinds = data.get('content_kind_counts') or {}
    m = re.search(r'`article` \*\*(\d+)\*\* \+ `series-article` \*\*(\d+)\*\* \+ `translation` \*\*(\d+)\*\*', report_text)
    if not m:
        fail('REPORT.md §1: article-like split not stated in the checked form', errors)
        return
    got = {'article': int(m.group(1)), 'series-article': int(m.group(2)), 'translation': int(m.group(3))}
    if got != kinds:
        fail(f'§1 split {got} disagrees with the census {kinds}', errors)
    if sum(got.values()) != data['total_article_like']:
        fail('§1 split does not add up to the article-like total', errors)


def check_census_numbers(report_text, errors):
    """The C4-08 row and the census JSON must state the same totals.

    The two once lived apart: the row said 223/156 and the shipped script said
    213/147 on byte-identical files. Two rules is a choice; two numbers in one
    package with no signpost is a defect.
    """
    path = INTAKE / 'evidence' / 'lang-of-parts-census.json'
    if not path.is_file():
        fail('evidence/lang-of-parts-census.json: missing', errors)
        return
    data = json.loads(path.read_text(encoding='utf-8'))
    mine = [ln for ln in report_text.splitlines() if '**9 маршрутов с греческим' in ln]
    if not mine:
        fail('REPORT.md: §12 C4-08 row missing', errors)
        return
    want = f'{data["total_runs"]} прогонов'
    if want not in mine[0] and f'{data["total_runs"]} прогона' not in mine[0]:
        fail(f'REPORT.md §12 C4-08 row does not state the census total {data["total_runs"]}', errors)
    if f'{data["total_untagged"]} без `lang`' not in mine[0]:
        fail(f'REPORT.md §12 C4-08 row does not state {data["total_untagged"]} untagged', errors)


def check_gate_softness_reverified(report_text, errors):
    """§13 numbers must be the re-measured ones, not an older memory of them.

    Proved: a naive recount of the same population gives 97 where the script
    gives 102, so the figure only means something together with the rule that
    produced it. The report therefore has to quote the numbers the script
    actually printed on `main`.
    """
    path = HERE / 'gate-softness.json'
    if not path.is_file():
        return
    main = (json.loads(path.read_text(encoding='utf-8'))
            .get('reverified_2026_12_02') or {}).get('main') or {}
    branch = (json.loads(path.read_text(encoding='utf-8'))
              .get('reverified_2026_12_02') or {}).get('branch') or {}
    m = re.search(r'<!--\s*softness:\s*main\s+(\d+)\s+dirs\s*/\s*(\d+)\s+strict\s*/\s*'
                  r'(\d+)\s+surfaces\s*;\s*branch\s+(\d+)\s*/\s*(\d+)\s*/\s*(\d+)\s*-->',
                  report_text)
    if not m:
        fail('REPORT.md §13: no machine-readable softness line '
             '(<!-- softness: main N dirs / N strict / N surfaces ; branch N / N / N -->)',
             errors)
        return
    got_main = {'intake_date_dirs': int(m.group(1)), 'strict_ok': int(m.group(2)),
                'anchor_surfaces': int(m.group(3))}
    got_branch = {'intake_date_dirs': int(m.group(4)), 'strict_ok': int(m.group(5)),
                  'anchor_surfaces': int(m.group(6))}
    for key, val in got_main.items():
        if main.get(key) is not None and main[key] != val:
            fail(f'REPORT.md §13: softness line says main {key}={val}, '
                 f'gate-softness.json says {main[key]}', errors)
    for key, val in got_branch.items():
        if branch.get(key) is not None and branch[key] != val:
            fail(f'REPORT.md §13: softness line says branch {key}={val}, '
                 f'gate-softness.json says {branch[key]}', errors)


def check_lang_row_pairs(report_text, errors):
    """The C4-08 row must quote the census it cites, pair by pair.

    Proved: the row carried the old rule's breakdown (119/119, 26/32 … = 156)
    next to a parenthetical admitting the new canon (147). Half an update is
    worse than none: the sum disagreed with the number in the same sentence.
    """
    path = HERE / 'lang-of-parts-census-16.json'
    if not path.is_file():
        fail('lang-of-parts-census-16.json: missing, so the C4-08 row cannot be checked '
             'against the census that covers all 16 routes', errors)
        return
    data = json.loads(path.read_text(encoding='utf-8'))
    rows = data.get('routes') or data.get('rows') or []
    pairs = [f'{r["untagged"]}/{r["runs"]}' for r in rows if r.get('untagged')]
    totals = (sum(r['untagged'] for r in rows), sum(r['runs'] for r in rows))
    line = next((ln for ln in report_text.splitlines()
                 if ln.startswith('| C4-08')), '')
    if not line:
        fail('REPORT.md: §12 row C4-08 not found', errors)
        return
    for pair in pairs:
        if f' {pair}' not in line:
            fail(f'C4-08 row does not quote the census pair {pair}', errors)
    for value in totals:
        if not has_number(line, value):
            fail(f'C4-08 row does not carry the census total {value}', errors)
    if not has_number(line, len(rows)):
        fail(f'C4-08 row does not say that the census covers {len(rows)} routes, so a '
             f'reader cannot tell "all routes" from "the ones that were measured"', errors)


def check_locator_recheck(records, errors):
    """Every verbatim product witness must have been re-located, not just written down."""
    path = INTAKE / 'evidence' / 'locator-recheck.json'
    if not path.is_file():
        fail('evidence/locator-recheck.json: missing (run recheck-locators.py)', errors)
        return
    data = json.loads(path.read_text(encoding='utf-8'))
    if data['failures']:
        fail(f'locator recheck has {len(data["failures"])} unresolved witness(es)', errors)
    expected = [r for r in records
                if 'verbatim' in (r.get('quoted_kind') or '')
                and r.get('file') not in ('n/a', None)
                and not str(r.get('file', '')).startswith('evidence/')]
    relocated = {x['id'] for x in data['records']}
    missing = sorted({r['id'] for r in expected} - relocated)
    if missing:
        fail(f'locator recheck does not cover {missing}', errors)
    for x in data['records']:
        if x['delta'] not in (None, 0):
            fail(f'{x["id"]}: recorded line {x["line_recorded"]} but found at {x["line_found"]}', errors)


def check_handoff_exists(errors):
    """The package must have an entry point, not only a report.

    Proved internally: every artefact was reproducible and gated, and a reviewer
    still had to guess where to start.
    """
    h = INTAKE / 'HANDOFF.md'
    if not h.is_file():
        fail('HANDOFF.md: missing (no entry point into the package)', errors)
        return
    text = h.read_text(encoding='utf-8')
    if 'verify-evidence.py' not in text:
        fail('HANDOFF.md: does not name the one command that proves the package', errors)


def check_handoff_matches_evidence(errors):
    """The entry point may not quote numbers the evidence has left behind.

    Proved: HANDOFF advertised "3930 paths, 15 files" and "three recounts" long
    after §15 moved to 3932/17/+2 and a fourth recount script landed. A reviewer
    starting from HANDOFF saw stale figures the report and JSON already
    contradicted, and no gate compared them.
    """
    handoff_path = INTAKE / 'HANDOFF.md'
    if not handoff_path.is_file():
        fail('HANDOFF.md: missing, so nothing can be compared against the evidence',
             errors)
        return
    h = handoff_path.read_text(encoding='utf-8')
    h_plain = h.replace('*', '')  # markdown emphasis must not hide a count
    drift_path = HERE / 'product-main-drift.json'
    if drift_path.is_file():
        drift = json.loads(drift_path.read_text(encoding='utf-8'))
        checkpoints = {k: v for k, v in drift.items()
                       if k.startswith('checkpoint') and isinstance(v, dict)}
        if checkpoints:
            # Order by an explicit sequence, not by the hex ref: "e52ae5a4" sorts
            # above "a82a656a" as a string, so a lexical max picked a checkpoint
            # that was two commits old and the gate compared against it.
            latest = max(checkpoints.values(),
                         key=lambda c: (c.get('sequence', 0), c.get('product_main', '')))
            tree = latest.get('tree') or {}
            blobs = tree.get('current_blobs')
            changed = tree.get('changed')
            added = tree.get('added')
            witness = latest.get('witness_files_changed')
            wf = latest.get('witness_files')
            m = re.search(r'<!--\s*drift:\s*ref\s+(\S+)\s+blobs\s+(\d+)\s+changed\s+'
                          r'(\d+)\s+added\s+(\d+)\s+witnesses\s+(\d+)/(\d+)\s*-->', h)
            if not m:
                fail('HANDOFF.md: no machine-readable drift line '
                     '(<!-- drift: ref ... blobs N changed N added N witnesses N/N -->)',
                     errors)
            else:
                ref, b, c, a, w, wt = m.groups()
                want = {'ref': latest.get('product_main', '')[:8], 'blobs': blobs,
                        'changed': changed, 'added': added,
                        'witness_changed': witness, 'witness_total': wf}
                got = {'ref': ref, 'blobs': int(b), 'changed': int(c), 'added': int(a),
                       'witness_changed': int(w), 'witness_total': int(wt)}
                for key in want:
                    if want[key] is None:
                        continue
                    if str(want[key]) != str(got[key]):
                        fail(f'HANDOFF.md: drift line says {key}={got[key]}, the '
                             f'latest checkpoint says {want[key]}', errors)
    pa_path = HERE / 'patch-applies.json'
    if pa_path.is_file():
        pa = json.loads(pa_path.read_text(encoding='utf-8'))
        mk = ((pa.get('rechecked_2026_12_02') or {}).get('markers') or {})
        total = mk.get('всего до')
        dead = mk.get('в мёртвом дубле остаётся')
        if total is not None:
            lines = [ln for ln in h.splitlines() if 'маркер' in ln]
            if not any(has_number(ln, total) for ln in lines):
                fail(f'HANDOFF.md: patch line does not state the real marker total '
                     f'({total}) — one marker\'s count was quoted as if it were the sum',
                     errors)
            if dead is not None and not any(has_number(ln, dead) for ln in lines):
                fail(f'HANDOFF.md: patch line does not say that {dead} markers remain '
                     f'in the dead duplicate', errors)
    sweep_path = HERE / 'product-locator-sweep.json'
    if not sweep_path.is_file():
        fail('product-locator-sweep.json: missing, so nothing proves the locators still '
             'resolve on the current product tree', errors)
    else:
        sw = json.loads(sweep_path.read_text(encoding='utf-8'))
        if sw.get('rows_ok') != sw.get('rows') or sw.get('missing'):
            fail(f'product-locator-sweep.json: {sw.get("rows_ok")}/{sw.get("rows")} rows '
                 f'resolve, missing {sw.get("missing")}', errors)
        drift_path = HERE / 'product-main-drift.json'
        if drift_path.is_file():
            drift = json.loads(drift_path.read_text(encoding='utf-8'))
            cps = [v for k, v in drift.items()
                   if k.startswith('checkpoint_') and isinstance(v, dict)]
            latest = max(cps, key=lambda c: c.get('sequence', 0))
            ref = latest.get('to') or latest.get('ref')
            if ref and sw.get('product_main') and not ref.startswith(sw['product_main']):
                fail(f'product-locator-sweep.json is for {sw["product_main"]}, '
                     f'but the newest drift checkpoint is {ref[:8]}', errors)

    c16_path = HERE / 'lang-of-parts-census-16.json'
    old_path = HERE / 'lang-of-parts-census.json'
    if not c16_path.is_file():
        fail('lang-of-parts-census-16.json: missing, so nothing shows that the language '
             'census covers all 16 routes rather than the nine it was measured on', errors)
    else:
        c16 = json.loads(c16_path.read_text(encoding='utf-8'))
        g16 = json.loads((HERE / 'article-like-census-and-groups.json').read_text(encoding='utf-8'))
        want = sum(1 for r in g16['routes'] if r.get('group') == 4)
        if len(c16.get('routes') or []) != want or c16.get('missing'):
            fail(f'lang-of-parts-census-16.json covers {len(c16.get("routes") or [])} '
                 f'routes of {want}, missing {c16.get("missing")}', errors)
        if old_path.is_file():
            old = json.loads(old_path.read_text(encoding='utf-8'))
            if old.get('total_untagged') != c16.get('total_untagged'):
                fail(f'language census disagrees with itself: 9 routes say '
                     f'{old.get("total_untagged")} untagged, 16 routes say '
                     f'{c16.get("total_untagged")}', errors)
    rc_path = HERE / 'route-coverage.json'
    if not rc_path.is_file():
        fail('route-coverage.json: missing, so nothing shows that every group-4 route '
             'was examined at all', errors)
    else:
        rc = json.loads(rc_path.read_text(encoding='utf-8'))
        if rc.get('blind_spots'):
            fail(f'route-coverage.json: routes with no examination evidence: '
                 f'{sorted(rc["blind_spots"])}', errors)

    fp_path = HERE / 'line-fingerprints.json'
    if not fp_path.is_file():
        fail('line-fingerprints.json: missing, so nothing shows whether the drift touched '
             'the very lines the table cites', errors)
    else:
        fp = json.loads(fp_path.read_text(encoding='utf-8'))
        if (fp.get('cited_lines') or 0) < 20:
            fail(f'line-fingerprints.json: only {fp.get("cited_lines")} cited lines '
                 f'fingerprinted, the table cites more', errors)
        drift_path = HERE / 'product-main-drift.json'
        if drift_path.is_file():
            drift = json.loads(drift_path.read_text(encoding='utf-8'))
            cps = [v for k, v in drift.items()
                   if k.startswith('checkpoint_') and isinstance(v, dict)]
            latest = max(cps, key=lambda c: c.get('sequence', 0))
            want = latest.get('product_main', '')
            if want and fp.get('product_main') and not want.startswith(fp['product_main']):
                fail(f'line-fingerprints.json is for {fp["product_main"]}, but the newest '
                     f'drift checkpoint is {want[:8]}', errors)
        if fp.get('product_main') and 'previous_ref_of_drift' not in fp:
            fail('line-fingerprints.json has no previous_ref_of_drift: a re-run on the same '
                 'ref would wipe the drift result it is supposed to carry', errors)
        changed = (fp.get('changed_vs_previous_ref')
                   if fp.get('previous_ref_of_drift') else fp.get('changed_since_previous')) or []
        report_text = (INTAKE / 'REPORT.md').read_text(encoding='utf-8')
        m = re.search(r'<!--\s*lines-changed:\s*(\d+)\s*-->', report_text)
        if m is None:
            fail('REPORT.md: no <!-- lines-changed: N --> marker, so the number of cited '
                 'lines that moved is stated nowhere', errors)
        elif int(m.group(1)) != len(changed):
            fail(f'REPORT.md says {m.group(1)} cited lines changed, the fingerprints say '
                 f'{len(changed)}', errors)

    cm_path = HERE / 'claim-markers.json'
    if not cm_path.is_file():
        fail('claim-markers.json: missing, so the rows without line numbers have no '
             'product-side check at all', errors)
    else:
        cm = json.loads(cm_path.read_text(encoding='utf-8'))
        if not cm.get('all_found'):
            bad = [c['id'] for c in cm.get('rows', [])
                   if any(m.get('count', 0) <= 0 for m in c.get('markers', []))]
            fail(f'claim-markers.json: markers of {bad} are no longer found in the '
                 f'product, so the row now says something untrue', errors)
        fp_path = HERE / 'line-fingerprints.json'
        if fp_path.is_file():
            fp = json.loads(fp_path.read_text(encoding='utf-8'))
            table_ids = {x['id'] for x in json.loads(
                (HERE / 'admission-table.json').read_text(encoding='utf-8'))['rows']}
            no_lines = {r['id'] for r in fp.get('rows', [])
                        if not r.get('cited_lines') and r['id'] in table_ids}
            covered = {c['id'] for c in cm.get('rows', [])}
            gap = sorted(no_lines - covered)
            if gap:
                fail(f'claim-markers.json does not cover the rows that have no line '
                     f'numbers: {gap}', errors)

    bp_path = HERE / 'branch-position.json'
    if not bp_path.is_file():
        fail('branch-position.json: missing, so "ahead / behind" is quoted from memory '
             'again', errors)
    else:
        bp = json.loads(bp_path.read_text(encoding='utf-8'))
        for label, text in (('HANDOFF.md', h), ('REPORT.md',
                                                (INTAKE / 'REPORT.md').read_text(encoding='utf-8'))):
            line = next((ln for ln in text.splitlines() if 'ahead / behind' in ln), '')
            if not line:
                fail(f'{label}: no "ahead / behind" line at all', errors)
                continue
            if not (has_number(line, bp.get('ahead')) and has_number(line, bp.get('behind'))):
                fail(f'{label}: ahead / behind disagrees with branch-position.json '
                     f"({bp.get('ahead')} / {bp.get('behind')})", errors)

    am_path = HERE / 'author-meta-census.json'
    if not am_path.is_file():
        fail('author-meta-census.json: missing, so the C4-13 count is quoted from an older, '
             'narrower grep', errors)
    else:
        am = json.loads(am_path.read_text(encoding='utf-8'))
        rows_tbl = json.loads((HERE / 'admission-table.json').read_text(encoding='utf-8'))['rows']
        row = next((x for x in rows_tbl if x['id'] == 'C4-13'), None)
        if am.get('dead_layouts') is None:
            fail('author-meta-census.json: no `dead_layouts` field, so a template that no '
                 'page imports is counted as a surface the reader sees', errors)
        if row is None:
            fail('admission table has no C4-13 row', errors)
        else:
            # The row also mentions the old, wrong count in its history note, so the gate
            # reads the emphasised headline number instead of "any number on the line".
            m = re.search(r'\*\*(\d+) файл', row.get('what', ''))
            if m is None:
                fail('C4-13 row states no file count at all', errors)
            elif int(m.group(1)) != am.get('files_without_role'):
                fail(f"C4-13 row claims {m.group(1)} files without a role, the census says "
                     f"{am.get('files_without_role')}", errors)
        rep = (INTAKE / 'REPORT.md').read_text(encoding='utf-8')
        sect = rep[rep.find('### 14.12'):rep.find('### 14.11')]
        for value in (am.get('occurrences'), am.get('files_without_role')):
            if not has_number(sect, value):
                fail(f'REPORT.md §14.12 does not carry the author-meta census number '
                     f'{value}', errors)

    mw_path = HERE / 'marker-widening.json'
    if not mw_path.is_file():
        fail('marker-widening.json: missing, so the marker set C4-01 relies on has never '
             'been tested for completeness', errors)
    else:
        mw = json.loads(mw_path.read_text(encoding='utf-8'))
        if len(mw.get('patterns') or []) < 10:
            fail(f'marker-widening.json tried only {len(mw.get("patterns") or [])} '
                 f'patterns, so the net was barely wider than the markers themselves', errors)
        pa_path = HERE / 'patch-applies.json'
        if pa_path.is_file():
            mk = ((json.loads(pa_path.read_text(encoding='utf-8'))
                   .get('rechecked_2026_12_02') or {}).get('markers') or {})
            if mw.get('markers_in_live_files') != mk.get('всего до'):
                fail(f"marker-widening.json says {mw.get('markers_in_live_files')} live "
                     f"markers, patch-applies.json says {mk.get('всего до')}", errors)
        rep = (INTAKE / 'REPORT.md').read_text(encoding='utf-8')
        if 'marker-widening.json' not in rep:
            fail('REPORT.md never mentions marker-widening.json, so the wider search is '
                 'invisible to the reader', errors)

    ff_path = HERE / 'file-fingerprints.json'
    if not ff_path.is_file():
        fail('file-fingerprints.json: missing, so a drift that touches a cited file goes '
             'unnoticed — which is exactly what happened at e709e02', errors)
    else:
        ff = json.loads(ff_path.read_text(encoding='utf-8'))
        if (ff.get('cited_files') or 0) < 100:
            fail(f'file-fingerprints.json covers only {ff.get("cited_files")} cited files', errors)
        drift_path = HERE / 'product-main-drift.json'
        if drift_path.is_file():
            drift = json.loads(drift_path.read_text(encoding='utf-8'))
            cps = [v for k, v in drift.items()
                   if k.startswith('checkpoint_') and isinstance(v, dict)]
            latest = max(cps, key=lambda c: c.get('sequence', 0))
            want = latest.get('product_main', '')
            if want and ff.get('product_ref') and not want.startswith(ff['product_ref']):
                fail(f'file-fingerprints.json is for {ff["product_ref"]}, the newest drift '
                     f'checkpoint is {want[:8]}', errors)
            hit = latest.get('witness_files_changed')
            drift_hit = ff.get('changed_vs_previous_ref')
            if drift_hit is None:
                drift_hit = ff.get('changed_since_previous') or []
            if hit is not None and hit != len(drift_hit):
                fail(f'newest checkpoint says {hit} cited files were hit by the drift, the '
                     f'fingerprints say {len(ff.get("changed_since_previous") or [])}', errors)

    ff2_path = HERE / 'file-fingerprints.json'
    drift2_path = HERE / 'product-main-drift.json'
    if ff2_path.is_file() and drift2_path.is_file():
        ff2 = json.loads(ff2_path.read_text(encoding='utf-8'))
        witness = {f['file'] for f in ff2.get('files', [])}
        drift2 = json.loads(drift2_path.read_text(encoding='utf-8'))
        for name, cp in sorted(drift2.items()):
            if not name.startswith('checkpoint_') or not isinstance(cp, dict):
                continue
            hit = [p for p in (cp.get('changed_paths') or []) if p in witness]
            if cp.get('witness_files') != len(witness):
                fail(f'{name}: witness_files is {cp.get("witness_files")}, the witness set '
                     f'has {len(witness)} files — the checkpoints count against different '
                     f'denominators', errors)
            if cp.get('witness_files_changed') != len(hit):
                fail(f'{name}: witness_files_changed is {cp.get("witness_files_changed")}, '
                     f'recounting the intersection gives {len(hit)} ({hit})', errors)

    ds_path = HERE / 'dead-sources.json'
    if not ds_path.is_file():
        fail('dead-sources.json: missing, so unused sources are back to being "two files '
             'I happened to notice"', errors)
    else:
        ds = json.loads(ds_path.read_text(encoding='utf-8'))
        if ds.get('dynamic_routes'):
            fail(f"dead-sources.json was measured on a tree with dynamic routes "
                 f"{ds['dynamic_routes'][:2]}, where 'no import' does not mean 'not rendered'",
                 errors)
        row = next((x for x in json.loads((HERE / 'admission-table.json')
                                          .read_text(encoding='utf-8'))['rows']
                    if x['id'] == 'C4-22'), None)
        if row is None:
            fail('admission table has no C4-22 row', errors)
        elif not (has_number(row.get('what', ''), ds.get('dead_mdx_count'))
                  and has_number(row.get('what', ''), ds.get('dead_components_count'))):
            fail(f"C4-22 row does not state the real dead-source counts "
                 f"({ds.get('dead_mdx_count')} mdx, {ds.get('dead_components_count')} astro)",
                 errors)

    ds2_path = HERE / 'dead-sources.json'
    if ds2_path.is_file():
        ds = json.loads(ds2_path.read_text(encoding='utf-8'))
        dead = {c['file'] for c in ds.get('dead_components') or []}
        dead |= {c['file'] for c in ds.get('dead_mdx') or []}
        acknowledged = set()
        for name in ('lang-of-parts-census-16.json', 'author-meta-census.json'):
            path = HERE / name
            if not path.is_file():
                continue
            data = json.loads(path.read_text(encoding='utf-8'))
            files = [r.get('file') for r in
                     (data.get('routes') or data.get('rows') or []) if r.get('file')]
            hit = [f for f in files if f in dead]
            if name == 'author-meta-census.json':
                acknowledged |= set(data.get('dead_layouts') or [])
                hit = [f for f in hit if f not in acknowledged]
            if hit:
                fail(f'{name} measures files that no page renders: {hit} — the numbers then '
                     f'describe text no reader sees', errors)

    prop_md = INTAKE / 'proposals' / 'master-row-text.md'
    master_path = INTAKE.parents[2] / 'verified' / 'MASTER_BUG_MATRIX.md'
    if prop_md.is_file():
        prop_text = prop_md.read_text(encoding='utf-8')
        for i, ln in enumerate(prop_text.splitlines(), 1):
            if ln.startswith('| C4-') and '…' in ln:
                fail(f'master-row-text.md:{i}: locator or quote is abbreviated with an '
                     f'ellipsis, so MASTER cannot resolve it: {ln[:90]}', errors)
        actions = {}
        prop_json = INTAKE / 'proposals' / 'master-rows.json'
        if prop_json.is_file():
            data = json.loads(prop_json.read_text(encoding='utf-8'))
            actions = {r['id']: r.get('action') for r in (data.get('rows') or data)}
        if master_path.is_file():
            master = master_path.read_text(encoding='utf-8')
            for ln in prop_text.splitlines():
                if not ln.startswith('| C4-'):
                    continue
                cells = [c.strip() for c in ln.strip('|').split('|')]
                if len(cells) < 2:
                    continue
                target = cells[1].strip('`')
                if not target or target in {'—', '-'}:
                    continue
                if actions.get(cells[0]) == 'new':
                    # для новой строки вторая колонка — предлагаемое имя, а не цель
                    continue
                if '-' not in target and target.isupper():
                    # HOLD / PARKED / RETRACTED — состояние строки, а не цель в MASTER
                    continue
                if target not in master:
                    fail(f'master-row-text.md: row {cells[0]} extends `{target}`, which is '
                         f'not a row in MASTER', errors)

    rtd_path = HERE / 'reading-time-derivation.json'
    if not rtd_path.is_file():
        fail('reading-time-derivation.json: missing, so C4-07 is back to "HOLD, no standard" '
             'without anyone checking whether a standard is claimed', errors)
    else:
        rtd = json.loads(rtd_path.read_text(encoding='utf-8'))
        claim = rtd.get('claim_in_product') or {}
        if not claim.get('file') or not claim.get('line'):
            fail('reading-time-derivation.json does not say where the derivation claim lives',
                 errors)
        rt = json.loads((HERE / 'reading-time-census.json').read_text(encoding='utf-8'))
        if rtd.get('measured', {}).get('spread') != rt.get('spread'):
            fail(f"reading-time-derivation.json quotes spread {rtd.get('measured', {}).get('spread')}, "
                 f"the census measured {rt.get('spread')}", errors)

    cb_path = HERE / 'claim-basis.json'
    if not cb_path.is_file():
        fail('claim-basis.json: missing, so nothing says which rows rest on the product\'s own '
             'promise and which on an outside norm', errors)
    else:
        cb = json.loads(cb_path.read_text(encoding='utf-8'))
        table_ids = [x['id'] for x in json.loads(
            (HERE / 'admission-table.json').read_text(encoding='utf-8'))['rows']]
        got = {r['id']: r.get('basis') for r in cb.get('rows') or []}
        missing = [i for i in table_ids if i not in got]
        if missing:
            fail(f'claim-basis.json does not classify rows {missing}', errors)
        unknown = [i for i, b in got.items() if b not in (cb.get('basis_kinds') or [])]
        if unknown:
            fail(f'claim-basis.json uses undeclared basis kinds for {unknown}', errors)

    opl_path = HERE / 'own-promise-ledger.json'
    if not opl_path.is_file():
        fail('own-promise-ledger.json: missing, so "the owner can just strike the promise" is '
             'an opinion, not a quote with a line number', errors)
    else:
        opl = json.loads(opl_path.read_text(encoding='utf-8'))
        promised = sorted(i for i, b in
                          ((r['id'], r.get('basis')) for r in cb.get('rows') or [])
                          if b == 'собственное обещание продукта')
        covered = sorted(i for p_ in opl.get('promises') or [] for i in p_.get('rows') or [])
        if promised != covered:
            fail(f'own-promise-ledger.json covers {covered}, claim-basis calls {promised} '
                 f'the product\'s own promises', errors)
        for p_ in opl.get('promises') or []:
            if not p_.get('file') or not p_.get('lines') or not p_.get('quoted'):
                fail(f"own-promise-ledger.json row {p_.get('rows')} has no file/lines/quote", errors)

    lss_path = HERE / 'lang-script-split.json'
    if not lss_path.is_file():
        fail('lang-script-split.json: missing, so C4-08 is again "147 somewhere" instead of '
             '"138 in two files"', errors)
    else:
        lss = json.loads(lss_path.read_text(encoding='utf-8'))
        census16 = json.loads((HERE / 'lang-of-parts-census-16.json').read_text(encoding='utf-8'))
        tot = lss.get('totals') or {}
        if tot.get('untagged') != census16.get('total_untagged'):
            fail(f"lang-script-split.json totals {tot.get('untagged')} untagged, "
                 f"the census measured {census16.get('total_untagged')}", errors)
        if (tot.get('untagged_greek', 0) + tot.get('untagged_hebrew', 0)) != tot.get('untagged'):
            fail('lang-script-split.json greek+hebrew does not add up to its own untagged total',
                 errors)
        if lss.get('disagreements_with_census'):
            fail(f"lang-script-split.json disagrees with the census: "
                 f"{lss['disagreements_with_census']}", errors)

    repro = (HERE / 'reproduce.py').read_text(encoding='utf-8')
    call_at = repro.find('if check_clone_is_complete(root, ref):')
    loop_at = repro.find('for args, note in steps')
    if call_at < 0:
        fail('reproduce.py lost its completeness check: on a sparse clone the censuses will '
             'quietly count fewer files and the difference will look like product drift', errors)
    elif loop_at >= 0 and call_at > loop_at:
        fail('reproduce.py checks clone completeness after the censuses, which is too late',
             errors)

    lfc_path = HERE / 'lang-fix-cost.json'
    if not lfc_path.is_file():
        fail('lang-fix-cost.json: missing, so the price of C4-08 is again quoted as "147 edits"',
             errors)
    else:
        lfc = json.loads(lfc_path.read_text(encoding='utf-8'))
        census16 = json.loads((HERE / 'lang-of-parts-census-16.json').read_text(encoding='utf-8'))
        tot = lfc.get('totals') or {}
        two = lfc.get('two_kinds_of_fix') or {}
        if tot.get('untagged_runs') != census16.get('total_untagged'):
            fail(f"lang-fix-cost.json counts {tot.get('untagged_runs')} runs, the census "
                 f"measured {census16.get('total_untagged')}", errors)
        if (tot.get('runs_inside_elements', 0) + tot.get('runs_outside_any_element', 0)) \
                != tot.get('untagged_runs'):
            fail('lang-fix-cost.json: runs inside and outside elements do not add up to the '
                 'runs — some run has no home', errors)
        if two.get('attribute_insertions', 0) > tot.get('runs_inside_elements', 0):
            fail('lang-fix-cost.json: more attribute insertions than runs inside elements',
                 errors)
        if lfc.get('mismatches_with_census'):
            fail(f"lang-fix-cost.json disagrees with the census: {lfc['mismatches_with_census']}",
                 errors)

    lau_path = HERE / 'lang-attribute-usage.json'
    if not lau_path.is_file():
        fail('lang-attribute-usage.json: missing, so the lang advice can drift away from the '
             'value the project actually uses', errors)
    else:
        lau = json.loads(lau_path.read_text(encoding='utf-8'))
        counts = lau.get('counts') or {}
        convention = lau.get('greek_convention')
        if counts.get(convention, 0) < max(counts.get('el', 0), counts.get('grc', 0)):
            fail(f'lang-attribute-usage.json calls {convention} the Greek convention, but the '
                 f'counts say otherwise: {counts}', errors)
        table = json.loads((HERE / 'admission-table.json').read_text(encoding='utf-8'))
        for row in table['rows']:
            if row['id'] != 'C4-08':
                continue
            mentioned = set(re.findall(r'lang="([A-Za-z-]+)"', json.dumps(row, ensure_ascii=False)))
            if mentioned and convention not in mentioned:
                fail(f'C4-08 tells the owner to use {sorted(mentioned)}, while the project '
                     f'uses lang="{convention}" in {counts.get(convention)} places', errors)
            if 'grc' in mentioned and convention != 'grc':
                fail('C4-08 recommends lang="grc" but the project has no grc at all', errors)

    ulc_path = HERE / 'url-layer-cost.json'
    if not ulc_path.is_file():
        fail('url-layer-cost.json: missing, so the parked C4-15 decision has no price attached',
             errors)
    else:
        ulc = json.loads(ulc_path.read_text(encoding='utf-8'))
        tot = ulc.get('totals') or {}
        recomputed = sum((v_ or {}).get('occurrences', 0)
                         for v_ in (ulc.get('per_slug') or {}).values())
        if recomputed != tot.get('occurrences'):
            fail(f"url-layer-cost.json totals say {tot.get('occurrences')} occurrences, "
                 f"its own per-slug rows add up to {recomputed}", errors)
        files_sum = sum(len({h['file'] for h in (v_ or {}).get('heaviest', [])})
                        for v_ in (ulc.get('per_slug') or {}).values())
        if files_sum > tot.get('files', 0):
            fail('url-layer-cost.json: more files in the heaviest lists than in the total',
                 errors)

    rnp_path = HERE / 'reader-notes-patch.json'
    if not rnp_path.is_file():
        fail('reader-notes-patch.json: missing, so patches/reader-notes.patch ships unchecked',
             errors)
    else:
        rnp = json.loads(rnp_path.read_text(encoding='utf-8'))
        if not rnp.get('applies_clean'):
            fail('reader-notes-patch.json: the patch does not apply to the recorded ref',
                 errors)
        if rnp.get('strings_still_present'):
            fail(f"reader-notes-patch.json: strings still in the text after the patch: "
                 f"{rnp['strings_still_present']}", errors)
        if rnp.get('lines_changed') != 2 or not rnp.get('same_line_count'):
            fail(f"reader-notes-patch.json says {rnp.get('lines_changed')} lines changed; the "
                 f"patch promises exactly two and must not change the line count", errors)
        if not (HERE.parent / 'patches' / 'reader-notes.patch').is_file():
            fail('patches/reader-notes.patch is referenced but missing', errors)

    dss_path = HERE / 'dead-source-spotcheck.json'
    if not dss_path.is_file():
        fail('dead-source-spotcheck.json: missing, so "120 dead sources" is only a script '
             'output and nobody checked it by hand', errors)
    else:
        dss = json.loads(dss_path.read_text(encoding='utf-8'))
        ds = json.loads((HERE / 'dead-sources.json').read_text(encoding='utf-8'))
        known = {d['file'] for d in (ds.get('dead_components') or [])}
        outside = [r['file'] for r in dss.get('rows') or [] if r['file'] not in known]
        if outside:
            fail(f'dead-source-spotcheck.json checks files that are not on the dead list: '
                 f'{outside}', errors)
        if dss.get('failures'):
            fail(f"dead-source-spotcheck.json found reachable files: {dss['failures']}", errors)
        if len(dss.get('rows') or []) < 5:
            fail('dead-source-spotcheck.json checks fewer than five files', errors)

    files_in_package = sorted(p for p in INTAKE.rglob('*') if p.is_file()
                              and '__pycache__' not in p.parts)
    stated = None
    import re as _re
    for line in h.splitlines():
        if 'файлов в пакете' in line:
            m = _re.search('[*][*]([0-9]+)[*][*]', line)
            if m:
                stated = int(m.group(1))
    if stated is not None and stated != len(files_in_package):
        fail(f'HANDOFF.md: says {stated} files in the package, but the package '
             f'has {len(files_in_package)}', errors)
    scripts = sorted(HERE.glob('recount-*.py'))
    words = {1: 'одна', 2: 'две', 3: 'три', 4: 'четыре', 5: 'пять'}
    if len(scripts) in words:
        claim = words[len(scripts)]
        if f'{claim} переписи' not in h_plain:
            fail(f'HANDOFF.md: nothing matches "{claim} переписи" while '
                 f'{len(scripts)} recount scripts exist', errors)


def check_row_locators_resolvable(table_rows, errors):
    """Every file named by an admission row must resolve somewhere checkable.

    Proved: two rows pointed at files no gate had ever looked at —
    GillPart4HeaderHero.astro (a product file outside the 31 re-located
    witnesses) and WORK_QUEUE.md (a file of this repository, cited as if it
    lived in the product). A locator nobody can resolve is a locator nobody
    has checked.
    """
    import re as _re
    names = set()
    for path in (HERE / 'locator-recheck.json',):
        if path.is_file():
            for rec in json.loads(path.read_text(encoding='utf-8')).get('records', []):
                f = rec.get('file') or ''
                if f and f != 'n/a':
                    names.add(f)
    jsonl = HERE / 'scripture-and-copy-findings.jsonl'
    if jsonl.is_file():
        for line in jsonl.read_text(encoding='utf-8').splitlines():
            if line.strip():
                f = json.loads(line).get('file') or ''
                if f and f != 'n/a':
                    names.add(f)
    verified = {}
    vr = HERE / 'row-locator-verification.json'
    if vr.is_file():
        for row in json.loads(vr.read_text(encoding='utf-8')).get('rows', []):
            verified[row.get('file', '')] = row
            verified[pathlib.Path(row.get('file', '')).name] = row
    line_checked = set()
    lv = HERE / 'row-line-verification.json'
    if lv.is_file():
        for row in json.loads(lv.read_text(encoding='utf-8')).get('rows', []):
            line_checked.add((row.get('id'), pathlib.Path(row.get('file', '')).name))
    repo_root = INTAKE.parents[4] if len(INTAKE.parents) > 4 else None
    pat = _re.compile(r'[\w./-]+\.(?:astro|mdx|tsx|ts|mjs|json|js|md)(?![\w])')
    for row in table_rows:
        loc = row.get('locator', '')
        if '\u2026' in loc or '...' in loc:
            fail(f'{row["id"]}: locator is abbreviated ({loc[:50]}…) — an ellipsis '
                 f'is not a locator: it hides the file name from every check',
                 errors)
        for cited in pat.findall(loc):
            base = pathlib.Path(cited).name
            if base in {pathlib.Path(n).name for n in names} or cited in verified or base in verified:
                continue
            if repo_root and (repo_root / cited).is_file():
                continue
            fail(f'{row["id"]}: locator cites {cited}, which is neither a re-located '
                 f'witness, nor a file of this repo, nor recorded in '
                 f'row-locator-verification.json', errors)
        for m in _re.finditer(r'([\w.-]+\.(?:astro|ts|mdx)):((?:\d+,?)+)', row.get('locator', '')):
            name = pathlib.Path(m.group(1)).name
            if (row['id'], name) not in line_checked:
                fail(f'{row["id"]}: numerical locator {name}:{m.group(2)} is not '
                     f're-read in row-line-verification.json — a line number nobody '
                     f'opened is a line number nobody checked', errors)


CORRECTION_CLASSES = ('числа', 'поиск и локаторы', 'документы и патчи',
                      'гейты и мутации', 'среда')


def check_gates_index(errors):
    """The gate index must describe the code that is actually running.

    Sixteen check functions produce 141 possible failures; nobody reads 1100 lines to learn
    that. `evidence/GATES.md` is generated from this file, and a generated index that is not
    re-checked rots into reassurance: it keeps listing a gate that was deleted and stays silent
    about a new one.
    """
    import ast as _ast
    source = (HERE / 'verify-evidence.py').read_text(encoding='utf-8')
    functions = [n.name for n in _ast.parse(source).body
                 if isinstance(n, _ast.FunctionDef) and n.name.startswith('check_')]
    index_path = HERE / 'gates-index.json'
    if not index_path.is_file():
        fail('gates-index.json: missing, so GATES.md is a document nobody regenerates', errors)
        return
    index = json.loads(index_path.read_text(encoding='utf-8'))
    if index.get('gates') != len(functions):
        fail(f"gates-index.json lists {index.get('gates')} gates, the file defines "
             f"{len(functions)} — the index is stale", errors)
    md_path = HERE / 'GATES.md'
    if not md_path.is_file():
        fail('GATES.md: missing, so the gate set has no readable index', errors)
        return
    md = md_path.read_text(encoding='utf-8')
    missing = [f for f in functions if f'`{f}`' not in md]
    if missing:
        fail(f'GATES.md does not describe {missing}', errors)


def check_corrections_log(report_text, errors):
    """The self-correction log must exist and stay behind the current revision.

    Proved: twenty corrections accumulated inside the report and the revision
    history, where a reviewer had to assemble them by hand. A log that can name
    a revision the report has not reached is a log nobody re-read.
    """
    path = INTAKE / 'CORRECTIONS.md'
    if not path.is_file():
        fail('CORRECTIONS.md: missing (the package claims corrections but '
             'does not list them)', errors)
        return
    text = path.read_text(encoding='utf-8')
    rows = [ln for ln in text.splitlines()
            if ln.startswith('| ') and ln.count('|') >= 6 and not ln.startswith('| №')]
    if len(rows) < 15:
        fail(f'CORRECTIONS.md: only {len(rows)} entries — the log shrank', errors)
    current = re.search(r'\| ревизия \| \*\*(\d+)\*\*', report_text)
    if current:
        limit = int(current.group(1))
        for row in rows:
            cells = [c.strip() for c in row.strip('|').split('|')]
            if len(cells) < 3 or not cells[2].isdigit():
                continue
            if int(cells[2]) > limit:
                fail(f'CORRECTIONS.md: entry claims revision {cells[2]}, '
                     f'report is at {limit}', errors)
            klass = cells[-1].strip() if len(cells) >= 6 else ''
            if klass not in CORRECTION_CLASSES:
                fail(f'CORRECTIONS.md: entry {cells[0]} has no class (got {klass!r}); without '
                     f'classes the log is one undifferentiated stream and nobody reads it',
                     errors)


def check_report_section_order(report_text, errors):
    """Top-level sections must read in numeric order.

    Sections appended over eleven revisions drifted out of order: §16 ended up
    before §11 and §12.1 after §15. Nobody reads a package front to back to
    notice that.
    """
    titles = re.findall(r'(?m)^## (.+)$', report_text)
    nums = [int(m.group(1)) for t in titles if (m := re.match(r'(\d+)\.', t))]
    if nums != sorted(nums):
        fail(f'REPORT.md sections out of order: {titles}', errors)
    if '### 12.1' in report_text:
        body = report_text.split('\n## 12.')[1].split('\n## 13.')[0]
        if '### 12.1' not in body:
            fail('REPORT.md: §12.1 is not inside §12', errors)


def check_report_121_matches_table(report_text, table_rows, errors):
    """The §12.1 table claims to be a duplicate of the json closure text.

    A duplicate that is not checked becomes a second, older truth: C4-12 had
    already drifted by the time this guard was written.
    """
    if '## 12.1' not in report_text:
        fail('REPORT.md: §12.1 closure table missing', errors)
        return
    section = report_text.split('## 12.1')[1].split('## 12.2')[0]
    stated = dict(re.findall(r'(?m)^\| (C4-\d{2}[a-z]?) \| (.+?) \|$', section))
    for row in table_rows:
        want, got = row['closure'].strip(), stated.get(row['id'], '').strip()
        if want != got:
            fail(f'§12.1 disagrees with admission-table.json for {row["id"]}: {got!r} != {want!r}', errors)


def check_report_locators_match_table(report_text, table_rows, errors):
    """§12 must carry the same locator the machine table carries.

    Proved: C4-01 was corrected from line 8 to line 47 in the json, and §12 kept
    pointing at line 8 for a whole revision — two truths about one row, and the
    reader trusts the prose. C4-15 had the same shape, quoting a product-less
    file without saying where it really lives.
    """
    for row in table_rows:
        loc = (row.get('locator') or '').strip()
        if loc and loc not in report_text:
            fail(f'REPORT.md: §12 does not carry the locator of {row["id"]} '
                 f'({loc[:60]}...) — prose and admission-table.json disagree',
                 errors)


def check_proposal_coverage(table_rows, errors):
    """Every admission row must appear in the MASTER row-text proposal.

    The proposal file is what an integrator copies; a row missing from it is a row
    that silently will not be admitted.
    """
    proposal = INTAKE / 'proposals' / 'master-row-text.md'
    if not proposal.is_file():
        fail('proposals/master-row-text.md: missing', errors)
        return
    text = proposal.read_text(encoding='utf-8')
    missing = [row['id'] for row in table_rows if row['id'] not in text]
    if missing:
        fail(f'proposal does not cover {missing}', errors)
    built = INTAKE / 'proposals' / 'master-rows.json'
    if not built.is_file():
        fail('proposals/master-rows.json: missing (run build-master-proposals.py)', errors)
        return
    check = subprocess.run([sys.executable, str(INTAKE / 'evidence' / 'build-master-proposals.py'), '--check'],
                           capture_output=True, text=True)
    if check.returncode != 0:
        fail('proposals/master-rows.json is stale against master-row-text.md', errors)
    payload = json.loads(built.read_text(encoding='utf-8'))
    covered = {r['id'] for r in payload['rows']} | {r['id'] for r in payload['no_row']}
    if covered != {row['id'] for row in table_rows}:
        fail(f'proposal JSON covers {sorted(covered)} not the admission rows', errors)


def main() -> int:
    errors = []

    for path in sorted(HERE.glob('*.json')):
        try:
            json.loads(path.read_text(encoding='utf-8'))
        except json.JSONDecodeError as exc:
            fail(f'{path.name}: not valid JSON ({exc})', errors)

    records = []
    if not JSONL.is_file():
        fail('scripture-and-copy-findings.jsonl: missing', errors)
    else:
        for lineno, line in enumerate(
            JSONL.read_text(encoding='utf-8').splitlines(), 1
        ):
            if not line.strip():
                continue
            try:
                record = json.loads(line)
            except json.JSONDecodeError as exc:
                fail(f'jsonl line {lineno}: not valid JSON ({exc})', errors)
                continue
            missing = REQUIRED_JSONL_KEYS - set(record)
            if missing:
                fail(f'jsonl line {lineno}: missing keys {sorted(missing)}', errors)
            records.append(record)
        ids = [r.get('id') for r in records]
        if len(ids) != len(set(ids)):
            dupes = sorted({i for i in ids if ids.count(i) > 1})
            fail(f'jsonl: duplicate ids {dupes}', errors)

    report_text = REPORT.read_text(encoding='utf-8') if REPORT.is_file() else ''
    table_rows = []
    if ADMISSION.is_file():
        table_rows = json.loads(ADMISSION.read_text(encoding='utf-8')).get('rows', [])
    table_ids = {row['id'] for row in table_rows}
    section = report_text.split('## 12.', 1)[1] if '## 12.' in report_text else ''
    report_ids = set(ID_IN_TABLE.findall(section))
    if table_ids != report_ids:
        fail(
            'admission table and §12 disagree: '
            f'json-only {sorted(table_ids - report_ids)}, '
            f'report-only {sorted(report_ids - table_ids)}',
            errors,
        )

    check_jsonl_against_table(table_rows, records, errors)
    check_handoff_exists(errors)
    check_handoff_matches_evidence(errors)
    check_gate_softness_reverified(report_text, errors)
    check_row_locators_resolvable(table_rows, errors)
    check_locator_recheck(records, errors)
    check_lang_row_pairs(report_text, errors)
    check_census_numbers(report_text, errors)
    check_article_like_split(report_text, errors)
    check_no_orphan_files(errors)
    check_report_section_order(report_text, errors)
    check_corrections_log(report_text, errors)
    check_report_121_matches_table(report_text, table_rows, errors)
    check_proposal_coverage(table_rows, errors)
    check_report_locators_match_table(report_text, table_rows, errors)
    check_matrix_citations(table_rows, errors)
    check_gates_index(errors)

    for row in table_rows:
        if not str(row.get('closure', '')).strip():
            fail(f'{row["id"]}: no closure criterion', errors)
        if not str(row.get('next_owner', '')).strip():
            fail(f'{row["id"]}: no next owner', errors)

    counts_match = re.search(r'\*\*Счёт по buckets:\*\*(.+?)(?:\n\n|\Z)', section, re.S)
    if counts_match and table_ids:
        named = set(ID_IN_COUNTS.findall(counts_match.group(1)))
        if named != table_ids:
            fail(
                '§12 counts paragraph and table disagree: '
                f'unnamed {sorted(table_ids - named)}, '
                f'named but absent {sorted(named - table_ids)}',
                errors,
            )

    print(f'evidence json files      : {len(list(HERE.glob("*.json")))}')
    print(f'jsonl records            : {len(records)} (unique ids '
          f'{len({r.get("id") for r in records})})')
    print(f'admission rows           : {len(table_rows)}')
    print(f'MASTER citations checked : {MASTER.name if MASTER.is_file() else "MISSING"}')
    print(f'rows with owner+closure  : {sum(1 for r in table_rows if r.get("next_owner") and r.get("closure"))}/{len(table_rows)}')
    print(f'§12 ids                  : {len(report_ids)}')
    proposal_path = INTAKE / 'proposals' / 'master-row-text.md'
    proposal_text = proposal_path.read_text(encoding='utf-8') if proposal_path.is_file() else ''
    print(f'proposal rows covered    : '
          f'{sum(1 for r in table_rows if r["id"] in proposal_text)}/{len(table_rows)}')

    if errors:
        print('\nEVIDENCE SELF-CHECK: FAIL')
        for e in errors:
            print(' -', e)
        return 1
    print('\nEVIDENCE SELF-CHECK: PASS')
    return 0


if __name__ == '__main__':
    sys.exit(main())
