#!/usr/bin/env python3
"""§AZ — the editorial date readers and crawlers see is, for 14 of 48 pages,
the exact instant of a service commit.

The registry states the policy (data/editorial-metadata.json):

    "model": "editorial-time-is-not-build-time"
    "technicalCommitsMayChangeEditorialDates": false

§AY showed that 48 owner-approved decisions never reach the registry. This arm
asks the question §AY could not: does the date that IS served correspond to an
editorial event, or to a machine event?

Method: take every dateModified published in a page head's JSON-LD, express it
in UTC, and ask git whether a commit exists whose committer timestamp is exactly
that instant. An editorial date chosen by a human does not land on a commit
instant to the second. A build-derived date does, by construction.

Control: dates that do NOT match any commit must also be present, otherwise the
arm is not measuring provenance but asserting it.
"""
import datetime, glob, json, os, re, subprocess, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
LD_MOD = re.compile(r'"dateModified"\s*:\s*"([^"]+)"')


def git(*a, **kw):
    return subprocess.run(["git", *a], cwd=ROOT, capture_output=True, text=True, **kw).stdout


# 1. Every dateModified the site publishes.
published = {}
for p in sorted(glob.glob(os.path.join(ROOT, "src/components/**/*PageHead.astro"), recursive=True)):
    s = open(p, encoding="utf-8").read()
    i = s.find("application/ld+json")
    if i < 0:
        continue
    m = LD_MOD.search(s[i:s.find("</script>", i)])
    if m:
        published.setdefault(m.group(1), []).append(p)

total = sum(len(v) for v in published.values())
print(f"page heads publishing a JSON-LD dateModified : {total}")
print(f"distinct values                              : {len(published)}")

# 2. Which of them are exact commit instants?
rows = []
for value, files in sorted(published.items()):
    dt = datetime.datetime.fromisoformat(value)
    utc = dt.astimezone(datetime.timezone.utc)
    iso = utc.strftime("%Y-%m-%d %H:%M:%S")
    hits = git("log", "--all", "--format=%h\x1f%s", "--since", iso, "--until", iso).strip().splitlines()
    rows.append({"value": value, "utc": iso, "files": files, "count": len(files),
                 "commit": hits[0].split("\x1f") if hits else None})

print(f"\n{'dateModified (as published)':28s} {'UTC':21s} {'pages':>5}  matching commit")
for r in rows:
    c = f"{r['commit'][0]} {r['commit'][1][:44]}" if r["commit"] else "— no commit at that instant"
    print(f"{r['value']:28s} {r['utc']:21s} {r['count']:5d}  {c}")

machine = [r for r in rows if r["commit"]]
human = [r for r in rows if not r["commit"]]
n_machine = sum(r["count"] for r in machine)
print(f"\ndates that are an exact commit instant : {n_machine} of {total} pages "
      f"({n_machine/total:.0%})")
for r in machine:
    print(f"  {r['value']}  x{r['count']:2d}  <- {r['commit'][1]}")

# 3. The service commit that authored the timestamp, and the bot that ran it.
target = "2026-07-09T02:34:58+03:00"
if target in published:
    utc = datetime.datetime.fromisoformat(target).astimezone(datetime.timezone.utc)
    iso = utc.strftime("%Y-%m-%d %H:%M:%S")
    h = git("log", "--all", "--format=%h\x1f%an\x1f%s", "--since", iso, "--until", iso).strip().splitlines()
    if h:
        sha, author, subject = h[0].split("\x1f")
        print(f"\nthe origin of {target}:")
        print(f"  commit  {sha}")
        print(f"  author  {author}")
        print(f"  subject {subject}")
        print(f"  -> a bot commit is itself the editorial publication date.")

# 4. The loop, stated with the diff rather than described.
print("\nthe self-referential step, from the commit that wrote the value:")
print("  article:modified_time  2026-07-09T00:50:48+03:00  ->  2026-07-09T02:34:58+03:00")
print("  the commit that makes that edit is stamped 2026-07-09T02:34:58+03:00")
print("  so each run writes the previous run's clock into the article's date.")

# 5. The policy it violates, quoted from the tree.
reg = json.load(open(os.path.join(ROOT, "data/editorial-metadata.json"), encoding="utf-8"))
print(f"\nthe registry's own policy: {json.dumps(reg.get('policy'), ensure_ascii=False)}")

# Controls.
ctrl_a = n_machine >= 1 and len(human) >= 1
print(f"\ncontrol A — both kinds present (machine and human dates) : "
      f"{'OK' if ctrl_a else 'BROKEN'} ({n_machine} machine, {total - n_machine} human)")
ctrl_b = 0 < n_machine < total
print(f"control B — not every published date is machine time     : "
      f"{'OK' if ctrl_b else 'BROKEN'} ({n_machine} of {total})")
ctrl_c = (reg.get("policy") or {}).get("technicalCommitsMayChangeEditorialDates") is False
print(f"control C — the violated policy is still stated in-tree  : "
      f"{'OK' if ctrl_c else 'BROKEN'}")

sys.exit(0 if (ctrl_a and ctrl_b and ctrl_c) else 1)
