#!/usr/bin/env python3
"""Count rendered .gbs2-next-card sets in a built dist tree (stdlib only)."""
from __future__ import annotations

import json
import sys
from html.parser import HTMLParser
from pathlib import Path


class Cards(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.current: dict[str, str] | None = None
        self.in_eyebrow = False
        self.items: list[dict[str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        classes = (values.get("class") or "").split()
        if tag == "a" and "gbs2-next-card" in classes:
            self.current = {"href": values.get("href") or "", "text": "", "eyebrow": ""}
        if self.current is not None and "gbs2-next-eyebrow" in classes:
            self.in_eyebrow = True

    def handle_data(self, data: str) -> None:
        if self.current is None:
            return
        self.current["text"] += data
        if self.in_eyebrow:
            self.current["eyebrow"] += data

    def handle_endtag(self, tag: str) -> None:
        if tag == "span" and self.in_eyebrow:
            self.in_eyebrow = False
        if tag == "a" and self.current is not None:
            self.items.append(self.current)
            self.current = None
            self.in_eyebrow = False


def main() -> int:
    if len(sys.argv) != 2:
        print(f"usage: {Path(sys.argv[0]).name} DIST_ROOT", file=sys.stderr)
        return 2
    root = Path(sys.argv[1]).resolve()
    if not root.is_dir():
        print(f"not a dist directory: {root}", file=sys.stderr)
        return 2
    single: list[dict[str, object]] = []
    multi: list[dict[str, object]] = []
    for html in sorted(root.rglob("index.html")):
        parser = Cards()
        parser.feed(html.read_text(encoding="utf-8", errors="replace"))
        if not parser.items:
            continue
        row: dict[str, object] = {
            "route": "/" + html.parent.relative_to(root).as_posix().rstrip("/") + "/",
            "cards": parser.items,
        }
        (multi if len(parser.items) > 1 else single).append(row)
    print(json.dumps({
        "distRoot": str(root),
        "routesWithCards": len(single) + len(multi),
        "singleCardRoutes": len(single),
        "multiCardRoutes": len(multi),
        "single": single,
        "multi": multi,
    }, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
