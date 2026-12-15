#!/usr/bin/env python3
"""W13 media/AV/graphics: real local operations plus browser graphics receipts."""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESULTS = ROOT / "results"
PREFIX = Path(os.environ.get("PREFIX", "/tmp/arena-w13-runtime"))
WEBKIT_INSTALL = Path(os.environ.get("WEBKIT_INSTALL", "/home/user/arena-w13-webkit"))
W13 = PREFIX / "site-packages-w13"
OLD = PREFIX / "site-packages"
# W16-AUDIT-26/27: W20 retired unsafe historical replay. W20C makes the guard
# unconditional so importing/instrumenting this module also fails closed before
# any fixed /tmp path or destructive top-level side effect.
sys.stderr.write(
    "W20 SAFETY RETIREMENT: this W13 smoke script is disabled because it deletes fixed shared /tmp paths. "
    "Historical receipts are preserved; do not run or import this replay.\n"
)
raise SystemExit(2)

WORK = Path("/tmp/arena-w13-smoke/media")
FFMPEG = PREFIX / "node_modules/@ffmpeg-installer/linux-x64/ffmpeg"
FFPROBE = PREFIX / "node_modules/@ffprobe-installer/linux-x64/ffprobe"
NODE_PATH = f"{PREFIX / 'node_modules'}:{WEBKIT_INSTALL / 'node/node_modules'}"

if WORK.exists():
    shutil.rmtree(WORK)
WORK.mkdir(parents=True, exist_ok=True)
RESULTS.mkdir(parents=True, exist_ok=True)

PY_PATH = f"{W13}:{OLD}"
ENV = os.environ.copy()
ENV.update({"PYTHONPATH": PY_PATH, "NODE_PATH": NODE_PATH, "PREFIX": str(PREFIX), "WEBKIT_INSTALL": str(WEBKIT_INSTALL)})


def run(cmd, check=True, env=None, cwd=WORK):
    merged = ENV.copy()
    if env:
        merged.update(env)
    proc = subprocess.run([str(x) for x in cmd], cwd=cwd, env=merged, text=True, capture_output=True)
    if check and proc.returncode != 0:
        raise RuntimeError(
            f"command failed ({proc.returncode}): {' '.join(map(str, cmd))}\n"
            f"stdout:\n{proc.stdout[-1200:]}\nstderr:\n{proc.stderr[-1200:]}"
        )
    return proc


def sha(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else None


receipt = {
    "schemaVersion": "2026-12-13-w13-media-graphics",
    "status": "PARTIAL",
    "workDir": str(WORK),
    "pythonPath": PY_PATH,
    "nodePath": NODE_PATH,
    "capabilities": {},
    "browserGraphics": {},
    "limits": [
        "Software codecs and software headless rendering only; no GPU/device/capture/playback claim.",
        "WebGPU adapter API presence is not physical GPU availability; API was absent in both headless engines, so WebGPU compute is NOT_TESTED.",
        "WebKit WebGL renderer string 'Apple GPU' is a software Mesa surfaceless identification, not a physical Apple GPU.",
        "Generated fixtures and /tmp artifacts are session-specific, not durable.",
        "Official Playwright Firefox remains BLOCKED; browser graphics compared on Chromium and WebKit only.",
    ],
}


def capability(name, status, **data):
    receipt["capabilities"][name] = {"status": status, **data}


def attempt(name, fn, fallback="PARTIAL"):
    try:
        capability(name, "VERIFIED_SESSION_SPECIFIC", **fn())
    except Exception as exc:
        capability(name, fallback, error=str(exc))


# FFmpeg / ffprobe real encode, probe, frame extraction and audio conversion.
def ffmpeg_video():
    video = WORK / "w13.mp4"
    frame = WORK / "w13-frame.png"
    audio = WORK / "w13-audio.wav"
    resampled = WORK / "w13-audio-48k.wav"
    enc = run([
        FFMPEG, "-hide_banner", "-loglevel", "error", "-y",
        "-f", "lavfi", "-i", "testsrc=duration=1:size=160x120:rate=12",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", str(video),
    ])
    probe = run([
        FFPROBE, "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=codec_name,width,height,pix_fmt", "-of", "json", str(video),
    ])
    stream = json.loads(probe.stdout)["streams"][0]
    extract = run([FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-i", str(video), "-frames:v", "1", str(frame)])
    sine = run([
        FFMPEG, "-hide_banner", "-loglevel", "error", "-y",
        "-f", "lavfi", "-i", "sine=frequency=440:duration=1:sample_rate=44100",
        "-c:a", "pcm_s16le", str(audio),
    ])
    resample = run([
        FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-i", str(audio),
        "-ar", "48000", "-c:a", "pcm_s16le", str(resampled),
    ])
    audio_probe = run([
        FFPROBE, "-v", "error", "-select_streams", "a:0",
        "-show_entries", "stream=codec_name,sample_rate,channels", "-of", "json", str(resampled),
    ])
    astream = json.loads(audio_probe.stdout)["streams"][0]
    return {
        "ffmpegVersion": run([FFMPEG, "-version"]).stdout.splitlines()[0],
        "ffprobeVersion": run([FFPROBE, "-version"]).stdout.splitlines()[0],
        "videoSha256": sha(video),
        "frameSha256": sha(frame),
        "audioSha256": sha(audio),
        "resampledAudioSha256": sha(resampled),
        "videoStream": stream,
        "resampledAudioStream": astream,
        "encodeStderrTail": enc.stderr.strip()[-200:],
        "extractStderrTail": extract.stderr.strip()[-200:],
        "resampleStderrTail": resample.stderr.strip()[-200:],
    }


attempt("ffmpegFfprobe", ffmpeg_video)


def imageio_ffmpeg():
    import imageio_ffmpeg
    exe = imageio_ffmpeg.get_ffmpeg_exe()
    proc = run([exe, "-version"])
    return {"binary": exe, "version": proc.stdout.splitlines()[0], "sha256": sha(Path(exe))}


attempt("imageioFfmpeg", imageio_ffmpeg)


def pillow_roundtrip():
    from PIL import Image, ImageDraw
    src = WORK / "w13-pillow.png"
    jpg = WORK / "w13-pillow.jpg"
    resized = WORK / "w13-pillow-resized.png"
    im = Image.new("RGB", (800, 600), (30, 80, 160))
    ImageDraw.Draw(im).rectangle([100, 100, 400, 400], fill=(240, 180, 40))
    im.save(src)
    im.save(jpg, quality=90)
    Image.open(jpg).resize((400, 300)).save(resized)
    return {
        "pillowVersion": __import__("PIL").__version__,
        "sourceSha256": sha(src),
        "jpegSha256": sha(jpg),
        "resizedSha256": sha(resized),
        "sourceSize": im.size,
        "resizedSize": Image.open(resized).size,
    }


attempt("pillow", pillow_roundtrip)


def opencv():
    import cv2
    import numpy as np
    src = WORK / "w13-cv.png"
    gray = WORK / "w13-cv-gray.png"
    edges = WORK / "w13-cv-edges.png"
    im = np.zeros((120, 160, 3), dtype=np.uint8)
    cv2.rectangle(im, (20, 20), (120, 90), (0, 200, 0), -1)
    cv2.imwrite(str(src), im)
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    cv2.imwrite(str(gray), g)
    e = cv2.Canny(g, 50, 150)
    cv2.imwrite(str(edges), e)
    return {
        "cv2Version": cv2.__version__,
        "sourceSha256": sha(src),
        "graySha256": sha(gray),
        "edgesSha256": sha(edges),
        "edgePixels": int(np.count_nonzero(e)),
        "shape": list(im.shape),
    }


attempt("opencv", opencv)


def sharp_libvips():
    script = WORK / "sharp.cjs"
    script.write_text(
        "const sharp=require('sharp');const fs=require('fs');\n"
        "(async()=>{const src=process.argv[2],out=process.argv[3];\n"
        "const meta=await sharp({create:{width:600,height:400,channels:3,background:{r:20,g:90,b:180}}}).png().toFile(src);\n"
        "const outMeta=await sharp(src).resize(300,200).jpeg({quality:90}).toFile(out);\n"
        "console.log(JSON.stringify({sharp:sharp.versions.sharp,vips:sharp.versions.vips,created:meta,resized:outMeta}));})().catch(e=>{console.error(e);process.exit(1)});\n"
    )
    src = WORK / "w13-sharp.png"
    out = WORK / "w13-sharp.jpg"
    proc = run(["node", str(script), str(src), str(out)])
    return {"stdout": proc.stdout.strip(), "sourceSha256": sha(src), "resizedSha256": sha(out)}


attempt("sharpLibvips", sharp_libvips)


def espeak():
    js = PREFIX / "node_modules/espeak-ng/dist/espeak-ng.js"
    script = WORK / "espeak.mjs"
    script.write_text(
        "import ESpeakNG from " + repr(js.as_uri()) + ";\n"
        "import fs from 'fs';\n"
        "const out=process.argv[2];\n"
        "const espeak=await ESpeakNG({arguments:['-w','out.wav','Arena W13 ready']});\n"
        "const data=espeak.FS.readFile('out.wav');\n"
        "fs.writeFileSync(out,data);\n"
        "console.log(JSON.stringify({wavBytes:data.length,riff:String.fromCharCode(...data.slice(0,4))}));\n"
    )
    wav = WORK / "w13-tts.wav"
    proc = run(["node", str(script), str(wav)])
    return {
        "runtime": "espeak-ng 1.0.2 WASM/JS from pinned npm artifact",
        "wasmModule": str(js),
        "wasmModuleSha256": sha(js),
        "stdout": proc.stdout.strip(),
        "wavSha256": sha(wav),
    }


attempt("espeakNg", espeak, fallback="PARTIAL")


def hardware():
    checks = {
        "devDri": Path("/dev/dri").exists(),
        "nvidiaSmi": shutil.which("nvidia-smi") is not None,
        "vulkaninfo": shutil.which("vulkaninfo") is not None,
        "glxinfo": shutil.which("glxinfo") is not None,
        "display": bool(os.environ.get("DISPLAY")),
        "waylandDisplay": bool(os.environ.get("WAYLAND_DISPLAY")),
    }
    return {"observations": checks, "softwareRenderingOnly": not any(checks.values())}


attempt("hardwareAccelerationBoundary", hardware)


# Browser graphics: Chromium and WebKit via media_graphics.cjs.
def run_browser_graphics(engine):
    out = RESULTS / f"media-graphics-{engine}.json"
    env = ENV.copy()
    if engine == "webkit":
        env.pop("LD_LIBRARY_PATH", None)
    proc = subprocess.run(
        ["node", str(ROOT / "scripts/media_graphics.cjs"), "--engine", engine, "--out", str(out)],
        cwd=ROOT, env=env, text=True, capture_output=True,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"{engine} graphics failed: {proc.stderr[-800:]}")
    return json.loads(out.read_text())


for engine in ("chromium", "webkit"):
    try:
        receipt["browserGraphics"][engine] = run_browser_graphics(engine)
    except Exception as exc:
        receipt["browserGraphics"][engine] = {"status": "PARTIAL", "error": str(exc)}

all_statuses = [v["status"] for v in receipt["capabilities"].values()]
browser_statuses = [
    v.get("summary", {}).get("status", v.get("status", "PARTIAL"))
    for v in receipt["browserGraphics"].values()
]
receipt["summary"] = {
    "localCapabilities": len(all_statuses),
    "localVerified": all_statuses.count("VERIFIED_SESSION_SPECIFIC"),
    "localPartial": all_statuses.count("PARTIAL"),
    "browserGraphics": {k: v.get("summary", {}).get("status", v.get("status")) for k, v in receipt["browserGraphics"].items()},
}
receipt["status"] = (
    "VERIFIED_SESSION_SPECIFIC"
    if all(s == "VERIFIED_SESSION_SPECIFIC" for s in all_statuses + browser_statuses)
    else "PARTIAL"
)
(RESULTS / "media-graphics.json").write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n")
print(json.dumps({"status": receipt["status"], "summary": receipt["summary"], "out": str(RESULTS / "media-graphics.json")}, indent=2))
