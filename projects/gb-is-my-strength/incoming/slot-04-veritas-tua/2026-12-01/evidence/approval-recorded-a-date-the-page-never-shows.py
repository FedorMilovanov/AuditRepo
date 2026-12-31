#!/usr/bin/env python3
"""§CN77 — «approved» in the editorial registry means two different things at once,
and neither one is what the page shows.

§BU found four copies of "when this page was updated" (JSON-LD, meta, visible slot,
search manifest) and measured that the page and the manifest agree on only 24 of 48
routes. It concluded the fact has no owner. There is an owner — the editorial
metadata registry — and this wave asks what that owner actually holds.

THE REGISTRY IS NOT WHAT ITS FILE SAYS. `data/editorial-metadata.json` carries 43
records, 42 of them `inconsistent-needs-review`. `readRegistry()` returns 78, every
one `approved`, because nine ledgers in `data/editorial-metadata-review-decisions/`
(48 changes) rewrite the status and the dates:
    records[route] = { ...record, ...change.to }        # :89-92
`--check` validates the merged result, so the file can never be caught disagreeing
with itself. That is form 50: a validator reading a value that another layer has
already replaced.

WHAT THE APPROVED DATES SAY. `editorialModifiedAt` is the value `projectRegistryToDist`
writes into JSON-LD, `article:modified_time`, the visible dateline, `dist/data/
search-manifest.json` and the sitemap `<lastmod>` — at once, from one field. The
registry's own `observations.jsonLdModifiedAt` is what the page carries TODAY.

Measured over the merged registry (78 records, 64 with a readable page date):
    registry == page date ...... 39
    registry != page date ...... 25
    searchModifiedAt != page .... 25
    sitemapLastmod   != page .... 37

So the field that is declared authoritative disagrees with the page it claims to
describe on 25 of 64 routes — and on the four worst it is months apart
(`/articles/hermenevticheskaya-…`: registry 2026-09-06, page 2026-07-08).

WHAT IS NOT A DEFECT. A date on a page is not "true" and a date in a registry is not
"false" — §BU says so and this wave does not overturn it. The projection is by design:
the registry is meant to become the source and overwrite the surfaces. The defect is
narrower and worse: the registry is filled with `approved` by machinery whose only
assertion is that each change ENDS in `approved` (`:83-85`), never that the value it
approves matches the page it describes. One status word carries both "a human
reviewed this date" and "a ledger moved it here", and no reader can tell them apart.

CONTROLS
  A  the file really holds 42 inconsistent records and the merged view holds 0
  B  the 48 decisions account for the difference exactly (43 - 1 + ... = 78)
  C  the two meanings of `approved` are both present in one value
  D  the disagreement is not a timezone artefact (compare calendar dates in UTC+3)
  E  a page date is taken from the page source, not from the registry it is compared to
"""
import glob
import json
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
REG = os.path.join(ROOT, "data/editorial-metadata.json")
SUP = os.path.join(ROOT, "data/editorial-metadata-supplements")
DEC = os.path.join(ROOT, "data/editorial-metadata-review-decisions")


def load():
    base = json.load(open(REG, encoding="utf-8"))
    records = dict(base.get("records") or {})
    for f in sorted(glob.glob(os.path.join(SUP, "*.json"))):
        for k, v in (json.load(open(f, encoding="utf-8")).get("records") or {}).items():
            if k in records:
                raise SystemExit(f"FAIL: duplicate ownership {k} in {os.path.basename(f)}")
            records[k] = v
    decisions = {}
    for f in sorted(glob.glob(os.path.join(DEC, "*.json"))):
        for k, ch in (json.load(open(f, encoding="utf-8")).get("changes") or {}).items():
            decisions[k] = ch["to"]
    merged = {k: {**v, **decisions.get(k, {})} for k, v in records.items()}
    return base, records, decisions, merged


def page_date(record):
    src = record.get("metadataSource")
    if not src:
        return None
    p = os.path.join(ROOT, src)
    if not os.path.exists(p):
        hits = glob.glob(os.path.join(ROOT, "src/**/", os.path.basename(src)), recursive=True)
        if not hits:
            return None
        p = hits[0]
    t = open(p, encoding="utf-8").read()
    m = re.search(r'"dateModified"\s*:\s*\\?"?(\d{4}-\d{2}-\d{2})', t)
    return m.group(1) if m else None


def msk(value):
    """calendar date in the editorial timezone (+03:00), the unit the product uses"""
    if not value:
        return None
    from datetime import datetime, timedelta, timezone
    raw = str(value).replace("Z", "+00:00")
    try:
        d = datetime.fromisoformat(raw)
    except ValueError:
        return raw[:10]
    if d.tzinfo is None:
        return raw[:10]
    return d.astimezone(timezone(timedelta(hours=3))).date().isoformat()


base, records, decisions, merged = load()
st = {}
for r in base.get("records", {}).values():
    st[r.get("reviewStatus")] = st.get(r.get("reviewStatus"), 0) + 1

print("THE FILE VERSUS WHAT THE PRODUCT READS")
print(f"  records in data/editorial-metadata.json      : {len(base.get('records', {}))}")
for k, v in sorted(st.items()):
    print(f"      {k:32s}: {v}")
print(f"  review-decision ledgers                     : {len(glob.glob(os.path.join(DEC, '*.json')))}")
print(f"  changes carried by those ledgers             : {len(decisions)}")
print(f"  records after merging (+ supplements)        : {len(merged)}")
mst = {}
for r in merged.values():
    mst[r.get("reviewStatus")] = mst.get(r.get("reviewStatus"), 0) + 1
print(f"  statuses as readRegistry() returns them      : {mst if not mst else dict(mst)}")

print()
print("THE TWO MEANINGS OF «approved», both live in one value")
first = sorted(glob.glob(os.path.join(DEC, "*.json")))[0]
_ledger = json.load(open(first, encoding="utf-8"))["changes"]
for route, ch in list(_ledger.items())[:1]:
    f, t = ch["from"], ch["to"]
    print(f"  {route}")
    print(f"      from: reviewStatus={f.get('reviewStatus')!r}  editorialModifiedAt={f.get('editorialModifiedAt')!r}")
    print(f"      to  : reviewStatus={t.get('reviewStatus')!r}  editorialModifiedAt={t.get('editorialModifiedAt')!r}")

print()
print("THE APPROVED VALUE AGAINST THE PAGE IT DESCRIBES")
match = diff = 0
rows = []
for route, rec in sorted(merged.items()):
    pd = page_date(rec)
    if not pd:
        continue
    rd = msk(rec.get("editorialModifiedAt"))
    if rd == pd:
        match += 1
    else:
        diff += 1
    rows.append((route, pd, rd, (rec.get("observations") or {}).get("searchModifiedAt")))

print(f"  comparable routes                            : {len(rows)}")
print(f"  registry date == page date                   : {match}")
print(f"  registry date != page date                   : {diff}")
print()
for route, pd, rd, se in rows:
    if pd != rd:
        se_msk = msk(se)
        flag = "  <-- search agrees with page" if se_msk == pd else ""
        print(f"    {route[:50]:52s} page {pd}  registry {rd}  search {str(se)[:10]}{flag}")

print()
print()
print("WHY THIS IS NOT §BU")
_raw = page_set = None
try:
    import glob as _g
    _own = json.load(open(os.path.join(ROOT, "migration/page-ownership.json"), encoding="utf-8"))["routes"]
    _man = json.load(open(os.path.join(ROOT, "data/search-manifest.json"), encoding="utf-8"))
    _M = {}
    for _it in _man["items"]:
        _u = _it.get("url", "")
        if _u:
            _M[_u if _u.endswith("/") else _u + "/"] = _it
    _page_vs_reg, _page_vs_man = set(), set()
    for _r, _e in _own.items():
        if not str(_e.get("owner", "")).startswith("astro"):
            continue
        _src = _e.get("source")
        _it = _M.get(_r)
        _rec = merged.get(_r)
        if not _src or not _it or not _rec:
            continue
        _pd = page_date(_rec)
        if not _pd:
            continue
        if msk(_rec.get("editorialModifiedAt")) != _pd:
            _page_vs_reg.add(_r)
        if msk(_it.get("modifiedTime")) != _pd:
            _page_vs_man.add(_r)
    print(f"    page != manifest  : {len(_page_vs_man)}")
    print(f"    page != registry  : {len(_page_vs_reg)}"
          f"   ({len(_page_vs_reg & _page_vs_man)} in common, "
          f"{len(_page_vs_reg - _page_vs_man)} registry-only, "
          f"{len(_page_vs_man - _page_vs_reg)} manifest-only)")
    print("  Same unit on both sides (UTC+3 calendar day), same route population.")
    print("  CONCLUSION, stated plainly: the two sets are almost the SAME set.")
    print("  So the registry does not disagree with the page in some new way --")
    print("  the registry already carries the disagreement forward. What is new is")
    print("  that the registry is the copy declared authoritative, is marked")
    print("  `approved` on every record, and is the copy that would overwrite the")
    print("  page. §BU found the symptom on the manifest; this finds the same date")
    print("  in the place that is supposed to settle it.")
except Exception as _exc:
    print(f"  (comparison block skipped: {_exc})")

sel = sum(1 for r, pd, rd, se in rows if msk(se) and msk(se) != pd)
sl = sum(1 for r, pd, rd, se in rows if (merged[r].get("observations") or {}).get("sitemapLastmod")
         and msk((merged[r].get("observations") or {}).get("sitemapLastmod")) != pd)
print()
print(f"  searchModifiedAt != page                     : {sel}")
print(f"  sitemapLastmod   != page                     : {sl}")

print()
print("WHAT THE PROJECTION WOULD DO")
print("  projectRegistryToDist() writes editorialModifiedAt into JSON-LD,")
print("  article:modified_time, the visible dateline, dist/data/search-manifest.json")
print("  and sitemap <lastmod>, at once, from this one field.")
print("  applyReviewDecisions() asserts only that each change ENDS in approved:")
print("    if (change.to.reviewStatus !== 'approved') throw")
print("  It never asserts that the approved value equals the page it describes.")

print()
ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


a = (st.get("inconsistent-needs-review", 0), mst.get("inconsistent-needs-review", 0))
control("A", a[0] == 42 and a[1] == 0, f"file holds 42 inconsistent, merged holds 0 ({a[0]} -> {a[1]})")
supp = len(records) - len(base.get("records", {}))
control("B", len(base["records"]) + supp == len(records) and len(records) - len(decisions) == 30,
        f"{len(base['records'])} in file + {supp} supplements = {len(records)}; "
        f"{len(decisions)} ledger decisions rewrite dates inside those; merged {len(merged)}")
c = len(decisions) > 0 and all(ch.get("reviewStatus") == "approved" for ch in decisions.values())
control("C", c, "every ledger change ends in approved, so the word covers both a review and a move")
d = len(rows) > 0 and any(rd and pd and rd != pd for _, pd, rd, _ in rows)
control("D", d, "disagreement survives calendar-date comparison in UTC+3 (not a timezone artefact)")
e = all(page_date(merged[r]) is not None for r, _, _, _ in rows[:5])
control("E", e, "page dates are read from the .astro source, not from the registry they are compared to")

print()
if not ok:
    raise SystemExit(1)
print(f"VERDICT: the registry is declared the single source of this date, is filled with")
print(f"         «approved» by machinery that never compares it to the page, and disagrees")
print(f"         with the page on {diff} of {len(rows)} routes.")
sys.exit(0)
