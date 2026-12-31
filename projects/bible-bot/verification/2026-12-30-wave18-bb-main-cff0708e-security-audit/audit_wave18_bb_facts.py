#!/usr/bin/env python3
import datetime as dt
import json
import pathlib
import re
import subprocess
import sys
import urllib.request

REPO = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/bb-current").resolve()
OUT_DIR = pathlib.Path(__file__).resolve().parent / "evidence"
OUT_DIR.mkdir(parents=True, exist_ok=True)

head_sha = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=REPO, text=True).strip()
req_txt = (REPO / "requirements.txt").read_text(encoding="utf-8")
constraints_txt = (REPO / "constraints.txt").read_text(encoding="utf-8")
sec_wf = (REPO / ".github/workflows/security-audit.yml").read_text(encoding="utf-8")

locked = {}
for raw in constraints_txt.splitlines():
    line = raw.strip()
    if not line or line.startswith("#") or "==" not in line:
        continue
    name, ver = line.split("==", 1)
    locked[name.split("[", 1)[0].strip()] = ver.strip()

pypi_vulns = {}
for pkg, ver in locked.items():
    url = f"https://pypi.org/pypi/{pkg}/{ver}/json"
    with urllib.request.urlopen(url, timeout=10) as resp:
        data = json.load(resp)
    vulns = data.get("vulnerabilities") or []
    if vulns:
        pypi_vulns[f"{pkg}=={ver}"] = [
            {
                "id": v.get("id"),
                "aliases": v.get("aliases") or [],
                "fixed_in": v.get("fixed_in") or [],
                "link": v.get("link"),
                "summary": (v.get("summary") or v.get("details") or "")[:180],
            }
            for v in vulns
        ]

imagemath_hits = []
pil_hits = []
for py_file in sorted(REPO.rglob("*.py")):
    rel = py_file.relative_to(REPO).as_posix()
    text = py_file.read_text(encoding="utf-8", errors="replace")
    if "ImageMath" in text:
        imagemath_hits.append(rel)
    for idx, line in enumerate(text.splitlines(), 1):
        if re.search(r"\b(PIL|Pillow)\b", line):
            pil_hits.append(f"{rel}:{idx}:{line.strip()}")

def run_check(cmd):
    proc = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True, check=False)
    return {"cmd": " ".join(cmd), "exitCode": proc.returncode, "stdout": proc.stdout.strip(), "stderr": proc.stderr.strip()}

facts = {
    "repo": "FedorMilovanov/bible-bot",
    "headSha": head_sha,
    "auditedAtUtc": dt.datetime.now(dt.timezone.utc).isoformat(),
    "constrainedPackagesCount": len(locked),
    "pillowInRequirements": [l for l in req_txt.splitlines() if "Pillow" in l],
    "pillowInConstraints": [l for l in constraints_txt.splitlines() if "Pillow" in l],
    "securityAuditWorkflowTriggers": {
        "hasPushMain": "branches: [main]" in sec_wf,
        "hasPullRequest": "pull_request:" in sec_wf,
        "hasSchedule": "schedule:" in sec_wf,
        "auditsRequirementsTxt": "pip_audit -r requirements.txt" in sec_wf,
    },
    "pypiVulnerabilities": pypi_vulns,
    "imageMathReferencesCount": len(imagemath_hits),
    "imageMathReferences": imagemath_hits,
    "pilUsages": pil_hits,
    "localChecks": {
        "supplyChain": run_check(["python3", "scripts/check_supply_chain_policy.py"]),
        "secrets": run_check(["python3", "scripts/check_secrets.py"]),
        "validate1Peter": run_check(["python3", "scripts/validate_1peter_release.py", "--report", "/tmp/bb-wave18-release.json"]),
        "jsLifecycleAndFlowGuard": run_check(["node", "--test", "tests/js/lifecycle.test.js", "tests/js/flow_guard.test.js"]),
    },
}

out_file = OUT_DIR / "wave18-bb-facts.json"
out_file.write_text(json.dumps(facts, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(
    json.dumps(
        {
            "headSha": head_sha,
            "constrainedPackagesCount": len(locked),
            "vulnerablePackages": {k: len(v) for k, v in pypi_vulns.items()},
            "hasSchedule": facts["securityAuditWorkflowTriggers"]["hasSchedule"],
            "imageMathReferencesCount": len(imagemath_hits),
            "localCheckExits": {k: v["exitCode"] for k, v in facts["localChecks"].items()},
        },
        ensure_ascii=False,
        indent=2,
    )
)
