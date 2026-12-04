# CINDER — independent audit of Milovi School (exact head `9a0b52e6`)

- Agent: **CINDER** (independent auditor; not MAX, no subordinate roles or subagents)
- Date: **2026-12-02**
- Project: **Milovi School / Patisserie Russe** — `FedorMilovanov/Milovi_School`
- AuditRepo branch: `arena/3eef4934-auditrepo`
- AuditRepo base: `5b59db0ab394023df09425eadcf8f491a62a9cb0`
- Product exact head audited: **`9a0b52e6bcfda5635694b83cf2ec88150b7901e6`** (`fix(indexnow): recover baseline after interrupted deployments (#82)`, 2026-11-28 13:11 MSK)
- Live release identity: `https://french.milovicake.ru/release.json` returned **`{"repository":"FedorMilovanov/Milovi_School","sha":"9a0b52e6bcfda5635694b83cf2ec88150b7901e6"}`** — live equals the audited head. No anchor drift.
- Environment: read-only clone `/tmp/school-src`; isolated Node **22.23.4** (repo `engines: node >=22.23.4`, system Node was 22.22.3, so an isolated runtime was required); npm 10.9.8; `python3` 3.11.2 with Pillow 13.0.0 + BeautifulSoup 4.15.0 installed to a side path exactly as CI's `pip install --user pillow beautifulsoup4` step does; Chromium **153.0.8010.0** via Playwright; Lighthouse **12.6.1**.
- Product repository was **not modified**. No branch, commit, issue or PR was created there.

## Read this first if you are re-reading an earlier draft

Seven claims in this package and in the Cake package were corrected, retracted or narrowed during the wave. They are indexed in one place — **`ERRATA.md`** in this directory — with what was claimed, what is true, and where the correction lives. No finding was withdrawn; what changed is the evidentiary basis, the severity wording, and one diagnostic cause.

## Reproducibility note (added after the workspace reset)

All working paths below (`/tmp/school-src`, `/tmp/school-sec`, `/tmp/school-fix`) were **ephemeral**. The sandbox `/tmp` was cleared after this wave finished; those directories no longer exist. Nothing in this package depends on them surviving:

- every JSON artifact records the exact Product head, viewport, tool versions and method, and the artifacts themselves are committed here;
- the read-only clone is rebuildable with `git clone https://github.com/FedorMilovanov/Milovi_School && git checkout 9a0b52e6bcfda5635694b83cf2ec88150b7901e6`;
- the isolated Node 22.23.4 requirement is a repo `engines` constraint, so any re-run must provision it (system Node was 22.22.3);
- `python3 -m pip install --user pillow beautifulsoup4` is the project's own documented prerequisite for `audit:site`, not a CINDER invention.

Re-measuring anything in this package therefore requires re-provisioning the environment first. The measurements were taken on the stated head with the stated tools; they were not re-taken afterwards.

## 1. Verification basis

| Gate | Command | Result |
|---|---|---|
| Install | `npm ci` | 380 packages, exit 0 |
| Static | `npm run check` (tsc) + `npm run lint` (eslint) | exit 0 |
| Content | `npm run audit:content` | exit 0 (155 articles, 15 Canon routes ≥1000 words, 0 weak citations, 0 mixed-script) |
| Security | `npm run audit:security` | **exit 1 — 10 advisories (1 critical, 9 high)** → see §3 |
| Build | `npm run build` | exit 0, **169 pages** in 4.6 s, 173 image URLs in image-sitemap, SW cache bumped |
| Raw build | `npm run audit:build` | exit 0 — 172 HTML files, 18,728,130 bytes, strict UTF-8, 725 srcset candidates, 158 article payloads |
| Generated site | `npm run audit:site` | exit 0 — media, canon, canon-gateway, research, **SEO 31,030 checks / 168 indexable pages / 158 articles**, render, **no-JS 16,317 checks**, history, indexnow self-test |
| Privacy | `npm run audit:privacy` | exit 0 — 172 HTML documents |
| Full chain | `npm run validate` | **exit 1, stopped at `audit:security`**; every other stage green. Re-running the chain with the advisory-clean lock (`/tmp/school-sec`) gave **exit 0**. |

Because `audit:security` aborts `validate`, the downstream gates were also executed individually so coverage is complete rather than truncated.

## 2. Findings

### MS-SUPPLY-DEPSEC-001 — `npm run audit:security` is red on the exact head (dev toolchain only)

`npm audit --audit-level=moderate` → **10 advisories, 1 critical, 9 high**:

| Package | Installed | Advisory | Severity | Patched |
|---|---|---|---|---|
| cross-spawn | 7.0.6 | GHSA-ghv9-86vm-4v8m / CVE-2026-137199 | critical | 7.1.0 |
| minimatch | 11.0.1 | GHSA-cf2h-pxjq-68xw / CVE-2026-140008 | high | 11.0.7 |
| minimatch | 11.0.1 | GHSA-c859-jr93-m5j4 / CVE-2026-140006 | moderate | 11.0.8 |

- **Not a runtime risk**: `npm ls cross-spawn minimatch --omit=dev` is empty — both arrive only through `eslint@10.14.0` and `typescript-eslint@8.72.2`.
- **Why CI was green**: all three advisories were published **2026-12-01**, after the last green CI run on this SHA (2026-11-28T10:11Z). The gate is honest; the database moved.
- **The open Dependabot PR #83 does not fix it**: `npm ci` + `npm run audit:security` on `dependabot/npm_and_yarn/npm-safe-updates-48c8ff9fb2` still exits 1 — it keeps `"minimatch": "11.0.1"` in `overrides` and never overrides `cross-spawn`.
- **Sufficient minimal fix, validated without touching the Product repo**: `overrides.minimatch = "^11.0.9"`, `overrides.cross-spawn = "^7.1.2"` resolves 11.0.10 / 7.1.2, `npm audit` → **0 vulnerabilities**, and full `npm run validate` → **exit 0** with all gates green.
- Evidence: `school-dependency-security.json`.

### MS-A11Y-LANDMARK-001 — two unlabelled `contentinfo` landmarks on 161 of 168 indexable routes (WCAG-adjacent, best-practice)

Every page carries the app footer (`src/components/Footer.tsx:16`, `<footer id="about">`) **and** the policy footer (`src/components/PolicyFooter.astro`, `<footer>`). Both are top-level siblings, so the document exposes two implicit `role="contentinfo"` landmarks with no distinguishing accessible name. The 7 single-footer routes are exactly `/`, `/canon/`, `/corrections/`, `/editorial-policy/`, `/history/`, `/privacy/`, `/sources/` — three suppress the policy footer via `hidePolicyFooter`, four are `PolicyPage.astro` pages. Three pages suppress the policy footer via `hidePolicyFooter` (`/`, `/canon/`, `/history/`); policy pages built by `PolicyPage.astro` render only one.

- Measured: `duplicateContentinfoRoutes: 161 / 168`; `contentinfoCount` is 2 on 161 routes and 1 on 7.
- Nested `complementary` is a second, WCAG-relevant part: on all **158** article routes `ArticleView.tsx:128`, `:618` and the reading aside at `:866` are `<aside>` elements inside `<main>`, so `landmark-complementary-is-top-level` fires (1 node at 390 px, 2 at 1440 px).
- axe ran 9 routes at 2 viewports (`school-axe-full.json`, `school-axe-target-size.json`): `landmark-no-duplicate-contentinfo` + `landmark-unique` fired on 5 of them — `/about/`, `/materials/`, all 3 article routes — and correctly not on `/`, `/canon/`, `/history/`, `/privacy/`, which matches the DOM census. `/methodology/` has the same DOM shape per the census and was verified separately in `school-disposition-verification.json`, but it is **not** part of the 9-route axe run. Both rules are `best-practice`, i.e. **not** WCAG A/AA failures. The nested-aside rule is likewise best-practice. Screen readers still announce two unlabelled "footer" landmarks and two unnamed asides. A third symptom travels with the same component pair: on the same 161 routes the two footers repeat **both** nav labels, so `navLabels` reads `["", "Навигация по проекту", "Редакционные и правовые документы", "Редакционные и правовые документы"]` — duplication of the named "Редакционные и правовые документы" landmark, not only of the unnamed footer. It is one root cause and one fix, not a second finding.
- Evidence: `school-landmark-census.json`, `school-landmark-dom.json`, `school-axe-target-size.json`.

### MS-A11Y-TARGET-001 — two reading-control buttons are 198×15 px with 23 px centre spacing (WCAG 2.2 SC 2.5.8 AA)

`src/components/ArticleView.tsx:876-877` renders `+ сохранить` and `Печать статьи` as full-width text buttons with **no vertical padding**: computed height equals the line box, 15 px (`font-mono text-[10px]` → `line-height: 15px`). Their centres are 23 px apart, so the 24 px spacing exception also fails.

- Scope: the reading aside is `hidden lg:block`, so this appears at **≥1024 px** and is absent at 390/768 px. Verified at 1024/1280/1440/1920 — identical 198×15 px, 8 px gap, 23 px centre distance (`school-reading-controls-target-size.json`).
- Why this finding is exactly 2 buttons and not more: the axe run records **102** controls below 24×24 px across the 18 route/viewport pairs, but only **6** real failures — 2 per desktop article route, on 3 routes. The other 96 are inline links inside running text (e.g. chef names 90×15 on `/`, dish names 79×15 on `/canon/`), which WCAG 2.2 SC 2.5.8 explicitly exempts. Manual failures and axe's `target-size` nodes agree 6-for-6. The raw count must never be quoted as a defect count; see `readingGuide` in `school-axe-full.json`.
- axe `target-size` (`wcag22aa`, `wcag258`): 2 nodes on all three sampled article routes, both viewports where visible.
- Font independence: with the Google Fonts stylesheet blocked (sandbox) **and** with an empty stylesheet served, the button height stayed 15 px — the value comes from the `text-[10px]`/`leading` utilities, not from a webfont metric.
- Disposition test: adding `py-1.5` to those two buttons in a throwaway worktree removed `target-size` entirely (`school-disposition-verification.json`). Not applied to the Product repo.
- Evidence: `school-reading-controls-target-size.json`, `shots/school-article-reading-controls-1440.png`.

### MS-A11Y-LABEL-001 — "Label in Name" is a **sitewide** defect, not a Canon curiosity (WCAG 2.1 SC 2.5.3 A) — **corrected finding**

**Correction to this report's first version.** It stated that only 2 Canon transition links were real and dismissed the other 15 Lighthouse nodes as non-defects. That was wrong, and for a self-inflicted reason: the rule `label-content-name-mismatch` carries the `wcag21a` tag, and the tag list I used in the main axe pass omitted `wcag21a`, so the rule never ran there. I read a partial result as the whole picture.

Running the rule explicitly on every one of the 168 routes gives this:

| Control | Visible text | Accessible name | Routes | Source |
|---|---|---|---|---|
| Header search button | «Поиск ⌘K» | «Открыть поиск» | **164** | `Header.tsx:98-107` |
| Article copy-link button | «ссылка» | «Скопировать ссылку» | **158** | `ArticleView.tsx:875` |
| Canon act-transition links | «ACTE I / ACTE II / LA SIGNATURE ↓» | «Перейти к акту II: LA SIGNATURE» | 1 (2 nodes) | `CanonExperience.tsx:345` |
| Canon work cards (15) | order number + title + subtitle | «Открыть разбор: Saint-Honoré» | 1 (15 nodes) | `CanonExperience.tsx:167` |

**What the success criterion actually requires, stated precisely.** SC 2.5.3 asks that the accessible name **contain** the visible text. It does not require the two to be identical, and it is not violated merely because extra words are added. Measured word by word:

| Control | Visible | Name | Whole visible string inside the name? | Speech user says… | Reachable? |
|---|---|---|---|---|---|
| Header search | «Поиск ⌘K» | «Открыть поиск» | no (the keycap breaks it) | «Поиск» | **yes** — «поиск» is in the name |
| Article copy-link | «ссылка» | «Скопировать ссылку» | no | «ссылка» | **yes** — the same word, different inflection |
| Canon act transition | «ACTE I» | «Перейти к акту II: LA SIGNATURE» | no | «Акт первый» | **no** — «acte» appears nowhere in the name |

So the two sitewide instances are **technical** failures of the string-containment requirement, not practical barriers for a speech-input user: they are driven by extra decoration (`⌘K`) or an inflection («ссылка» → «Ссылку»), and the user's spoken word still lands. Only the Canon act transitions are a real mismatch, where the visible «ACTE I» and the target «акт II» disagree. The Canon cards are weaker still: the work name is inside the name; only the order number and the subtitle are not.

This does not make the finding go away — the criterion is mechanical and these do fail it — but it does change severity, and I would rather state that than let the earlier sentence imply a blocked control that a user cannot reach.

Conversely, the header Milovi Cake link («Milovi Cake →» / «Перейти на основной сайт Milovi Cake») is **not** a violation: the visible text is a substring of the name. It is recorded as an observation, not a defect.

Evidence: `school-label-in-name-census.json`.

### MS-A11Y-GATE-001 — the product's own axe gate is skipped and cannot see these classes (audit-harness / false-green)

`scripts/audit_ui_interactions.mjs:496-519` contains a real axe gate, but it only runs when `UI_AUDIT_AXE_MODULE` is set, and no workflow sets it: `.github/workflows/deep-polish-audit.yml:162-167` passes `BASE_URL` and `UI_AUDIT_FULL` only. `axe-core` is not a dependency either. So the run prints `axe not requested; set UI_AUDIT_AXE_MODULE…` and **exits 0** — 38 checks instead of 40, green either way.

I ran that script unmodified against the same static `dist` server CI uses, with the module supplied:

| Configuration | Result |
|---|---|
| as shipped (390×844, `wcag2a, wcag2aa, wcag21aa`, article+search+menu) | **no violations** — 40/40 checks pass |
| \+ `wcag22aa` tag | still none at mobile |
| \+ desktop 1440 | still none |
| \+ desktop 1440 **and** `wcag22aa` | `target-size×2` ← needs **both** |
| \+ `wcag21a` on `/canon/` | `label-content-name-mismatch×17` ← the 17 Canon nodes need the tag **and** a page the harness never visits |
| \+ `wcag21a` on the **audited article route**, tag alone | **still none** — both sitewide instances are invisible at 390 px (see below) |
| \+ `best-practice` on the article | `landmark-no-duplicate-contentinfo`, `landmark-unique`, `landmark-complementary-is-top-level` |

Three independent blind spots: **tag set** (no `wcag22aa` ⇒ no 2.5.8; no `best-practice` ⇒ no landmark rules; no `wcag21a` ⇒ no 2.5.3), **viewport** (390 px only, while the affected rail is `hidden lg:block`), and **scope** (article, search dialog and menu only — `/canon/`, `/about/`, `/materials/` are never audited).

**A correction to my own reading of this table.** The row `+ wcag21a` was measured on `/canon/`, and I described the requirement as "the tag *and* a page the harness never visits". That was imprecise, and the difference decides how the fix must be written. Adding `wcag21a` to the audited **article** route would still report nothing, for a reason unrelated to tags: at 390 px the header search button has no visible text at all (`Header.tsx:106-107` hides «Поиск» below 640 px and `⌘K` below 1024 px, leaving only the SVG), and the copy-link button is inside `aside.hidden lg:block` and does not render below 1024 px. In my 9-route × 2-viewport diagnostic run with the rule explicitly enabled, `label-content-name-mismatch` returned **zero nodes across all 18 cells**. So the viewport gap — not the tag gap — is what hides the two sitewide instances; the tag gap is what a one-line change addresses and which alone would still find nothing. Enabling the tag without a desktop viewport would produce a green run and a false sense of coverage, which is exactly the failure this finding is about.

This also makes the gate fragile in a way `CODEOWNERS` does not cover. Enabling it means editing the env block at `deep-polish-audit.yml:162`; the workflow's own comment there says these audits "arrive with the UI branch" and should stay ready "without copying its tests or introducing new dependencies here", which is a plausible reason the variable was never wired. Because the capability is selected by environment rather than declared in the repository, a change that sets `UI_AUDIT_AXE_MODULE` to an empty value would keep the job green, and `CODEOWNERS` protects `scripts/` but not the workflow's env values.

By contrast the dependency gate is structurally sound — I checked: no opt-out branch, no `postinstall` rewriting the lock, and `npm ci` correctly aborts with `EUSAGE` on package.json/lock drift. Its only problem was advisory-database timing, so the fix there is the override bump, not a gate change.

Evidence: `school-axe-gate-blindness.json`.

## 3. Checked and clean (so they are not re-reported)

- Route matrix: 6 routes × 2 viewports (390×844 DPR2 mobile, 1440×900 desktop) — all HTTP 200, **zero page-level horizontal overflow**, one `<h1>` each, no broken images, no JS exceptions. The only failed request in every cell is `fonts.googleapis.com` (sandbox egress), so best-practices 96 is an environment artifact.
- CLS: **0.00000** in all 18 axe-session cells and **0** in all three Lighthouse runs.
- Lighthouse mobile: `/` 98/100/96/100, `/canon/` 99/100/96/100, `/articles/genin-tarte-au-citron-canon/` 94/100/96/100 (perf/a11y/best-practices/SEO); LCP 2.1 s, 1.8 s, 2.9 s; TBT 50/0/0 ms. Lab only.
- Homepage `color-contrast`: **not a defect**. A first pass during the reveal animation reported 2 nodes (`.section-kicker-aa`, `.max-w-md`); with reduced motion, a full scroll pass and a 3 s settle, 8/8 runs were clean and computed colours were `rgb(107,76,6)` on `#f4efe6` and `rgb(232,198,112)` on `#161412`. Recorded as reveal-animation measurement noise, not a finding.
- Sitemap: 168 URLs, **0** targets missing from `dist`; 172 HTML files, 169 pages built.
- No environment-variable or credential blocker exists for the build; the site uses only `PUBLIC_*` build-time values with working defaults.

## 4. Root causes

1. **Two footer components with one landmark role.** `Footer.tsx` and `PolicyFooter.astro` were both written as page footers; the layout renders both (`BaseLayout.astro:222`) and only three routes opt out. Naming or demoting one (or wrapping the site footer in a labelled region) is the structural fix; the duplicate-contentinfo rule disappears as soon as the policy footer stops being a second `contentinfo`.
2. **Asides used as layout containers.** The article page composes `<aside>` for the reading rail, pull quotes and Canon navigation inside `<main>`; `complementary` semantics were assumed from the visual role, but an `aside` inside `main` is only a valid `complementary` when it is not nested in another landmark.
3. **No vertical padding on two text buttons.** The control column relies on `mt-2` + line box only; every other control in the card has padding (`Копировать ссылку` is 28 px high because of `pt-3`).
4. **`aria-label` on a container link.** The Canon card/transition links name the whole block with a sentence, overriding visible text — correct for the 15 dossiers (they need the intent verb) and wrong for the two transitions, whose visible words are the label.
5. **The a11y gate is opt-in and narrow.** The harness exists but is triple-gated (env var, tag list, single viewport, three routes); its green result describes a much smaller surface than the product ships.
6. **Pinned override vs moving advisory DB.** `overrides.minimatch = "11.0.1"` was a deliberate past fix (`dd4d98e`); it is now inside the vulnerable range, and no override exists for cross-spawn.

## 5. What to do / what not to do

Do:
1. Bump the two `overrides` (`minimatch ^11.0.9`, `cross-spawn ^7.1.2`) and regenerate the lock — smallest change that clears the red gate; validated green end-to-end.
2. Give the reading-control buttons vertical padding (e.g. `py-1.5`) — removes the only WCAG 2.5.8 failure at desktop widths.
3. Make the policy footer a labelled region or give the site footer a distinct name. For Label in Name, start with the two sitewide controls (search, copy-link) and the two Canon transitions — those are 4 edits covering 324 route-instances; the 15 Canon cards are a lower-priority ordering fix.
4. Make the a11y gate real: declare `@axe-core/playwright` as a devDependency, always run the axe block (fail if the module is missing instead of printing a note), add `wcag22aa` + `best-practice`, run one desktop viewport, and include `/canon/` and the static pages. This is the single highest-leverage change of the four: it is what keeps the other three from coming back.

Do not:
- Do not treat the 15 Canon card `label-content-name-mismatch` items as defects; only the 2 transitions are.
- Do not report the homepage contrast nodes; they are animation-state artifacts.
- Do not claim production/CrUX performance from this lab run; the preview server is uncompressed and local.
- Do not import Firefox/WebKit coverage: the Playwright Firefox download failed with `ECONNRESET`, so all browser evidence is Chromium 153.

## 6. Saved evidence

`README.md` (this file), `IDENTITY.md`, `REPORT.md` (Russian), `product-head.txt`, and:
`school-dependency-security.json`, `school-route-matrix.json`, `school-lighthouse.json`, `school-axe-target-size.json`, `school-axe-full.json`, `school-wcag-theme-axe.json`, `school-reading-controls-target-size.json`, `school-landmark-census.json`, `school-landmark-dom.json`, `school-canon-accessible-names.json`, `school-disposition-verification.json`, `school-home-reveal-contrast-noise.json`, `school-home-contrast-settled.json`, `school-axe-gate-blindness.json`, `school-label-in-name-census.json`, `school-class-guard-census.json` (naive class-guard calibration — kept as false-positive evidence, not a findings list), `shots/school-article-reading-controls-1440.png`.

## 7. Not verified

- Firefox/WebKit rendering and Safari-specific target-size behaviour.
- Real production bytes/compression, CDN headers, field Core Web Vitals.
- Network-reachable citation probing (`audit:source-links:strict --require-network`) — no general egress from the sandbox.
- The configured-analytics build path (CI's second build with `PUBLIC_GA_ID` etc.) was not re-run separately; the analytics-disabled build was.
- Accessibility impact was not validated with real assistive-technology users.
