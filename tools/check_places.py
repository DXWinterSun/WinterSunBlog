#!/usr/bin/env python3
"""Pre-publication check for the shared pocket / map / search directory."""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
groups = json.loads((root / "_data/places.json").read_text(encoding="utf-8"))
names, routes, tabs = set(), set(), set()
for g in groups:
    if g["tab"] in tabs or not g["items"]:
        raise SystemExit("Duplicate tab or empty group: " + g["tab"])
    tabs.add(g["tab"])
    for entry in g["items"]:
        name, path = entry["name"], entry["path"]
        if not re.fullmatch(r"[\u3400-\u9fff]{2}", name):
            raise SystemExit(f"口袋入口须为两个汉字：{name!r}")
        if name in names or path in routes:
            raise SystemExit(f"重复入口：{name} {path}")
        if not re.fullmatch(r"/(?!/)[A-Za-z0-9_./?=+-]+", path) or ".." in path:
            raise SystemExit("Invalid route: " + path)
        if not entry["note"].strip() or entry["note"] == name or len(entry["note"]) > 12:
            raise SystemExit("缺少简短用途说明：" + name)
        names.add(name)
        routes.add(path)
for page in ("_includes/pocket.html", "search.json"):
    if "site.data.places" not in (root / page).read_text(encoding="utf-8"):
        raise SystemExit(f"{page} must read the common directory")
print(f"✓ {len(tabs)} 组，{len(routes)} 个入口。名称都是两个字，附用途，名称和网址无重复。")
