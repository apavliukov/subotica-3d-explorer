from pathlib import Path

import numpy as np
from PIL import Image

dest = Path(__file__).parent
views = [*range(15), 'map', 'orbit', 'glide', 'return']
if (dest / 'control-repeat.webp').exists():
    views.append('repeat')
for view in views:
    arrays = []
    for mode in ('control', 'split'):
        path = dest / f'{mode}-{view}.webp'
        if path.with_suffix('.png').exists():
            Image.open(path.with_suffix('.png')).convert('RGB').save(path, lossless=True)
        arrays.append(np.asarray(Image.open(path), dtype=int))
    diff = np.abs(arrays[0] - arrays[1]).max(axis=2)
    print(view, diff.shape, 'max', diff.max(), 'pixels > 2', (diff > 2).sum(),
          'pixels > 8', (diff > 8).sum(), 'peak y,x', np.unravel_index(diff.argmax(), diff.shape))
