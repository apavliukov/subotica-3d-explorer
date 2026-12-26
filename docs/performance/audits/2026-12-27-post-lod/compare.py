from pathlib import Path

import numpy as np
from PIL import Image

dest = Path(__file__).parent
for view in ('new', 'blue', 'oblique', 'west', 'refresh'):
    arrays = []
    for mode in ('control', 'lod'):
        path = dest / f'{mode}-{view}.webp'
        if path.with_suffix('.png').exists():
            Image.open(path.with_suffix('.png')).convert('RGB').save(path, lossless=True)
        arrays.append(np.asarray(Image.open(path), dtype=int))
    diff = np.abs(arrays[0] - arrays[1]).max(axis=2)
    print(view, diff.shape, 'max', diff.max(), 'pixels > 2', (diff > 2).sum(),
          'pixels > 8', (diff > 8).sum(), 'peak y,x', np.unravel_index(diff.argmax(), diff.shape))

for mode in ('control', 'lod'):
    west, refreshed = [np.asarray(Image.open(dest / f'{mode}-{view}.webp'), dtype=int)
                       for view in ('west', 'refresh')]
    diff = np.abs(west - refreshed).max(axis=2)
    print(mode, 'shadow refresh', 'max', diff.max(), 'pixels > 2', (diff > 2).sum(),
          'pixels > 8', (diff > 8).sum())
