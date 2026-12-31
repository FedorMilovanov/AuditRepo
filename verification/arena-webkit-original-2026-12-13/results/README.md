# Strict re-audit receipts (2026-12-13)

Source runtime: `/home/user/arena-webkit-clean3` (outside Git). Main report:
[`../STRICT_REAUDIT.md`](../STRICT_REAUDIT.md).

| File | Meaning |
|---|---|
| `acceptance.json` | 10/10 clean-install acceptance |
| `dependency-audit.json` | all declared sonames, ELF closure, ABI, config paths |
| `reinstall.json` | clean reinstall timing, size, source, checksums, aggregate results |
| `interactions-clean.json` | 13/13 real-interaction smoke outside bwrap |
| `interactions-sandboxed.json` | 14/14 real-interaction smoke inside external bwrap |
| `sandbox-negative-controls.json` | 9/9 external bwrap negative controls |
| `internal-sandbox-audit-baseline.json` | WebKit internal sandbox NOT ESTABLISHED (baseline) |
| `internal-sandbox-audit-forced-portal.json` | forced fake-Flatpak portal probe; `flatpak-spawn` attempted, sandbox unavailable |
| `project-contract-webkit-verify-report.json` | unchanged full project contract on WebKit `27.2` at exact HEAD |
| `project-contract-chromium-verify-report.json` | unchanged full project contract on Chromium `153.0.8010.0` |
| `chromium-compatibility.json` | Chromium smoke + contract after WebKit install |
| `strict-reaudit-results.json` | machine-readable 10-point verdicts: 8 PASS, 1 PARTIAL, 1 PENDING |
| `webkit-acceptance.png`, `interaction-*.png` | screenshot evidence |
| `webkit-interaction-trace.zip` | Playwright trace |
| `*-console.log`, `internal-sandbox-*.log` | console / diagnostic logs |
