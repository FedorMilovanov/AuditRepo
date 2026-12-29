# TLP-COMM-ABUSE-001 — terminal production live proof

Date: 2026-09-12
Labels: `verified-source`, `verified-browser`, `verified-live`, `security`, `production`

## Anchor

- Product source/deploy anchor: `b216e100d51eef951fb7ef170c4e2689d89064bc`.
- GitHub Pages run `34655373996`: completed / success on that exact Product SHA.
- Production Worker: `https://the-legendary-poet-community.viktorcoy2012.workers.dev`.
- Production D1: `the-legendary-poet-community`.
- AuditRepo evidence base: `1e954e1d766e2fe33e1f8c11c6bb01c8807d69ae`.
- Live attestation boundary: `2026-09-12T15:37:20+03:00`.

This receipt records the terminal external/live evidence that was still missing after the source/runtime community repair. It does not rewrite Product code and does not claim ownership of analytics, discovery, A11Y or audit-harness lanes.

## Source mechanism witness

Current Product source keeps one trusted Worker/D1 boundary:
- anonymous actor authority is minted only after server-side Turnstile verification;
- actor tokens are HMAC-signed and expire;
- network abuse keys are server-derived HMACs, never client authority;
- public mutation targets must exist in the release-generated `community-targets.json`;
- comment ID idempotency is bound to actor + normalized immutable payload;
- concurrent comment cooldown is enforced inside the D1 insert statement, not by a read-before-write race.The Worker source also keeps rating uniqueness per target/actor, helpful uniqueness per comment/actor, atomic network budgets and fail-closed `/health` readiness over D1 tables, target authority and required secret bindings.

## Live deployment/readiness witnesses

Independent live reads after the successful Pages deployment established:
- `GET /health` → HTTP 200 with `ok=true`, `database=d1`, `databaseReady=true`, `targetAuthorityReady=true`, `writesReady=true`;
- production `/community-targets.json` is reachable and includes the canonical published target inventory;
- `/ratings` renders shared mode: “Общая база синхронизирована для всех посетителей”;
- the formerly deployed-local-only frontend condition is therefore no longer the production state.

## Real Turnstile-backed actor proof

The live write path was exercised in a separate ordinary Chrome 153 profile connected through CDP only after browser startup.
- Product JavaScript executed normally and `navigator.webdriver === false`.
- The official Cloudflare Managed Turnstile challenge loaded from `challenges.cloudflare.com`.
- The visible widget measured 300×71 px and was completed by a normal click in the visible checkbox zone.
- No test sitekey, test secret, synthetic token, CAPTCHA bypass or secret read was used.
- The resulting production `POST /v1/session` returned HTTP 200 and the application persisted a signed actor session.
- A second independent Turnstile completion minted a different anonymous actor identity.

No actor tokens or actor UUIDs are retained in this report.

## Live adversarial mutation packageUsing the first real actor session against production:

1. A canonical-shape rating mutation against a non-existent poet target returned HTTP 404 / `unknown_target`.
2. Two simultaneous identical `POST /v1/comment` requests using the same actor, comment ID and normalized payload both returned HTTP 200.
3. Public readback then contained exactly one row for that comment ID, proving convergence rather than duplicate storage.
4. Reusing the same comment ID with changed text returned HTTP 409 / `comment_id_conflict`.
5. A different new comment inside the same actor cooldown returned HTTP 429 / `comment_cooldown`.

Using the second real actor session:
- replaying the first actor's comment ID with the same visible payload returned HTTP 409 / `comment_id_conflict`;
- this proves idempotency ownership does not migrate across rotated anonymous identities.

Together these witnesses exercise target rejection, concurrent duplicate convergence, immutable-payload conflict handling, atomic cooldown behavior and rotated-identity isolation on the live Worker/D1 contour.

## Production cleanup proof

Before cleanup, an exact D1 query scoped only to the two test actor identities / test comment reported:
- 2 test ratings;
- 1 test comment;
- 0 helpful votes.

Those exact test rating/comment rows were deleted from the remote D1. A second exact query returned 0 / 0 / 0.
The public Worker summary for `poet:alexander-pushkin` then independently returned `ratingCount=0` and `commentCount=0`, and `/ratings` again rendered 0 votes / 0 comments while `/health` remained fully green.

Transient network rate-bucket hits were intentionally not reset: they are the production abuse-control mechanism, not reader-visible test content, and removing them would weaken the very security boundary being verified.## Disposition

The previously missing terminal production evidence for `TLP-COMM-ABUSE-001` is now satisfied:
- intended Pages client activation is live;
- Worker/D1 readiness is live and fail-closed;
- real Turnstile-backed anonymous sessions work without registration;
- live target authority rejects unknown targets;
- concurrent identical comment retries converge to one row;
- payload mutation and cross-actor ID reuse are rejected;
- per-actor cooldown is enforced;
- temporary reader-visible test data was removed and independently verified absent.

On evidence, the P1 root is ready to leave the active MASTER matrix.

## Concurrent-edit boundary

At the time this receipt was written, another active AuditRepo worktree/branch `audit/current-control-plane-consolidation-20260912` had fresh uncommitted ownership of `projects/the-legendary-poet/verified/MASTER_BUG_MATRIX.md` for a separate GA4 property-authority decision.

Per `CONCURRENT_EDIT_PROTOCOL.md`, this evidence-only branch deliberately does **not** edit MASTER, counts, the GA4 receipt or that agent's owner-decision row. The eventual current-base reconciliation should remove only `TLP-COMM-ABUSE-001`, recalculate counts from its then-current matrix base, and preserve all independent analytics/A11Y/discovery/audit roots.

This is a file-ownership deferral only; it is not a technical or evidence blocker on the community P1 root.
