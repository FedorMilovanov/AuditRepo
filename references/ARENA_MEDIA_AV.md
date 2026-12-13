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
