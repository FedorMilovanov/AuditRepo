#!/usr/bin/env python3
"""W20B late-comments, W16 output-contract and repository-gate controls."""
from __future__ import annotations

import concurrent.futures
import importlib.util
import json
import os
import re
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20b_common import (  # noqa: E402
    BASE, DOCS_EDITABLE, HISTORICAL_W16_RECEIPT, HISTORICAL_W16_RECEIPT_SHA,
    LATE_COMMENT_IDS, MAIN_SHA, PATCH_REL, PKG_REL, PROTECTED, REGRESSIONS,
    ROOT, SELF_EXCLUDED, changed_files, git, load, now, run, sha256, write_receipt,
)

CHECK_COLD_START = ROOT / "verification/arena-w16-tooling-accessibility-2026-12-14/scripts/check_cold_start.py"
LINK = re.compile(r"\[[^\]]*\]\(([^)]+)\)")


def load_module(path: Path, name: str):
    spec = importlib.util.spec_from_file_location(name, str(path))
    mod = importlib.util.module_from_spec(spec)
    assert spec and spec.loader
    spec.loader.exec_module(mod)
    return mod


def output_contract_controls(tmp: Path) -> tuple[dict[str, bool], dict]:
    m = load_module(CHECK_COLD_START, "w20b_check_cold_start")
    historical = ROOT / HISTORICAL_W16_RECEIPT
    before = sha256(historical)
    old_allow = os.environ.pop("ARENA_ALLOW_HISTORICAL_WRITE", None)
    old_out = os.environ.pop("ARENA_W16_COLD_START_OUT", None)
    old_dir = os.environ.pop("ARENA_W16_RECEIPT_DIR", None)
    try:
        try:
            m.reserve_output(str(historical))
            historical_rejected = False
        except SystemExit:
            historical_rejected = True
        historical_unchanged = sha256(historical) == before == HISTORICAL_W16_RECEIPT_SHA

        defaults = [m.reserve_output() for _ in range(2)]
        default_unique = defaults[0] != defaults[1] and all(p.is_file() and ROOT.resolve() not in p.resolve().parents for p in defaults)
        m.write_receipt_safely({"status": "VERIFIED_SESSION_SPECIFIC", "schemaVersion": "control"}, defaults[0])

        explicit = tmp / "explicit-receipt.json"
        p = m.reserve_output(str(explicit))
        m.write_receipt_safely({"status": "PARTIAL", "schemaVersion": "control"}, p)
        partial_written = json.loads(p.read_text(encoding="utf-8"))["status"] == "PARTIAL"
        explicit_bytes = p.read_bytes()
        try:
            m.reserve_output(str(explicit))
            existing_rejected = False
        except SystemExit:
            existing_rejected = True
        explicit_unchanged = p.read_bytes() == explicit_bytes

        parallel_path = tmp / "parallel-receipt.json"
        def reserve(_):
            try:
                return ("ok", str(m.reserve_output(str(parallel_path))))
            except SystemExit as e:
                return ("error", str(e))
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as ex:
            parallel = list(ex.map(reserve, range(2)))
        parallel_exclusive = sum(k == "ok" for k, _ in parallel) == 1 and sum(k == "error" for k, _ in parallel) == 1
    finally:
        if old_allow is not None: os.environ["ARENA_ALLOW_HISTORICAL_WRITE"] = old_allow
        if old_out is not None: os.environ["ARENA_W16_COLD_START_OUT"] = old_out
        if old_dir is not None: os.environ["ARENA_W16_RECEIPT_DIR"] = old_dir
    controls = {
        "historicalTrackedReceiptRejected": historical_rejected and historical_unchanged,
        "defaultOutputsUniqueOutsideTrackedTree": default_unique,
        "explicitPartialReceiptPreserved": partial_written and existing_rejected and explicit_unchanged,
        "parallelExplicitReservationsExclusive": parallel_exclusive,
    }
    return controls, {"historicalSha256": before, "defaultOutputs": [str(p) for p in defaults], "parallelOutcomes": parallel}


def documentation_controls() -> tuple[dict[str, bool], dict]:
    def additive(rel):
        lines = git("diff", "--cached", "--numstat", BASE, "--", rel).splitlines()
        return bool(lines) and lines[0].split("\t")[1] == "0"
    additive_map = {rel: additive(rel) for rel in sorted(DOCS_EDITABLE)}
    w20 = (ROOT / "verification/arena-w20-real-agent-validation-2026-12-15/REPORT.md").read_text(encoding="utf-8")
    w16 = (ROOT / "verification/arena-w16-tooling-accessibility-2026-12-14/REPORT.md").read_text(encoding="utf-8")
    master = (ROOT / "references/ARENA_AGENT_MASTER_PROMPT.md").read_text(encoding="utf-8")
    broken = []
    for rel in changed_files():
        p = ROOT / rel
        if not p.is_file() or p.suffix != ".md" or not rel.startswith(PKG_REL):
            continue
        for match in LINK.finditer(p.read_text(encoding="utf-8")):
            url = match.group(1).strip().split()[0]
            if url.startswith(("http://", "https://", "mailto:", "data:", "#")):
                continue
            target = url.split("#", 1)[0]
            if not target:
                continue
            resolved = (p.parent / target).resolve()
            try:
                rel_target = resolved.relative_to(ROOT.resolve()).as_posix()
            except ValueError:
                rel_target = None
            if rel_target in SELF_EXCLUDED or rel_target == f"{PKG_REL}/results/controls.json":
                continue
            if not resolved.exists():
                broken.append({"file": rel, "link": url})
    controls = {
        "allEditedDocsAdditive": all(additive_map.values()),
        "w20ReportAddendumPresent": "## 7. Dated addendum — late comments and W16 output contract" in w20,
        "w16ReportCorrectionPresent": "## W20B dated correction — cold-start output contract" in w16,
        "masterSection20Present": "## 20. Dated append 2026-12-15" in master,
        "w20bMarkdownLinksResolve": not broken,
    }
    return controls, {"docsAdditiveOnly": additive_map, "brokenLinks": broken}


def boundary_controls() -> tuple[dict[str, bool], dict]:
    late = load(f"{PKG_REL}/results/late-agent-comments.json")
    handoff = load(f"{PKG_REL}/results/assistant-handoff.json")
    correction = load(f"{PKG_REL}/results/w16-audit-03-correction.json")
    w20_agent = load("verification/arena-w20-real-agent-validation-2026-12-15/results/real-agent-status.json")
    all_changed = set(changed_files())
    protected = sorted(all_changed & PROTECTED)
    core_om = sorted(all_changed & {"references/ARENA_CORE_PROMPT.md", "AUDITREPO_OPERATING_MODEL.md"})
    workflows = sorted(p for p in all_changed if p.startswith(".github/workflows/"))
    controls = {
        "nineLateCommentsReadFully": late["readFully"] is True and late["commentCount"] == 9 and [c["id"] for c in late["comments"]] == LATE_COMMENT_IDS,
        "externalOwnerAuthorizationNotExecuted": late["externalOwnerAuthorizationNotExecuted"] is True,
        "assistantHandoffNotIntegrated": handoff["status"] == "NOT_INTEGRATED" and "not fetch" in handoff["writerLease"],
        "w16HistoricalReceiptPreserved": correction["historicalReceiptPreserved"] is True and correction["historicalReceiptSha256"] == HISTORICAL_W16_RECEIPT_SHA,
        "realAgentValidationStillPending": w20_agent["status"] == "PENDING" and w20_agent["policyReplay"]["empiricalEfficiencyClaimed"] is False,
        "protectedFilesUntouched": not protected and not core_om and not workflows,
        "noDriveContentCommitted": not (ROOT / "google_drive").exists(),
        "mainStillAtBranchBase": git("rev-parse", "origin/main") == MAIN_SHA,
    }
    return controls, {"protected": protected, "coreOrOperatingModel": core_om, "workflows": workflows}


def repository_gates() -> tuple[dict[str, bool], dict]:
    changed = git("diff", "--cached", "--no-renames", "--name-only", "origin/main")
    with tempfile.NamedTemporaryFile(mode="w", suffix=".txt", delete=False, encoding="utf-8") as f:
        f.write(changed + ("\n" if changed else ""))
        changed_path = f.name
    commands = {
        "validator": run(["python3", "scripts/validate_audit_repo.py"]),
        "artifactAdmission": run(["python3", "scripts/check_artifact_admission.py", "--changed-paths", changed_path]),
        "structure": run(["python3", "scripts/check_auditrepo_structure.py"]),
        "workflowSyntax": run(["python3", "scripts/check_workflow_syntax.py"]),
    }
    regressions = {Path(p).name: run(["python3", p]) for p in REGRESSIONS}
    whitespace = run(["git", "diff", "--cached", "--check", "--", ".", f":(exclude){PATCH_REL}"])
    gates = {
        "validatorPass": commands["validator"]["returncode"] == 0 and "AUDITREPO VALIDATION: PASS" in commands["validator"]["stdoutTail"],
        "artifactAdmissionPass": commands["artifactAdmission"]["returncode"] == 0,
        "structurePass": commands["structure"]["returncode"] == 0,
        "workflowSyntaxPass": commands["workflowSyntax"]["returncode"] == 0,
        "sevenRegressionsPass": all(r["returncode"] == 0 for r in regressions.values()),
        "stagedWhitespacePass": whitespace["returncode"] == 0,
    }
    return gates, {"commands": commands, "regressions": regressions, "whitespace": whitespace}


def main() -> int:
    controls, details = {}, {}
    with tempfile.TemporaryDirectory(prefix="arena-w20b-controls-") as td:
        c, d = output_contract_controls(Path(td)); controls.update(c); details["outputContract"] = d
    for name, fn in [("documentation", documentation_controls), ("boundaries", boundary_controls)]:
        c, d = fn(); controls.update({f"{name}_{k}": v for k, v in c.items()}); details[name] = d
    gates, gate_details = repository_gates()
    pr = load(f"{PKG_REL}/results/pr-path-recheck.json")
    controls["prPathRecheckOk"] = pr["ok"] is True
    ok = all(controls.values()) and all(gates.values())
    receipt = {
        "schemaVersion": "2026-12-15-w20b-controls-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if ok else "PARTIAL",
        "ok": ok,
        "generatedAt": now(),
        "baseHead": BASE,
        "controlCount": len(controls),
        "controls": controls,
        "gates": gates,
        "details": details,
        "gateDetails": gate_details,
        "limits": "Narrow output-contract and boundary controls only; full OCR replay, assistant WIP integration, real-agent validation, exact-head CI and independent integrator review remain external/PENDING.",
    }
    write_receipt("controls.json", receipt)
    print(json.dumps({"status": receipt["status"], "controlsPass": sum(controls.values()), "controlCount": len(controls), "gatesPass": sum(gates.values()), "failed": [k for k, v in {**controls, **gates}.items() if not v]}, ensure_ascii=False, indent=2))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
