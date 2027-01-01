#!/usr/bin/env python3
import datetime as dt
import json
import pathlib
import re
import subprocess
import sys
import urllib.request

REPO = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/mp3-current").resolve()
OUT_DIR = pathlib.Path(__file__).resolve().parent / "evidence"
OUT_DIR.mkdir(parents=True, exist_ok=True)

head_sha = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=REPO, text=True).strip()
req_txt = (REPO / "requirements.txt").read_text(encoding="utf-8")
lock_txt = (REPO / "requirements-lock.txt").read_text(encoding="utf-8-sig")
audit_tool_txt = (REPO / "tools/audit_requirements_lock.py").read_text(encoding="utf-8")

locked = {}
for raw in lock_txt.splitlines():
    line = raw.strip()
    if not line or line.startswith("#") or "==" not in line:
        continue
    name, ver = line.split("==", 1)
    name = name.split("[", 1)[0].strip()
    locked[name] = ver.strip()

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

allowed_match = re.search(r"ALLOWED_ADVISORIES[^=]*=\s*(\{[^}]*\})", audit_tool_txt)
sys.path.insert(0, str(REPO))
from core.person_names import normalize_person_names  # noqa: E402

sproul_samples = {
    s: normalize_person_names(s)
    for s in ["Р.Ч. Спрол", "Спрол", "Р. Ч. Спрол", "Р. Ч. Спроул"]
}

prompts_txt = (REPO / "core/prompts.py").read_text(encoding="utf-8")
prompts_sprol_lines = [
    i for i, line in enumerate(prompts_txt.splitlines(), 1) if "Спрол" in line
]

facts = {
    "repo": "FedorMilovanov/mp3telegrambot",
    "headSha": head_sha,
    "auditedAtUtc": dt.datetime.now(dt.timezone.utc).isoformat(),
    "lockedPackageCount": len(locked),
    "filelockSpecInRequirements": [l for l in req_txt.splitlines() if "filelock" in l.lower()],
    "pillowSpecInRequirements": [l for l in req_txt.splitlines() if "Pillow" in l and not l.startswith("#")],
    "filelockLocked": locked.get("filelock"),
    "pillowLocked": locked.get("Pillow"),
    "allowedAdvisoriesInAuditTool": allowed_match.group(1) if allowed_match else None,
    "pypiVulnerabilities": pypi_vulns,
    "imageMathReferencesCount": len(imagemath_hits),
    "imageMathReferences": imagemath_hits,
    "pilUsageCount": len(pil_hits),
    "pilUsagesSample": pil_hits[:20],
    "normalizePersonNamesSamples": sproul_samples,
    "promptsSprolLineNumbers": prompts_sprol_lines,
}

out_file = OUT_DIR / "wave18-mp3-facts.json"
out_file.write_text(json.dumps(facts, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(
    json.dumps(
        {
            "headSha": head_sha,
            "lockedPackageCount": len(locked),
            "vulnerablePackages": {k: len(v) for k, v in pypi_vulns.items()},
            "imageMathReferencesCount": len(imagemath_hits),
            "allowedAdvisories": facts["allowedAdvisoriesInAuditTool"],
            "sproulNormalize": sproul_samples,
        },
        ensure_ascii=False,
        indent=2,
    )
)
