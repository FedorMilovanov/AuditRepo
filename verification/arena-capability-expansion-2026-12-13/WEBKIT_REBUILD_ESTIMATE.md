# Official WebKit sandbox rebuild — cost and safety estimate (2026-12-13)

**Status:** source diagnosis `PARTIAL`; official rebuild `NOT_TESTED`; estimate is an engineering judgement, not a measured build. This document does **not** change the finalized strict 10-point WebKit re-audit: point 05 remains `PARTIAL` and point 08 remains `PENDING`.

## Evidence already recovered

- [`results/webkit-sandbox-source.json`](results/webkit-sandbox-source.json) pins WebKit commit `5b391e6d3b14d549908dad2c6695999291313f30` and records exact SHA-256 values for `Source/cmake/OptionsWPE.cmake`, `Source/cmake/BubblewrapSandboxChecks.cmake`, and `Source/WebKit/UIProcess/Launcher/glib/ProcessLauncherGLib.cpp`, plus the Playwright `v1.65.2` `bootstrap.diff` line that keeps the Linux default `ENABLE_BUBBLEWRAP_SANDBOX PUBLIC ON`.
- `BubblewrapSandboxChecks.cmake` requires `find_package(Libseccomp)`, an absolute `BWRAP_EXECUTABLE` ≥ 0.3.1, and an absolute `DBUS_PROXY_EXECUTABLE`.
- `ProcessLauncherGLib.cpp` chooses the Flatpak or bubblewrap launch path only when `enable-sandbox == "true"` and the helper is usable.
- The shipped clean3 WPE `libWPEWebKit-2.0.so.1.12.0` has no dynamic `shouldUseBubblewrap`, `bubblewrapSpawn` or `isInsideUnsupportedContainer` symbols; `strings` on MiniBrowser and the WPE library finds no `bwrap`, `bubblewrap`, `xdg-dbus-proxy` or `libseccomp`; `ldd` has no libseccomp; the portable bundle contains no `libseccomp` file. It does ship `libs/usr/bin/bwrap 0.8.0` and `xdg-dbus-proxy`, but they are not compiled into the shipped WPE binary.
- External `bwrap` launches are separately proven in [`results/container-probe.json`](results/container-probe.json) with PID/user namespace isolation, `CapEff=0`, `NoNewPrivs=1`, and `Seccomp=0`. That is OS-level containment of a whole command, **not** WebKit's internal process sandbox.

## Cost estimate

| Dimension | Estimate | Basis / caveat |
|---|---|---|
| Source acquisition | Low; already available | `codeload.github.com` Playwright source tarball SHA `c7436416…`, pinned WebKit commit through `api.github.com`; exact browser ZIP/libs material already recovered for the strict re-audit. |
| Build dependency closure | High / currently `BLOCKED` | A full WPE/WebKit build needs a large development closure (WPE/GTK/GLib/GStreamer/ICU/CMake/Ninja/libseccomp headers and libraries). `deb.debian.org` is outside approved egress; no apt install, no system development headers for this build, and no `libseccomp` in the portable bundle. Building every dependency from GitHub sources was not attempted. |
| CPU / elapsed time | Hours, likely; not measured | Instance has 2 vCPU, `cpu.max=max 100000`, ~4.0 GB cgroup memory ceiling and ~16 GB free workspace disk. A full WebKit build is memory- and compile-heavy; `-j1`/`-j2` would be required to avoid OOM. No timing claim is made. |
| Disk | Several GB to tens of GB; not measured | Source, build tree, debug symbols and dependency builds may exceed the comfortable free-space margin. No official build was started, so this is a capacity warning, not a result. |
| Provenance | New custom build, not official r2388 | A rebuilt binary would not be the official Playwright ZIP with SHA `b4bd04ad…`; it would need its own immutable SHA, source patch set, build receipt and fresh acceptance suite. |
| Validation | High | Would require clean install, dependency audit, 10-part acceptance, real interactions, namespace/seccomp measurements, and an independent second-agent clean-session reproduction before any point-05 promotion. |

## Safety estimate

- `UNSAFE`: `WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS=1` must remain excluded. Disabling sandbox to make a build launch is not evidence of sandbox support.
- A compile-time `ENABLE_BUBBLEWRAP_SANDBOX=ON` is not sufficient: the runtime must also have `enable-sandbox=true`, libseccomp, absolute helper paths, and observed per-child namespace/seccomp isolation. A successful launch with `Seccomp=0` and shared namespaces would leave point 05 `PARTIAL`.
- External `bwrap --unshare-all --share-net` is not a substitute; it leaves the network namespace shared and installs no seccomp filter.
- Rebuilding from source introduces untrusted build scripts and a large dependency tree; this must be isolated in an owned disposable prefix, with lifecycle scripts reviewed, and must not modify the repository or system paths.
- A custom build must never be described as the original official Playwright WebKit r2388/27.2 binary; doing so would corrupt the provenance chain of the strict re-audit.
- Point 08 independent reproduction remains `PENDING`; a new build by the same agent/session would not satisfy it.

## Recommendation

Do not attempt the rebuild in this session. Owner approval is needed for (1) an expanded approved-source/dependency policy, (2) a bounded HEAVY build budget with cancellation plan, and (3) explicit security acceptance criteria for an internal WebKit sandbox. Until then, use the external `bwrap` path for whole-command containment, report internal sandbox as `NOT ESTABLISHED`, and keep the official r2388 clean3 runtime as the provenance baseline.
