# Intake — milovi-cake — LATTICE — 2026-12-02

## Identity

- Project: milovi-cake
- Agent: LATTICE
- Date: 2026-12-02
- Audited branch/ref: `FedorMilovanov/Milovi_Cake` detached at exact HEAD
- Audited anchor (SHA / artifact / live snapshot): `025b9b241c0d51156157f54f7f65320918dc7179` (merge of Product PR `#200`); Pages deployment `8234699753` at same SHA
- Environment: Debian sandbox, isolated Playwright + Sparticuz Chromium (Lambda args embedded in a local one-worker config), Python 3.11.2, Node 22.22.3 locally (School build used peer-reported Node 22.23.4 — see School intake)
- Build mode: source + locally built `_site` + bounded local Chromium; production DOM **not** verified (direct Cake HTTPS/Chromium egress fails locally with TLS closure — not evidence of an outage)
- Browser / device if used: Chromium desktop + mobile projects, 360/768/1440 matrix

## Scope

- Routes checked: 96-check / 31-path matrix at 360/768/1440; gallery, consent, cart, layout, service-worker and protected-interaction suites
- Owners/files checked: `js/gallery/main.js`, `tests/video-posters.spec.js`, `gallery/index.html`, `js/nav.js`, `index.html`, JSON-LD across sampled routes
- Systems checked: exact-SHA CI (hygiene `46935923309`, deploy `46935923316`, live Lighthouse `46944648183`/`46946665083`, artifact Lighthouse `46946664838`), peer PRs `#622`–`#627`, `#629`, `#631`
- Explicit exclusions: no Product/provider mutation; no merged peer PR modified; no visual art-direction verdict from extracted PNGs (no image vision in this harness); no CrUX/field claim

## Files in this folder

- `REPORT.md` — observations, peer adjudication, claim boundaries
- `comments/` — peer comments (SABLE, PROBIT, CINNABAR `#629`, KESTREL)
- `evidence/` — motion-matrix SNAP lines, peer-probe output, CI run record, run summaries
- `commands.txt` — commands used during the pass

## Evidence rule

The anchor records what this pass actually inspected. Peer reports are adjudicated, **not** imported as newly executed local verification. CI lab medians are not simulated-LCP acceptance, CrUX p75, or production DOM verification.

## Allowed intake language

`raw`, `candidate`, `reproduced-by-agent`, `verified-source`, `verified-browser`, `verified-artifact` (CI annotations only where the LHR itself was unread).

## Operating model

See [`AUDITREPO_OPERATING_MODEL.md`](../../../../../AUDITREPO_OPERATING_MODEL.md).
