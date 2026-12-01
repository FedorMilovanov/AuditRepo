# WORKING SYNTHESIS — SLOT 5 (GROUP 5) FORENSIC AUDIT

**Agent:** `ARENA-SUPER-MAX-EXPERT-SLOT5` (Агент «Веритас-5»)  
**Date:** 2026-12-01  
**Scope:** 16 Route Profiles in Group 5 (indices 4, 9, 14, 19, 24, 29, 34, 39, 44, 49, 54, 59, 64, 69, 74, 79)  
**Product Anchor:** `FedorMilovanov/gb-is-my-strength` @ `b3b054c3126a1f15f3a4107764127584c44932c0`  
**AuditRepo Anchor:** `FedorMilovanov/AuditRepo` @ branch `arena/d9fe9784-auditrepo`

---

## 1. Objectives & Wave Boundary
This working document establishes the root-cause clustering and system themes alignment for the 16 audited articles of Slot 5. It bridges raw evidence collected in `incoming/arena-slot5-supermax/2026-12-01/` with the active canonical backlog (`MASTER_BUG_MATRIX.md` and `SYSTEM_THEMES.md`).

---

## 2. Root-Cause Clustering of Discovered Defect Cohorts

### Cohort A: Responsive Presentation of Structured Datasets (DEF-02)
* **Mapped System Theme:** `SYS-STRUCTURED-CONTENT-RESPONSIVE-PRESENTATION` (Issue #577).
* **Observed Failure:** In `MyslennayaBody.astro:71`, a 4-row comparison table between healthy biblical meditation and morbid introspection (`<table class="manuscript-table">`) is rendered directly as a block child of the article body without any scrolling container or card transformation.
* **Root Cause:** Incomplete sitewide implementation of responsive table patterns. While the pilot in `gill-context` (7 tables) implements `.table-scroll`, standalone article components migrated from earlier HTML prototypes frequently omit the wrapper.
* **DOM Behavior (calibrated with W61 / Sever-Glas):** On 390px viewport, `article rect = table rect = 310.8px` (and 246.4px on 320px). `scrollWidth = 339px` causes an internal horizontal scroll delta of ~30px (and ~95px on 320px) inside the table's `overflow-x: auto`. Root viewport horizontal blowout is prevented by global `html, body { overflow-x: clip }`.
* **Resolution Path:** Apply patch from `repairs/REPAIR_PROPOSALS.md` adding `<div class="table-scroll" tabindex="0" role="region">` and consider stacked reflow under #577.

### Cohort B: Metadata SSOT & Frontmatter Suffix Contamination (DEF-03)
* **Mapped System Theme:** `ST-EDITORIAL` (`SYS-EDITORIAL-DATELINE-SLOT-SEMANTICS` / metadata projection).
* **Observed Failure:** Frontmatter `title` in canonical MDX files (`otstuplenie-chto-govorit-bibliya.mdx`, `podrostok-za-kadrom-roditelyam-posle-razoblacheniya.mdx`, etc.) contains the hardcoded brand suffix ` | Господь Бог — Сила Моя`.
* **Root Cause:** Historical migration artifact from static HTML where `<title>` tags included the site brand. When content was transferred to MDX, the string was copied into `title` instead of keeping `title` clean and letting the Astro layout append the brand string.
* **Impact:** Multiple downstream contaminations:
  1. OpenGraph `og:title` duplicates brand.
  2. JSON-LD Schema.org `Article.headline` contains brand suffix.
  3. `BreadcrumbList` item 3 displays brand suffix.
  4. Series navigation (`seriesPrev.data.title`) displays brand suffix.
* **Resolution Path:** Apply patch from `repairs/REPAIR_PROPOSALS.md` stripping the brand suffix from MDX frontmatter.

### Cohort C: Bibliography Freezing & Link Gate Asymmetry (DEF-01)
* **Mapped Component:** `DiotrophesDraft.astro:319-326`.
* **Observed Failure:** In the `authority-capture` section, cards for Mark Driscoll and Bill Gothard fail to display their evidence record links, falling back to `#sources`.
* **Root Cause:** A hardcoded ternary `card.id === 'darrin-patrick'` bypassed the `readerLinksForCard` helper function. The author placed those cards on hold pending independent legal report locators, but left the Astro template in an asymmetric state compared to subsequent sections.
* **Resolution Path:** Unify the source link mapping using `readerLinksForCard(card)` as specified in `repairs/REPAIR_PROPOSALS.md`.

### Cohort D: Print Engine Geometry Compromise (DEF-04)
* **Mapped Component:** `DiotrophesWave11Draft.astro:21`.
* **Observed Failure:** `<FaithfulWitnessSupplement />` rendered outside `<main>`.
* **Root Cause:** Known Chromium PDF Print engine bug (documented in `scripts/diotrophes-wave12-browser-contract.mjs`) causing a 24-page drop when `<main>` encloses both components. The author explicitly opted for an accessible `<section aria-labelledby="...">` outside `<main>` to maintain PDF page integrity.
* **Status:** Verified intentional compromise; does not violate accessibility rules (passes axe region rule).

### Cohort E: Asset Projection & PWA Offline Autonomy (DEF-05)
* **Mapped System Theme:** `ST-CACHE` (`SYS-HEAD-ASSET-PROJECTION-PROLIFERATION`).
* **Observed Failure:** Direct CDN links to `upload.wikimedia.org` in `kod-da-vinchi/EvidenceSection.astro`.
* **Root Cause:** Quick prototyping using external Wikimedia Commons URLs for papyrus and codex images.
* **Impact:** Inability to load images offline when using Service Worker PWA cache.
* **Resolution Path:** Localize assets into `public/images/articles/kod-da-vinchi/`.

---

## 3. Preservation of Invariants
- **No changes to Product repo:** All analysis and patch synthesis performed strictly within AuditRepo.
- **Canonical Master Arithmetic:** Maintained at exactly 39 active work units.
- **Strict Evidence Trail:** Grounded in commit SHAs, line numbers, and primary historical witnesses.
