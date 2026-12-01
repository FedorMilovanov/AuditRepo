# Media, Audio, Video & Fonts — Verified Recipes

**Scope:** transcoding, raster/SVG work and international text rendering without system FFmpeg, Ghostscript or a `fontconfig` stack. The authoritative master prompt `ARENA_MAX_ENVIRONMENT_PROMPT.md` governs policy; this module is the runnable detail.

**Verification legend:** `[V5]` 5th-sandbox replay (2026-12-01) · `[PEER]` PR #602 peer sessions · `[EXP]` expectation, not executed.

## 1. FFmpeg — two verified offline-capable paths, no system binary

No `ffmpeg` exists in `/usr/bin` and apt is dead. **Path A (native static binary):**

```bash
PY=$(mktemp -d /tmp/arena-py-XXXX)
python3 -m pip install --disable-pip-version-check --no-cache-dir --only-binary=:all: \
  --target "$PY" imageio-ffmpeg==0.8.2
PYTHONPATH="$PY" python3 -c "import imageio_ffmpeg as m; print(m.get_ffmpeg_version()); print(m.get_ffmpeg_exe())"
# → n9.0.2 / /tmp/.../imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2
```

- Static build (`n9.0.2`) with `libx264`, `libvpx`, `libopus` — real H.264/VP9/Opus encodes, not a stub. `[V5]`
- Verified encode: synthetic frames → H.264 MP4, 3 132 B output, decoded by ffprobe-compatible tooling. `[V5]`
- Call it via `imageio_ffmpeg.get_ffmpeg_exe()` with `subprocess`; do not assume it is named/linked like a system ffmpeg. `[V5]`

**Path B (browser WASM, zero CDN)** `[V5]` — serve `@ffmpeg/core` from your own loopback HTTP origin; never `unpkg.com`:

```bash
TOOL=$(mktemp -d /tmp/arena-ffmpeg-wasm-XXXX)
npm install --prefix "$TOOL" --no-audit --no-fund --ignore-scripts @ffmpeg/ffmpeg@0.12.15 @ffmpeg/core@0.12.10
cd "$TOOL" && python3 -m http.server 8791 &   # serve $TOOL to the loopback browser
```
```js
import { FFmpeg } from '@ffmpeg/ffmpeg';
const ffmpeg = new FFmpeg();
await ffmpeg.load({
  coreURL: 'http://127.0.0.1:8791/node_modules/@ffmpeg/core/dist/esm/ffmpeg-core.js',
  wasmURL: 'http://127.0.0.1:8791/node_modules/@ffmpeg/core/dist/esm/ffmpeg-core.wasm',
  classWorkerURL: 'http://127.0.0.1:8791/node_modules/@ffmpeg/ffmpeg/dist/esm/worker.js',
});
await ffmpeg.writeFile('in.raw', rawFrames);
await ffmpeg.exec(['-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '160x120', '-r', '10', '-i', 'in.raw', '-t', '1', 'out.gif']);
const data = await ffmpeg.readFile('out.gif');   // verified 1 057 B GIF for a 1 s clip
```

- In the browser path, `@ffmpeg/ffmpeg` **defaults to CDN URLs**; omitting `coreURL/wasmURL/classWorkerURL` silently reintroduces the blocked network dependency. `[V5]`
- Path A is simpler for batch CLI transcoding; Path B is for browser-side pipelines (recording a rendered page, in-page media).
- **Playwright `recordVideo`** is a *third* path (own pipeline; needs an ffmpeg shim — see [`BROWSER_CDP_PLAYWRIGHT.md`](BROWSER_CDP_PLAYWRIGHT.md) §5). `[PEER]`

## 2. Raster & SVG pipelines

- **ImageMagick `convert`/`identify` 6.9.11-60 is preinstalled** `[V5]` and works for PNG/JPEG/GIF/WebP raster ops. `[V5-presence; raster ops EXP]`
- It is blocked for PDF/PS/EPS by `policy.xml` (no Ghostscript) `[PEER]` and for SVG by missing delegates `[PEER]`. Use instead:
  - SVG → PNG: `@resvg/resvg-js` — verified: `SVG → 1 127 B PNG` with correct magic bytes. `[PEER]`
  - High-fidelity resize/composite/encode: `sharp` (libvips prebuilds) or `Pillow` (manylinux wheel). `[EXP]`
  - PDF pages → raster: `pypdfium2` / `mupdf` (see [`DOCUMENTS_PDF_OCR.md`](DOCUMENTS_PDF_OCR.md) §1). `[PEER]`

## 3. Fonts, shaping & silent tofu prevention

`[V5]` — the sandbox ships **only 6 font files**, all DejaVu (Latin/Cyrillic):
`/usr/share/fonts/truetype/dejavu/DejaVuSans{,-Bold,Mono,Mono-Bold,Serif,Serif-Bold}.ttf`.

- **No CJK, no Arabic/Hebrew/Indic, no color emoji.** Any renderer that falls back to system fonts shows `.notdef` tofu boxes **without throwing** — HTTP `200`, PNG created, content blank. Always assert glyph coverage explicitly.
- Fix by loading explicit local fonts (nothing is auto-discovered):
  - Canvas/SVG/CSS: `@font-face` or `font:` with a local `.woff2`/`.ttf` you ship or installed into your prefix.
  - `sharp`/`resvg-js`: pass `fontFiles: [...]` + `fontFamily`/`font: { ... }` explicitly (resvg-js does **not** read system fontconfig by default).
  - Chromium headless: embed via CSS `@font-face` with a loopback URL, or launch with `--font-render-hinting=none` plus a font-dir it can reach.
- For Arabic/Indic joining and CJK shaping beyond DejaVu coverage, shape with `harfbuzzjs` first, then render glyph runs — naive `fillText` mis-joins. `[PEER]`
- Emoji: ship a CBDT/COLR emoji font (e.g. Noto Color Emoji `.ttf`) into your prefix; `DejaVuSans` renders monochrome outlines at best. `[EXP]`

## 4. Audio

- **Synthetic audio in the browser** (WebAudio `OfflineAudioContext` → `MediaRecorder` / `MediaStreamAudioDestinationNode`) works fully offline — verified for procedural tones/noise fixtures. `[V5-adjacent; see BROWSER §5]`
- **Speech output**: espeak-ng compiled to WASM (npm) produces intelligible synthetic speech offline. `[PEER]`
- **Speech input / recognition**: not available — the recognition backends/models are unreachable from this egress. Do not script around it. `[PEER]`
- **Transcode**: Path A covers MP3/Opus/FLAC/WAV decode+encode via the static build. `[V5 for binary present with libopus; transcode EXP]`
- Hardware microphone/camera capture: absent (no `/dev/snd`, no V4L2 devices); Chromium `--use-fake-device-for-media-stream` with fake UI can synthesize A/V devices for pipelines, not for real capture. `[EXP]`
