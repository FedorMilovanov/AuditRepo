#!/usr/bin/env python3
import datetime as dt
import json
import pathlib
import subprocess
import sys

repo_dir = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/mp3-current")
out_file = pathlib.Path(
    sys.argv[2]
    if len(sys.argv) > 2
    else "projects/mp3telegrambot/verification/2026-12-30-wave14-mp3-main-ff6c731b-audit/evidence/wave14-mp3-facts.json"
)

head_sha = subprocess.check_output(
    ["git", "-C", str(repo_dir), "rev-parse", "HEAD"], text=True
).strip()

# 1. filelock vulnerability in requirements-lock.txt & floor absence in requirements.txt
lock_lines = (repo_dir / "requirements-lock.txt").read_text(encoding="utf-8").splitlines()
filelock_lock_hits = [
    {"line": idx, "text": line.strip()}
    for idx, line in enumerate(lock_lines, 1)
    if line.strip().lower().startswith("filelock==")
]
req_lines = (repo_dir / "requirements.txt").read_text(encoding="utf-8").splitlines()
filelock_req_hits = [
    {"line": idx, "text": line.strip()}
    for idx, line in enumerate(req_lines, 1)
    if "filelock" in line.lower()
]

# 2. Live normalization & prompt check for Sproul
sys.path.insert(0, str(repo_dir))
import core.person_names as pn  # noqa: E402

samples = {
    "Р.Ч. Спрол": pn.normalize_person_names("Р.Ч. Спрол"),
    "Р. Ч. Спрол": pn.normalize_person_names("Р. Ч. Спрол"),
    "Спрол": pn.normalize_person_names("Спрол"),
    "R.C. Sproul": pn.normalize_person_names("R.C. Sproul"),
}

prompts_lines = (repo_dir / "core/prompts.py").read_text(encoding="utf-8").splitlines()
prompt_sprol_hits = [
    {"line": idx, "text": line.strip()}
    for idx, line in enumerate(prompts_lines, 1)
    if "Спрол" in line
]

person_names_lines = (repo_dir / "core/person_names.py").read_text(encoding="utf-8").splitlines()
sprol_rule_line = next(
    (idx for idx, line in enumerate(person_names_lines, 1) if '"Р. Ч. Спрол"' in line),
    None,
)
initials_polish_line = next(
    (idx for idx, line in enumerate(person_names_lines, 1) if "Initials spacing polish" in line),
    None,
)

payload = {
    "generated_at_utc": dt.datetime.now(dt.timezone.utc).isoformat(),
    "product_repo": "FedorMilovanov/mp3telegrambot",
    "product_head_sha": head_sha,
    "dependency_audit": {
        "workflow": ".github/workflows/dependency-audit.yml",
        "tool": "tools/audit_requirements_lock.py",
        "failed_scheduled_runs_on_head": [52532405849, 52315079004],
        "failed_step": "Fail on known vulnerabilities in the resolved lock",
        "requirements_lock_filelock": filelock_lock_hits,
        "requirements_txt_filelock_floor": filelock_req_hits,
        "open_fix_pr": 501,
    },
    "sproul_canonical_name": {
        "live_normalize_person_names": samples,
        "bug_reproduced_no_space_initials": samples["Р.Ч. Спрол"] != "Р. Ч. Спроул",
        "bug_reproduced_bare_surname": samples["Спрол"] != "Р. Ч. Спроул",
        "person_names_replacement_line": sprol_rule_line,
        "person_names_initials_polish_line": initials_polish_line,
        "prompts_stale_sprol_count": len(prompt_sprol_hits),
        "prompts_stale_sprol_lines": prompt_sprol_hits,
        "open_fix_pr": 500,
    },
}

out_file.parent.mkdir(parents=True, exist_ok=True)
out_file.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(json.dumps({
    "product_head_sha": head_sha,
    "filelock_lock": filelock_lock_hits,
    "filelock_req_floor": filelock_req_hits,
    "sproul_samples": samples,
    "prompts_stale_sprol_count": len(prompt_sprol_hits),
}, ensure_ascii=False, indent=2))
