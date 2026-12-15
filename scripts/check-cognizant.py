import json
import subprocess
import sys
from pathlib import Path

path = Path(__file__).resolve().parents[1] / 'src/problems/python/90-cognizant.json'
problems = json.loads(path.read_text(encoding='utf-8'))
for p in problems:
    result = subprocess.run([sys.executable, '-c', p['solution']], input=p['input']+'\n', text=True, capture_output=True, timeout=5, check=True)
    assert result.stdout.rstrip('\n') == p['output'], (p['id'], result.stdout, p['output'])
print(f'{len(problems)} Cognizant Python samples passed')
