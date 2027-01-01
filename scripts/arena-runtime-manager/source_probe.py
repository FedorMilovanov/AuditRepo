#!/usr/bin/env python3
"""Probe permitted and blocked binary-delivery surfaces and write an evidence table.

No redirect is followed outside the approved host set. Blocked hosts are probed
once, HEAD-only, to record the exact denial; they are never used as install
sources. Every working artifact has a SHA-256 from the catalog build and two
identical HEAD/GET observations where repeatability is claimed.
"""
from __future__ import annotations

import argparse
import base64
import datetime as dt
import hashlib
import json
import pathlib
import re
import subprocess
import tempfile
import urllib.parse
from typing import Any

CURL_METRICS = (
    "http_code=%{http_code}\n"
    "url_effective=%{url_effective}\n"
    "num_redirects=%{num_redirects}\n"
    "ssl_verify_result=%{ssl_verify_result}\n"
    "http_version=%{http_version}\n"
    "remote_ip=%{remote_ip}\n"
    "time_total=%{time_total}\n"
    "size_download=%{size_download}\n"
    "content_type=%{content_type}\n"
    "scheme=%{scheme}\n"
)


def now() -> str:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def short_sha(s: str | None) -> str:
    return (s or "")[:12] + ("…" if s and len(s) > 12 else "")


def host_of(url: str) -> str:
    return urllib.parse.urlsplit(url).hostname or ""


def redact_location(loc: str | None) -> str | None:
    if not loc:
        return None
    p = urllib.parse.urlsplit(loc)
    return f"{p.scheme}://{p.netloc}{p.path}" if p.scheme else loc


def parse_metrics(text: str) -> dict[str, str]:
    out: dict[str, str] = {}
    for line in text.splitlines():
        k, _, v = line.partition("=")
        if k:
            out[k] = v
    return out


def parse_headers(text: str) -> dict[str, str]:
    blocks = [b for b in re.split(r"\r?\n\r?\n", text) if b.strip()]
    block = blocks[-1] if blocks else text
    headers: dict[str, str] = {}
    for line in block.splitlines():
        k, _, v = line.partition(":")
        if k and v:
            key = k.strip().lower()
            if key in {"content-type", "content-length", "etag", "location", "last-modified", "cache-control", "strict-transport-security", "x-github-request-id", "server"}:
                headers[key] = v.strip()
    return headers


def parse_tls(text: str) -> dict[str, Any]:
    tls: dict[str, Any] = {}
    for line in text.splitlines():
        s = line.strip().lstrip("* ").strip()
        if s.startswith("SSL connection using "):
            tls["connection"] = s.replace("SSL connection using ", "")
        elif s.startswith("subject: "):
            tls["subject"] = s.replace("subject: ", "")
        elif s.startswith("issuer: "):
            tls["issuer"] = s.replace("issuer: ", "")
        elif s.startswith("CAfile: "):
            tls["caFile"] = s.replace("CAfile: ", "")
        elif s.startswith("ALPN: server accepted "):
            tls["alpn"] = s.replace("ALPN: server accepted ", "")
    return tls


def one_curl(url: str, method: str, accept: str | None, body_path: pathlib.Path, headers_path: pathlib.Path, verbose_path: pathlib.Path) -> dict[str, Any]:
    cmd = [
        "curl", "-sS", "-v", "--proto", "=https", "--max-redirs", "0",
        "--connect-timeout", "8", "--max-time", "120",
        "-D", str(headers_path), "-o", str(body_path),
        "-w", CURL_METRICS,
    ]
    if accept:
        cmd += ["-H", f"Accept: {accept}"]
    if method.upper() == "HEAD":
        cmd += ["-I"]
    else:
        cmd += ["-X", "GET"]
    cmd.append(url)
    p = subprocess.run(cmd, capture_output=True, text=True, timeout=150, errors="replace")
    metrics = parse_metrics(p.stdout)
    headers = parse_headers(headers_path.read_text(encoding="utf-8", errors="replace") if headers_path.exists() else "")
    tls = parse_tls(p.stderr)
    # A recorded zero-byte GET has a digest. A missing capture and a HEAD
    # response provide no bytes to verify.
    captured = method.upper() == "GET" and body_path.is_file()
    data = body_path.read_bytes() if captured else b""
    loc = headers.get("location")
    redirect_host = host_of(loc) if loc else None
    return {
        "curlExitCode": p.returncode,
        "curlError": p.stderr.strip().splitlines()[-1][:300] if p.returncode != 0 and p.stderr.strip() else None,
        "http": metrics,
        "headers": headers,
        "tls": tls,
        "bodyBytes": len(data),
        "bodySha256": hashlib.sha256(data).hexdigest() if captured else None,
        "redirectHost": redirect_host,
        "redirectLocationRedacted": redact_location(loc),
        "redirectTargetAllowed": (redirect_host in ALLOWED_HOSTS) if redirect_host else None,
    }


ALLOWED_HOSTS: set[str] = set()


def probe_entry(entry: dict[str, Any], tmp: pathlib.Path, idx: int) -> dict[str, Any]:
    # The work root may be reused across runs. Only this call's captures can
    # supply a response, even if the transport never creates an output file.
    with tempfile.TemporaryDirectory(prefix=f"probe-{idx}-", dir=tmp) as capture:
        return _probe_entry(entry, pathlib.Path(capture), idx)


def _probe_entry(entry: dict[str, Any], tmp: pathlib.Path, idx: int) -> dict[str, Any]:
    url = entry["url"]
    method = entry.get("method", "HEAD")
    repeat = int(entry.get("repeat", 2 if method == "HEAD" else 1))
    if entry.get("repeatGet") is not None:
        repeat = int(entry["repeatGet"])
    if entry.get("blockedProbeOnly"):
        repeat = 1
    repeat = max(1, repeat)
    observations = []
    body_paths = []
    for i in range(repeat):
        body = tmp / f"probe-{idx}-{i}.body"
        headers = tmp / f"probe-{idx}-{i}.headers"
        verbose = tmp / f"probe-{idx}-{i}.verbose"
        body_paths.append(body)
        observations.append(one_curl(url, method, entry.get("accept"), body, headers, verbose))
    first = observations[0]
    expected_sha = entry.get("expectedSha256")
    expected_size = entry.get("expectedSize")

    # W16-AUDIT-04 / W16-IA-009: compare one semantic payload for EVERY
    # observation. A Git blob envelope must be decoded before its SHA/size is
    # compared; comparing an envelope hash with a decoded blob hash is a false
    # BLOCKED on a real available source.
    semantic_shas: list[str | None] = []
    semantic_sizes: list[int | None] = []
    semantic_basis = "no byte verification"
    for i, obs in enumerate(observations):
        if method == "HEAD":
            semantic_shas.append(None)
            semantic_sizes.append(None)
            semantic_basis = "HEAD availability only; byte integrity NOT_TESTED"
        elif entry.get("decodeGitBlob"):
            try:
                payload = json.loads(body_paths[i].read_text(encoding="utf-8"))
                encoded = "".join(str(payload["content"]).split())
                decoded = base64.b64decode(encoded, validate=True)
                semantic_shas.append(hashlib.sha256(decoded).hexdigest())
                semantic_sizes.append(len(decoded))
                semantic_basis = "decoded Git blob"
            except Exception as e:
                semantic_shas.append(f"decode-error: {e}")
                semantic_sizes.append(None)
                semantic_basis = "decoded Git blob error"
        else:
            semantic_shas.append(obs.get("bodySha256"))
            semantic_sizes.append(obs.get("bodyBytes"))
            semantic_basis = "full GET byte comparison" if obs.get("bodySha256") else "no byte verification"

    observed_sha = semantic_shas[0] if semantic_shas else None
    observed_size = semantic_sizes[0] if semantic_sizes else None
    hash_ok = None
    if method == "GET" and expected_sha and observed_sha:
        hash_ok = expected_sha == observed_sha
    if method == "HEAD":
        hash_ok = None
        observed_sha = None
        observed_size = None
    repeat_keys = ["http_code", "content-length", "etag", "ssl_verify_result", "http_version", "redirectHost"]
    def sig(o: dict[str, Any]) -> tuple[Any, ...]:
        return (o["http"].get("http_code"), o["headers"].get("content-length"), o["headers"].get("etag"), o["http"].get("ssl_verify_result"), o["http"].get("http_version"), o["redirectHost"])
    semantic_mismatch = repeat > 1 and any(
        semantic_shas[i] != semantic_shas[0] or semantic_sizes[i] != semantic_sizes[0]
        for i in range(1, len(observations))
    )
    repeatable = (
        repeat > 1
        and all(sig(o) == sig(first) for o in observations[1:])
        and not semantic_mismatch
    )
    redirect_hosts = [o.get("redirectHost") for o in observations if o.get("redirectHost")]
    redirect_host = redirect_hosts[0] if redirect_hosts else None
    blocked_redirect = any(h not in ALLOWED_HOSTS for h in redirect_hosts)
    host = host_of(url)
    host_blocked = host not in ALLOWED_HOSTS
    http_codes = [o["http"].get("http_code", "000") for o in observations]
    all_curl_ok = all(o["curlExitCode"] == 0 for o in observations)
    all_http_ok = all(str(c).startswith("2") for c in http_codes)
    all_semantic_hash_ok = True
    all_semantic_size_ok = True
    if method == "GET" and expected_sha:
        all_semantic_hash_ok = all(h == expected_sha for h in semantic_shas)
    if method == "GET" and expected_size is not None:
        all_semantic_size_ok = all(n == expected_size for n in semantic_sizes)
    success = all_curl_ok and all_http_ok
    if host_blocked or blocked_redirect or not success:
        status = "BLOCKED"
    elif method == "GET" and expected_sha and not all_semantic_hash_ok:
        status = "BLOCKED"
    elif not all_semantic_size_ok:
        status = "BLOCKED"
    elif method == "GET" and semantic_mismatch:
        status = "BLOCKED"
    elif method == "HEAD":
        status = "PARTIAL"
    elif repeat > 1 and not repeatable:
        status = "PARTIAL"
    elif hash_ok is True:
        status = "VERIFIED_SESSION_SPECIFIC"
    elif hash_ok is None:
        status = "PARTIAL"
    else:
        status = "BLOCKED"
    tls = first.get("tls", {})
    result = {
        "id": entry["id"],
        "url": url,
        "host": host,
        "method": method,
        "provenance": entry.get("purpose") or entry.get("provenance") or "catalog artifact",
        "status": status,
        "httpCodes": http_codes,
        "contentLengths": [o["headers"].get("content-length") for o in observations],
        "etags": [o["headers"].get("etag") for o in observations],
        "tls": tls,
        "sslVerifyResult": first["http"].get("ssl_verify_result"),
        "httpVersion": first["http"].get("http_version"),
        "remoteIp": first["http"].get("remote_ip"),
        "timeTotalSeconds": [o["http"].get("time_total") for o in observations],
        "redirectHost": redirect_host,
        "redirectLocationRedacted": first.get("redirectLocationRedacted"),
        "redirectTargetAllowed": (all(h in ALLOWED_HOSTS for h in redirect_hosts) if redirect_hosts else None),
        "sha256": observed_sha,
        "expectedSha256": expected_sha,
        "bytes": observed_size,
        "expectedBytes": expected_size,
        "hashVerification": semantic_basis,
        "hashOk": hash_ok,
        "semanticPayloadSha256s": semantic_shas,
        "semanticPayloadBytes": semantic_sizes,
        "allSemanticHashOk": all_semantic_hash_ok,
        "allSemanticSizeOk": all_semantic_size_ok,
        "repeatability": {
            "observations": len(observations),
            "identical": repeatable,
            "allObservationsSuccessful": success,
            "semanticPayloadMismatch": semantic_mismatch,
            "basis": "status + content-length + etag + TLS verify + HTTP version + redirect host + semantic payload SHA-256/size for every GET observation; every observation must satisfy the claim",
        },
        "stability": "two identical observations" if repeatable else ("one observation" if repeat == 1 else "observations differed"),
        "environmentLimits": [
            "curl 7.88.1 with the system CA bundle; no proxy/auth/TLS bypass",
            "no redirect followed outside the approved host set",
            "blocked hosts are HEAD-probed once and never used as install material",
            "HEAD probes never claim current byte integrity",
        ],
        "curlError": first.get("curlError"),
        "artifactKind": entry.get("artifactKind"),
        "metadataUrl": entry.get("metadataUrl"),
    }
    return result

def build_entries(catalog: dict[str, Any]) -> list[dict[str, Any]]:
    entries: list[dict[str, Any]] = []
    # Detailed method probes: metadata + small GETs + immutable GitHub blobs + codeload archive.
    by_id = {a["id"]: a for a in catalog["artifacts"]}
    pwc = by_id["playwright-core-1652"]
    pypdf = by_id["pypdf"]
    entries += [
        {"id": "npm-registry-metadata", "url": pwc["metadataUrl"], "method": "GET", "repeatGet": 2, "purpose": "npm registry exact-version metadata", "provenance": "registry.npmjs.org metadata"},
        {"id": "npm-tarball-playwright-core", "url": pwc["sourceUrl"], "method": "GET", "repeatGet": 2, "purpose": "npm immutable package tarball", "provenance": "registry.npmjs.org tarball", "expectedSha256": pwc["expectedSha256"], "expectedSize": pwc["expectedSize"]},
        {"id": "pypi-json-metadata", "url": pypdf["metadataUrl"], "method": "GET", "repeatGet": 2, "purpose": "PyPI exact-version JSON metadata", "provenance": "pypi.org JSON"},
        {"id": "pypi-wheel-pypdf", "url": pypdf["sourceUrl"], "method": "GET", "repeatGet": 2, "purpose": "PyPI immutable wheel", "provenance": "files.pythonhosted.org wheel", "expectedSha256": pypdf["expectedSha256"], "expectedSize": pypdf["expectedSize"]},
    ]
    for s in catalog["sourceProbes"]:
        e = dict(s)
        e.setdefault("provenance", e.get("purpose", "GitHub API / codeload"))
        if e["id"] == "github-api-git-blob":
            e["decodeGitBlob"] = True
        entries.append(e)
    # One HEAD probe per catalog artifact with a direct permitted URL.
    for a in catalog["artifacts"]:
        url = a.get("sourceUrl")
        if not url or host_of(url) not in ALLOWED_HOSTS:
            continue
        if a.get("status") == "BLOCKED":
            continue
        entries.append({
            "id": "artifact-" + a["id"],
            "url": url,
            "method": "HEAD",
            "repeatGet": 2,
            "purpose": f"{a['ecosystem']} catalog artifact {a['name']} {a['version']}",
            "provenance": a.get("metadataUrl") or a["ecosystem"],
            "expectedSha256": a.get("expectedSha256"),
            "expectedSize": a.get("expectedSize"),
            "artifactKind": a.get("artifactKind"),
            "metadataUrl": a.get("metadataUrl"),
        })
    # Blocked/redirect-only surfaces, one probe each.
    for b in catalog["blockedSources"]:
        entries.append({
            "id": b["id"],
            "url": b["url"],
            "method": "HEAD",
            "repeatGet": 1,
            "blockedProbeOnly": True,
            "purpose": b["purpose"],
            "provenance": b["expectedHost"],
        })
    # Official Firefox CDN is also in the artifact catalog; add its blocked probe explicitly.
    ff = by_id["firefox-1572-official"]
    if not any(e["id"] == "playwright-cdn-firefox-1572" for e in entries):
        entries.append({"id": "playwright-cdn-firefox-1572", "url": ff["sourceUrl"], "method": "HEAD", "repeatGet": 1, "blockedProbeOnly": True, "purpose": "Official Playwright Firefox 1572 ZIP", "provenance": "cdn.playwright.dev"})
    return entries


def render_markdown(results: dict[str, Any]) -> str:
    lines = [
        "# Permitted binary-delivery source and availability table — 2026-12-13",
        "",
        "Generated by `scripts/arena-runtime-manager/source_probe.py`. Full headers, TLS facts, SHA-256 values, redirects and repeat observations are in [`results/sources.json`](results/sources.json).",
        "",
        "Status vocabulary: `VERIFIED_SESSION_SPECIFIC`, `PARTIAL`, `BLOCKED`, `NOT_TESTED`, `UNSAFE`, `VERIFIED`. A HEAD row confirms current availability and repeatability only; byte SHA-256 integrity is NOT_TESTED in that run.",
        "",
        "| ID | Host / method | Provenance | Status | HTTP / TLS | Redirect | SHA-256 / bytes | Repeatability | Limits |",
        "|---|---|---|---|---|---|---|---|---|",
    ]
    for r in results["probes"]:
        tls = r["tls"].get("connection") or "n/a"
        verify = f"verify={r['sslVerifyResult']}"
        http = "/".join(str(x) for x in r["httpCodes"])
        redirect = r["redirectHost"] or "none"
        sha = short_sha(r["sha256"])
        size = r["bytes"] if r["bytes"] is not None else "n/a"
        rep = r["stability"]
        limit = "blocked host; no install use" if r["host"] not in ALLOWED_HOSTS else ("redirect blocked" if r["redirectHost"] and r["redirectHost"] not in ALLOWED_HOSTS else r["hashVerification"])
        lines.append(f"| `{r['id']}` | `{r['host']}` / {r['method']} | {r['provenance']} | `{r['status']}` | {http}; {tls}; {verify} | `{redirect}` | `{sha}` / {size} | {rep} | {limit} |")
    lines += [
        "",
        "## Boundaries",
        "",
        "- Only `api.github.com`, `codeload.github.com`, `github.com` (metadata/redirect only), `pypi.org`, `files.pythonhosted.org`, and `registry.npmjs.org` were used as install-source hosts.",
        "- GitHub release assets and Actions artifact/log bytes redirect to hosts outside the approved egress set; the metadata remains available through `api.github.com`.",
        "- OCI registries, apt mirrors, the Playwright CDN, raw GitHub blob host and Mozilla archive were denied by the platform; no proxy, auth, TLS or host allowlist bypass was attempted.",
        "- Repeatability means two observations in this session, not a long-term immutability guarantee; exact immutable Git refs and package versions are recorded in [`runtime-catalog.json`](../../scripts/arena-runtime-manager/runtime-catalog.json).",
        "",
    ]
    return "\n".join(lines)


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--catalog", default="scripts/arena-runtime-manager/runtime-catalog.json")
    ap.add_argument("--out", required=True)
    ap.add_argument("--markdown", required=True)
    ap.add_argument("--work", default="/tmp/arena-w11-source-probes")
    args = ap.parse_args()
    catalog = json.loads(pathlib.Path(args.catalog).read_text(encoding="utf-8"))
    global ALLOWED_HOSTS
    ALLOWED_HOSTS = set(catalog["policy"]["allowedHosts"])
    work = pathlib.Path(args.work).resolve()
    work.mkdir(parents=True, exist_ok=True)
    entries = build_entries(catalog)
    probes = []
    for idx, e in enumerate(entries):
        r = probe_entry(e, work, idx)
        probes.append(r)
        print(f"{r['status']:27s} {r['id']}", flush=True)
    results = {
        "generatedAt": now(),
        "catalogVersion": catalog["catalogVersion"],
        "catalogSha256": hashlib.sha256(pathlib.Path(args.catalog).read_bytes()).hexdigest(),
        "curlVersion": subprocess.check_output(["curl", "--version"], text=True).splitlines()[0],
        "allowedHosts": sorted(ALLOWED_HOSTS),
        "environmentLimits": [
            "Outbound shell egress is restricted to the approved hosts; all other hosts fail fast.",
            "No GitHub Actions bridge, no workflow run, no artifact ZIP route, and no credentials were used.",
            "Redirects outside the allowlist were recorded but not followed.",
        ],
        "probes": probes,
        "summary": {
            "total": len(probes),
            "verifiedSessionSpecific": sum(1 for r in probes if r["status"] == "VERIFIED_SESSION_SPECIFIC"),
            "partial": sum(1 for r in probes if r["status"] == "PARTIAL"),
            "blocked": sum(1 for r in probes if r["status"] == "BLOCKED"),
        },
    }
    out = pathlib.Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(results, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    md = pathlib.Path(args.markdown)
    md.parent.mkdir(parents=True, exist_ok=True)
    md.write_text(render_markdown(results), encoding="utf-8")
    print(json.dumps({"ok": True, "out": str(out), "markdown": str(md), "summary": results["summary"]}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
