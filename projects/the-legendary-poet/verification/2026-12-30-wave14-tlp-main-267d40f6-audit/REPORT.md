# Wave 14 — `TheLegendaryPoet` `main@267d40f6` Exact-Head Verification

- **Product repo:** `FedorMilovanov/TheLegendaryPoet`
- **Verified Product `main` SHA:** `267d40f66cb54ec7e9374cb7e34d9604f9c83ee6`
- **Reproducer & machine evidence:** `audit_wave14_tlp_facts.mjs` -> `evidence/wave14-tlp-facts.json`

## Summary of reproduced defects on `main@267d40f6`

Although `MASTER_BUG_MATRIX.md` listed `0` open rows from `2026-12-15`, five concrete defects reproduce directly against current Product `main@267d40f6`:

1. **`TLP-COMMUNITY-TARGET-AUTHORITY-001` (`P1`) — `59/115` canonical poems missing from generated community targets**
   - `scripts/gen-community-targets.ts` imports `poets` from `src/data/poets.ts` (`src/data/runtime/poetRuntimeIndex.generated.ts`, containing **56** poems) instead of canonical `src/data/library/index.ts` (**115** poems).
   - `src/components/poet-detail/PoemCard.tsx:165` emits `targetType="poem"` for all **115** canonical poems, leaving **59** poem IDs (e.g. `blok-5`, `blok-6`, ...) absent from `public/community-targets.json` and rejected by the Worker with `unknown_target`.
   - Open fix candidate: Product [`PR #734`](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/734).

2. **`TLP-COMMUNITY-TURNSTILE-DEAD-SCRIPT-001` (`P1`) — Dead Turnstile `<script>` node permanently blocks session retries**
   - In `src/utils/communityHumanCheck.ts:48-69`, `script.onerror` resolves `null` without removing `<script id="tlp-turnstile-script">` from `document.head`.
   - VM execution with fake DOM confirms `deadNodesInHeadAfterError = 1` after the first `onerror`, and the second `loadTurnstile()` call attaches listeners to the dead node and schedules a `5000ms` timeout (`hung_waiting_on_dead_script_5000ms_timeout`).
   - Open fix candidate: Product [`PR #734`](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/734).

3. **`TLP-COMMUNITY-HELPFUL-COLLAPSE-AND-OFFLINE-STALL-001` (`P1`) — Helpful vote collapses loaded feed (`30 → 10`) and target store lacks `online` recovery**
   - In `src/utils/communityTargetStore.ts:362`, `handleRemoteMutation` executes `if (mutation.kind !== 'rating' && record.modeCounts.full > 0) void loadComments(record, true);`.
   - VM execution loading 3 comment pages (**30** comments) and emitting `{ kind: 'helpful' }` drops `snapshot.comments.length` from **30 → 10** because `reset = true` clears the pagination cursor and existing `remoteComments`.
   - `communityTargetStore.ts` also registers zero `window.addEventListener('online', ...)` handlers (`has_online_recovery_listener: false`), leaving errored panels stuck offline on reconnect unless manually retried.
   - Open fix candidate: Product [`PR #735`](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/735).

4. **`TLP-AUDIO-DEFERRED-TEARDOWN-001` (`P2`) — Unconditional `setTimeout(0)` in `closePlayer` clears new track transition guards**
   - `src/components/music/AudioPlayerProvider.tsx:444-447` schedules an unguarded `window.setTimeout(..., 0)` resetting `sourceTransitionRef.current = false` and `suppressPausePersistenceRef.current = false` without checking `sourceVersionRef`; a same-tick `loadTrack` inherits the reset.
   - Open fix candidate: Product [`PR #734`](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/734).

5. **`TLP-VITE-DEV-ADVISORY-001` (`P2`) — Vulnerable `vite@7.3.7` pin (`GHSA-p4f5-76q4-ffq7`)**
   - `package.json:126` and `package-lock.json:3404` pin `vite` at `7.3.7` (open Dependabot alerts #17/#18 for `GHSA-p4f5-76q4-ffq7`).
   - Open fix candidate: Product [`PR #738`](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/738) (`7.3.8`).

## Matrix disposition

- **Admitted (`0 → 5` open rows):** `3` `P1` (`TLP-COMMUNITY-TARGET-AUTHORITY-001`, `TLP-COMMUNITY-TURNSTILE-DEAD-SCRIPT-001`, `TLP-COMMUNITY-HELPFUL-COLLAPSE-AND-OFFLINE-STALL-001`) + `2` `P2` (`TLP-AUDIO-DEFERRED-TEARDOWN-001`, `TLP-VITE-DEV-ADVISORY-001`).
