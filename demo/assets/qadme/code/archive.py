"""Import saved accuracy rows without guessing the identity of repeated runs."""
import sys, csv, re, json
from pathlib import Path
out = {}
curves = {}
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
    companion = file.with_name(f'{task}_{size}comp_{backend}_mftpr.csv')
    if not companion.exists():
        continue
    with companion.open(encoding='utf-8-sig') as source:
        records = list(csv.DictReader(source))
    assert len(records) == 5, companion
    series = []
    for r in records:
        x, y = [list(map(float, r[key].strip('[]').split())) for key in ('fpr','tpr')]
        assert len(x) == len(y) and sorted(x) == x and sorted(y) == y
        area = sum((b-a)*(c+d)/2 for a,b,c,d in zip(x,x[1:],y,y[1:]))
        assert abs(area-float(r['mauc'])) < 1e-4, companion
        series.append(dict(auc=float(r['mauc']), points=list(zip(x,y))))
    curves[f'{task.upper()}-{backend}-{size}'] = series
path = Path(__file__).resolve().parent.parent/'archive.js'
path.write_text('const savedRuns = '+json.dumps(out)+';\nconst savedROC = '+
                json.dumps(curves,separators=(',',':'),allow_nan=False)+';\n')

