# Reverify — TLP-COMM-ABUSE-001 terminal live closure — 2026-09-13

## Scope

Bounded terminal reconciliation for `TLP-COMM-ABUSE-001` only. Discovery, audit-harness and external GA4-property roots are unchanged.

- AuditRepo closure base: `8c1701ce5b97f0781583743c53b08780a816bfff`.
- Current Product `main`: `e5d34db4106533cad17f80ce6c52782330803dff`.
- Exact current Pages deployment run `34722831954`: `success`.
- Product #505 added the permanent operator live certifier; it does not replace the direct production outcomes recorded below.
- Community Worker/client runtime behavior used by the proof is unchanged from the previously certified authority path; #505 adds operator certification/validation support rather than a new public mutation model.

## Production readiness

The live Worker endpoint is `the-legendary-poet-community.viktorcoy2012.workers.dev`, backed by production D1 `the-legendary-poet-community`.

A fresh post-cleanup `GET /health` returned HTTP 200 with:

```json
{"ok":true,"database":"d1","databaseReady":true,"targetAuthorityReady":true,"writesReady":true}
```

The canonical production target manifest remained reachable and the tested target was `poet:alexander-pushkin`.
## Live adversarial outcomes

Two distinct production anonymous actor sessions were minted through the real Managed Turnstile path in ordinary Chrome. No test sitekey, synthetic proof token, forged session, mandatory registration or secret read was used.

The live Worker/D1 contour then passed:

1. authenticated non-canonical target mutation -> HTTP 404 `unknown_target`;
2. two concurrent identical comment writes with one stable ID -> two HTTP 200 responses;
3. stable replay -> HTTP 200 with `idempotent=true`;
4. public readback -> exactly one row for the duplicate race;
5. same ID with changed payload -> HTTP 409 `comment_id_conflict`;
6. a distinct rotated actor reusing the first actor's stable ID -> HTTP 409 `comment_id_conflict`;
7. two distinct concurrent comment IDs inside one actor cooldown window -> one HTTP 200 and one HTTP 429 `comment_cooldown`;
8. public readback -> exactly one persisted cooldown candidate.

The sanitized harness result reached `LIVE ADVERSARIAL PROOF PASSED` before cleanup.

## Exact cleanup and terminal post-condition

The first automatic child-process cleanup attempt failed after the behavior proof. That failure did not invalidate the already observed Worker outcomes, but it did prevent closure until cleanup was completed independently.

Production D1 was then queried directly. All synthetic `comment-live-proof-*` rows were enumerated and removed; the delete changed exactly four comment rows across the accumulated proof attempts. Four synthetic Pushkin rating rows created after the known zero baseline were enumerated by exact row ID and removed. Helpful-vote rows were already zero.

Shared `tlp_rate_buckets` were deliberately preserved because they are production abuse-control state, not public test content.
After cleanup, direct D1 counts were:

- ratings: `0`;
- comments: `0`;
- helpful votes: `0`;
- `comment-live-proof-*` rows: `0`.

An independent public API read then returned:

- `GET /v1/summary?targetType=poet&targetId=alexander-pushkin` -> HTTP 200, `ratingCount=0`, `commentCount=0`;
- `GET /v1/comments?...limit=50` -> HTTP 200, zero public comments and zero proof IDs;
- `GET /health` remained fully write-ready.

No actor token, Turnstile secret, session secret or network secret is retained in this repository receipt.

## Disposition

The terminal outcome required by `TLP-COMM-ABUSE-001` is now directly demonstrated in production: ready D1/target/write authority, real Turnstile-backed anonymous sessions, target rejection, concurrent duplicate convergence, explicit idempotency, immutable-ID conflict handling, rotated-identity isolation and atomic cooldown behavior, followed by verified removal of synthetic public state.

The merged Product #505 certifier remains the reusable operator path for future repetition. This receipt does not claim that its hidden-TTY prompt flow was executed during this transaction; closure rests on the live outcomes above.

`TLP-COMM-ABUSE-001` is therefore `closed-by-live-production-proof` and should leave the active MASTER matrix.

Matrix movement on current AuditRepo base:

- P1: `1 -> 0`;
- P2: stays `3`;
- P3: stays `0`;
- total active: `4 -> 3`.
