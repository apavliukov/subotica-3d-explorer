import gzip
import json
from pathlib import Path
from statistics import mean
from benchmark_report import route_metrics

dest = Path(__file__).parent
print('# Golden hour by leg\n')
print('All times in ms. Pass columns show GPU means for complete samples. A dash indicates a bypassed pass.\n')
for mode in ('passes', 'off'):
    with gzip.open(dest / (mode + '.json.gz'), 'rt') as stream:
        profile = json.load(stream)
    assert len(profile['runs']) == 2
    assert 'UHD Graphics 620' in profile['environment']['gpu']
    for phase, run in zip(('first', 'warm'), profile['runs']):
        assert run['lens'] == (mode == 'passes') and not run['gtao']
        metrics, duration = route_metrics(profile['environment'], run, 'fixed', 'window', 'classic-v1', 'golden')
        print(f"## {mode} / {phase} ({duration/1000:.2f} s)\n")
        print('| Leg | FPS / floor | p95 / p99 / max | >35 / >100 | CPU mean / p95 | GPU mean / p95 | Missing GPU | Scene | Bloom | Vignette | SMAA | Output | Peak calls / triangles |')
        print('| --- '*13+'|')
        for stage, (name, m) in enumerate(metrics.items()):
            rows = [dict(zip(run['columns'], row, strict=True)) for row in run['rows']]
            parts = [r['passes'] for r in rows if (r['stage'] == stage or name == 'Entire route') and r['gpu'] is not None]
            assert all(len(p) == (5 if run['lens'] else 1) for p in parts)
            values = [f'{mean(col):.3f}' for col in zip(*parts, strict=True)]
            values += ['–'] * (5 - len(values))
            print(('| {name} | {fps:.2f} / {floor} | {p95} / {p99} / {max} | {over35} / {stalls} | {cpuMean:.2f} / {cpuP95:.2f} | {gpuMean:.2f} / {gpuP95:.2f} | {missingGpu} | {parts} | {calls} / {triangles} |').format(name=name, parts=' | '.join(values), **m))
        print()
