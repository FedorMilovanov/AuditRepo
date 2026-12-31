# Second-agent clean-session reproduction instruction

**Purpose:** satisfy point 08 of the strict 10-point re-audit. The first agent cannot honestly claim a second-agent result because no delegation tool is exposed in its session. The owner must run this instruction in a **separate clean Arena session** with a **different agent** and return the generated `second-agent-result.json`.

**Do not** use any file from the first agent's runtime (`/home/user/arena-webkit-clean3`, `/home/user/arena-webkit-material*`, hidden proof trees, old `/tmp` experiments). Start from a fresh checkout of the repository and the GitHub-API material source only.

## 1. Repository and source

```text
Repository : FedorMilovanov/AuditRepo
Branch     : arena/c13e3c10-auditrepo
Commit     : latest commit on arena/c13e3c10-auditrepo containing this instruction;
             first-agent re-audit commit 81e2a53140f8d19b5c2ba38127d3612f38c83199
Material   : api.github.com raw Contents API, immutable blobs in branch history
Forbidden  : new GitHub Actions runs, cdn.playwright.dev, playwright install,
            apt/deb.debian.org, retained local archives as the final source,
            modification of project package.json / lockfiles / CI
```

The first agent's project browser contract ran at `c2aee70995ffd48c8fa1a5a9f088a990810156f5`. Your checkout HEAD will be later because this instruction is added in a later commit. Identity is therefore checked on the **verifier file SHA-256**, not the commit SHA:

```text
projects/gb-is-my-strength/prototype/spatial-atlas-lab/verify_lab.mjs
SHA-256  38f6744b069fd12122a59df6d491ee84f88fa51eec15c95c0c36d4c5bc082bce
```

## 2. Environment

Expected: Debian 12 x86_64, non-root uid, Node 22, npm, Python 3, `unshare -Ur` working, outbound access limited to `github.com`, `api.github.com`, `codeload.github.com`, `registry.npmjs.org`, `pypi.org`, `files.pythonhosted.org`. No `DISPLAY`, no Xvfb, no system browser.

If `api.github.com` raw Contents API or `registry.npmjs.org` is unavailable, stop and report the exact failure; do not substitute the CDN or a retained archive.

## 3. Exact commands

```bash
git clone https://github.com/FedorMilovanov/AuditRepo.git
cd AuditRepo
git checkout arena/c13e3c10-auditrepo   # latest commit containing this instruction
cd verification/arena-webkit-original-2026-12-13

# Fresh material + fresh install directories; the driver deletes ONLY the target runtime.
./second-agent-verify.sh \
  --material /home/user/arena-webkit-second-agent-material \
  --target   /home/user/arena-webkit-second-agent-install
```

`second-agent-verify.sh` calls `install-from-github.sh`, which:

1. rebuilds both pinned archives from `api.github.com` and verifies their SHA-256 values;
2. performs a clean non-root reinstall into the separate target;
3. runs the 10-part acceptance and the 13-check real-interaction smoke;
4. runs external-bwrap negative controls and the 14-check sandboxed smoke;
5. runs the WebKit internal-sandbox diagnostics;
6. runs the unchanged full project browser contract on WebKit;
7. re-runs the Chromium compatibility smoke + unchanged project contract;
8. writes `strict-reaudit-results.json`;
9. writes `second-agent-result.json` and compares it with `second-agent-manifest.json`.

Expected duration is roughly 1–2 minutes; expected install size about 747 MiB.

## 4. Expected identity

`second-agent-result.json` must report `identityCheck.identical = true` with no mismatches against:

- `b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba` — official WebKit ZIP;
- `fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4` — Debian 12 runtime bundle;
- `playwright@1.65.2`, WebKit revision `2388`, `browser.version()` `27.2`;
- 10/10 acceptance, 13/13 clean smoke, 14/14 sandboxed smoke, 9/9 negative controls;
- 582 original declared sonames audited → 574 after pruning 8 optional audio/MIDI sonames; 875 bundle ELFs + 25 browser ELFs; 0 missing `ldd` libraries;
- unchanged `verify_lab.mjs` SHA-256 above, `ok=true`, `browserVersion=27.2`;
- Chromium `153.0.8010.0` smoke and contract `ok=true`;
- overall `PARTIAL — 8 PASS, 1 PARTIAL, 1 PENDING`, point 05 `PARTIAL`, point 08 `PENDING`.

## 5. What to return

Return the full contents of:

```text
<target>/results/second-agent-result.json
<target>/results/strict-reaudit-results.json
```

Also report:

- your agent/session identifier and whether the session was genuinely clean;
- the exact commit checked out;
- any environment difference from §2;
- any command that failed, with its exact error;
- whether `identityCheck.identical` is `true`;
- confirmation that no GitHub Actions run, CDN download, apt install, or retained local archive was used.

The first agent will then compare your result with its own `results/strict-reaudit-results.json` and update point 08 from `PENDING` only if the owner accepts the independent reproduction. Do not edit the first agent's receipts or claim point 08 PASS yourself.

## 6. Known limitations to preserve

- WebKit's own internal process sandbox is `NOT ESTABLISHED`; the external `bwrap` layer is OS-level containment only, with a shared network namespace and `Seccomp=0`.
- The runtime bundle is a captured Debian 12 dependency set, not an official Playwright artifact; `libpulsecommon-16.1.so` was missing, so 8 optional pulseaudio/SDL/fluidsynth sonames are pruned.
- Headless WPE / software Mesa only; no GPU, headful, physical-device, or mobile-Safari claim.
