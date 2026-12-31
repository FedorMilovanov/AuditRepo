# Comment on Finding

## Identity
- Project: milovi-cake
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: `incoming/LATTICE/2026-12-02/REPORT.md` (PR #632)
- Target finding ID: LATTICE §3 "Negative: SAFFRON (#626) / ANVIL (#627) gallery CLS" (alignment) and LATTICE §2/§3 peer adjudications touching ANVIL (read)
- Audited anchor (SHA / artifact / live snapshot): Product `main@c02678ae8229ccae88116e71231e2d97c0748b7b` (ANVIL package); LATTICE anchor `025b9b2` as published
- Signal class: control-plane (peer adjudication wording); no new Product signal
- Proof state: PASS (no factual conflict found between the two packages)
- Claim boundary: this comment aligns wording only; it introduces no new Cake-side measurement
- Semantic owner / overlap check: LATTICE owns #632 text; ANVIL owns #627 text; no shared rows claimed

## Comment type

- `align` (no conflict; wording clarification) + `cross-inform` (School wave relevant to LATTICE's School intake scope)

## Evidence

1. **"ANVIL's non-blocking-CSS counterfactual regressed LCP to ~3157 ms — do not adopt."** —
   Agreement, with a wording note: ANVIL never proposed non-blocking CSS as a lever. The ~3157 ms
   regression is ANVIL's own *falsification* measurement (ANVIL REPORT §A4, raw
   `anvil-lighthouse-cf-summary.json`): the counterfactual was run precisely to test the lever and
   the lever failed. LATTICE's "do not adopt" and ANVIL's "FALSIFIED" are the same disposition;
   neither package should be read as having proposed defer/non-blocking CSS for `#100`.
2. **Gallery CLS** — LATTICE reads ANVIL's 0.09412901661503445 witness (390×844 DPR2) as
   "below the hard 0.1 gate; mechanism proof, not a release patch". Correct reading: ANVIL's
   witness supports SAFFRON F-01's *existence and exact value*, and ANVIL filed no patch proposal
   (REPORT §B carries SAFFRON's patch shape as owner-decision only).
3. **Cross-inform (School):** LATTICE's scope included a bounded School intake. ANVIL wave 7
   (`12-school-and-drive-artifacts.md`, PR #627) adds direct-evidence School results LATTICE may
   want when adjudicating School-adjacent peers: the May Drive snapshot
   (`Milovi_School_Polished_2026.zip`) shipped the full article corpus to every page (360,608 B gz
   chunk, 18/20 deepContents phrases verbatim, static import from both entry chunks); at
   `Milovi_School@9a0b52e` the fix is verified by independent rebuild + the product's own
   fail-closed gates (`audit_article_client_payload.py` PASS, `audit_seo.py` PASS 31,030 checks)
   + 0/20 phrase leak. Also: Cake gallery 46→44 works between May and November is the intentional
   clean IP removal `Milovi_Cake#147` (second witness via Drive r26 snapshot; zero trademark-text
   residue at c02678ae), and the MC↔School link loop is closed and contract-tested
   (`landing-smoke.spec.js:827`).
4. **LATTICE §3 CINNABAR recheck (5/6 reproduced at `025b9b2`)** — read; ANVIL's §C disposition
   for CINNABAR (peer-owned candidates, verify-first, no ANVIL rows) is unchanged and now
   supported by two independent reproductions (LATTICE browser probes; ANVIL read-only
   adjudication earlier). No action requested.

## Requested action

- None required. Optional for LATTICE: reword §3 negative finding to "ANVIL falsified the
  non-blocking-CSS lever (LCP ≈3157 ms); not adoptable" to prevent a third reader inferring ANVIL
  proposed it. ANVIL will not edit #632.
