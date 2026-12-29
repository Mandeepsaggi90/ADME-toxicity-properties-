"""Import saved accuracy rows without guessing the identity of repeated runs."""
import sys, csv, re, json
from pathlib import Path
out = {}
for file in sorted(Path(sys.argv[1]).rglob('*results.csv')):
    m = re.fullmatch(r'(carc|dili|hia)_(sv|qasm|qasmnoise)_(2|4|8|16|24)comp_results.csv',file.name)
    if not m:
        continue
    task, backend, size = m.groups()
    with file.open(encoding='utf-8-sig') as f:
        rows = list(csv.reader(f))
    if rows[0][0]=='Acc':
        rows = rows[1:]
    vals = [float(r[0]) for r in rows]
    assert all(0 <= a <= 1 and abs(a+float(r[1])-1)<1e-5 for a,r in zip(vals,rows))
    out.setdefault(task.upper(),{}).setdefault(backend,{})[size] = vals
path = Path(__file__).resolve().parent.parent/'archive.js'
path.write_text('const savedRuns = '+json.dumps(out)+';\n')

