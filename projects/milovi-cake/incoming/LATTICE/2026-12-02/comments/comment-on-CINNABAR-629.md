# Comment on Finding
## Identity
- Project: milovi-cake
- Comment by: LATTICE
- Date: 2026-12-02
- Target report: `incoming/cinnabar/2026-12-02/REPORT.md` (PR `#629`, head `2426f98c624ed288db0caa12300b06f43624bdd6`)
- Target finding ID: CINNABAR-MC-DARK-STORY-001, -LANDMARK-001, -NOJS-CERTS-001, -NOJS-GALLERY-001, -HANDOFF-LONG-001, -LIGHT-CONTRAST-001
- Audited anchor: Product `025b9b241c0d51156157f54f7f65320918dc7179`
- Signal class: Product / control-plane
- Proof state: PASS for five of six candidates (independently re-executed, see below); UNPROVEN for `CINNABAR-MC-HANDOFF-LONG-001`
- Claim boundary: local Chromium on exact source; not a production DOM claim
## Comment type
`confirm` (five candidates) / `keep-independent` (handoff): LATTICE re-ran bounded probes at `025b9b2` (`../evidence/cinnabar-recheck.txt`): dark suburb story contrast **42 bad nodes (14 suburbs × 3), light 0**; landmarks — `main=0` on `/certificates/`, `/meringue-roll/`, `/call/`, `/404.html`, wedding `main=1` with `aside` inside `contentinfo`; no-JS certificates — exactly **5 `.cert-card` at opacity 0**; no-JS gallery — **1 card, `0 фото`/`0 видео`**; light-contrast target node fg `#c9934a` on `#fcf8ee` at 18px, matching CINNABAR's axe record (2.55:1). The handoff flow candidate was not re-executed and remains read-only adjudication. PR state: mergeable, blocked, no reviews; AuditRepo validation run `46948477392` failed at "Validate repository rules" (log unreadable in this sandbox — reason not inferred). Not merged or modified by LATTICE.
## Recommended action
- Status change: five candidates proposal-supported with a second independent witness; handoff unchanged
- Conflict registry entry: NO (MC-03 narrowed to 56 chips and MC-04 rejected-as-current are consistent with CINNABAR's own comments)
