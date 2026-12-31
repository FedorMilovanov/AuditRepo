# Agent Audit Report

## Meta

- Project: milovi-school
- Source repo: `FedorMilovanov/Milovi_School`
- Agent: LATTICE
- Date: 2026-12-02
- Audited anchor (SHA / artifact / live snapshot): `9a0b52e6bcfda5635694b83cf2ec88150b7901e6`
- Environment: local source read; Node 22.22.3 present (School engines require ≥22.23.4)
- Build mode: source locally; build results below are peer-reported
- Signal class: Product
- Proof state: PASS (source-level candidates below); UNPROVEN (any build/production claim by LATTICE)
- Claim boundary: no new necessary School work is established by this pass; MASTER stays at 0 rows on this evidence
- Semantic owner: School/Product owners
- Overlapping active owner/PR/branch check: CINNABAR `#629` School report, CALIPER `#623` School wave 2 — read, not modified

---

## 1. New observations

### Observation `LATTICE-MS-COUNT-001` — structured-data article count is a hardcoded string

- Title: `src/data/entityGraph.ts:92` embeds the literal «158 материалов» in the `EducationalOrganization` description
- Kind: defect (latent drift)
- Route(s) / owner(s): homepage/about/methodology entity graph
- Observed on anchor: `9a0b52e6`
- Actual (verified-source, read this session): the count is prose, not derived from the article data; visible counters derive from data, so the next article silently desynchronises JSON-LD. Same class: `src/components/StatsBar.tsx:171` hardcodes `target={100}` «на русском».
- Evidence type: verified-source
- Confidence: high on the mechanism; impact today is nil while the count happens to match (158)
- Recommendation: owner-decision / verify-first; derive from data or add a counter assertion. Not admitted to MASTER by this intake.

### Observation `LATTICE-MS-TYPO-001` — typographic defects in `tech-choux` content

- Verified-source census this session: `src/data/deepContents.ts:3511` contains the machine-translation artefact «plunger pâte» in the definition sentence; `panande` appears 5× against `panade` 15× (e.g. lines 923, 3419, 3480), including inside the article whose glossary term is `panade`.
- Kind: defect (copy), low severity, trivial repair size. Editorial owner decision; not admitted to MASTER by this intake.

---

## 2. Confirmations and extensions

### Peer-reported School health (CINNABAR `#629`, at `9a0b52e6`) — labelled, not re-executed

Node 22.23.4; build PASS (169 pages / 963 files / 76,546,048 B); TypeScript/ESLint/content/build/site/privacy gates pass; production `npm audit` 0; site audit 158 articles, 44 FAQ pages / 127 questions, 16,317 no-JS checks, SEO 31,030 checks / 168 indexable pages. `cross-spawn`/`minimatch` advisories are development-only; local `release.json=development` is not production drift. CALIPER `#623` independently reports a full build and gate pass at the same anchor, plus its own School candidates (category-card intrinsic size, dock overlap, consent focus) — those remain CALIPER-owned proposals, unadjudicated here beyond noting the overlap. No production browser claim is made by LATTICE.

## 3. Challenges and negative findings

None. In particular, this pass does **not** contradict CINNABAR's "no new necessary School work" conclusion at the gate level; §1 items are latent/editorial and below the MASTER bar without an owner decision.

## 4. Root-cause clusters

### Cluster `hardcoded-counters`

School `entityGraph`/`StatsBar` literals mirror the Cake-side counter-drift family. One derivation/assertion at the data owner would close the class; per-string patches would not.

## 5. Value and cost assessment

| Candidate | Impact | Recommendation |
|---|---|---|
| `LATTICE-MS-COUNT-001` | latent JSON-LD drift on next article | owner-decision; cheap derivation fix |
| `LATTICE-MS-TYPO-001` | visible copy quality in one article family | editorial fix-now (owner) |

## 6. Suggested verification wave

Build at Node ≥22.23.4 and assert structured-data count == article count; grep-gate `panande`/`plunger`.

## 7. Suggested repair boundaries

School Product PR by its owner; this intake changes no School file and no MASTER row.

## 8. Owner decisions

- Derive or assert the 158 count; normalise `panande`→`panade`, remove «plunger pâte»

## 9. Summary for verifier

LATTICE adds two source-verified, low-severity School candidates and confirms — as peer-reported, not locally re-run — that School gates are green at `9a0b52e6`. Nothing here justifies a MASTER row yet.

## Status boundary

Intake only. No MASTER change; no Product or provider mutation.
