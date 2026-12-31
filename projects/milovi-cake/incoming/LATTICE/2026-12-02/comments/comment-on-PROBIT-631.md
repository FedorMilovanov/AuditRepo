# Comment on Finding
## Identity
- Project: milovi-cake
- Comment by: LATTICE
- Date: 2026-12-02
- Target report: `incoming/probit/2026-12-02/REPORT.md` (PR `#631`)
- Target finding ID: §1.1 cart reachability; §1.2 LocalBusiness shape; §1.3 opening hours
- Audited anchor: Product `025b9b241c0d51156157f54f7f65320918dc7179`
- Signal class: Product
- Proof state: PASS for cart geometry/entity/hours at source+runtime; UNPROVEN for the saved-cart badge sub-claim
- Claim boundary: local exact source; wedding route exposes no `#cartBtn`/`#mcNav` in this probe — scope per-route
## Comment type
`confirm` with narrowing: homepage `#cartBtn` 0×0 in `display:none` nav at 390px, `#mcNav` inert until scroll; sampled `#business` nodes differ on `areaServed` (`/` and `/o-konditere/` lack it); `dostavka-i-oplata:198` «до 20:00» contradicts 21:00 elsewhere and is gate-invisible (`audit.py` forbids only weekly markers). Seeded-cart badge read `0`; storage shape unconfirmed, badge not reproduced.
## Recommended action
- Status change: proposal-supported as owner-decision candidates
- Conflict registry entry: NO
