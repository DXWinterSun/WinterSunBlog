#!/usr/bin/env python3
"""检查文章卡片引言，避免三行截断。

用法：
    python3 tools/check_post_summaries.py
    python3 tools/check_post_summaries.py _posts/某章.md [更多文件...]
"""

from __future__ import annotations

import re
import sys
from pathlib import Path


MAX_CHARS = 35
SUMMARY_RE = re.compile(r"^summary:\s*(.*?)\s*$", re.MULTILINE)


def summary_from(path: Path) -> str | None:
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---"):
        return None
    parts = text.split("---", 2)
    if len(parts) < 3:
        return None
    match = SUMMARY_RE.search(parts[1])
    if not match:
        return None
    value = match.group(1)
    if len(value) >= 2 and value[0] == value[-1] and value[0] in {'"', "'"}:
        value = value[1:-1]
    return value.replace(r'\"', '"').replace(r"\'", "'")


def main() -> int:
    paths = [Path(item) for item in sys.argv[1:]]
    if not paths:
        paths = sorted(Path("_posts").glob("*.md"))

    failures: list[tuple[Path, int, str]] = []
    checked = 0
    for path in paths:
        summary = summary_from(path)
        if summary is None:
            continue
        checked += 1
        if len(summary) > MAX_CHARS:
            failures.append((path, len(summary), summary))

    if failures:
        print(f"发现 {len(failures)} 条引言超过 {MAX_CHARS} 字：")
        for path, length, summary in failures:
            print(f"- {path}: {length} 字｜{summary}")
        return 1

    print(f"文章引言检查通过：{checked} 条均不超过 {MAX_CHARS} 字。")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
