"""Check the trusted Python solutions bundled with CodeCopy."""
import json
import subprocess
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "src/problems/python/blind-75"
ids = set()
count = 0
for path in sorted(root.glob("*.json")):
    for problem in json.loads(path.read_text(encoding="utf-8")):
        key = problem["id"]
        assert key not in ids, key
        ids.add(key)
        assert problem["alternatives"], key
        for method in [problem, *problem["alternatives"]]:
            result = subprocess.run(
                [sys.executable, "-I", "-c", method["solution"]],
                capture_output=True, text=True, timeout=5,
            )
            if result.returncode or result.stdout.strip() != problem["output"]:
                raise ValueError((key, method["id"], result.stdout, result.stderr))
            count += 1

assert len(ids) == 75
print(f"Verified {count} solutions for {len(ids)} problems.")
