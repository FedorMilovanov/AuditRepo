#!/usr/bin/env python3
"""Validate the static W16 Google Drive connector-surface receipt."""
from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PKG = Path(__file__).resolve().parents[1]
RESULTS = PKG / "results"
SRC = RESULTS / "connector-surfaces.json"
OUT = RESULTS / "connector-surfaces-check.json"


def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def main() -> int:
    d = json.loads(SRC.read_text(encoding="utf-8"))
    checks = {
        "schemaVersion": d.get("schemaVersion") == "2026-12-14-w16-connector-surfaces-1",
        "status": d.get("status") == "VERIFIED_SESSION_SPECIFIC",
        "connectorEnabled": d.get("connector") == "google_drive" and d.get("enabledForConversation") is True,
        "readOnly": d.get("writeOperations") is False and d.get("contentCommitted") is False,
        "zeroSharedDrives": d.get("listDrives", {}).get("drives") == 0,
        "noDriveId": d.get("getFile", {}).get("driveIdPresent") is False,
        "truncationRecorded": d.get("listComments", {}).get("pageSize100", {}).get("transportTruncated") is True,
        "paginationRecorded": (
            d.get("listComments", {}).get("pageSize1First", {}).get("nextPageToken") == "MQ=="
            and d.get("listComments", {}).get("pageSize1Second", {}).get("nextPageToken") == "Mg=="
        ),
        "limitsPresent": len(d.get("limits", [])) >= 3,
    }
    out = {
        "schemaVersion": "2026-12-14-w16-connector-check-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
        "generatedAt": now(),
        "source": "results/connector-surfaces.json",
        "checks": checks,
        "ok": all(checks.values()),
        "limits": "Offline schema/boundary validation of a manually recorded connector observation; does not repeat the live connector calls.",
    }
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(out, ensure_ascii=False))
    return 0 if out["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
