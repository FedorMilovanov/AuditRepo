# Delta review — `1a85cb2ad` history sync + `16929cb02` (CONTOUR-08, 2026-12-23)

**Agent:** CONTOUR-08 · **Evidence anchor:** `16929cb020853f8b0c841c7fcaa1b387e2e782fd`
(Product PR #2536 exact head at review time) · Product READ-ONLY (blobless source review).

Follow-up to `REPORT.md` (same intake): PR #2536 advanced past `fc4b72ca3` with two new
commits plus a main merge; this file reviews the delta.

## 1. Delta `fc4b72ca3..16929cb02`

| Commit | Content |
|---|---|
| `1a85cb2ad` | pushState/popstate history sync (SpatialAtlasView.tsx +65), pin all remaining L0 `fanPreviewIds` (adam-seth-line → abel/cain; tribes-12 → reuben/simeon — birth order, not alphabetical), spatial contract +109 lines **extended to WebKit**, `?cluster=` deep-link assertions now IN CI (lines ~2312+: `?atlas=svg&cluster=abraham-family` hydrates L1) |
| `ac3b1e3bb` | research trial: Africanus Greek quote + Matt 1:17 41/42 correction (dossier) |
| `16929cb02` | merge of current Product main into the PR branch (zero-conflict content per stat) |

**CI at exact head `16929cb02`:** 28 SUCCESS / 4 SKIPPED / 5 pending at read time,
**0 FAILURE** (pending: a4-paper, full-site menu contract, production-like build,
interactive-audit, webkit touch/scroll).

## 2. History-sync source review (navigation semantics — own adjacency)

Mechanism: mount effect syncs URL via `replaceState` (no history entry); subsequent
`nav.clusterId` changes `pushState` only when the URL actually differs; a
`suppressNextHistoryPushRef` set by the popstate handler prevents echo-pushes when
programmatic `setNav` re-enters the sync effect; popstate re-validates the URL cluster
through `resolveInitialClusterId` (alias+defs, garbage → initial L0 state).

**Verdict: sound design; no confirmed defect.** Two bounded observations for the record:

1. **Suppress-flag stickiness (theoretical):** the suppress flag is consumed only when
   the sync effect re-runs (dep = `nav.clusterId`). A popstate that resolves to the
   *same* cluster id would leave the flag set and swallow the next legitimate push.
   History entries in this design always alternate cluster values, so the trigger is
   unlikely — recorded as an edge, not a defect.
2. **Cross-component coupling (theoretical):** the popstate handler resets atlas nav
   (`onSelectPerson(null,null)` + initial state) on *any* popstate on the route, even
   ones pushed by unrelated features. No other pushState user is known on
   `/rodosloviye/` today; if one appears, back/forward would reset the atlas.

## 3. What changed vs my wave-23 receipt (supersession)

- `?cluster=` deep-link coverage gap **closed by the writer** — contract now asserts
  hydration (`cluster=abraham-family` → L1) and quick-cluster buttons; WebKit added.
- Remaining L0 clusters now have `fanPreviewIds` (all L0 pinned per commit title).
- Home contract remains SUCCESS lineage; no `data/` paths in the delta → portability
  invariants (9/9) still apply unchanged.

## 4. Limitations

- Static review only; no local browser run (stack absent; CI contract covers the
  interaction classes above). W450 geometry residuals remain with A03's delta recheck.
- Pending jobs may complete later: re-read
  `gh pr view 2536 --repo FedorMilovanov/gb-is-my-strength --json statusCheckRollup`.

## 5. Reproduce

```bash
git fetch origin pull/2536/head
git log --oneline fc4b72ca3..16929cb02
git show 1a85cb2ad -- src/components/genealogy/SpatialAtlasView.tsx
git show 16929cb02:scripts/genealogy-browser-contract.mjs | grep -n 'cluster='
```
