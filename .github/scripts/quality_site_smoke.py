"""Portable site-build smoke test used by the cross-platform quality workflow."""
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
SITE = ROOT / "site"
INJECT = ROOT / ".github" / "scripts" / "inject_site.py"

with tempfile.TemporaryDirectory() as td:
    build = Path(td) / "site"
    shutil.copytree(SITE, build)
    subprocess.run([sys.executable, str(INJECT), str(build)], check=True, cwd=ROOT)
    content = (build / "content.js").read_text(encoding="utf-8")
    if not re.search(r'C\.version="[0-9]+\.[0-9]+\.[0-9]+"', content):
        raise SystemExit("版本注入断言失败")
print("site smoke ok")
