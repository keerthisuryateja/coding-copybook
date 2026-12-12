"""Run trusted offline AI/ML examples and verify their stored output."""
import contextlib
import io
import json
import os
import socket
from pathlib import Path
from unittest.mock import patch

os.environ.update(OMP_NUM_THREADS="1", OPENBLAS_NUM_THREADS="1", MKL_NUM_THREADS="1", LANGSMITH_TRACING="false", LANGCHAIN_TRACING_V2="false")
root = Path(__file__).resolve().parents[1] / 'src/problems/python/ai-ml'
ids = set()
count = 0
errors = []
for path in sorted(root.glob('*.json')):
    for p in json.loads(path.read_text(encoding='utf8')):
        assert p['id'] not in ids
        ids.add(p['id'])
        for method in [p, *p['alternatives']]:
            stream = io.StringIO()
            try:
                with patch.object(socket.socket, 'connect', side_effect=RuntimeError('External connection attempted')), contextlib.redirect_stdout(stream):
                    exec(compile(method['solution'], p['id'], 'exec'), {})
                assert stream.getvalue().strip() == p['output'], (stream.getvalue(), p['output'])
                count += 1
            except Exception as err:
                errors.append((p['id'], method['id'], repr(err)))
print(f'{count} solutions verified across {len(ids)} problems')
if errors:
    raise SystemExit(str(errors))
