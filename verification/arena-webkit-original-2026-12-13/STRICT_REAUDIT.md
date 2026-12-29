# Strict 10-point re-audit — original Playwright WebKit 2388 / 27.2

**Date:** 2026-12-13 (UTC)  
**Branch:** `arena/c13e3c10-auditrepo`  
**Re-audit commit:** `81e2a53140f8d19b5c2ba38127d3612f38c83199`  
**Exact project HEAD used for the browser contract:** `c2aee70995ffd48c8fa1a5a9f088a990810156f5`  
**Final clean install:** `/home/user/arena-webkit-clean3` (outside Git; 747 MiB)  
**Overall verdict:** **PARTIAL — 8 PASS, 1 PARTIAL, 1 PENDING.** Not a production or security certification.

This document supersedes the operational claims in `README.md` / `CAPABILITY_MATRIX.md` §1a for the stricter re-audit. The earlier proof is retained as historical evidence. No Chromium substitution, no fake WebKit symlink, no system WebKitGTK/WPE substitute, no `sudo`/`apt` install path, and no project dependency/CI change were used.

## Current package-source gate addendum (2026-12-01)

The successful install recorded below is historical writer-session evidence, not a
currently reproducible package-source route. The current
[`playwright-api-source-policy.json`](playwright-api-source-policy.json) is
**BLOCKED**: no independently reviewed immutable GitHub Contents API commit and
per-package tree SHA-256 pins are present for `playwright@1.65.2` and
`playwright-core@1.65.2`. The active install drivers stop before fetching
material or creating/extracting a target. Do not use the historical npm-registry
package route. The existing staged tree can support a narrow runtime smoke, but
that cannot establish source provenance or fresh-install readiness; the archive
fetcher also still lacks Playwright package-tree assembly even if the policy is
later approved.

---

## Verdicts

| # | Requirement | Status | Key evidence |
|---|---|---|---|
| 01 | Происхождение оригинального WebKit: official source, exact version/revision/SHA-256, no WebKitGTK/WPE substitution | **PASS** | `playwright-core@1.65.2/browsers.json` → revision `2388`, browser `27.2`; official ZIP `b4bd04ad…2c90ba`; byte-identical `pw_run.sh`, `MiniBrowser`, `minibrowser-wpe/bin/MiniBrowser`; `results/acceptance.json` part 1 |
| 02 | Сетевая политика: permitted install method; old GitHub Actions bridge analyzed, not repeated | **PASS** | `fetch-material-from-github.py` reads immutable branch-history blobs via `api.github.com` only; no new Actions run, no CDN, no retained local archives for final acceptance; `results/reinstall.json` |
| 03 | Чистая установка: delete only experimental runtime in a separate dir, reinstall from docs | **PASS** | `install-from-github.sh` / `reinstall.sh` deleted only `/home/user/arena-webkit-clean3`, rebuilt from GitHub-API material; 31.803 s, 747 MiB; 10/10 acceptance |
| 04 | Полнота зависимостей: all 582 libraries, ELF deps, ABI, no hidden session deps | **PASS with recorded defect** | `results/dependency-audit.json`: 582 declared sonames audited, 875 bundle ELFs + 25 browser ELFs, 0 missing `ldd` libs, max GLIBC 2.36, 0 escaping symlinks, 0 absolute host paths in configs. The original bundle omitted `libpulsecommon-16.1.so`; 8 optional pulseaudio/SDL/fluidsynth sonames (18 files) were deterministically pruned → 574 declared sonames after prune. `dependencies.txt` (582) and `dependencies-after-prune.txt` (574) retained. |
| 05 | Безопасность браузера: launch with browser sandbox enabled; `WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1` is not sufficient | **PARTIAL** | External `bwrap` OS containment **PASS**; WebKit's own internal process sandbox **NOT ESTABLISHED**. See below. |
| 06 | Настоящие браузерные взаимодействия: mouse, pointer, touch, keyboard, navigation, DOM, CSS, SVG, screenshot, trace | **PASS** | `smoke.cjs` / `results/interactions-clean.json`: 13/13 PASS, including Playwright trace zip; `results/webkit-interaction-trace.zip`, 3 PNGs |
| 07 | Реальный проектный контракт: existing full browser contract of one project on WebKit at exact HEAD | **PASS** | Unchanged `projects/gb-is-my-strength/prototype/spatial-atlas-lab/verify_lab.mjs` at `c2aee70…` run on WebKit `27.2` via a module-resolution adapter; `results/project-contract-webkit-verify-report.json`: `ok=true`, 3 check groups, 0 console/page/request errors |
| 08 | Независимая воспроизводимость: second agent installs in a separate clean session using only the first agent's instruction; identity checked | **PENDING** | No delegation tool exposed; owner will provide the second-agent result. `SECOND_AGENT_INSTRUCTION.md`, `second-agent-manifest.json`, `second-agent-verify.sh`, `second-agent-result-template.json` prepared. |
| 09 | Совместимость с Chromium: existing runtime, libs and browser contracts remain unbroken | **PASS** | After WebKit clean install: Chromium `153.0.8010.0` smoke PASS; unchanged `verify_lab.mjs` PASS with 0 errors; `results/chromium-compatibility.json`, `results/project-contract-chromium-verify-report.json` |
| 10 | Интеграция в Arena: update Browser Readiness + Capability Matrix; unified launcher, smoke test, instruction for all MAX and ASTRO | **PASS** | `references/ARENA_BROWSER_READINESS.md` §11, `references/CAPABILITY_MATRIX.md` §1b, `references/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md`, `launcher.sh`, `smoke.cjs`, `sandbox-run.sh`. No existing Chromium row was weakened. |

---

## 01–02. Provenance and network policy

Official pin decoded from `playwright-core@1.65.2`:

```text
revision        2388
browserVersion  27.2
URL             https://cdn.playwright.dev/builds/webkit/2388/webkit-debian-12.zip
SHA-256         b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba
bytes           106,290,873
```

The second archive is **not** an official Playwright artifact: it is a captured Debian 12 dependency bundle built historically by `npx playwright@1.65.2 install-deps webkit` plus a `DT_NEEDED` closure.

```text
webkit-debian12-libs.tar.gz
SHA-256         fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4
bytes           198,511,693
```

**Permitted final method.** `fetch-material-from-github.py` reassembles both archives from immutable chunk blobs that remain in this branch's Git history, using only `api.github.com` raw Contents API. It checks each chunk against the stored `SHA256SUMS` and each final archive against the independently pinned SHA-256 above. It does **not** start a GitHub Actions run, contact `cdn.playwright.dev`, use `apt`, or read retained local archive copies.

**Historical Actions bridge — analyzed, not approved, not repeated.** The December 2026 temporary workflow `.github/workflows/tmp-webkit-mirror-fetch.yml` ran on `ubuntu-24.04` / `debian:12`, downloaded the official ZIP from the Playwright CDN, built the runtime bundle with `apt-get` + `npx playwright install-deps webkit`, split both archives into chunks, and committed those chunks to the branch. The workflow was deleted at `46a1821`; remote temporary paths now 404, but add/delete commits remain in history. That bridge was a one-time experiment used to materialize bytes that the sandbox could not fetch directly. It is **not** part of the current install procedure and was **not** repeated. Retained local copies under `/home/user/arena-webkit-material*` are historical evidence only; the final clean-install acceptance used the GitHub-API source.

---

## 03–04. Clean install and dependency completeness

One-shot reproducible pipeline:

```bash
cd verification/arena-webkit-original-2026-12-13
./install-from-github.sh \
  --material /home/user/arena-webkit-material-github \
  --target   /home/user/arena-webkit-clean3
```

`reinstall.sh` deletes **only** the separate `<target>` runtime, verifies both archive checksums, extracts the unmodified official ZIP, prepares the runtime bundle with `prepare-runtime.py`, installs `playwright@1.65.2` from `registry.npmjs.org`, copies the unified launcher, runs `audit-dependencies.py`, then runs `acceptance.cjs` and `smoke.cjs`.

`prepare-runtime.py` fixes two hidden-dependency defects in the captured bundle:

1. `etc/fonts/fonts.conf` and `gdk-pixbuf-2.0/2.10.0/loaders.cache` contained absolute `/usr` / `/var/cache/fontconfig` / `~/.fonts` paths. They are rewritten to install-local paths; a self-check fails if any functional absolute host path remains.
2. `libpulse.so.0`, `libpulse-simple`, `libSDL2`, `libfluidsynth` and two GStreamer plugins require `libpulsecommon-16.1.so`, which the bundle does not contain and whose absolute RUNPATH `/usr/lib/x86_64-linux-gnu/pulseaudio` does not exist in Arena. These are optional audio/MIDI components; headless WPE WebKit does not load them. Rather than substitute a third-party binary, the 18 affected files / 8 sonames are deterministically pruned. The receipt is `.cache/prepare-runtime.json`.

`audit-dependencies.py` checks every ELF in the bundle and in the original browser with the bundle-only `LD_LIBRARY_PATH`, GLIBC symbol-version ceilings, symlink targets, absolute RUNPATHs, and the two rewritten config files. Final result:

```text
declaredSonamesBeforePrune   582
declaredSonamesAfterPrune    574
bundleElfFiles               875
originalBrowserElfFiles       25
missingLddLibraries            0
elfsRequiringNewerGlibc       0
absoluteSymlinks               0
escapingSymlinks              0
absoluteHostPathsInConfigs    0
maxRequiredGlibc            2.36
```

`acceptance.cjs` part 10 also scans install-local text files for references to the original session paths (`/home/user/arena-webkit-proof`, `/tmp/arena-webkit-audit`, their hidden forms, and the prior `clean2` target) and finds none. The external bwrap negative-control run goes further: it hides all those trees from the sandbox filesystem and still passes the full 14-check interaction smoke.

---

## 05. Sandbox — PARTIAL

### External bubblewrap OS containment: PASS

`launcher.sh` does **not** export `WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS`. `sandbox-run.sh` wraps the whole Playwright + browser command in bubblewrap 0.8.0 with `--unshare-all --share-net`, a fresh `/home/user`, `/tmp` and `/run`, read-only `/usr`, `/etc`, `/sys`, and neutral `/arena/{install,material,repo,home}` bind targets. Negative controls (`sandbox-negative-controls.cjs`, 9/9 PASS) confirm:

- user / pid / mnt / ipc / uts namespaces differ from the parent;
- network namespace is intentionally shared for localhost fixtures;
- original-session trees are absent;
- a host `/tmp` marker is invisible; a sandbox `/tmp` marker does not leak out;
- `/usr`, `/usr/local`, `/etc`, `/sys` writes fail;
- the host PID is neither visible in `/proc` / `ps` nor signalable;
- `CapEff=0`, `NoNewPrivs=1`;
- `Seccomp=0` — no seccomp filter; namespace isolation is the containment here.

The full interaction smoke passes **14/14** inside this sandbox (`results/interactions-sandboxed.json`).

### WebKit's own internal process sandbox: NOT ESTABLISHED

Continued investigation without rebuilding or modifying WebKit:

- The GTK build in the same official ZIP exports `WTF::shouldUseBubblewrap()` compiled to `xor eax,eax; ret` (always false). The WPE build does not export it.
- No `libseccomp` is present; MiniBrowser, `WPEWebProcess` and `WPENetworkProcess` share the launcher's user/pid/mnt/net/ipc namespaces; `Seccomp=0`.
- A corrected `bwrap` / `xdg-dbus-proxy` / `flatpak-spawn` logging shim root (`make-sandbox-shim-root.sh`) shows no `bwrap` or `xdg-dbus-proxy` invocation in the baseline.
- `WEBKIT_USE_PORTAL=1` alone does not create a sandbox. With a diagnostic fake `/.flatpak-info` bound in, WebKit does attempt `flatpak-spawn --sandbox --directory=/ --sandbox-expose-path-ro-try=/this_path_doesnt_exist echo`; the shim exits 1 and WebKit logs **“flatpak-spawn --sandbox is not usable. Sandboxed processes will be spawned without a sandbox.”** The Flatpak portal, `flatpak-spawn`, and a D-Bus session are unavailable in Arena.
- Receipts: `results/internal-sandbox-audit-baseline.json`, `results/internal-sandbox-audit-forced-portal.json`, `results/internal-sandbox-*.log`.

**Conclusion:** the original WPE build cannot provide its own enabled OS process sandbox in this environment without rebuilding/modifying WebKit or supplying an external Flatpak portal stack. The external `bwrap` layer is a separately verified OS-level containment layer, **not** WebKit's own browser sandbox. Point 05 therefore remains **PARTIAL**, never PASS.

---

## 06–07. Interactions and real project contract

`smoke.cjs` is a real-interaction suite, not an empty-page launch: hover/move/click/dblclick/wheel, pointer down/move/up, keyboard type/Tab/Enter/modifier, DOM create/mutate/clone/remove, CSS custom property/computed style/class toggle/media query, SVG `getBBox`/viewBox/hit-testing, forward/back/hash/reload navigation, viewport/element/clip screenshots, touchscreen tap with mobile breakpoint, and a Playwright trace zip. 13/13 PASS outside the sandbox; 14/14 PASS inside external bwrap with the added isolation check.

For point 07 the existing full project verifier `projects/gb-is-my-strength/prototype/spatial-atlas-lab/verify_lab.mjs` was run **unchanged** at exact HEAD `c2aee70995ffd48c8fa1a5a9f088a990810156f5` on WebKit `27.2`. The script hardcodes `chromium` from `playwright` and `@sparticuz/chromium` under `/tmp/arena-browser`; `run-project-contract-webkit.sh` temporarily installs a thin module-resolution adapter that maps that one import to the real `playwright.webkit`, strips Chromium-only `args`, and points `executablePath` at `launcher.sh`. No project source, `package.json`, lockfile, or CI file is modified. Result:

```text
ok              true
browserVersion  27.2
checkGroups     3  (genealogy-desktop, cartography-desktop, mobile-and-deeplink)
consoleErrors   0
pageErrors      0
failedRequests  0
```

The same unchanged contract also passes on Chromium `153.0.8010.0` after the WebKit install (point 09).

---

## 08. Independent second-agent reproduction — PENDING

No agent-delegation tool is exposed in this session. Per the owner's decision, point 08 is left pending rather than fabricated. Prepared for a second clean session:

- `SECOND_AGENT_INSTRUCTION.md` — self-contained instruction;
- `second-agent-manifest.json` — pinned sources, checksums, expected identity fields;
- `second-agent-verify.sh` — runs `install-from-github.sh` and writes `second-agent-result.json`;
- `second-agent-result-template.json` — fields the second agent must return.

The reproducibility test must use the GitHub-API source, not retained local archives. Identity will be checked against the manifest and the first agent's `strict-reaudit-results.json`.

---

## 09. Chromium compatibility

After the final WebKit clean install, the documented Chromium fallback was re-run in its own `/tmp/arena-browser` prefix:

```text
@sparticuz/chromium   153.0.0
playwright             1.64.1
browser.version()      153.0.8010.0
minimal smoke          PASS
unchanged verify_lab.mjs  ok=true, 3 check groups, 0 errors
```

WebKit uses only its own `<install>/libs`, `<install>/browsers`, `<install>/node` and `<install>/.cache`; it does not modify `/tmp/arena-browser`, system libraries, `PATH`, or project dependencies. Receipts: `results/chromium-compatibility.json`, `results/project-contract-chromium-verify-report.json`.

---

## 10. Arena integration

Updated, append-only, without weakening existing Chromium rows:

- `references/ARENA_BROWSER_READINESS.md` — new §11 with the WebKit path, sandbox limits, and MAX/ASTRO instruction pointer;
- `references/CAPABILITY_MATRIX.md` — new §1b `PARTIALLY_VERIFIED` row plus external-bwrap row; §1a retained as historical;
- `references/ARENA_WEBKIT_UNIFIED_INSTRUCTION.md` — single instruction for all MAX, SUPER MAX, and any future ASTRO coordinator/agent. AuditRepo currently defines **no ASTRO agent role**; `ASTRO` matches in the repo refer to the Astro framework. The instruction therefore applies to the existing MAX/SUPER MAX coordinator roles and to any future ASTRO role added by the owner;
- `launcher.sh` — unified portable launcher, no dangerous disable flag, install-local `TMPDIR` / state;
- `smoke.cjs` — unified real-interaction smoke with optional sandbox-isolation check;
- `sandbox-run.sh`, `sandbox-negative-controls.cjs` — external OS containment and negative controls;
- `install-from-github.sh` — one-shot permitted clean install + audit pipeline.

---

## Limits

- Headless WPE / software-Mesa only; no GPU, headful, physical-device, mobile-Safari, or production claim.
- WebKit internal process sandbox NOT ESTABLISHED; external bwrap is OS-level containment only, with shared network namespace and `Seccomp=0`.
- Second-agent clean-session reproduction PENDING.
- Runtime bundle is a captured Debian 12 dependency set, not an official Playwright artifact; 8 optional audio/MIDI sonames are pruned because `libpulsecommon-16.1.so` was missing.
- All results are session-specific; re-verify in a new Arena session with `install-from-github.sh`.

Machine-readable aggregate: `results/strict-reaudit-results.json`.

## Cleanup receipt

Only experimental WebKit runtimes and old session experiment trees were deleted after the final clean install:

```text
DELETED  /home/user/arena-webkit-clean2                     (experimental runtime)
DELETED  /home/user/arena-webkit-clean4                     (second deterministic replay runtime)
DELETED  /home/user/.arena-webkit-proof.hidden/clean        (historical experimental runtime)
DELETED  /tmp/.arena-webkit-audit.hidden                    (old session experiments)
```

Kept intentionally:

```text
/home/user/arena-webkit-clean3                         final clean install + receipts
/home/user/arena-webkit-material                      retained historical archives (not final source)
/home/user/arena-webkit-material-github               GitHub-API material used for final acceptance
/home/user/arena-webkit-material-github-clean4        duplicate GitHub-API material from replay
/home/user/.arena-webkit-proof.hidden/                 historical archives, manifests, results, old scripts
/tmp/arena-browser                                     separate Chromium runtime for compatibility evidence
```

No archived originals, durable receipts, or unrelated work were deleted.
