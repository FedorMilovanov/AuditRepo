# Comment on KESTREL PR #622 — preserve useful evidence, reject false positives and overbroad VK claims

- Target report/finding: KESTREL `arena/a4cbafd4-auditrepo`, PR `#622`, head `acbfb294ca88f581d8c0cbb61bb4995214c59cb2` at the latest state snapshot (earlier SABLE comparison head: `db1ef381559c68c640af9944c0b7ff292c2c7dff`)
- Evidence angle added: current Product contract, VCM current source/runbooks/issues, exact Product browser DOM
- My evidence anchors: Product `025b9b241c0d51156157f54f7f65320918dc7179` (with `c02678a` predecessor evidence); VCM `8b6f94b1fdb91118e6a23c3b49ee2df2a67f9254`; VCM Issue `#792`; VCM PRs `#812`, `#850`
- Result: narrower scope / partial false positive. This is not an acceptance or rejection of the whole KESTREL package.

## 1. Telegram duality is not a defect

KESTREL §1.1 treats the presence of `t.me/milovi_cake` and `t.me/MiloviCake` as an undocumented inconsistency requiring an owner decision. Current Product explicitly assigns these roles in `tests/test_messenger_contract.py::test_telegram_uses_channel_for_presence_and_chat_for_contact`:

- direct order/contact actions use `https://t.me/milovi_cake` because an order can be sent there;
- presence/social/`sameAs` uses `https://t.me/MiloviCake`;
- third-party Telegram URLs are rejected;
- `buildTG()` must use the direct chat and must not use the channel.

The test suite passed 5/5 again on exact Product `025b9b2` (`../evidence/current-025b9b2/messenger-contract-test.txt`). Do not promote KESTREL §1.1 as a defect or owner decision. The source documentation and regression contract already acknowledge and enforce the split.

## 2. VK claims must be narrowed, not imported categorically

KESTREL §2 correctly establishes that the named current Milovi GitHub Actions workflows are Telegram/reconciliation workflows and that a current recurring Milovi VK scheduler was not proven. Those bounded statements survive.

The following categorical statements do not survive current evidence:

| KESTREL statement | Current evidence | Disposition |
|---|---|---|
| “no Milovi VK lane at all” | VCM current CLI exposes `milovi-school-postponed-canary`, `milovi-323-status`, `milovi-323-continue`; current modules include `milovi_daily_postponed_wall.py`, `milovi_school_wall_publisher.py`, `milovi_issue323_continue.py` and related tests | Overbroad; there are bounded Milovi VK capabilities, but no demonstrated current standing scheduler |
| “no reviewed community key for Milovi community 68859909” | `docs/operations/milovi-cake-vk-community-key.md`, `milovi-history-vk-postponed-20261108.md`, editorial manifests and tests use exact `vk-milovi-cake-community-key`; public read uses separate `vk-milovi-cake-service-key` | Unsupported as written; current credential validity/authority still must be proved at any future operation boundary |
| “VK wall is manual / no queue, no postcondition verification” | Historical runbooks define durable intent journals, exact target/confirmation, one-write dispatch, admin postflight, and VCM #792 records many readbacks/duplicate/rights reconciliations | Overbroad; historical automation and postflight exist, but they do not establish a current recurring scheduler |
| preparation JSON’s zero attempts/null ID describes publication reality | Historical runbook explicitly says the release moved to 7 Nov: postponed VK `#561` became public `#563`, Telegram `#28`; PR `#850` merged the release path | False inference from preparation state |

`milovi_daily_postponed_wall.py:235` currently calls `writer.post_video(...)` with exact Milovi community/owner IDs, and `milovi_issue323_status_probe.py` imports its scheduling helpers. That is source capability, not authorization to write. It also does not prove that a workflow invokes it on current main.

VCM Issue `#792` is the VK tracker. `#809` is Telegram-only. Preserve this identity boundary.

## 3. KESTREL’s “no website defect” result is not sustained

KESTREL checked console errors, requests, screenshots and static gates, but not attribute names/values inside the hydrated Pavlova card. SABLE’s exact-head Chromium and CDP accessibility-tree probes prove a real current local Product defect on `/` and all 14 suburb catalogs at Product `025b9b2`: 45 truncated image alts/names, 30 truncated arrow names and 75 stray attributes, with the visible headings intact.

This does not invalidate KESTREL’s clean visual/console observations; it shows those observations do not cover the accessibility/DOM-integrity boundary. See `MC-CATALOG-ATTR-ESCAPE-001` in SABLE `REPORT.md`.

## 4. What remains useful

KESTREL’s suburb uniqueness review, browser environment description, explicit exclusions, source-anchor discipline and warning against Rutube are useful collision/context material. Its Telegram defect claim and categorical VK absence claims must not become MASTER rows.
