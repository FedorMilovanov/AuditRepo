#!/usr/bin/env python3
"""Real FFmpeg/ffprobe, codec, image and A/V smoke tests from a restored prefix.

Outputs are kept in an owned temp work directory. The receipt records commands,
versions, binary SHA-256 values, output hashes/sizes, ffprobe stream facts and
canonical statuses. No system tool is assumed to be on PATH.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import os
import pathlib
import subprocess
import sys
from typing import Any


def now() -> str:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def run(cmd: list[str], timeout: int = 180, max_chars: int = 1500) -> dict[str, Any]:
    p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, errors="replace")
    return {
        "command": [str(x) for x in cmd],
        "exitCode": p.returncode,
        "stdoutHead": p.stdout.strip()[:max_chars],
        "stderrHead": p.stderr.strip()[:max_chars],
    }


def artifact(path: pathlib.Path) -> dict[str, Any]:
    if not path.exists():
        return {"path": str(path), "exists": False, "status": "BLOCKED"}
    return {"path": str(path), "exists": True, "bytes": path.stat().st_size, "sha256": sha256_file(path)}


def status(ok: bool) -> str:
    return "VERIFIED_SESSION_SPECIFIC" if ok else "BLOCKED"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--prefix", required=True)
    ap.add_argument("--work", required=True)
    ap.add_argument("--tts-wav", default="")
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    prefix = pathlib.Path(args.prefix).resolve()
    work = pathlib.Path(args.work).resolve()
    work.mkdir(parents=True, exist_ok=True)
    sys.path.insert(0, str(prefix / "site-packages"))
    from PIL import Image, ImageDraw, features
    import imageio_ffmpeg

    ffmpeg_old = prefix / "node_modules/@ffmpeg-installer/linux-x64/ffmpeg"
    ffprobe = prefix / "node_modules/@ffprobe-installer/linux-x64/ffprobe"
    ffmpeg = pathlib.Path(imageio_ffmpeg.get_ffmpeg_exe()).resolve()
    for p in [ffmpeg_old, ffprobe, ffmpeg]:
        if p.exists():
            p.chmod(p.stat().st_mode | 0o111)
    if not ffprobe.exists() or not ffmpeg.exists():
        raise SystemExit(f"missing restored binaries: ffprobe={ffprobe} ffmpeg={ffmpeg}")

    receipt: dict[str, Any] = {
        "generatedAt": now(),
        "prefix": str(prefix),
        "work": str(work),
        "binaries": {
            "imageio-ffmpeg-7.0.2": {"path": str(ffmpeg), "sha256": sha256_file(ffmpeg), "versionProbe": run([ffmpeg, "-version"], 30)},
            "ffmpeg-npm-2018": {"path": str(ffmpeg_old), "sha256": sha256_file(ffmpeg_old) if ffmpeg_old.exists() else None, "versionProbe": run([ffmpeg_old, "-version"], 30) if ffmpeg_old.exists() else None},
            "ffprobe-npm": {"path": str(ffprobe), "sha256": sha256_file(ffprobe), "versionProbe": run([ffprobe, "-version"], 30)},
        },
        "tests": [],
    }

    def add(name: str, cmd: list[str], out_file: pathlib.Path | None = None, validate=None, timeout: int = 180) -> dict[str, Any]:
        r = run(cmd, timeout)
        extra = artifact(out_file) if out_file else None
        ok = r["exitCode"] == 0 and (validate(r, extra) if validate else True)
        rec = {"name": name, "status": status(ok), "run": r, "output": extra}
        receipt["tests"].append(rec)
        return rec

    encoders = run([ffmpeg, "-hide_banner", "-encoders"], 30, 30000)["stdoutHead"]
    filters = run([ffmpeg, "-hide_banner", "-filters"], 30, 30000)["stdoutHead"]
    receipt["capabilitySurface"] = {
        "encodersOfInterest": sorted({line.strip().split()[1] for line in encoders.splitlines() if any(c in line for c in ["libx264", "libx265", "libaom-av1", "libvpx", "libmp3lame", "aac", "flac", "libopus", "libvorbis"])}),
        "spectrumFilterAvailable": "showspectrumpic" in filters,
        "pillowFeatures": {k: features.check(k) for k in ["webp", "avif", "jpg", "zlib", "libtiff"]},
    }

    # Deterministic image sequence -> H.264 video.
    for i in range(12):
        im = Image.new("RGB", (160, 90), (245, 246, 250))
        d = ImageDraw.Draw(im)
        x = 8 + i * 10
        d.rectangle([x, 25, x + 35, 65], fill=(192, 57, 43))
        d.text((8, 8), f"Arena {i:02d}", fill=(20, 30, 40))
        im.save(work / f"frame-{i:03d}.png")
    h264 = work / "images-to-h264.mp4"
    add("images-to-h264", [ffmpeg, "-y", "-v", "error", "-framerate", "12", "-i", str(work / "frame-%03d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", str(h264)], h264)
    scaled = work / "scaled-80x46.mp4"
    add("video-scale-80x46", [ffmpeg, "-y", "-v", "error", "-i", str(h264), "-vf", "scale=80:46", "-c:v", "libx264", str(scaled)], scaled)
    extracted = work / "extracted-frame.png"
    add("video-frame-extraction", [ffmpeg, "-y", "-v", "error", "-i", str(h264), "-frames:v", "1", str(extracted)], extracted)

    def probe(path: pathlib.Path, count_frames: bool = False) -> dict[str, Any]:
        cmd = [ffprobe, "-v", "error", "-show_streams", "-show_format", "-of", "json"]
        if count_frames:
            cmd.insert(-2, "-count_frames")
        cmd.append(str(path))
        r = run(cmd, 60, 30000)
        try:
            data = json.loads(r["stdoutHead"])
        except Exception:
            data = {}
        return {"run": r, "data": data}

    def stream_summary(probe_result: dict[str, Any]) -> list[dict[str, Any]]:
        out = []
        for s in probe_result.get("data", {}).get("streams", []):
            out.append({k: s.get(k) for k in ["codec_name", "codec_type", "width", "height", "sample_rate", "channels", "duration", "nb_read_frames", "nb_frames", "pix_fmt"]})
        return out

    probe_h264 = probe(h264, True)
    receipt.setdefault("probes", {})["images-to-h264"] = {"streams": stream_summary(probe_h264), "run": probe_h264["run"]}
    frames_ok = any(s.get("codec_name") == "h264" and int(s.get("nb_read_frames") or s.get("nb_frames") or 0) >= 12 for s in stream_summary(probe_h264))
    receipt["tests"].append({"name": "h264-stream-has-12-frames", "status": status(frames_ok), "probe": stream_summary(probe_h264)})
    probe_scaled = probe(scaled)
    receipt["probes"]["scaled"] = {"streams": stream_summary(probe_scaled)}
    scaled_ok = any(s.get("codec_type") == "video" and s.get("width") == 80 and s.get("height") == 46 for s in stream_summary(probe_scaled))
    receipt["tests"].append({"name": "scaled-stream-is-80x46", "status": status(scaled_ok), "probe": stream_summary(probe_scaled)})

    # Combined synthetic A/V fixture and ffprobe duration check.
    av = work / "av-sync.mp4"
    add("av-synthetic-mux", [ffmpeg, "-y", "-v", "error", "-f", "lavfi", "-i", "testsrc2=size=160x90:rate=12:duration=0.5", "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=44100:duration=0.5", "-c:v", "libx264", "-c:a", "aac", "-shortest", str(av)], av)
    pav = probe(av)
    av_streams = stream_summary(pav)
    receipt["probes"]["av-sync"] = {"streams": av_streams}
    av_ok = any(s.get("codec_type") == "video" and s.get("codec_name") == "h264" for s in av_streams) and any(s.get("codec_type") == "audio" and s.get("codec_name") == "aac" for s in av_streams)
    receipt["tests"].append({"name": "av-both-streams-present", "status": status(av_ok), "probe": av_streams})

    # Video codec matrix: encode from a tiny synthetic source, probe, then decode to null.
    video_codecs = [
        ("h264-mp4", ["-c:v", "libx264", "-pix_fmt", "yuv420p"], "h264.mp4", "h264"),
        ("h265-mp4", ["-c:v", "libx265", "-pix_fmt", "yuv420p"], "h265.mp4", "hevc"),
        ("av1-mp4", ["-c:v", "libaom-av1", "-cpu-used", "8", "-crf", "50", "-b:v", "0", "-pix_fmt", "yuv420p"], "av1.mp4", "av1"),
        ("vp9-webm", ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "40", "-pix_fmt", "yuv420p"], "vp9.webm", "vp9"),
        ("vp8-webm", ["-c:v", "libvpx", "-b:v", "200k", "-pix_fmt", "yuv420p"], "vp8.webm", "vp8"),
    ]
    for name, enc_args, fname, expected in video_codecs:
        out = work / fname
        enc = add("encode-" + name, [ffmpeg, "-y", "-v", "error", "-f", "lavfi", "-i", "testsrc2=size=64x36:rate=5:duration=0.4"] + enc_args + [str(out)], out, timeout=240)
        if enc["status"] != "VERIFIED_SESSION_SPECIFIC":
            continue
        p = probe(out)
        streams = stream_summary(p)
        codec_ok = any(s.get("codec_name") == expected for s in streams)
        dec = run([ffmpeg, "-v", "error", "-i", str(out), "-f", "null", "-"], 120)
        receipt["tests"].append({"name": "probe-decode-" + name, "status": status(codec_ok and dec["exitCode"] == 0), "expectedCodec": expected, "streams": streams, "decode": dec})
        receipt.setdefault("probes", {})[name] = {"streams": streams}

    # Audio source, codec matrix, resampling and spectrum/waveform images.
    wav = work / "tone-44100.wav"
    add("sine-wav-44100", [ffmpeg, "-y", "-v", "error", "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=44100:duration=0.5", "-c:a", "pcm_s16le", str(wav)], wav)
    audio_codecs = [
        ("mp3", ["-c:a", "libmp3lame"], "tone.mp3", "mp3"),
        ("aac", ["-c:a", "aac"], "tone.m4a", "aac"),
        ("flac", ["-c:a", "flac"], "tone.flac", "flac"),
        ("opus", ["-c:a", "libopus"], "tone.ogg", "opus"),
        ("vorbis", ["-c:a", "libvorbis"], "tone-vorbis.ogg", "vorbis"),
        ("wav-copy", ["-c:a", "pcm_s16le"], "tone-copy.wav", "pcm_s16le"),
    ]
    for name, enc_args, fname, expected in audio_codecs:
        out = work / fname
        enc = add("audio-encode-" + name, [ffmpeg, "-y", "-v", "error", "-i", str(wav)] + enc_args + [str(out)], out, timeout=180)
        if enc["status"] != "VERIFIED_SESSION_SPECIFIC":
            continue
        p = probe(out)
        streams = stream_summary(p)
        codec_ok = any(s.get("codec_name") == expected for s in streams)
        dec = run([ffmpeg, "-v", "error", "-i", str(out), "-f", "null", "-"], 120)
        receipt["tests"].append({"name": "audio-probe-decode-" + name, "status": status(codec_ok and dec["exitCode"] == 0), "expectedCodec": expected, "streams": streams, "decode": dec})
        receipt.setdefault("probes", {})["audio-" + name] = {"streams": streams}
    wav48 = work / "tone-48000.wav"
    add("audio-resample-44100-to-48000", [ffmpeg, "-y", "-v", "error", "-i", str(wav), "-ar", "48000", "-c:a", "pcm_s16le", str(wav48)], wav48)
    p48 = probe(wav48)
    s48 = stream_summary(p48)
    receipt["tests"].append({"name": "resampled-stream-is-48000", "status": status(any(s.get("sample_rate") == "48000" for s in s48)), "probe": s48})
    spectrum = work / "spectrum.png"
    add("audio-spectrum-png", [ffmpeg, "-y", "-v", "error", "-i", str(wav), "-lavfi", "showspectrumpic=s=320x120", "-frames:v", "1", str(spectrum)], spectrum)
    waveform = work / "waveform.png"
    add("audio-waveform-png", [ffmpeg, "-y", "-v", "error", "-i", str(wav), "-lavfi", "showwavespic=s=320x120", "-frames:v", "1", str(waveform)], waveform)

    # Large image and modern formats; AVIF only if Pillow reports support.
    big = Image.linear_gradient("L").resize((4000, 3000)).convert("RGB")
    big_path = work / "large-4000x3000.png"
    big.save(big_path, optimize=True)
    receipt["tests"].append({"name": "large-image-4000x3000-png", "status": status(big_path.exists() and Image.open(big_path).size == (4000, 3000)), "output": artifact(big_path)})
    for fmt, ext, kwargs in [("JPEG", "jpg", {"quality": 80}), ("WEBP", "webp", {"quality": 80}), ("TIFF", "tiff", {}), ("AVIF", "avif", {"quality": 50})]:
        if fmt == "AVIF" and not features.check("avif"):
            receipt["tests"].append({"name": f"image-format-{fmt.lower()}", "status": "NOT_TESTED", "reason": "Pillow built without AVIF support"})
            continue
        out = work / f"large-4000x3000.{ext}"
        try:
            big.save(out, format=fmt, **kwargs)
            with Image.open(out) as im:
                ok = im.size == (4000, 3000) and im.format.lower().startswith(fmt.lower().replace("jpeg", "jpeg"))
            receipt["tests"].append({"name": f"image-format-{fmt.lower()}", "status": status(ok), "output": artifact(out), "pillowFormat": Image.open(out).format})
        except Exception as e:
            receipt["tests"].append({"name": f"image-format-{fmt.lower()}", "status": "BLOCKED", "error": str(e)})

    # Optional TTS WAV from the Node/WASM smoke test; no fake result if absent.
    tts = pathlib.Path(args.tts_wav) if args.tts_wav else None
    if tts and tts.exists():
        p = probe(tts)
        receipt["tests"].append({"name": "tts-wav-probe", "status": status(any(s.get("codec_type") == "audio" for s in stream_summary(p))), "output": artifact(tts), "probe": stream_summary(p)})
    else:
        receipt["tests"].append({"name": "tts-wav-probe", "status": "NOT_TESTED", "reason": "Node/WASM TTS did not produce a WAV in this run"})

    summary = {}
    for t in receipt["tests"]:
        summary[t["status"]] = summary.get(t["status"], 0) + 1
    receipt["summary"] = summary
    receipt["status"] = "VERIFIED_SESSION_SPECIFIC" if summary.get("BLOCKED", 0) == 0 and summary.get("VERIFIED_SESSION_SPECIFIC", 0) >= 20 else "PARTIAL"
    receipt["limits"] = [
        "Synthetic fixtures only; no arbitrary web media, copyrighted content or real microphone/camera capture.",
        "Software encoders/decoders in static FFmpeg; no GPU codec offload or real-device playback tested.",
        "Pillow AVIF is a library-supported encode/decode round trip, not a browser compatibility claim.",
        "SVG rasterization is covered by the browser capability test, not by a native SVG CLI in this prefix.",
    ]
    out = pathlib.Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(receipt, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print(json.dumps({"ok": True, "out": str(out), "status": receipt["status"], "summary": summary, "sha256": sha256_file(out)}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
