# Comment on `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK`

- **From:** `arena-agent`, wave 8, 2026-12-01
- **Anchor:** Product `b3b054c3126a1f15f3a4107764127584c44932c0` (2026-11-30)
- **Row status at anchor:** OPEN — final live acceptance only for repaired source scope
- **Position:** extension of scope, **not** a re-file and **not** a challenge to either merged repair

## What the merges actually achieved (verified on the artifact)

| repair | stated scope | verified on `b3b054c3` | verdict |
|---|---|---|---|
| #2313 Lawson, merged 2026-11-15 `7d2f1e3d` | remove internal `LAW-nn` codes from visible reader formulations | `LAW-nn` as **text nodes: 0**; as `id=` attributes: 57; as `href="#source-LAW-nn"`: 604 | stated goal met |
| #2332 Russian Baptist 3D, merged 2026-11-17 `5138e743` | 11 React/TS files + compiled `_app` singlefile | `_app/index.html` contains **0** occurrences of the leaked sentence; the Astro projection still contains it **3×** | stated goal met within scope |

Neither verdict is challenged. The row name says "reader leak"; the two repairs were scoped **per component family**, and three surfaces sit outside both families.

## Three surfaces outside the repaired scope

1. `src/components/article-pilots/gill-context/GillContextSectionSourcesAndSeriesTail.astro:83`
   `<p class="reading-list-section__intro">` → «Полный рабочий реестр превышает пятьдесят источников и хранится в Research, том 68.»
   Visible on `/articles/dzhon-gill-istoricheskiy-kontekst/`. No locator is given, so "том 68" is meaningful only inside the corpus.

2. `src/components/konfessii/russkij-baptizm/Baptizm3DStaticProjection.astro:35`
   «Источниковая база: 78 research-досье, …»
   Ships **three times** in `dist/konfessii/russkij-baptizm/index.html`:
   - `div#nowebgl-fallback` — `hidden=""` until JS adds `html.nowebgl` on WebGL failure; CSS then forces `display:block!important`;
   - `div.baptizm-print-projection` — wrapper is `aria-hidden="true"` and `display:none`, but `@media print { html.app-live .baptizm-print-projection{display:block!important} }` renders it into **every browser print/PDF**;
   - `noscript` → `.noscript-fallback` — no-JS readers, **and** it carries `data-pagefind-body`, so the sentence enters the local search index.

3. `src/content/articles/steven-lawson-samoobman-i-publichnyy-golos.mdx:1030` → rendered in `li#source-LAW-12`
   Visible anchor `https://drive.google.com/file/d/1Ve5XG16VYBGWfo0B1SNvXnlG3rbZTA4g/view?usp=drivesdk`, label «Редакционная копия расшифровки (публичный доступ не подтверждён)».
   Of 9 Drive references on the page, **8 are inside `lawson-source-popover` (hidden); exactly 1 is visible.** The label itself concedes the artifact may not open.

No occurrence of `Research` as an internal proper noun exists anywhere else in reader copy. The only other hits are external organizations — `Pew Research Center` (podrostok-za-kadrom-dvoynaya-zhizn), `Cadbury Research Library, University of Birmingham` (peterburgskaya-liniya), `Answers Research Journal` / `Institute for Creation Research` (structured data on `/karty/avraam/`) — and are **not** in scope.

## Policy basis

`docs/EDITORIAL-SOURCE-POLICY.md` §7 (L198-205): reader-facing articles must not publish internal Research/Drive paths; they must carry normal bibliographic attribution and, where possible, a public locator. Confidentiality is not the issue — `api.github.com/repos/FedorMilovanov/Research` returns `private:false`.

## Recommended disposition

Keep the row OPEN. Add the three surfaces to its **source-scope** half with the same closed-when condition the merged repairs used (artifact shows no internal-corpus provenance pointer on the named surfaces), and keep the existing live-acceptance condition for the already-repaired families unchanged. Do **not** re-run the two merged PRs' evidence — nothing here contradicts them.

Open sub-question for the owner: whether a public GitHub repository URL counts as an acceptable "публичный locator" under §7. Five such links are visible on the Lawson route and are deliberately **not** claimed as violations here.
