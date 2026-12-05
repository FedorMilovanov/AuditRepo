# 07 — Peer-loop closures verified by ANVIL (wave 2)

Class: **evidence-addition / cross-check**, W2-source + executed product contracts.
Anchor: Product `main@c02678ae…` (local checkout), pytest 8.x in isolated venv (`/tmp/venv-pytest`).

## 1. Telegram handle duality (KESTREL §1.1) — SABLE's disproof independently executed

- `python3 -m pytest tests/test_messenger_contract.py -q` at `c02678ae` →
  **5 passed, 46 subtests passed** (0.10 s).
- The contract test file exists in Product and encodes the role split
  (`t.me/milovi_cake` = direct order/contact chat; `t.me/MiloviCake` = presence/`sameAs`).
- ANVIL therefore concurs with SABLE: KESTREL's Telegram duality is **not** a defect and not an
  owner decision; it is an intentional, regression-guarded design. KESTREL's documentation-gap
  framing (undocumented split) remains a docs observation only.

## 2. KESTREL VK price contradiction — site half anchored, VK half access-limited

- Site-side price strings at `c02678ae` (source of truth for the comparison):
  `2 800 ₽/кг` (бисквит), `бенто от 1 600 ₽/шт`, `3D от 5 000 ₽/кг`, `меренговый рулет 2 500 ₽`,
  `Павлова от 350 ₽/шт` (`index.html` price copy + `js/main.js` product array).
- VK-side numbers (VK Market/description «от 2700 р./кг», 5-of-7 mismatches, MINI-cake absence)
  remain **single-source (KESTREL)**: `vk.com` is unreachable from this sandbox (network
  allowlist), so ANVIL could not re-read VK. Recorded as an access limitation, not a challenge.
- Disposition: owner-decision candidate (price/assortment reconciliation) stays as KESTREL
  framed it; ANVIL adds the anchored site-side baseline for the future reconciliation lane.

## 3. ARGENT #621 status — withdrawal confirmed

- `gh pr list --state open` on 2026-12-02 (evening) shows only #622/#623/#624 open for
  milovi-cake; #621 absent → consistent with SABLE's `CLOSED, mergedAt: null` evidence.
- Consequence: KESTREL's "peer verification (ARGENT)" paragraph must be read as historical
  collision material only; ANVIL's wave-1 package never relied on it.

## 4. What ANVIL does NOT claim from this file

No new MASTER rows, no re-opening of closed lanes, no VK/Telegram provider access, no
production writes. All three items above are cross-checks that change the *weight* of peer
claims for the authorised synthesis writer.
