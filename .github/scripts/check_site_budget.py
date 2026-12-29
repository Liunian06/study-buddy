"""Check the static site performance budget and required entry files."""
from pathlib import Path
import sys

root = Path(sys.argv[1] if len(sys.argv) > 1 else "site")
limits = {
    "common.css": 32_000,
    "common.js": 36_000,
    "content.js": 20_000,
    "index.html": 8_000,
}
required = ["index.html", "common.css", "common.js", "common2.css", "content.js"]
errors = []
for name in required:
    path = root / name
    if not path.is_file():
        errors.append(f"missing {name}")
for name, limit in limits.items():
    path = root / name
    if path.is_file() and path.stat().st_size > limit:
        errors.append(f"{name} is {path.stat().st_size} bytes, limit is {limit}")
core_total = sum((root / name).stat().st_size for name in limits if (root / name).is_file())
if core_total > 92_000:
    errors.append(f"core site assets total {core_total} bytes, limit is 92000")
index = (root / "index.html").read_text(encoding="utf-8") if (root / "index.html").is_file() else ""
for marker in ("content.js", "common.js", "common.css", "meta name=\"viewport\""):
    if marker not in index:
        errors.append(f"index.html missing {marker}")
if errors:
    print("\n".join(errors), file=sys.stderr)
    raise SystemExit(1)
print(f"site budget ok: {core_total} core bytes")
