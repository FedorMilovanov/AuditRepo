#!/usr/bin/env python3
from __future__ import annotations

import json
import subprocess
import sys
from datetime import UTC, datetime
from pathlib import Path

repo_dir = Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/vcm-current")
out_path = Path(__file__).resolve().parent / "evidence" / "wave10-vcm-facts.json"

head = subprocess.check_output(["git", "-C", str(repo_dir), "rev-parse", "HEAD"], text=True).strip()
subject = subprocess.check_output(["git", "-C", str(repo_dir), "log", "-1", "--format=%s"], text=True).strip()

shorts_yml = (repo_dir / ".github/workflows/lordchrist-shorts4-publisher.yml").read_text(encoding="utf-8")
html_ent = (repo_dir / "src/video_channel_manager/telegram_html_entities.py").read_text(encoding="utf-8")
mc_transport = (repo_dir / "src/video_channel_manager/telegram_multichannel_transport.py").read_text(encoding="utf-8")
shorts_py = (repo_dir / "src/video_channel_manager/lordchrist_shorts.py").read_text(encoding="utf-8")

payload = {
    "generatedAt": datetime.now(tz=UTC).isoformat(),
    "vcmMain": {"head": head, "subject": subject},
    "pr1489Shorts4Hardening": {
        "shorts4WorkflowMerged": "Lordchrist eight exact Shorts video publisher" in shorts_yml,
        "lordchristShortsSubprocessHardened": "timeout=" in shorts_py,
    },
    "pr1492HymnsAndTelegramNormalization": {
        "paragraphizeRichHtmlPresent": "def _paragraphize_rich_html" in mc_transport,
        "unicodedataNormalizationPresent": "import unicodedata" in mc_transport,
        "htmlEntitiesSupportsPAndBr": 'normalized == "p"' in html_ent and 'normalized == "br"' in html_ent,
    },
}

out_path.parent.mkdir(parents=True, exist_ok=True)
out_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
print(json.dumps(payload, indent=2))
