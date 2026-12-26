import gzip
import json
from pathlib import Path
from benchmark_report import route_metrics

dest = Path(__file__).parent
print('# Golden hour by leg\n')
print('Times in ms. Fixed scale 1. All GPU samples present.\n')
for mode in ('control', 'split'):
    with gzip.open(dest / (mode + '.json.gz'), 'rt') as stream:
        profile = json.load(stream)
    assert len(profile['runs']) == 2
    assert 'UHD Graphics 620' in profile['environment']['gpu']
    for phase, run in zip(('first', 'warm'), profile['runs']):
        assert run['lens'] and not run['gtao']
        metrics, duration = route_metrics(profile['environment'], run, 'fixed', 'window', 'classic-v1', 'golden')
        print(f"## {mode} / {phase} ({duration/1000:.2f} s)\n")
        rows = run['rows']
        def time_mean(column):
            i = run['columns'].index(column)
            intervals = [row[1] for row in rows[1:]]
            return sum(row[i] * dt for row, dt in zip(rows, intervals)) / sum(intervals)
        print(f"Time-weighted mean using each frame until the next sample: "
              f"{time_mean('calls'):.2f} calls, {time_mean('triangles'):,.0f} triangles.\n")
        print('| Leg | FPS / floor | p95 / p99 / max | >35 / >100 | CPU mean / p95 | GPU mean / p95 | Peak calls / triangles |')
        print('| --- '*7+'|')
        for name, m in metrics.items():
            assert not m['missingGpu']
            print(('| {name} | {fps:.2f} / {floor} | {p95} / {p99} / {max} | {over35} / {stalls} | {cpuMean:.2f} / {cpuP95:.2f} | {gpuMean:.2f} / {gpuP95:.2f} | {calls} / {triangles} |').format(name=name, **m))
        if (mode, phase) != ("split", "warm"):
            print()
