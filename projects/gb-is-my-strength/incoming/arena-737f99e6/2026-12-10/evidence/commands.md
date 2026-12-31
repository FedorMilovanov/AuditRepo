# evidence/commands.md — точные команды и receipts (2026-12-10)

Все команды read-only; ничего в Product/Research не изменялось. Sandbox: gh/git/node 22.

## 1. Ownership ветки (AuditRepo)

```bash
git status --porcelain=v1 -b   # ## arena/737f99e6-auditrepo
git rev-parse HEAD             # cfb7ff60f796b066618474b1385512efdbe4d34b  (= base main из branch-note)
git ls-remote origin refs/heads/arena/737f99e6-auditrepo
# → fatal: couldn't find remote ref  (remote ref создаётся первым push этой сессии — штатно)
```

## 2. W45 archaeology (REPORT §3)

```bash
# (a) коммит существует?
gh api repos/FedorMilovanov/gb-is-my-strength/commits/51476ba113334aace87885ecb4151bde58c2bd3f \
  --jq '{sha:.sha,date:.commit.author.date,msg:(.commit.message|split("\n")[0]),parents:[.parents[].sha]}'
# → 2026-12-09T17:27:57Z "test(genealogy): require one verified gesture…", parents [3e3cae8d…]

gh api repos/FedorMilovanov/gb-is-my-strength/commits/716560175be9f51f120527c79ac2acc2f22e2eb9 --jq …
# → 2026-12-10T07:34:00Z "Merge remote-tracking branch 'origin/main' into arena/a380967a-gb-is-my-strength"

# (b) ancestry: 51476ba1 предок 716560175?
gh api "repos/FedorMilovanov/gb-is-my-strength/compare/51476ba1…716560175…--jq '{status,ahead_by,behind_by}'
# → {"status":"ahead","ahead_by":249,"behind_by":0}   ← предок, behind 0

# (c) PR-ref жив?
git ls-remote https://github.com/FedorMilovanov/gb-is-my-strength.git \
  refs/pull/2519/head refs/pull/2519/merge
# → 716560175be9f51f120527c79ac2acc2f22e2eb9  refs/pull/2519/head   (merge-ref отсутствует — норма для squash)

# (d) squash vs merge?
gh api repos/FedorMilovanov/gb-is-my-strength/commits/87d00bc91a6a06e649b95b2e4ac3500c2779c48d \
  --jq '{sha:.sha,parents:[.parents[].sha]}'
# → parents ["2f8d81bcd7ddd706c2e10eef3284051cf18c2c05"]  ← ОДИН parent = squash

# (e) 87d00bc9 в main?
gh api "repos/FedorMilovanov/gb-is-my-strength/compare/87d00bc9…main" --jq '{status,ahead_by,behind_by}'
# → {"status":"ahead","ahead_by":1,"behind_by":0}   ← предок main; main ушёл на 1 коммит (#2524)

# (f) head-цепочка НЕ в main (diverged) — ожидаемо для squash:
gh api "repos/FedorMilovanov/gb-is-my-strength/compare/716560175…main" --jq …
# → {"status":"diverged","ahead_by":2,"behind_by":54}

# (g) ветка удалена?
gh api repos/FedorMilovanov/gb-is-my-strength/branches/arena/a380967a-gb-is-my-strength
# → 404 Branch not found

# (h) PR #2519 state
gh pr view 2519 --repo FedorMilovanov/gb-is-my-strength --json state,mergedAt,mergeCommit,headRefName,headRefOid
# → MERGED, 2026-12-10T08:57:15Z, merge 87d00bc9…, head branch arena/a380967a… oid 716560175…
```

## 3. Данные-фикстуры (затянуты raw contents API)

```bash
for p in persons edges publishable/persons publishable/relations meta; do
  gh api "repos/FedorMilovanov/gb-is-my-strength/contents/data/genealogy/v2/$p.json" \
    -H 'Accept: application/vnd.github.raw' > "$(echo $p | tr '/' '_').json"
done
# persons.json 1 779 933 B (3056), edges.json 228 501 B (2053),
# publishable_persons.json 117 103 B (154), publishable_relations.json 112 360 B (181)
```

Референсы (для §5, просмотрены, в пакет не коммитились — originals живут в Product):

```bash
for f in 04_bibleyskiy-atlas-rodosloviy 06_genealogiya-12-kolen-izrailevyh 09_genealogiya-semi-avraama; do
  gh api "repos/FedorMilovanov/gb-is-my-strength/contents/docs/design-references/selected/01_genealogy_references/$f.webp" \
    -H 'Accept: application/vnd.github.raw' > "$f.webp"
done
# 71 958 / 76 024 / 100 518 bytes
```

## 4. Бенчмарк (REPORT §4)

```bash
mkdir -p /tmp/atlas-bench && cd /tmp/atlas-bench && npm init -y
npm install --no-audit --no-fund elkjs@0.12.2 @dagrejs/dagre@3.1.4
# → elk 0.12.2, dagre 3.1.4
cp <пакет>/bench/bench.mjs . && BENCH_DATA=/tmp/atlas-data node bench.mjs > results.json
# ~2 мин; results.json идентичен <пакет>/bench/results.json (кроме timings)
```

Параметры: см. шапку `bench/bench.mjs` (dagre = Product `layout.ts`; ELK mirrored = 88/56;
фиксированный порядок узлов = порядок persons.json).

## 5. Negative controls прибора (REPORT §4.3.1) — фактический вывод сессии

```
X-crossing (expect 1): 1
shared-endpoint (expect 0): 0
parallel (expect 0): 0
```

Детерминизм + порядок-чувствительность (REPORT §4.3.3) → `bench/order-sensitivity.json`:

```
dagre persons-order crossings: 2266  rerun: 2266  bfs-order: 1699
elk    persons-order crossings: 1524  rerun: 1524  bfs-order: 1524
determinism: dagre same-order identical? true  elk same-order identical? true
```

## 6. Проверка компонентной структуры (REPORT §4.5) — ключевые факты

```
components: 1334, top sizes: 1002, 55, 44, 19, 19, 17, 16, 15
zero-degree nodes: 1005 (raw); publishable zero-degree: 0, components: 1
ELK component bbox overlaps: 0 of 1334  (упаковка вертикально, стек)
dagre zero-degree row: y=156 (одна строка), x 1222..323106  (нет упаковки)
Adam: в main-компоненте, in-edges 0; ELK global y=5690 = смещение стека компонент (не ранг)
```

## 7. Источники контекста (чтение)

```bash
gh pr view 734 --repo FedorMilovanov/AuditRepo …      # стратегия (open)
gh pr view 736 --repo FedorMilovanov/AuditRepo …      # layout-model audit (open)
gh pr view 737 --repo FedorMilovanov/AuditRepo …      # REF06/09 bridge (open)
gh issue view 2520 --repo FedorMilovanov/gb-is-my-strength …   # G09 (open)
gh pr view 2446 --repo FedorMilovanov/gb-is-my-strength …      # MAPS living plan (open)
gh pr list --repo FedorMilovanov/gb-is-my-strength --state open --limit 30
gh api "repos/FedorMilovanov/gb-is-my-strength/contents/package.json" -H 'Accept: application/vnd.github.raw'
gh api "repos/FedorMilovanov/gb-is-my-strength/contents/src/components/genealogy/layout.ts" -H 'Accept: application/vnd.github.raw'
gh api "repos/FedorMilovanov/gb-is-my-strength/git/trees/main?recursive=1"
```
