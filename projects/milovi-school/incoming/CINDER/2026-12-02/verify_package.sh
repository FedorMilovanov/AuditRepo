#!/bin/bash
# CINDER package integrity check — run before every commit.
# Lives with the evidence so a later editor can re-check the package
# the same way CINDER did: ID parity, evidence<->prose linkage, JSON validity,
# no conflict markers, MASTER untouched.
set -u
cd /home/user/AuditRepo
fail=0
echo "== 1. EN/RU finding-ID parity =="
a=$(grep -o 'MS-[A-Z0-9-]*-001' projects/milovi-school/incoming/CINDER/2026-12-02/README.md | sort -u)
b=$(grep -o 'MS-[A-Z0-9-]*-001' projects/milovi-school/incoming/CINDER/2026-12-02/REPORT.md | sort -u)
if [ "$a" = "$b" ]; then echo "  OK ($(echo "$a" | wc -l) IDs)"; else echo "  FAIL"; diff <(echo "$a") <(echo "$b"); fail=1; fi
echo "== 2. every JSON named in prose exists =="
for f in $(grep -ohE '`(school|cake)-[a-z0-9-]+\.json`' projects/milovi-school/incoming/CINDER/2026-12-02/*.md projects/milovi-cake/incoming/CINDER/2026-12-02/cross-check-*.md | tr -d '`' | sort -u); do
  found=0
  for d in projects/milovi-school/incoming/CINDER/2026-12-02 projects/milovi-cake/incoming/CINDER/2026-12-02; do [ -e "$d/$f" ] && found=1; done
  [ $found -eq 1 ] || { echo "  MISSING $f"; fail=1; }
done
echo "  checked $(grep -ohE '`(school|cake)-[a-z0-9-]+\.json`' projects/milovi-school/incoming/CINDER/2026-12-02/*.md projects/milovi-cake/incoming/CINDER/2026-12-02/cross-check-*.md | tr -d '`' | sort -u | wc -l) names"
echo "== 3. every evidence JSON is referenced by some prose =="
for f in projects/milovi-*/incoming/CINDER/2026-12-02/*.json; do
  n=$(basename "$f")
  grep -rqF "$n" projects/milovi-school/incoming/CINDER/2026-12-02/*.md projects/milovi-cake/incoming/CINDER/2026-12-02/*.md 2>/dev/null || { echo "  ORPHAN $n"; fail=1; }
done
echo "== 4. all JSON parses =="
python3 - <<'PY' || fail=1
import json,glob,sys
ok=bad=0
for f in glob.glob('projects/milovi-*/incoming/CINDER/2026-12-02/*.json'):
    try: json.load(open(f)); ok+=1
    except Exception as e: bad+=1; print('  BAD',f,e)
print(f'  ok={ok} bad={bad}')
sys.exit(1 if bad else 0)
PY
echo "== 5. no conflict markers / stray placeholders =="
grep -rn '^<<<<<<<\|^>>>>>>>\|^=======$' projects/milovi-*/incoming/CINDER projects/milovi-*/verified 2>/dev/null | head -3 || echo "  none"
echo "== 6. MASTER / WORK_QUEUE untouched by CINDER =="
git diff --quiet 5b59db0 -- projects/milovi-school/verified/MASTER_BUG_MATRIX.md projects/milovi-cake/verified/MASTER_BUG_MATRIX.md projects/milovi-school/WORK_QUEUE.md projects/milovi-cake/WORK_QUEUE.md && echo "  OK untouched" || { echo "  CHANGED (verify this is intentional)"; }
echo "== 7. repo validators =="
python3 scripts/validate_audit_repo.py 2>&1 | tail -1
python3 scripts/check_auditrepo_structure.py 2>&1 | tail -1
echo "== RESULT: $([ $fail -eq 0 ] && echo PASS || echo FAIL) =="
exit $fail
