# W21 dependency closure — current implementation status

Date: 2026-12-16. This is an additive, current-state note; historical W11–W20 receipts and the prior catalog narrative are not rewritten. W16-IA-001 remains open pending independent review and controls.

## Scope and implementation

`runtime-catalog.json` now embeds a target-specific dependency lock under `dependencyClosureLock`: npm package-lock v3 closure and PyPI wheel closure for the routine catalog roots, resolved for Linux x86_64 / CPython 3.11. Npm closure contains 44 package nodes; PyPI closure contains 16 wheels. Each selected archive record includes source URL, version/identity and expected SHA-256/size. Direct package pins are cross-checked against the catalog's existing version, URL, registry integrity, SHA-256 and size. Transitive npm archives were fetched from the npm registry and checked against SHA-512 SRI plus extracted package identity; PyPI transitive wheel bytes were checked against pip resolver SHA-256 and wheel METADATA identity. These generation-time facts are not a signature or independent approval of this change.

The existing manager now plans the selected graph before installation, rejects missing or unapproved URL/git/file edges, version mismatches, unsupported target markers, missing pins, and npm bundles not represented as independently pinned lock nodes; fetches and validates all selected direct and transitive archives before package-manager calls; installs npm through a generated, pruned lockfile whose resolved entries point only to verified local files using `npm ci --offline --ignore-scripts`; and installs explicit verified wheels using `pip --no-index --no-deps`. It compares npm's installed `.package-lock.json` path/version/local-source inventory and package manifests, and compares the isolated pip target inventory against the selected wheel closure. Preflight failure records `BLOCKED`, no installer command, and exits nonzero. This does not mean every requested profile is supported.

## Local positive evidence

At this writer checkout, the following exact commands ran against fresh prefixes:

- `python3 scripts/arena-runtime-manager/arena_runtime_manager.py restore --profiles ocr --prefix /tmp/w21-manager-ocr3-<unique> --out /tmp/w21-manager-ocr3-receipt.json` — exit 0, 15 npm package paths, offline npm `ci` exit 0, installed tree matched expected closure. Receipt is temporary and session-specific.
- `python3 scripts/arena-runtime-manager/arena_runtime_manager.py restore --profiles documents --prefix /tmp/w21-manager-docs2-<unique> --out /tmp/w21-manager-docs2-receipt.json` — exit 0, 12 PyPI wheels plus the profile's npm root, explicit no-index/no-deps pip install exit 0, installed distribution set matched expected closure. Receipt is temporary and session-specific.
- `python3 scripts/arena-runtime-manager/arena_runtime_manager.py restore --profiles media --prefix /tmp/w21-manager-media3-<unique> --out /tmp/w21-manager-media3-receipt.json` — exit 0; npm and pip installers exit 0 and selected installed inventories matched. Receipt is temporary and session-specific.
- `python3 scripts/arena-runtime-manager/arena_runtime_manager.py restore --profiles chromium --prefix /tmp/w21-manager-chromium-<unique> --out /tmp/w21-manager-chromium-receipt.json` — exit 0; npm closure installed offline and matched. Browser launch/operation not tested.
- `python3 scripts/arena-runtime-manager/arena_runtime_manager.py restore --profiles documents-optional --prefix /tmp/w21-manager-docsopt-<unique> --out /tmp/w21-manager-docsopt-receipt.json` — exit 0; four-wheel closure installed via explicit local wheels. Optional library behavior not tested.
- Deliberately changed the locked `bmp-js` transitive SHA-256 to 64 zeroes in a disposable catalog copy, put marker executables named npm/pip first on PATH, and ran the OCR restore. It exited 1 with `BLOCKED`, `installerInvoked=false`, `installCommands=[]`, and no marker file. The direct roots downloaded, then closure preflight caught the transitive mismatch before any installer invocation.
- `python3 scripts/arena-runtime-manager/dependency_lock_test.py` — 16 regression tests pass, including missing closure member, absent digest/size, URL edge, peer range conflict, nested Chromium/Playwright versions, platform rejection, warm-cache-resistant local-lock configuration, bundle fail-closed behavior, PyPI URL/missing/version edges, unsupported ecosystem/unknown roots, and proof that closure preflight failure does not call the installer.

The older failed media attempt exposed a comparison bug: npm normalizes local file URLs as relative paths in its installed lock. The comparator was corrected and a new fresh media-prefix run passed. Preserve both outcomes in this note; the failed receipt is not a success observation.

## Coverage and honest limits

Current catalog profile map:

| Profile | Closure data | Writer-side local restore replay | Status / limits |
|---|---|---|---|
| `ocr` | npm | Yes, fresh prefix | `VERIFIED_SESSION_SPECIFIC` for selected package closure only; not OCR operation acceptance |
| `documents` | PyPI + one npm root | Yes, fresh prefix | `VERIFIED_SESSION_SPECIFIC` for selected package closure only; not document operation acceptance |
| `media` | npm + PyPI | Yes, fresh prefix | `VERIFIED_SESSION_SPECIFIC` for selected package closure only; no media operation acceptance |
| `documents-optional` | PyPI | No | Planned by lock tests; fresh manager restore not replayed |
| `chromium` | npm | Yes | `VERIFIED_SESSION_SPECIFIC` for package closure only; browser launch/operation not tested |
| `firefox` | official CDN artifact, not npm/PyPI | Yes, negative | Fresh-prefix run `BLOCKED` on `cdn.playwright.dev`, no install commands; no verified closure route |
| `firefox-alt` | npm | No | Lock/planner present; browser/runtime behavior not validated |
| `node-runtime` | npm | No | Lock/planner present; executable/runtime behavior not validated |
| `webkit` | special components lack direct source URL | Yes, negative | Fresh-prefix run exited 1 with `PARTIAL`, lists `webkit-2388-zip` and `webkit-debian12-libs` unresolved, no installer commands |

Platform support is deliberately narrow and exact: Linux x86_64 with CPython 3.11.2 marker environment. Other OS, architecture, Python implementation/patch version, and profile-specific runtime behavior are unsupported or untested; the planner must reject target mismatch rather than infer portability. External W13 lock/wheelhouse data are not used as trusted SHA-256 evidence by this implementation.

## Independent acceptance still required

These writer-side tests and actual profile replays do not close W16-IA-001. Receipts and execution inventory are in [`results/w21/`](results/w21/), indexed by [`manifest.json`](results/w21/manifest.json). A separate reviewer must validate the code and replay the requested independent controls, including missing/mismatched transitive archives, poisoned warm cache, malformed URL/file/git graph edges, nested npm versions and peer conflicts, platform optional cases, false/extra installed-tree tampering, and proof that preflight rejects before installer/chmod calls. The preflight unit test mocks the download/preparation boundary; the transitive hash negative uses an altered catalog in a disposable copy but was run by the writer, not an independent auditor. Hosted exact-head CI for commit `5939f917aaa9238a6415efb8c019bbe23dcd17fe` completed successfully: Workflow Preflight run `49897767723`, Validate run `49897767789`. The PR body has a W21 update. No self-certification or finding closure is claimed; independent acceptance and normal review/protection gates remain outstanding.
