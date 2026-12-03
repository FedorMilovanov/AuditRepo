# CINNABAR — environment readiness (2026-12-02)

## Shell / resources
- Debian 12 x86_64, uid 1001, Node/npm present, Python 3, git/gh, ImageMagick
- RAM 3.8 GiB total, disk 20 GiB free, 2 CPU, ulimit soft 1024 / hard 524288
- No ffmpeg binary on PATH (use npm/PyPI package only if a media task justifies it)

## Network probes (exact, this session)
- `github.com` 200; `registry.npmjs.org` 200; `pypi.org` 200
- `milovicake.ru` and `french.milovicake.ru`: shell `curl` failed with OpenSSL `SSL_ERROR_SYSCALL` (rc 35), HTTP 000. This is a sandbox egress boundary, not evidence that production is down.
- Host read surface (`fetch_page`) successfully read production HTML/robots/sitemap/release.json. Host reads are not browser witnesses.

## Browser stack
- Installed isolated `/tmp/arena-browser`: `@sparticuz/chromium@153.0.0` + `playwright@1.64.1`
- Extracted `al2023.tar.br` runtime libs to `/tmp/arena-browser/libs`
- Real smoke PASS: Chromium `153.0.8010.0`, rendered fixture, title/text assertions, screenshot, clean close.
- No production browser claim yet; localhost production-like artifact is the browser target.

## Source checkouts (read-only)
- `FedorMilovanov/Milovi_Cake` blobless clone + detached worktree at `origin/main` = `c02678ae8229ccae88116e71231e2d97c0748b7b` (2026-12-02)
- Production `release.json` at host-read time = `c02678ae8229ccae88116e71231e2d97c0748b7b` — exact identity match.

## Baseline commands
- Product `python3 scripts/audit.py` at c02678a: PASS with 12 warnings (legacy aggregate gzip budgets x3 + nine unreferenced meringue-roll media variants). Exit 0.
