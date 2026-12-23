#!/usr/bin/env python3
"""Verify a W14 clean-prefix replay without trusting /tmp session memory."""
from __future__ import annotations

import argparse
import json
from pathlib import Path


def load(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="/tmp/arena-w14-clean-replay")
    args = ap.parse_args()
    work = Path(args.work).resolve()
    r = work / "results"
    checks = []

    def check(name: str, ok: bool, detail=None) -> None:
        checks.append({"name": name, "ok": bool(ok), "detail": detail})

    expected = [
        "clean-rebuild.json", "drive-export-probe.json",
        "tesseractjs-ocr.json", "tesseractjs-v7-core6.json", "ocr-pipeline.json",
        "djvu-render.json", "djvu-render-big.json", "tesseractjs-djvu-ocr.json",
        "djvu-ocr-pipeline.json", "runtime-smokes.json",
        "swiftshader-sparticuz-chromium.json", "swiftshader-world-engine-swiftshader.json",
        "resource-parallel.json", "provenance-and-limits.json",
    ]
    fixtures_path = work / "fixtures/scan-fixtures.json"
    missing = [name for name in expected if not (r / name).is_file()]
    if not fixtures_path.is_file():
        missing.append("fixtures/scan-fixtures.json")
    check("allExpectedReceiptsExist", not missing, missing)
    if missing:
        raise SystemExit("missing receipts: " + ", ".join(missing))

    rebuild = load(r / "clean-rebuild.json")
    check("cleanRebuildStatus", rebuild["status"] == "VERIFIED_SESSION_SPECIFIC", rebuild["status"])
    check("freshWheelAndTarballCounts", rebuild["wheelCount"] >= 30 and rebuild["tarballCount"] >= 9, {"wheels": rebuild["wheelCount"], "tarballs": rebuild["tarballCount"]})
    check("noOldTempPrefixFlag", rebuild["noOldTempPrefix"] is True)

    fixtures = load(fixtures_path)
    check("imageOnlyPdfHasNoTextLayer", fixtures["textLayerAbsent"] and fixtures["pageCount"] == 4)

    t5 = load(r / "tesseractjs-ocr.json")
    t7 = load(r / "tesseractjs-v7-core6.json")
    tdjvu = load(r / "tesseractjs-djvu-ocr.json")
    check("tesseractJs5OfflineOcr", t5["status"] == "VERIFIED_SESSION_SPECIFIC", t5["runtime"])
    check("tesseractJs7ResolvesOwnCore", t7["status"] == "VERIFIED_SESSION_SPECIFIC" and t7["runtime"]["resolvedCore"].endswith("7.0.0"), t7["runtime"])
    check("tesseractJsOnDjVuRender", tdjvu["status"] == "VERIFIED_SESSION_SPECIFIC" and "Lizardtech DjVu Reference" in tdjvu["text"])

    ocr = load(r / "ocr-pipeline.json")
    check("imageOnlyPdfOcrPipeline", ocr["status"] == "VERIFIED_SESSION_SPECIFIC", ocr["routeHits"])
    check("rapidOcrSpacingGapPreserved", ocr["routeStatus"]["rapidocr"] == "PARTIAL" and ocr["routeHits"]["rapidocr"] < len(ocr["pages"]))
    check("searchablePdfReconstruction", ocr["allExpectedPhrasesInMergedPdf"] and ocr["searchablePdfPages"] == 4)

    dj = load(r / "djvu-ocr-pipeline.json")
    check("generalDjVuOcrRemainsPartial", dj["status"] == "PARTIAL", [c["status"] for c in dj["cases"]])
    check("cleanDjVuReferencePageOcr", dj["cases"][0]["status"] == "VERIFIED_SESSION_SPECIFIC" and dj["cases"][0]["embeddedTokenRecall"] >= 0.9, dj["cases"][0]["embeddedTokenRecall"])
    check("handwrittenMapOcrNotPromoted", dj["cases"][1]["status"] == "PARTIAL" and dj["cases"][1]["embeddedTokenRecall"] is None)

    runtime = load(r / "runtime-smokes.json")
    check("wasmtimeZigCoreClrSmokes", all(runtime[k]["status"] == "VERIFIED_SESSION_SPECIFIC" for k in ("wasmtime", "zig", "dotnetCoreClr")))
    check("generalDotNetRemainsPartial", runtime["dotnetCoreClr"]["capabilityStatus"] == "PARTIAL")

    sw1 = load(r / "swiftshader-sparticuz-chromium.json")
    sw2 = load(r / "swiftshader-world-engine-swiftshader.json")
    check("twoSoftwareVulkanRoutes", all(x["status"] == "VERIFIED_SESSION_SPECIFIC" and x["computeResult"] == 5 and x["textureReadback"] == [64, 128, 191, 255] for x in (sw1, sw2)))

    res = load(r / "resource-parallel.json")
    check("parallelOcrOutputs", all(b["outputHits"] == b["expectedHits"] for b in res["tesseractParallel"]))
    check("compressionRoundTrips", res["compression"]["zstandard"]["roundTripOk"] and res["compression"]["brotli"]["roundTripOk"])

    prov = load(r / "provenance-and-limits.json")
    bgl = prov["browserGpuLimits"]
    check("githubLargeBlobQuirk", prov["githubContentsApiLargeBlobQuirk"]["status"] == "VERIFIED_SESSION_SPECIFIC")
    check("blockedRoutesPreserved", all(bgl[k]["status"] == "BLOCKED" for k in ("officialPlaywrightFirefox", "geckodriverNpm", "playwrightFirefoxNpm", "firefoxDownloaderPypi", "hardwareGpu")))
    check("partialRoutesPreserved", bgl["portableChromiumNpm"]["status"] == "PARTIAL" and bgl["webkit"]["status"] == "PARTIAL")
    check("noArtificialAllVerified", any(v["status"] in ("PARTIAL", "BLOCKED", "NOT_TESTED") for v in bgl.values()))

    # Replay receipts must not silently depend on prior-session temp prefixes.
    old_markers = ["/tmp/arena-w13", "/tmp/arena-w14-clean"]
    if str(work) == "/tmp/arena-w14-clean":
        old_markers = ["/tmp/arena-w13"]
    found = []
    for path in [r / name for name in expected] + [fixtures_path]:
        text = path.read_text(encoding="utf-8")
        for marker in old_markers:
            if marker in text:
                found.append({"receipt": str(path.relative_to(work)), "marker": marker})
    check("noOldSessionTempPathsInReceipts", not found, found)

    ok = all(c["ok"] for c in checks)
    receipt = {
        "schemaVersion": "2026-12-13-w14-clean-replay-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if ok else "PARTIAL",
        "agent": "Линза-13",
        "work": str(work),
        "checks": checks,
        "passed": sum(c["ok"] for c in checks),
        "total": len(checks),
        "generalCapabilityReadiness": "PARTIAL",
        "note": "Clean replay verifies the W14 package's reproducible core smokes. It does not promote general scanned-DjVu OCR, portable Firefox/WebKit, hardware GPU or .NET SDK readiness to VERIFIED.",
    }
    (r / "clean-replay.json").write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"status": receipt["status"], "passed": receipt["passed"], "total": receipt["total"], "receipt": str(r / "clean-replay.json")}, ensure_ascii=False))
    return 0 if ok else 2


if __name__ == "__main__":
    raise SystemExit(main())
