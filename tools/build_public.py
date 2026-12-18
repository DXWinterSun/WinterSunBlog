#!/usr/bin/env python3
"""Build the standalone quiz from the same source as the blog. No outbound links."""
from pathlib import Path
import subprocess
import tempfile

def main():
    root = Path(__file__).resolve().parents[1]
    source = root / "tools" / "quiz-gen"
    with tempfile.TemporaryDirectory() as directory:
        temp = Path(directory)
        for mode in ("blog", "public"):
            subprocess.run(["node", str(source / "build.js"), mode, str(temp / (mode + ".html"))], cwd=source, check=True)
        if (temp / "blog.html").read_bytes() != (root / "sam/quiz/index.html").read_bytes():
            raise SystemExit("Rebuild the blog quiz from the same source before releasing it.")
        html = (temp / "public.html").read_text(encoding="utf-8")
        if any(x in html.lower() for x in ("wintersunblog", "github.io", "dxwintersun", "/series/")):
            raise SystemExit("Blog link found in isolated edition")
        out = root / "public"
        out.mkdir(exist_ok=True)
        # Wrangler uploads every file under public. Reject unrelated assets.
        allowed = {"index.html", "images/heading-normal.png", "images/favicon-180.png", "favicon.ico",
                   "js/lib/react-18.3.1.production.min.js", "js/lib/react-dom-18.3.1.production.min.js",
                   "js/lib/babel-standalone-7.24.7.min.js"}
        unexpected = [f for f in out.rglob("*") if f.is_symlink() or (f.is_file() and f.relative_to(out).as_posix() not in allowed)]
        if unexpected:
            raise SystemExit("Unexpected files under public. Review the output directory before distributing it.")
        (out / "index.html").write_text(html, encoding="utf-8")

if __name__ == "__main__":
    main()
