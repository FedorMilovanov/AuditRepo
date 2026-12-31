# W11+ receipt index — 2026-12-13

Canonical report: [`CAPABILITY_REPORT.md`](../CAPABILITY_REPORT.md). Runtime Manager: [`RUNTIME_MANAGER.md`](../RUNTIME_MANAGER.md). Source table: [`SOURCE_AVAILABILITY.md`](../SOURCE_AVAILABILITY.md).

Durable catalog proof is pinned to commit `b5c49dfecfdd86decc688e1e7ab44ac405c39626`; later report/index commits do not change `scripts/arena-runtime-manager/runtime-catalog.json`. Runtime prefixes under `/tmp` and `/home/user/arena-webkit-clean3` remain reconstructible session state.

| Receipt | Bytes | SHA-256 | What it proves |
|---|---:|---|---|
| `browser-capability.json` | 10166 | `d933592d4d9ff9060c0ea8e52fe920faf895ab5792e557431437cd847aa034f5` | Aggregate P1 browser matrix: Chromium/WebKit PASS, Firefox BLOCKED. |
| `browser-chromium.json` | 3402 | `195a22709c98b26099954de97a8ec83b4f123f2af4efa7b640f0f2c075edf39d` | Chromium 153.0.8010.0 common local-fixture contract, 10/10. |
| `browser-firefox.json` | 1189 | `e502f3d68ad74a8c9321cab97614402c21d532aeb1098ce31f7606598087c38b` | Official Playwright Firefox r1572/159.0 blocked-source and vanilla-binary diagnostic. |
| `browser-restore.json` | 4909 | `89d0bd7ed3b3b007a3d11a5c79c7d42a3929e1254d0bbb549d9c877b51899f08` | Browser profile restore receipt: 4 verified artifacts, Firefox official blocked. |
| `browser-webkit.json` | 3653 | `15b50b9e5688f0e17028e31e5c4044aaf125c611eb3ec29d7cd819cc7238d328` | WebKit 27.2 common local-fixture contract, 10/10; internal sandbox NOT ESTABLISHED. |
| `catalog-build.json` | 13989 | `ba5078503413301383a96595d58311d317b664b336c8e4b808e2dd424e89b2e2` | Exact download/verification receipt for the 28-artifact catalog. |
| `ci-evidence.json` | 12812 | `64451e4d3bd58e8cb2edf1c850adf6c3e298c67aab5781f2f95cc4f032e06358` | Read-only Actions/check-run/annotation recovery; latest main run failed. |
| `container-probe.json` | 5347 | `8f95846e9dc79d26543d5bc5efccd382ea278efccaf4d8a46b86b8a2bb5d4e19` | Real unshare and bundled bwrap launches with namespace/capability facts. |
| `document-stack.json` | 5052 | `53eacb7ea3607f41fd99211704cc385b2fcc7defbed5edd429df0e65db402364` | 7 local PDF/DOCX/XLSX/PPTX/OCR fixture checks. |
| `drive-document-probe.json` | 2382 | `09a1cf1349ed1a87544cf8a4321a4357666922cc9f83b90acee7aab47b2c998e` | Real 3,387,498-byte Cyrillic PDF metadata and connector text extraction. |
| `durable-artifacts.json` | 8467 | `5ceb4ee9bc9e355c0a1baf4811847ae3a09cf26d67848285eee1fddde28ab3f7` | Index and SHA-256 of 23 small Git-tracked fixture copies. |
| `durable-storage.json` | 1587 | `17ac296966359e33f46ea4791a0ceaba19cad14195e66da16d3c4a727dd72e02` | GitHub API proof that the catalog bytes match at pinned commit b5c49dfecfdd86decc688e1e7ab44ac405c39626. |
| `environment.json` | 31194 | `a18a10aa0c630230a48423eb3b991428650c02d737b08753ae1bc87f5f3cc8e1` | Debian 12 / 2 vCPU / cgroup v2 / no-GPU environment receipt. |
| `final-validation.json` | 2356 | `3b88aa8e75145c49ecf633cd2519a2d03fe018c1ef000ddb4777fd3faeb13273` | Internal consistency validation of all W11+ JSON receipts and status vocabulary. |
| `media-stack.json` | 46413 | `d1c3cc3e449fab844bab5a04a30b533b5a38f539e085c1e79b9457475a950242` | 40 real FFmpeg/ffprobe/Pillow codec, image and A/V checks. |
| `native-build.json` | 5045 | `8d9b850304106fed326047460b381228857aeb7127ce8f2ac6cc936129a8c12d` | C/C++/Node-API/WASM builds; Python C extension BLOCKED; bounded compute and disk. |
| `node-stack.json` | 3327 | `f645dcd8109ff49de3ab4c82ebe2794499cc7bec5fe8ed7fad37332f2ef99e1a` | tesseract.js OCR, pandoc-wasm, espeak-ng IPA/WAV, empty WASM module. |
| `runtime-detection.json` | 6721 | `cbca8fc487d255634683f72772310f4408e4962a99835e88df676c64273245b7` | Restored binary/module detection, missing dependencies and existing WebKit runtime. |
| `runtime-restore.json` | 25791 | `b17a7d26c923f4753173780a0bed93a77bfa37cbb0b0e8e35069254968b829e9` | 20-artifact restore receipt with SHA/size checks and no lifecycle scripts. |
| `runtime-smoke.json` | 5871 | `56151b4c9dfe5be9932fef14fd3313caafa183f5f1a122660f5bf94566228c88` | Aggregate strictest-status smoke receipt for documents/node/media/native/browsers. |
| `sources.json` | 84443 | `fbd5bab04b2dbcb36d9690be5007274171aebf303b73b058c5a65892444ae61f` | 42 permitted/blocked source probes with TLS, HTTP, redirect and repeatability facts. |
| `webkit-sandbox-source.json` | 6689 | `4d17126778cbb6de2bb7dae94b94157dad915e7cb263b725e9193ad4bffcf87c` | Pinned WebKit sandbox source SHAs and shipped clean3 binary diagnosis. |

## Small durable fixture copies

23 files, 760437 bytes, indexed in [`durable-artifacts.json`](durable-artifacts.json). These are session-generated smoke fixtures, not product artifacts or durable runtime binaries.

## Status vocabulary

`VERIFIED`, `VERIFIED_SESSION_SPECIFIC`, `PARTIAL`, `BLOCKED`, `NOT_TESTED`, `UNSAFE`. A zero exit code alone is not a generic PASS; see `runtime-smoke.json` and `CAPABILITY_REPORT.md`.

## Boundaries

- One dated session on a 2-vCPU Debian 12 instance; no platform-wide guarantee.
- Point 05 of the finalized strict WebKit re-audit remains PARTIAL; point 08 remains PENDING.
- External bwrap is OS-level containment, not WebKit internal sandbox; software Mesa/headless is not GPU/device coverage.
- No new GitHub Actions workflow/run, no blocked-host redirect, no unsafe browser flag, no system-path modification.

## W16 path note — 2026-12-14

The durable-catalog proof above is pinned to immutable commit `b5c49dfecfdd86decc688e1e7ab44ac405c39626`, where the path really was `tools/arena-runtime-manager/runtime-catalog.json`. The same catalog now lives at `../../../scripts/arena-runtime-manager/runtime-catalog.json`; its SHA-256 is unchanged. Historical JSON receipts in this directory are not rewritten. Use `--remote-path` on `durable-check` when proving a pre-W16 ref.
