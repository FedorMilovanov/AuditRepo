#!/usr/bin/env python3
"""P-6: cross-check of peers' §AY (inert approvals) and §AZ (machine dates).

Establishes that half of §AY's 48 approved replacement values are themselves
round 21:00:00Z (Moscow midnight) -- i.e. they fail the same falsifiable test
that §AZ applies to the currently published values.

Requires --sha so the measurement is pinned to a Product commit.
Reproduces the figures published in REPORT.md P-6 at a82a656a.
"""
import argparse, glob, json, datetime as dt

AZ_NO_COMMIT = [  # §AZ §2: published instants with no matching commit
    "2026-06-13T09:00:00Z", "2026-07-09T09:00:00Z", "2026-07-10T21:00:00Z",
    "2026-07-11T21:00:00Z", "2026-07-29T21:00:00Z", "2026-08-19T21:00:00Z",
]


def utc(s):
    if not s:
        return None
    t = dt.datetime.fromisoformat(s.replace("Z", "+00:00"))
    if t.tzinfo is None:
        t = t.replace(tzinfo=dt.timezone.utc)
    return t.astimezone(dt.timezone.utc)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", required=True, help="Product tree root at the pinned SHA")
    ap.add_argument("--sha", required=True, help="Product commit being measured")
    a = ap.parse_args()
    pat = f"{a.root}/data/editorial-metadata-review-decisions/*.json"
    files = sorted(glob.glob(pat))
    if not files:
        raise SystemExit(f"FATAL: no decision files at {pat} (sha {a.sha})")

    az = {utc(x) for x in AZ_NO_COMMIT}
    rows = []
    for f in files:
        for route, ch in json.load(open(f, encoding="utf-8")).get("changes", {}).items():
            rows.append((route, ch.get("to") or {}, ch.get("from") or {}))

    def is_round(s):
        t = utc(s)
        return bool(t) and (t.hour, t.minute, t.second) == (21, 0, 0)

    n = len(rows)
    if n == 0:
        raise SystemExit(f"FATAL: 0 decisions parsed (sha {a.sha})")
    to_round = [r for r, to, _ in rows if is_round(to.get("editorialModifiedAt"))]
    from_az = [r for r, _, frm in rows if utc(frm.get("editorialModifiedAt")) in az]
    both = [r for r, to, frm in rows
            if is_round(to.get("editorialModifiedAt")) and utc(frm.get("editorialModifiedAt")) in az]

    # INSTANT comparison, not shape comparison. Verifact's counterexample showed that
    # T00:00:00+03:00 and T21:00:00Z are one moment; counting shapes alone called a
    # timezone re-encoding a "transition".
    def inst(sv):
        return utc(sv)

    identity = [r for r, to, frm in rows
                if to.get("editorialModifiedAt") and frm.get("editorialModifiedAt")
                and inst(to["editorialModifiedAt"]) == inst(frm["editorialModifiedAt"])]
    moves = n - len(identity)

    print(f"sha {a.sha}  decisions {n}  files {len(files)}")
    print(f"  FROM == TO (pure re-encoding) : {len(identity)}/{n}")
    print(f"  actually moves the instant     : {moves}/{n}")
    print(f"  approved TO round 21:00:00Z : {len(to_round)}/{n}")
    print(f"  FROM matches §AZ no-commit  : {len(from_az)}/{n}")
    print(f"  machine date -> machine date: {len(both)}/{n}")
    assert n == 48, f"expected 48 decisions at this SHA, got {n}"
    assert len(to_round) == 24, f"expected 24 round TO, got {len(to_round)}"
    assert len(from_az) == 33, f"expected 33 §AZ-colliding FROM, got {len(from_az)}"
    assert len(both) == 23, f"expected 23 machine->machine, got {len(both)}"
    print()
    print("  NOTE: 'round' and 'non-round' are SHAPES, not provenance. Verifact's review")
    print("  (#609 7364297539) showed the prior P-6 conclusion did not follow: 23 of the")
    print("  23 'machine->machine' pairs are the same instant re-encoded. What remains is an")
    print("  open question about what 21:00:00Z means, not a demonstrated defect.")
    print(f"  THIS SCRIPT DOES NOT VERIFY ITS --sha ({a.sha}). Passing any string works.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
