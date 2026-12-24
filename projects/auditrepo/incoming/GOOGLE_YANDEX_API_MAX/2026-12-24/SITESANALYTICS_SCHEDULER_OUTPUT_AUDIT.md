# SitesAnalytics scheduled task — stdout/stderr routing audit

Date: 2026-12-24
Device: DESKTOP-O3FDOA4. Read-only Task Scheduler inspection.

## Confirmed task configuration

- `SitesAnalytics-Daily` exists and is Ready.
- Its action invokes the installed Python 3.11 interpreter with `%LOCALAPPDATA%\SitesAnalytics\daily_run.py`.
- `SitesAnalytics-GEO` exists and is Ready; its action invokes `geo_refresh.py --run`.
- The displayed Daily action contains no explicit stdout/stderr redirection arguments or wrapper script.

## What this establishes — and what it does not

The Task Scheduler action itself does not explicitly redirect collector stdout/stderr to a file. This weakens the earlier hypothesis that raw collector prints are automatically persisted by this task action. It does not rule out output capture by a parent launcher, process supervisor, agent, event provider, or other instrumentation. Nor does it establish where the Python process output goes when launched non-interactively.

## Risk status

The collector's raw diagnostic output remains a privacy exposure surface if captured elsewhere, but no evidence of actual log persistence or external disclosure has been established. Do not label this a confirmed leak.

## Next checks

1. Inspect the Daily task's full action properties, triggers, settings and last-run result.
2. Inspect `daily_run.py` for subprocess invocation, stdout/stderr capture, log handlers and file redirection.
3. Inspect only filenames and metadata in the private `SitesAnalytics\logs` directory; do not upload private logs or report payloads.
4. If no capture path exists, retain a low-priority hardening recommendation rather than changing production behavior.

## Boundary

Read-only inspection only. No task, collector, log, report, credential, or production file was modified.