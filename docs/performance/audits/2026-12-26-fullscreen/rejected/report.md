# Inconclusive benchmark

```
Traceback (most recent call last):
  File "/home/sites/personal/subotica-3d-explorer/scripts/performance/benchmark.py", line 202, in <module>
    raise SystemExit(run(directory))
                     ~~~^^^^^^^^^^^
  File "/home/sites/personal/subotica-3d-explorer/scripts/performance/benchmark.py", line 194, in run
    return report(dest)
  File "/home/sites/personal/subotica-3d-explorer/scripts/performance/benchmark_report.py", line 225, in report
    pair.append(sections(profile, mode, screen, route))
                ~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/sites/personal/subotica-3d-explorer/scripts/performance/benchmark_report.py", line 136, in sections
    check_fullscreen(profile["environment"], run, rows)
    ~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "/home/sites/personal/subotica-3d-explorer/scripts/performance/benchmark_report.py", line 104, in check_fullscreen
    raise ValueError(f"Fullscreen viewport {run.get('viewport')} != screen {screen}")
ValueError: Fullscreen viewport [1918, 972] != screen [1920, 1080]

```
