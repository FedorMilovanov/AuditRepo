# Negative Results & Counterexamples — The Part Worth Remembering

> Archive evidence. Tags: `[V5]` independently replayed by `arena/fda2ede7` (2026-12-01) · `[PEER]` PR #602 peer session · `[EXPECT]` known library semantics. Each entry is something an agent would otherwise "discover" expensively mid-task.

## A. TLS / trust / certificates

1. **Bare Node fetch on intercepted HTTPS fails** — `ERR_UNABLE_TO_VERIFY_LEAF_SIGNATURE`, because Node ignores OS CAs. Fix at process startup (`NODE_EXTRA_CA_CERTS` / `--use-system-ca`); setting it inside the process does nothing. `[V5]`
2. **Bare Chromium HTTPS fails** — `ERR_CERT_AUTHORITY_INVALID` on every URL; OS CA bundle is invisible to NSS. Fix: disposable NSS DB (see BROWSER §3) or accept nothing. `[V5]`
3. **`--ignore-certificate-errors-spki-list=<CA SPKI>` does NOT re-enable trust** for an intercepting proxy that issues fresh per-host leaves — verified still `ERR_CERT_AUTHORITY_INVALID` (leaf `O=E2B, CN=api.github.com` signed by `O=E2B, CN=E2B Proxy CA`). The flag matches the presented cert's SPKI, not the issuing CA's. `[V5, negative]`
4. **`ignoreHTTPSErrors: true` "works" and is forbidden** — it also silences the negative control; using it means your checks are unfalsifiable. `[V5, policy]`
5. **Counterexample that proves the fix is real**: same Chromium, same DB, self-signed `https://127.0.0.1:4443/` → `net::ERR_CERT_AUTHORITY_INVALID`. Trust imported precisely one CA. `[V5]`
6. **curl to blocked hosts → `(35)` TLS handshake failure in ~30 ms** while `getent hosts` still resolves — DNS is not a reachability signal in this egress. `[V5 + PEER]`
7. **`NODE_TLS_REJECT_UNAUTHORIZED=0` is never an acceptable fix** — it is silently accepted everywhere including your own test fixtures. `[policy]`

## B. npm / supply chain

8. **`npm install --offline ./pkg.tgz` still executes `postinstall`** — observed 1 outbound hit from a fixture package; with `--ignore-scripts`: 0 hits. `--offline` governs *resolution*, not *execution*. `[V5]`
9. **`npx playwright install` cannot work** — `cdn.playwright.dev` is unreachable (`curl rc=35`); browsers must come from npm packages (`@sparticuz/chromium`) or preinstalled paths. `[V5]`
10. **`@electric-sql/pglite/vector` subpath is gone in 0.6.x** — `ERR_PACKAGE_PATH_NOT_EXPORTED`; pgvector moved to `@electric-sql/pglite-pgvector`. `[V5]`
11. **`@ffmpeg/ffmpeg` and `tesseract.js` default to CDN URLs** — both "work" until you leave the lab; pass local `coreURL`/`wasmURL`/`classWorkerURL` and local `langPath` + `cacheMethod: 'none'`. `[V5]`

## C. SQLite (all reproduced on Python 3.11/SQLite 3.40.1 and Node 3.51.3) `[V5]`

12. `cp live.db snapshot.db` **loses committed rows** still in the `-wal`.
13. `immutable=1` **ignores the WAL** — stale reads on a live DB.
14. `mode=ro` **sees WAL state** — fine for snapshots.
15. `ATTACH 'new.db'` **writes a brand-new file** even while the `main` DB is `mode=ro` — read-only main does not contain attached DBs; contain with `PRAGMA query_only=ON`.
16. `.backup()` does **not** honor `connect(timeout=…)`; it loops on `SQLITE_BUSY` forever unless the `progress` callback returns non-zero. Source transaction preserved on abort.
17. `PRAGMA foreign_keys`: Python default **0**; `node:sqlite` default **1**; `PRAGMA foreign_keys=ON` **inside `BEGIN` is a silent no-op**.
18. `'Привет' LIKE '%привет%'` → **0** (ASCII-only case-insensitivity); FTS5 `unicode61` `MATCH 'привет'` → **1**.
19. WAL-reset race: **documentation/version-backport alert only** — deliberately not promoted to a reproduction claim. `[PEER]`

## D. Filesystem / Python

20. **Python 3.11 `tarfile` has no `data_filter`** (PEP 706 is 3.12+). `extractall()` follows a `SYMTYPE` member `link -> ..` and a later member `link/payload` escapes the destination — with **no `..` in any member name**. Name-based filters are theater; pre-validate member types + `realpath` containment. `[V5]`
21. `/tmp` is **perishable** across sandbox pauses/resumes and microVM recycles — `$TMPDIR/chromium` reuse hijacked `@sparticuz/chromium` until a fresh owned `TMPDIR` was enforced. Ownership-tagged `mktemp -d` everywhere; never claim a shared path. `[V5]`
22. **Path component limit 255** → `Errno 36` at 300; stack soft 8 MB; core dumps 0. `[PEER]`
23. `git rev-parse --is-shallow-repository` → **`true`** here; shallow clones silently truncate history for audits. `[V5]`
24. Pasting `<placeholder>` into bash → redirection (`bash: repo-url: No such file or directory`). `[V5]`

## E. Shell / process / resource ceiling

25. **`free -m` ≠ cgroup ceiling** — `free -b` = 4 131 278 848 B vs `memory.max` = 3 997 061 120 B; `memory.max` is a ceiling, not a reservation; `cpu.max`/`pids.max` showing `max` bounds nothing about ancestor quotas; `memory.swap.max=max` does **not** imply swap (`SwapTotal: 0`). `[V5 + PEER correction]`
26. **A killed allocation is not proof of OOM** — timeout/signal/crash are equally consistent; `memory.events` is hierarchical; ENOMEM can occur without the OOM killer. "It got killed" is not evidence. `[PEER]`
27. **`RLIMIT_AS` doesn't bound V8/WASM** virtual reservations (multi-GB cages); use cgroup RSS and per-process `smaps_rollup` `Pss:`. `[EXP]`
28. **`RLIMIT_NOFILE` soft 1024** (hard 524 288) — parallel browser runs must raise the soft limit per child (no sudo needed). `[V5 + PEER]`
29. `cmd; echo $?` reports **0** for `echo`; capture `rc=$?` first. `|| true` on a mandatory gate is never acceptable. `[V5]`
30. `sudo -n true` succeeds while **apt is completely dead** (`deb.debian.org` unreachable) — sudo presence implies nothing about mirror availability. `[PEER]`
31. `ldconfig` is "missing" from `PATH` but exists at `/sbin/ldconfig`; off-`PATH` system tools are not missing tools. `[PEER]`
32. `convert -version` works; **ImageMagick is blocked for PDF/PS/EPS** (`policy.xml`, no ghostscript) and for SVG (no delegate) — `@resvg/resvg-js` covers SVG (`SVG → 1 127 B PNG`). `[PEER + V5 presence]`

## F. Browser / media / documents

33. **`storageState()` without `{ indexedDB: true }` drops IndexedDB**; `{ indexedDB: true }` still excludes OPFS (`NotFoundError` after restore, 5th-sandbox replay). The baseline browser module documents `storageState({ opfs: true })` as round-tripping OPFS on secure origins — mutually consistent, different flags. Persistent OPFS also works via `--user-data-dir`. Treat any captured state with `credentials: true` as sensitive (it may embed virtual-passkey material). `[V5 + baseline/PEER]`
34. **Default headless WebGPU is absent** — `requestAdapter()` → `null`; software adapter appears only with `--enable-unsafe-webgpu --enable-features=Vulkan,UseSkiaRenderer --use-vulkan=swiftshader --enable-unsafe-swiftshader`, and even then `isFallbackAdapter: true`. It proves wiring, not hardware GPUs. `[V5]`
35. **Playwright `recordVideo` pipeline vs `agent-browser record`** — the 2018 `@ffmpeg-installer` build (libvpx 1.7.0) passes `doctor` but corrupts `record stop` (RGBA + `auto_alt_ref`); Playwright's own pipeline was unaffected. Same package, different failure modes — diagnose per pipeline. `[PEER]`
36. **`@sparticuz/chromium` `$TMPDIR/chromium` collision** — stale extraction silently reused; fixed by per-job `TMPDIR` + `browser.version()` assertion. `[V5]`
37. **`empty extract_text()` ≠ blank PDF** — image-only PDFs have no text layer; rasterize → OCR. `[EXPECT + PEER]`
38. **Black rectangle redaction leaves the text layer intact** — only content-stream removal (e.g., MuPDF apply-redactions) followed by text+pixel verification counts as redaction. `[EXP + established]`
39. **Speech output works, speech input does not** — recognition backends are behind blocked hosts. `[PEER]`
40. **Viewport-Record rule** — screenshots/videos from different viewport widths (482/496/1149/1116 px) are not mutually diffable; freeze the viewport across evidence captures. `[PEER]`
41. **`pixelmatch` 10.54 %** was a fixture-bound measurement, not a general rendering metric. `[PEER]`
42. **Speech/HAR/a11y peer rows are peer-tagged** — espeak-ng WASM output, HAR-circle closure via CLI, static-vs-dynamic a11y corrections are `VERIFIED peer, not replayed` unless freshly re-run. `[PEER]`

## G. Repository / governance

43. **`SANDBOX-ENV-2026-06-21.md`'s "open egress / Debian 13" census is stale** — today's sandbox is Debian 12 with a whitelist egress; historical session manuals must never be read as current capability. Re-probe per session (§2 of the master prompt). `[V5 vs historical]`
44. **`reports/` vs `google_drive/`** — derived output vs retrieved evidence; only the former may be `.gitignore`d. Both fail `validate_audit_repo.py` at root today; keeping either at root breaks the gate. `[REPO-EVIDENCE / K11]`
45. **Registry discipline beats confidence** — the K1→K2 correction withdrawn a "page-1 tools=64" claim (real: `all` = 161). Wrong claims in this wave were fixed by publishing the correction and keeping the history, never by silently editing. `[PEER]`

## H. STOP list (do not do)

- `ignoreHTTPSErrors: true`, `NODE_TLS_REJECT_UNAUTHORIZED=0`, `--disable-web-security`, `Chromium.args` spreading.
- `rm -rf` on predictable shared paths; `apt-get update` as a probe; unprobed point checks masquerading as gates.
- `pip download six`/`npm ping` as "capability proofs".
- `|| true` on validators; `; echo $?` as a status check.
- Deleting `google_drive/` or treating retrieved evidence as regenerable output.
- Declaring OOM/kill causation from a single signal; claiming WebGPU/GPU perf from SwiftShader fallback.
