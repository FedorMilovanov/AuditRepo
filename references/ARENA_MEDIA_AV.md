# Arena media, AV & image — ffmpeg paths, video capture, emoji, synthesis vs recognition

**Status:** module of the Arena environment set (see [ARENA_AGENT_MASTER_PROMPT.md](ARENA_AGENT_MASTER_PROMPT.md)).
**Verified on:** Debian 12 / Node v22.22.3 / Python 3.11.2, 2026-12-01; several rows independently replayed. `SESSION-SPECIFIC`; re-verify per instance.
**Hard structure of this topic:** only binaries that travel *inside* a package tarball or a PyPI wheel are usable here (see master §4). Anything whose loader downloads an asset from a CDN (ffmpeg-static, `@ffmpeg/core`, lightpanda engine, deno) **cannot work in this sandbox** regardless of how the install exits.

## 1. ffmpeg paths that work, in order of preference

| Path | What you get | Limit |
|---|---|---|
| `imageio-ffmpeg` (PyPI wheel) | ffmpeg **n9.0.2 build** (hash `ga91cdbc63c` as installed 2026-12-01; it is pinned per package release and differs across releases — treat the string as dated, not as an ffmpeg property) at `site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-vX.Y.Z`; verified: sine WAV → mp4/ogg/gif, probed durations (0.40 s each fixture) | ~68 MB download / ~165 MB unpacked into target; `/tmp` not guaranteed to persist; the binary inside a wheel is **not** signed by you |
| `@ffmpeg-installer/ffmpeg` (npm, static N-47683, 2018) | WAV→FLAC; **Playwright `recordVideo` shim** (place at `$PLAYWRIGHT_BROWSERS_PATH/ffmpeg-1013/ffmpeg-linux`, chmod +x) — `.webm` VP9 320×180 1.24 s decoded | **Not for RGBA/alpha pipes** — `record stop` dies `Broken pipe` though `agent-browser doctor` passes; use imageio's 9.0.2 there |
| `@ffmpeg/core` WASM under Node | **not usable** (`ENVIRONMENT_IS_WORKER` hard-set; wrapper loader uses fetch) | needs a browser worker host; not "Windows-only mystery", it is an environment mismatch |
| `ffmpeg.wasm` **inside Chromium** (assets from the npm tarball, served locally) | 16×16 H.264 synthesized, decoded, MP4→GIF verified | `logs` may end with `Aborted()` even on success — trust **exit codes + independent decode**, not the log tail |
| System `ffmpeg` | ABSENT (`command -v`) | apt mirrors unreachable |

**Playwright video — two working paths, one blocked:** (1) `recordVideo` + npm-ffmpeg shim per above (`.webm`, magic `1a45dfa3`, ~3–5 KB for a 1-to-2 s 320×180 synthetic; playwright exit 0) — [#9736124](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299736124); (2) `agent-browser record start/stop` — `.webm` VP8, 42 frames from a 4 s page, **requires current ffmpeg** (imageio 9.0.2 OK; `@ffmpeg-installer` 2018 fails at stop) — [#9769738](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299769738); (3) CDP screencast → Pillow animated WebP/GIF works with **no ffmpeg at all** — see the CDP/browser module. `npx playwright install ffmpeg` (playwright CDN) **BLOCKED**. [#9404742](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299404742)

## 2. Speech: synthesis yes, recognition no

- **Synthesis works**: `espeak-ng` npm (WASM) with bundled language data — WAV written 56,430 B RIFF, 22050 Hz mono 16-bit, RMS 3034 (non-silent); IPA transcription prints for en/ru paragraphs. Not musical, monotone; treat output as "intelligible draft audio", never as voice-clone evidence. [#9082773](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299082773)
- **Recognition does not bootstrap**: `vosk`/`moonshine`/`whisper` all fail one of the three gates — no obtainable/verified model weights (npm packages ship no Kaldi core; CDNs blocked), so no trustworthy spoken-input check exists here. `vosk-browser` ships no acoustic model. Do not claim "the agent can hear/verify speech"; the asymmetry is *where the model weights live*. [#9131555](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299131555)
- `getUserMedia`/speech APIs in Chromium: permission-gated, hardware-absent — synthetic mic only; nothing was verified end-to-end.

## 3. Inspection, not generation

`music-metadata` (pure JS, npm) — verified ff probe of generated WAV: PCM, 22050 Hz, 16-bit, duration report; reads mp3/mp4/ogg metadata without decoding media; no transcoding. `file`/`ffprobe` system binaries: ABSENT (`ffprobe` comes with imageio ffmpeg binary only if you call package internals — don't rely on it; use `music-metadata` or `imageio-ffmpeg` + manual parse). [#9155462](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299155462)

## 4. Rendering, fonts and emoji

- Monochrome emoji **is renderable**: local FontFace with a Noto Emoji subset loaded in Chromium drew monochrome glyphs on secure-origin fixture; the "color emoji impossible here" universal was overbroad (same for the whole family of such rows before 2026-12-01). Color emoji font path (`NotoColorEmoji`) untested; SVG-in-img emoji untested; resvg path untested. [#9085324](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299085324), replay [#9414522](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299414522)
- Pixel-diff tooling: `pixelmatch` on synthetic fixtures reports **10.54 %** diff — fixture-bound number, never a product-quality signal. [#9131555](https://github.com/FedorMilovanov/AuditRepo/pull/602#issuecomment-7299131555)
- `@fontsource`/system fonts: system fontconfig present (`fc-list` works); don't ship fonts you don't have licenses for; generated assets stay out of git unless the product needs them.

## 5. FFmpeg + Chromium arbitrage checklist

Before committing to any media path: (1) `npm view <pkg>` / `pip index` reachable; (2) artifact-in-tarball? (postinstall/fetcher → dead); (3) ABI ceiling vs `ldd --version` (GLIBC_2.36 on the Debian 12 fixture); (4) real workload, not `--version`; (5) disk cost (imageio ≈ 165 MiB, tesseract eng+rus ≈ 80 MB, numpy/pandas ≈ 163 MiB) — in a ≈4 GB cgroup, size matters; (6) output independent verification (decode the file, probe the metadata — never trust the encoder's exit code alone).

## Claim boundary

All results are synthetic fixtures in temp directories on one 2026-12-01 instance; nothing here shows throughput, quality, licensing clearance, or suitability for user media. Do not process third-party media without owner approval; do not assume any of this persists across session recreation.

## 6. Dated append 2026-12-13 — W11+ media stack

**Status:** `VERIFIED_SESSION_SPECIFIC` for the tested synthetic fixtures; `PARTIAL` as a general media capability.

- [`media-stack.json`](../verification/arena-capability-expansion-2026-12-13/results/media-stack.json): 40/40 real checks with `imageio-ffmpeg` 7.0.2, npm `ffmpeg`/`ffprobe`, Pillow 11.3.0 and a restored `/tmp` prefix.
- Verified: 12-frame PNG sequence → H.264; 80×46 scale; frame extraction; H.264/H.265/AV1/VP9/VP8 encode + ffprobe + decode; AAC/MP3/FLAC/Opus/Vorbis/PCM audio round trips; 44.1→48 kHz resampling; A/V mux with both streams; spectrum/waveform PNGs; 4000×3000 PNG/JPEG/WebP/TIFF/AVIF round trips.
- `espeak-ng` WASM produced IPA phonemes and a 70,208-byte RIFF WAV; ffprobe reported `pcm_s16le`, 22050 Hz, mono, 1.591 s. See [`node-stack.json`](../verification/arena-capability-expansion-2026-12-13/results/node-stack.json) and [`durable-artifacts.json`](../verification/arena-capability-expansion-2026-12-13/results/durable-artifacts.json).
- Limits: synthetic fixtures only; static software encoders; no GPU codec offload, real microphone/camera capture, real-device playback, speech recognition, arbitrary web media or browser media compatibility claim.


## 7. W12 ready recipe — task routing, smoke and limits

This section assumes the `media` profile has already been prepared through the single canonical restore point, [RUNTIME_MANAGER.md](../verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md). It deliberately does **not** repeat restore commands. Use it for a real media task only: transcode/probe, image format conversion, audio round trip, waveform/spectrum or A/V mux inspection.

| Task | Use when | Do not claim |
|---|---|---|
| FFmpeg encode/decode, ffprobe stream facts | an owned fixture needs a real codec operation and independent probe | GPU offload, capture-device input, real playback or arbitrary user-media quality |
| Images PNG/JPEG/WebP/TIFF/AVIF | Pillow/FFmpeg round trip is the required artifact | visual parity, licensing clearance or large-scale throughput |
| Audio/TTS WAV, resampling, mux | espeak-ng/FFmpeg output needs a task-relevant decode/probe | speech recognition, microphone capture or browser media compatibility |

### Task-specific smoke (one-second H.264 + ffprobe assertion)

Use the same owned prefix selected in the canonical restore point. This is one bounded real operation, not the 40/40 research matrix:

```bash
export PREFIX=/tmp/arena-w12-runtime
export WORK=/tmp/arena-w12-smoke/media
mkdir -p "$WORK"
"$PREFIX/node_modules/@ffmpeg-installer/linux-x64/ffmpeg" \
  -hide_banner -loglevel error \
  -f lavfi -i testsrc=duration=1:size=80x46:rate=12 \
  -c:v libx264 -pix_fmt yuv420p "$WORK/one-second.mp4"
"$PREFIX/node_modules/@ffprobe-installer/linux-x64/ffprobe" \
  -v error -select_streams v:0 \
  -show_entries stream=codec_name,width,height \
  -of json "$WORK/one-second.mp4" > "$WORK/media-task-smoke.json"
python3 -c 'import json,sys; d=json.load(open(sys.argv[1])); s=d["streams"][0]; assert s["codec_name"]=="h264" and s["width"]==80 and s["height"]==46, s; print(json.dumps({"ok":True,"status":"VERIFIED_SESSION_SPECIFIC","stream":s}))' "$WORK/media-task-smoke.json" | tee "$WORK/media-task-smoke.assertion.json"
```

Save the small MP4/JSON receipt in the task's evidence directory when evidence must persist; `/tmp` is not durable. Exact pinned versions and SHA-256 provenance are in the canonical restore point, not copied here.

### Boundaries

- W11+ `media_stack_test.py` (40/40) and the generated fixture artifacts are **dated research harnesses/receipts**, not routine acceptance. Use one task-relevant operation above, then process the real owned fixture.
- Verified in W11+: H.264/H.265/AV1/VP9/VP8, AAC/MP3/FLAC/Opus/Vorbis/PCM, 44.1→48 kHz resampling, spectrum/waveform, 4000×3000 image round trips. All were software codecs on synthetic fixtures.
- Still `NOT_TESTED`: GPU codec offload, real camera/microphone capture, real-device playback, speech recognition, arbitrary web media and browser compatibility. Connector text/bytes are not a substitute for local processing.
- Recheck RAM/CPU/disk before a heavy batch; one heavy job at a time. Do not bypass network, TLS, system or platform restrictions. If the task cannot finish, hand off the exact blocker, capability status, applicability, any external-gate `PENDING` marker, evidence path and remaining work.


## 8. W13 media, graphics and headless rendering — dated append 2026-12-13

**Ownership:** appended after W12 §7; no open-PR owner for this file. W11+ 40/40 media harness was not repeated.

Exact restored/extended versions: `@ffmpeg-installer/linux-x64@4.1.0`, `@ffprobe-installer/linux-x64@5.2.0`, `imageio-ffmpeg@0.6.0`, `Pillow@11.3.0`, `espeak-ng@1.0.2` WASM, `opencv-python-headless==5.1.0.95`, `sharp==0.35.6` (libvips `8.18.8`), `three==0.187.0`. All were installed into isolated prefixes; no system install.

Real smoke: H.264 `testsrc` encode, ffprobe stream assertion, PNG frame extraction, 44.1→48 kHz PCM resample, Pillow PNG/JPEG/resize round trip, OpenCV rectangle/gray/Canny, sharp/libvips resize, espeak-ng WASM WAV (`RIFF`, 76,882 B), Canvas 2D pixel readback, SVG `getBBox()`, WebGL context and three.js `WebGLRenderer` cube render with screenshot. Chromium WebGL renderer was `ANGLE ... SwiftShader`; WebKit reported `Apple GPU` under software Mesa surfaceless. `navigator.gpu` was absent in both engines: WebGPU compute is `NOT_TESTED`, while the API observation itself is `PARTIAL`.

Hard limits: no `/dev/dri`, NVIDIA, Vulkan tool, DISPLAY/WAYLAND or Xvfb; no GPU offload, camera/microphone capture, real-device playback, headful display, print parity or arbitrary web-media compatibility claim. Connector text/bytes are not local processing. Receipts: [`media-graphics.json`](../verification/arena-w13-capability-discovery-2026-12-13/results/media-graphics.json), [`media-graphics-chromium.json`](../verification/arena-w13-capability-discovery-2026-12-13/results/media-graphics-chromium.json), [`media-graphics-webkit.json`](../verification/arena-w13-capability-discovery-2026-12-13/results/media-graphics-webkit.json).
