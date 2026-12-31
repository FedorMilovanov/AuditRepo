#!/usr/bin/env python3
"""Reconcile editorial/media defects on live video-channel-manager main@ee3090bd."""
from __future__ import annotations

import hashlib
import json
import pathlib
import subprocess
import sys


def main() -> None:
    repo = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/vcm-current")
    out_path = pathlib.Path(__file__).resolve().parent / "evidence" / "wave11-vcm-editorial-facts.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)

    head = subprocess.check_output(["git", "-C", str(repo), "rev-parse", "HEAD"], text=True).strip()
    head_date = subprocess.check_output(
        ["git", "-C", str(repo), "show", "-s", "--format=%cI", "HEAD"], text=True
    ).strip()

    fuller_post_path = repo / "content/telegram/lordchrist/historical-editorial/v1/v3/fuller-gospel-worthy/post.json"
    fuller_png_path = repo / "content/telegram/lordchrist/historical-editorial/v1/v3/fuller-gospel-worthy/media/fuller-v3-gospel-worthy-1785-pr1.png"
    fuller_post = json.loads(fuller_post_path.read_text(encoding="utf-8"))
    fuller_png_bytes = fuller_png_path.read_bytes()

    archival_py = (repo / "src/video_channel_manager/telegram_historical_archival_release.py").read_text(encoding="utf-8")
    media_py = (repo / "src/video_channel_manager/telegram_historical_media_release.py").read_text(encoding="utf-8")

    tyndale_cycle_path = repo / "content/telegram/lordchrist/historical-editorial/v1/cycles/2027-02-archival-successor/posts/05-tyndale-englishing.json"
    tyndale_v3_path = repo / "content/telegram/lordchrist/historical-editorial/v1/v3/tyndale-new-testament-1526/post.json"
    tyndale_cycle_txt = tyndale_cycle_path.read_text(encoding="utf-8")
    tyndale_v3_txt = tyndale_v3_path.read_text(encoding="utf-8")

    # Check how many v3 historical posts define scripture_refs while release renderers omit them
    v3_posts_with_scripture_refs = []
    for p in sorted((repo / "content/telegram/lordchrist/historical-editorial/v1/v3").glob("*/post.json")):
        d = json.loads(p.read_text(encoding="utf-8"))
        refs = (d.get("theology_review") or {}).get("scripture_refs") or []
        if refs:
            v3_posts_with_scripture_refs.append({"slug": p.parent.name, "count": len(refs)})

    payload = {
        "vcmMain": {"head": head, "headCommitterDate": head_date},
        "fullerPlaceholder": {
            "mediaFile": str(fuller_png_path.relative_to(repo)),
            "bytes": len(fuller_png_bytes),
            "sha256": hashlib.sha256(fuller_png_bytes).hexdigest(),
            "postJsonImagesField": fuller_post.get("images"),
        },
        "scriptureRefsRenderingGap": {
            "v3PostsDefiningScriptureRefs": v3_posts_with_scripture_refs,
            "archivalReleaseReferencesScriptureRefs": "scripture_refs" in archival_py,
            "mediaReleaseReferencesScriptureRefs": "scripture_refs" in media_py,
        },
        "tyndaleUnbound83PercentClaim": {
            "cycle202702Has83Percent": "83%" in tyndale_cycle_txt,
            "v3PostHas83Percent": "83%" in tyndale_v3_txt,
        },
    }

    out_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(payload, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
