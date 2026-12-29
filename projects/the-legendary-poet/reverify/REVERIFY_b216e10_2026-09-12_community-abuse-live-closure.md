# TLP-COMM-ABUSE-001 — terminal production closure reverify

Date: 2026-09-12  
Audit issue: #437  
Product source authority: `FedorMilovanov/TheLegendaryPoet@b216e100d51eef951fb7ef170c4e2689d89064bc`

## Scope

This is an AuditRepo-only closure transaction for `TLP-COMM-ABUSE-001`. Product source was already repaired by the previously merged community authority/reconciliation work (#420/#422); no Product source mutation is made here.

The terminal boundary was external production evidence: D1 schema/readiness, Worker deployment, public client activation, real Turnstile-backed anonymous actor issuance, adversarial target/idempotency behavior and rotated identity.

## Production identity and readiness

- Product `origin/main` remained exactly `b216e100d51eef951fb7ef170c4e2689d89064bc` before closure recording.
- GitHub Pages deploy run `34655373996` completed `success` on that exact Product SHA.
- Production Worker: `the-legendary-poet-community.viktorcoy2012.workers.dev`.
- Observed production Worker version: `1be1d775-20ae-4738-b2cf-55ce0a514a5d`.
- Production D1: `the-legendary-poet-community`, database id `16928bb2-13e7-462a-b788-652e95618917`.
- Required secret values were not read or copied into chat/repository.
- Live `GET /health` returned HTTP 200 with `ok=true`, `database=d1`, `databaseReady=true`, `targetAuthorityReady=true`, `writesReady=true`.
- Production `/community-targets.json` was reachable and the public ratings UI rendered shared-backend mode rather than browser-local mode.
- The production browser loaded the real Cloudflare Managed Turnstile challenge from `challenges.cloudflare.com`; no test sitekey, test token, secret or CAPTCHA bypass was used.

## Live adversarial proof

A real production actor session was minted through the public UI after a normal visible Turnstile interaction.

- public unknown canonical target: `GET /v1/summary?...definitely-not-a-canonical-poet` → HTTP 404, `unknown_target`;
- authenticated unknown target mutation: `POST /v1/rating` → HTTP 404, `unknown_target`;
- concurrent identical comment writes using one stable diagnostic comment id both returned HTTP 200;
- a follow-up read found exactly one stored row for that comment id;
- reusing the same comment id with changed immutable payload returned HTTP 409, `comment_id_conflict`;
- the browser actor session was explicitly rotated through a second real Turnstile interaction; the second signed anonymous actor UUID differed from the first.

This proves the required target authority, concurrent duplicate convergence, immutable-id conflict handling and rotated anonymous identity in live production rather than only in source/unit simulation.

## Cleanup and post-condition

The diagnostic write set was enumerated directly in production D1 before cleanup: two test rating rows and one test comment row, and no additional actor-owned rows.

Those exact rows were deleted. The post-cleanup D1 query returned `remaining=0`. A fresh public summary for `poet:alexander-pushkin` returned `ratingCount=0` and `commentCount=0`, while `/health` remained fully green.

Network-abuse rate-bucket increments were not manually erased: they are normal enforcement state, are not actor/public content, contain no raw IP, and deleting them without an actor-bound selector would weaken the live abuse boundary.

## Collision/freshness check

At recording time, Product `main` was still `b216e100…`. Open Product PRs #494, #496, #499 and #500 owned discovery, audit outcomes, Hall timing and route-test timing respectively; none owned the community production authority. AuditRepo had no open PR before this bounded closure branch was created from `origin/main@afe6c22388f6099198703701f6b918889ac592a7`.

## Disposition

`TLP-COMM-ABUSE-001` is `closed-by-live-production-proof`.

Current matrix movement for this transaction is:

- P1: `1 → 0`;
- P2: stays `5`;
- P3: stays `1`;
- total active: `7 → 6`.

This receipt becomes authoritative after fresh AuditRepo validation/preflight and merge of the exact closure branch.
