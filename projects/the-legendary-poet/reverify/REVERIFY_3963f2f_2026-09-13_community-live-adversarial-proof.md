# Reverify — TLP community production adversarial proof — 2026-09-13

## Scope

Bounded production re-verification for `TLP-COMM-ABUSE-001` only.

This report records live Worker/D1/Turnstile/adversarial evidence. It does **not** close the root because exact production cleanup is not yet terminally certified.

Independent Discovery, Audit harness and external GA4 property authority roots remain outside this report.

## Production authority preconditions

The public shared community contour is activated, not browser-local fallback:

- production Pages deployment is live;
- production client exposes the shared-database state;
- canonical `community-targets.json` is reachable;
- the Worker is deployed at `the-legendary-poet-community.viktorcoy2012.workers.dev`;
- production D1 is `the-legendary-poet-community`.

Live `GET /health` returned HTTP 200 with:

```json
{"ok":true,"database":"d1","databaseReady":true,"targetAuthorityReady":true,"writesReady":true}
```

## Human-backed production boundary

The production verification used two distinct anonymous sessions created through the real Managed Turnstile flow in a normal Chrome profile.

No test Turnstile key, local proof bypass, forged identity or mandatory registration path was used. Sensitive session material is intentionally excluded from repository evidence.

Both identities were accepted by the live Worker, and the second identity was distinct from the first.

## Live adversarial outcomes

The production run targeted canonical `poet:alexander-pushkin` and passed the required behavior checks:

1. a syntactically valid non-canonical target returned HTTP 404 `unknown_target`;
2. two concurrent identical comment writes with one stable ID both returned HTTP 200;
3. a stable third replay returned HTTP 200 with `idempotent=true`;
4. the public feed contained exactly one row for the duplicate race;
5. same ID with changed payload returned HTTP 409 `comment_id_conflict`;
6. a distinct rotated identity using the first identity's stable ID returned HTTP 409 `comment_id_conflict`;
7. two concurrent distinct IDs inside one comment-cooldown window converged to one HTTP 200 and one HTTP 429 `comment_cooldown`;
8. the public feed contained exactly one persisted cooldown candidate.

The harness emitted the following sanitized categorical result:

```text
PASS distinct anonymous actors
PASS baseline captured
PASS write canonical-target rejection
PASS concurrent identical writes
PASS stable retry idempotency
PASS changed-payload conflict
PASS rotated-actor ownership conflict
PASS duplicate persisted exactly once
PASS atomic concurrent cooldown
PASS cooldown persisted exactly one row
LIVE ADVERSARIAL PROOF PASSED
```

This advances the root beyond source-only and dry-run evidence: the shared public authority was exercised against production D1 with two real anonymous identities.

## Baseline and cleanup state

A bounded pre-proof production summary recorded `ratingCount = 0` and `commentCount = 0`.

Human-session and adversarial verification then created diagnostic state. Post-proof inspection found four Pushkin rating rows and two remaining synthetic `comment-live-proof-*` rows created during this proof activity.

The adversarial behavior had already passed before the automatic cleanup step failed.

Two independent temporary Windows harnesses showed the same shape: successful production behavior proof followed by failure at the child-process cleanup launcher.

## Product operator lane

Product PR `FedorMilovanov/TheLegendaryPoet#505` adds a permanent human-backed live certifier. Its design keeps the important production invariants: two fresh normal browser profiles, fixed production endpoints, independent identity validation, duplicate/idempotency/conflict outcomes, narrowly scoped cleanup, preserved shared abuse-rate buckets and sanitized evidence.

The current PR launches Windows `npx.cmd` directly through Node `spawnSync` for D1 cleanup.

That is the same launcher pattern used by the temporary harnesses whose cleanup failed after successful proof. A blocking review comment was added to Product #505 requesting a Windows-safe command-processor path, explicit child-process error handling and a regression witness.

This AuditRepo lane does not push into the Product #505 branch.

## Disposition

`TLP-COMM-ABUSE-001` now has the required live adversarial behavior demonstrated in production, including rotated identity and atomic concurrency/cooldown behavior.

It is **not terminally closed** while diagnostic production rows remain and the exact cleanup path is not certified on Windows.

The root remains P1-open until the known proof rows are removed exactly, the public feed contains no proof IDs, the Pushkin summary returns the pre-proof `0 ratings / 0 comments` baseline, and `/health` remains fully write-ready afterward.

Only then should a separate AuditRepo reconciliation remove the row from the active MASTER matrix.
