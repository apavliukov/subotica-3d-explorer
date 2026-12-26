from pathlib import Path

import numpy as np
from PIL import Image

dest = Path(__file__).parent
for view in ('far', 'in', 'near', 'out', 'back', 'park', 'refresh', 'map', 'orbit', 'glide'):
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
    park, refreshed = [np.asarray(Image.open(dest / f'{mode}-{view}.webp'), dtype=int)
                       for view in ('park', 'refresh')]
    diff = np.abs(park - refreshed).max(axis=2)
    print(mode, 'shadow refresh', 'max', diff.max(), 'pixels > 2', (diff > 2).sum(),
          'pixels > 8', (diff > 8).sum())
    for a, b in [('in','out'), ('far','back')]:
        first, last = [np.asarray(Image.open(dest / f'{mode}-{view}.webp'), dtype=int)
                       for view in (a,b)]
        diff = np.abs(first-last).max(axis=2)
        print(mode, a, b, 'max',diff.max(), 'pixels > 8', (diff > 8).sum())
