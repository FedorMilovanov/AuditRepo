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
* **Observed Failure:** In `MyslennayaBody.astro:71`, a 4-row comparison table between healthy biblical meditation and morbid introspection (`<table class="manuscript-table">`) is rendered directly as a block child of the article body without a dedicated semantic scrolling wrapper container (`<div class="table-scroll" tabindex="0" role="region">`).
* **Distinction between Wrapper Absence and Scrollability:** The table element itself (`<table class="manuscript-table">`) possesses CSS `overflow-x: auto`, meaning horizontal scrolling is functional directly on the table element. What is missing is a dedicated semantic wrapper container that provides keyboard focusability (`tabindex="0"`), clear touch boundary framing, and accessible region labeling (as implemented in `gill-context`).
* **DOM Behavior (calibrated with W61 / Sever-Glas):** On a 390px viewport, `article rect = table rect = 310.8px` (and 246.4px on a 320px viewport). The table's `scrollWidth = 339px` causes an internal horizontal scroll delta of ~30px on 390px (and ~95px on 320px) inside the table's `overflow-x: auto`.
* **Root Viewport Behavior:** Root horizontal blowout is not observed at 390px or 320px. While `html, body { overflow-x: clip }` is present in the global stylesheet, causal attribution to root clipping is not asserted without an isolated control test.
* **Resolution Path:** Coordinate with Issue #577 (`SYS-STRUCTURED-CONTENT-RESPONSIVE-PRESENTATION`) for responsive stacked reflow (`data-responsive-layout="stacked-prose"` / card layout), while handling keyboard and assistive technology scrolling under `SYS-READING-TABLE-KEYBOARD-SCROLL`.

### Cohort B: Content Frontmatter Title Hygiene vs Governed Dateline Invariant (DEF-03)
* **Mapped System Theme:** `ST-EDITORIAL` (Content layer / `WORK_QUEUE` candidate; distinct from dateline slots).
* **Observed Failure:** Frontmatter `title` in canonical MDX files (`otstuplenie-chto-govorit-bibliya.mdx`, `podrostok-za-kadrom-roditelyam-posle-razoblacheniya.mdx`, etc.) contains a hardcoded brand suffix (` | Господь Бог — Сила Моя`).
* **Actual Invariant & Scope Boundary:** The governed metadata dateline contract (`SYS-EDITORIAL-DATELINE-SLOT-SEMANTICS`) is closed (56/56 approved records; label vs exact instant divergence is an approved design decision, not a defect). DEF-03 does **not** reopen or belong to `SYS-EDITORIAL-DATELINE-SLOT-SEMANTICS`. Instead, it represents an unmigrated frontmatter title hygiene defect within the content layer (`data/articles/*.mdx`).
* **Impact:** Downstream title doubling when layout templates append the site brand:
  1. OpenGraph `og:title` duplicates brand.
  2. JSON-LD Schema.org `Article.headline` contains the brand suffix.
  3. `BreadcrumbList` item 3 displays the brand suffix.
  4. Series navigation (`seriesPrev.data.title`) displays the brand suffix.
* **Resolution Path:** Strip brand suffixes from MDX frontmatter titles, keeping them in `WORK_QUEUE` candidate status without perturbing closed metadata SSOT.

### Cohort C: Bibliography Freezing & Link Gate Asymmetry (DEF-01)
* **Mapped Component:** `DiotrophesDraft.astro:319-326`.
* **Observed Failure:** In the `authority-capture` section, cards for Mark Driscoll and Bill Gothard display fallback `#sources` anchors rather than active evidence record links.
* **Root Cause & Policy Boundary:** A hardcoded ternary `card.id === 'darrin-patrick'` bypassed the `readerLinksForCard` helper function.
* **Owner Mandate:** Held evidence links must **not** be unlocked or exposed without explicit policy and rights admission. The cards remain on intentional editorial **HOLD** pending primary legal/rights clearance.

### Cohort D: Print Engine Geometry Compromise (DEF-04)
* **Mapped Component:** `DiotrophesWave11Draft.astro:21`.
* **Observed Behavior:** `<FaithfulWitnessSupplement />` rendered outside `<main>`.
* **Root Cause:** Known Chromium PDF Print engine bug causing a 24-page drop when `<main>` encloses both components.
* **Classification:** Verified intentional architectural compromise (accepted owner decision). Does not violate accessibility rules (passes axe region check).

### Cohort E: Asset Projection & PWA Offline Autonomy (DEF-05)
* **Mapped System Theme:** `ST-CACHE` (`SYS-HEAD-ASSET-PROJECTION-PROLIFERATION`).
* **Observed Behavior:** Direct CDN links to `upload.wikimedia.org` in `kod-da-vinchi/EvidenceSection.astro`.
* **Status:** Maintained on **optional / HOLD**; offline PWA caching is not an active mandatory product requirement for this article pilot.

---

## 3. Preservation of Invariants
- **No changes to Product repo:** All analysis and patch synthesis performed strictly within AuditRepo.
- **Canonical Master Arithmetic:** Maintained at exactly 39 active work units.
- **Strict Evidence Trail:** Grounded in commit SHAs, line numbers, and primary historical witnesses.
