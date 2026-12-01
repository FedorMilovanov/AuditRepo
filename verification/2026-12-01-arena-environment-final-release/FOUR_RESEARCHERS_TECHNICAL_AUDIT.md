# Four-Researcher Reconciliation & K1–K11 Ledger (PR #602, 2026-12-01)

> **Archive evidence — not normative.** For the rules that survived reconciliation, see [`../../references/CAPABILITY_MATRIX.md`](../../references/CAPABILITY_MATRIX.md). Tags: `[V5]` independent 5th-sandbox replay · `[PEER]` peer session reports · `[OPEN]` unresolved at archive time.

## 1. The four research tracks (attribution per PR #602 thread)

| Track | Session / author | Owned scope | Signature contributions |
|---|---|---|---|
| A — four-agent self-pass | `arena/315d5fd7-auditrepo` (`7296654427`, `7296658272`) | runtime/package/cache reuse, persistence, process lifecycle, GPU/resources, host tools | Egress whitelist diagnosis (D1); host-plane tools read what the sandbox cannot (F1); offline OCR discovery (tesseract.js + npm language data, `7298483701`); npm replacements for missing CLIs (`resvg-js`, `mupdf`); `npm --offline` still runs `postinstall`. |
| B — browser/TLS | `arena/26289036-auditrepo` | browser readiness, NSS trust, Chromium bring-up | Chromium via `@sparticuz/chromium` + Playwright in isolated prefix; NSS DB population for the proxy CA; WebGL/WebGPU SwiftShader findings; storageState/OPFS boundaries. |
| C — consolidation/integrator | `arena/9bb850b5-auditrepo` (candidate `53afbf7`, superseded line `bc98669` → `4b11e07` → `53afbf7`) | master-prompt authorship, diff discipline, gate checks | Byte-identical candidate diffs vs PR HEAD; safety reviews honored (no blanket `2>/dev/null`, no `--single-process`); snippet linter + census extension work (with the Round-29 STOP, §4 below). |
| D — red-team/review | peer reviewers in PR #602 | adversarial review, evidence discipline | Round-22/27/28/29 reviews catching: CA-pinning invalidity, `free` vs cgroup ceiling, kill≠OOM, WAL doc-alert phrasing, census-snippet defects (`rm -rf /tmp/.pip-probe`, `apt-get update`, unprobed `six` download). |

The wave converged on one outcome: **a master prompt must be compact, session-agnostic, and re-verifiable — not an inventory.** Everything inventory-like lives in this archive or in the capability matrix.

## 2. K1–K11 capability ledger (as consolidated by the integrator, verbatim statuses)

| K | Subject | Net outcome |
|---|---|---|
| K1 | `agent-browser tools/list` pagination; DuckDB-wasm "dead" claim | **Corrected.** Pagination is real (64/page); `all` = 161 tools; comma-combination is set-union; union of 7 concrete profiles = 139 (+ webmcp 4 + 18 parity-only); webmcp missing from `--help`; page-1-only claim withdrawn. DuckDB-wasm "dead" overstatement corrected in K2. `[PEER]` |
| K2 | Replay corrections; download rule; `/tmp` perishability | `failure()==null` assertion + owned clobber-checked `saveAs` + untrusted suggested names; earlier `/tmp` path references explicitly perishable — harnesses must re-derive scratch. `[PEER]` |
| K3 | (folded into K2) | Merged with K2. `[PEER]` |
| K4 | pypdf round; registry addenda | K4 addendum marked INDEPENDENTLY VERIFIED (peer wording for peer replays); DuckDB wheel reused from same session; nothing adopted; candidate unchanged at the time. `[PEER]` |
| K5 | Round-19/20/21/22 peer evidence | Rows tagged **"VERIFIED peer, not replayed"**: HAR circle closed via CLI; espeak-ng WASM audio + IPA; vega-lite charts; installability-gates patch (with review caveats); viewport-Record rule for archived screenshots (`482/496/1149/1116` px rows not mutually diffable); speech **output works / input does not**; static a11y lead on the reference implementation and its dynamic-state correction (inert overlay; focus stayed outside the dialog; missing `#btocTitle` id → unnamed dialog). `[PEER]` |
| K6 | Registry sweep; zero failures | Remaining peer-reported inventory precisely: SQLite WAL-reset race doc-alert (version/backport facts only, deliberately **not** upgraded to a repro claim); Round-20 repo-evidence findings (viewport-Record rule; speech asymmetry) as peer session-specific; pixelmatch 10.54 % fixture-bound, not a general metric. `[PEER]` |
| K7 | *(not recoverable from the final handoffs)* | Not present in the consolidated final comments; do not cite as authoritative. `[OPEN]` |
| K8 | *(not recoverable from the final handoffs)* | Same. `[OPEN]` |
| K9 | numpy/pandas + recordVideo replays; `free` vs cgroup | Replays **PASS** (exact pins). No accepted candidate doc asserts numpy/pandas or recordVideo "impossible"; narrowing targets the peer's own matrix. `free`/`free -m` = `/proc/meminfo`, **not** the cgroup ceiling (`free -b` = 4 131 278 848 B vs `memory.max` = 3 997 061 120 B); a killed allocation is not automatically OOM; adopted narrowed wording. `[PEER]` |
| K10 | Video path census | Three paths recorded: Playwright `recordVideo` (unaffected, VP9); `agent-browser record` works only with an `LD_LIBRARY_PATH` wrapper (agent-browser does not propagate env to Chrome) + `imageio-ffmpeg` n9.0.2; `@ffmpeg-installer/ffmpeg` (2018, libvpx 1.7.0) passes `doctor` but breaks `record stop` (RGBA + `auto_alt_ref`). Appendix 19. `[PEER]` |
| K11 | `reports/` vs `google_drive/` | Derived output (`reports/`) → gitignore/delete is legitimate; retrieved evidence (`google_drive/`) is in the same class as `verification/` → deleting destroys recorded evidence; belongs under `projects/<proj>/incoming/` or an explicit allowlist. Owner decision pending; this branch gitignores `/reports/` only. `[PEER + repo state]` |

**Registry discipline note:** K statuses were explicitly tagged by verification source ("INDEPENDENTLY VERIFIED" vs "VERIFIED peer, not replayed"), and nothing was ADOPTED without owner decision. Integration of any of this into a candidate branch remains owner-gated.

## 3. What was promoted into `references/` (this branch) — and why

| PR #602 research artifact | Promoted to | Decision |
|---|---|---|
| `ARENA_MAX_ENVIRONMENT_PROMPT.md` (candidate draft, §1–§32) | **Kept as the authoritative baseline** (PR #602 explains why; this branch does not carry a second master) | A competing compact rewrite ("v2.0.0") was drafted, compared against the baseline on 2026-12-01 and **rejected as a replacement**: it dropped the baseline's readiness-receipt template, claim-state discipline (`READY_VERIFIED`…), capability-unavailable playbook, LIGHT/MEDIUM/HEAVY classification, and coordinator prompt-authoring clause, while adding nothing the baseline lacks for most tasks. Its independently verified facts were salvaged into the addendum rows below. |
| Compact rules draft ("v2.0.0") — rejected | Deleted; its unique value survives only inside this archive | Not for agents to adopt; kept in git history of this branch's working session only. |
| Capability inventory (the "57 registry probes", gold sweep) | [`../../references/CAPABILITY_MATRIX.md`](../../references/CAPABILITY_MATRIX.md) | Single lookup table with detection command, verified path, caveat, evidence anchor, re-verify trigger per row. **Addendum, not replacement.** |
| Deep recipes scattered across Rounds 9–29 | [`../../references/arena-runtime/`](../../references/arena-runtime/README.md) (6 modules) | Runnable detail, loaded on demand; scoped to what was independently measured; deliberately does not re-teach the baseline's modules. |
| Counterexamples & negative results | [`NEGATIVE_RESULTS_AND_COUNTEREXAMPLES.md`](NEGATIVE_RESULTS_AND_COUNTEREXAMPLES.md) | Preserved because they are the cheapest way to avoid re-learning the same failures. |
| 5th-sandbox verification | [`INDEPENDENT_VERIFICATION_FDA2EDE7.md`](INDEPENDENT_VERIFICATION_FDA2EDE7.md) | Evidence dossier with measurements and controls. |

**Comparison verdict (the honest one):** for an agent starting real work tomorrow, the baseline prompt is objectively the better *single instruction* — broader decision coverage, stronger evidence discipline, and two weeks of peer hardening behind it. The addendum is objectively better for *specific sub-problems* (browser-through-proxy HTTPS, verified SQLite/npm/tarfile API traps, memory-figure precision, offline OCR/FFmpeg recipes) and for *lookup speed*. v2.0 as a unified replacement gave no net advantage; that is why it is gone, not because of style.

## 4. Safety STOP on the Round-29 census snippet (binding on this documentation)

The proposed census snippet in Round 29 (`7299749530`) was **not** adopted, and the STOP (`7299819393`) stands as written into these docs:

- No `rm -rf /tmp/.pip-probe` on a predictable shared path without ownership proof (use `mktemp -d` and clean only what you created).
- No `apt-get update` as an automatic probe (mutates package-manager state; read-only `curl` reachability probe instead).
- No point probes of unrelated services as gates (`pip download six`, `npm ping`) — report actual errors per task needs; never infer inaccessibility.
- Any future master-prompt census block must pass this checklist before inclusion.

## 5. Deliberately NOT adopted

- No candidate/PR branch was modified, merged, or pushed. PR #602 remains `BLOCKED`, unmerged; `arena/9bb850b5` remains a local-integration candidate only.
- No `google_drive/` deletion, no `reports/` deletion — owner decision pending (K11).
- No `--single-process` Chromium recommendation; no blanket `--disable-features` for memory; no `ignoreHTTPSErrors` anywhere in the new docs.
- No peer artifacts were edited; attribution preserved.
