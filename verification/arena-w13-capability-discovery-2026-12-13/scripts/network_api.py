#!/usr/bin/env python3
"""W13 network/API evidence: allowed hosts, DNS, TLS, rate limits, parallelism."""
from __future__ import annotations

import concurrent.futures
import hashlib
import http.client
import json
import os
import socket
import ssl
import subprocess
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESULTS = ROOT / "results"
WORK = Path("/tmp/arena-w13-smoke/network")
WORK.mkdir(parents=True, exist_ok=True)
RESULTS.mkdir(parents=True, exist_ok=True)

ALLOWED = [
    "api.github.com",
    "codeload.github.com",
    "github.com",
    "registry.npmjs.org",
    "pypi.org",
    "files.pythonhosted.org",
]
BLOCKED_FROM_W11 = [
    "cdn.playwright.dev",
    "raw.githubusercontent.com",
    "objects.githubusercontent.com",
    "release-assets.githubusercontent.com",
    "ghcr.io",
    "mcr.microsoft.com",
    "deb.debian.org",
    "nodejs.org",
]

receipt = {
    "schemaVersion": "2026-12-13-w13-network",
    "status": "PARTIAL",
    "allowedHosts": ALLOWED,
    "checks": {},
    "limits": [
        "Only approved shell egress hosts were probed; blocked hosts are inherited from dated W11+ evidence and were not retried.",
        "No authentication token, proxy value or secret is published; only proxy variable names are listed.",
        "Parallel GET throughput is a session-specific observation, not a platform bandwidth guarantee.",
        "Host tools / gh API are not the same as arbitrary sandbox egress; GitHub Actions metadata is read-only here.",
        "TLS peer certificates for GitHub hosts in this sandbox are issued by the E2B proxy CA; validation used the system trust store and was not disabled.",
    ],
}


def check(name, fn):
    try:
        receipt["checks"][name] = {"status": "VERIFIED_SESSION_SPECIFIC", **fn()}
    except Exception as exc:
        receipt["checks"][name] = {"status": "PARTIAL", "error": str(exc)}


def dns():
    out = {}
    for host in ALLOWED:
        infos = socket.getaddrinfo(host, 443, proto=socket.IPPROTO_TCP)
        out[host] = sorted({i[4][0] for i in infos})[:4]
    return {"resolutions": out, "resolver": "socket.getaddrinfo"}


check("dns", dns)


def tls():
    ctx = ssl.create_default_context()
    out = {}
    for host in ALLOWED:
        with socket.create_connection((host, 443), timeout=15) as raw:
            with ctx.wrap_socket(raw, server_hostname=host) as s:
                out[host] = {
                    "tlsVersion": s.version(),
                    "cipher": s.cipher()[0],
                    "peerSubject": str(s.getpeercert().get("subject", ""))[:120],
                    "peerIssuer": str(s.getpeercert().get("issuer", ""))[:120],
                }
    return {"tls": out, "openssl": subprocess.check_output(["openssl", "version"], text=True).strip()}


check("tlsCertificates", tls)


def https_probe(host, path, method="GET"):
    conn = http.client.HTTPSConnection(host, timeout=20, context=ssl.create_default_context())
    headers = {"User-Agent": "arena-w13-capability-discovery/1.0", "Accept": "*/*"}
    conn.request(method, path, headers=headers)
    resp = conn.getresponse()
    data = resp.read()
    sock = conn.sock
    info = {
        "host": host,
        "path": path,
        "method": method,
        "status": resp.status,
        "reason": resp.reason,
        "bytes": len(data),
        "headers": {k.lower(): v for k, v in resp.getheaders() if k.lower() in ("content-type", "content-length", "location", "server", "x-ratelimit-limit", "x-ratelimit-remaining")},
        "tlsVersion": sock.version() if sock else None,
        "sha256": hashlib.sha256(data).hexdigest() if data else None,
    }
    conn.close()
    return info


def https_gets():
    paths = {
        "api.github.com": "/rate_limit",
        "registry.npmjs.org": "/playwright",
        "pypi.org": "/pypi/pip/json",
        "github.com": "/FedorMilovanov/AuditRepo",
        "codeload.github.com": "/FedorMilovanov/AuditRepo/tar.gz/refs/heads/main",
    }
    out = {}
    for host, path in paths.items():
        method = "HEAD" if host == "codeload.github.com" else "GET"
        out[host] = https_probe(host, path, method)
    return {"probes": out}


check("httpsAllowedHosts", https_gets)


def pypi_download():
    with urllib.request.urlopen("https://pypi.org/pypi/defusedxml/json", timeout=20) as r:
        meta = json.load(r)
    wheel = next(u for u in meta["urls"] if u["packagetype"] == "bdist_wheel")
    url = wheel["url"]
    t0 = time.perf_counter()
    with urllib.request.urlopen(url, timeout=60) as r:
        data = r.read()
    elapsed = time.perf_counter() - t0
    out = WORK / wheel["filename"]
    out.write_bytes(data)
    return {
        "urlHost": urllib.parse.urlparse(url).netloc,
        "filename": wheel["filename"],
        "expectedSha256": wheel["digests"]["sha256"],
        "actualSha256": hashlib.sha256(data).hexdigest(),
        "bytes": len(data),
        "seconds": round(elapsed, 3),
        "megabytesPerSecond": round(len(data) / 1048576 / elapsed, 2) if elapsed else None,
    }


check("pypiWheelDownload", pypi_download)


def parallel_gets():
    url = "https://pypi.org/pypi/pip/json"
    total = 16

    def one(_):
        t0 = time.perf_counter()
        with urllib.request.urlopen(url, timeout=20) as r:
            data = r.read()
        return {"status": r.status, "bytes": len(data), "seconds": time.perf_counter() - t0}

    out = {}
    for workers in (1, 2, 4, 8):
        t0 = time.perf_counter()
        with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as ex:
            results = list(ex.map(one, range(total)))
        elapsed = time.perf_counter() - t0
        out[str(workers)] = {
            "requests": total,
            "workers": workers,
            "successes": sum(1 for r in results if r["status"] == 200),
            "wallSeconds": round(elapsed, 3),
            "requestsPerSecond": round(total / elapsed, 2) if elapsed else None,
            "meanLatencySeconds": round(sum(r["seconds"] for r in results) / total, 3),
        }
    return {"parallelHttp": out}


check("parallelHttpThroughput", parallel_gets)


def gh_rate_limit():
    proc = subprocess.run(
        ["gh", "api", "rate_limit", "--jq", ".resources.core | {limit,remaining,reset}"],
        text=True, capture_output=True, check=True,
    )
    core = json.loads(proc.stdout)
    unauth = https_probe("api.github.com", "/rate_limit")
    return {
        "authenticatedCore": core,
        "unauthenticatedProbeStatus": unauth["status"],
        "rawPythonRateLimitHeader": unauth["headers"].get("x-ratelimit-limit"),
        "note": "The raw Python probe carries no explicit Authorization header; the observed header is recorded without claiming unauthenticated status.",
    }


check("githubRateLimits", gh_rate_limit)


def proxy_and_egress():
    names = sorted(k for k in os.environ if "proxy" in k.lower())
    curl = subprocess.check_output(["curl", "--version"], text=True).splitlines()[0]
    return {
        "proxyVariableNames": names,
        "proxyValuesPublished": False,
        "curlVersion": curl,
        "blockedHostsFromW11Plus": BLOCKED_FROM_W11,
        "blockedHostsRetried": False,
    }


check("proxyAndEgressPolicy", proxy_and_egress)

statuses = [v["status"] for v in receipt["checks"].values()]
receipt["summary"] = {
    "total": len(statuses),
    "verifiedSessionSpecific": statuses.count("VERIFIED_SESSION_SPECIFIC"),
    "partial": statuses.count("PARTIAL"),
}
receipt["status"] = "VERIFIED_SESSION_SPECIFIC" if all(s == "VERIFIED_SESSION_SPECIFIC" for s in statuses) else "PARTIAL"
(RESULTS / "network.json").write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n")
print(json.dumps({"status": receipt["status"], "summary": receipt["summary"], "out": str(RESULTS / "network.json")}, indent=2))
