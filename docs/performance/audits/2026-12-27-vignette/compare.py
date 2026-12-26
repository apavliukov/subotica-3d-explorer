from pathlib import Path

import numpy as np
from PIL import Image

dest = Path(__file__).parent
for view in ('portal', 'roof', 'west', 'square', 'facade'):
    arrays = []
    for mode in ('separate', 'merged'):
        path = dest / f'{mode}-{view}.webp'
        if path.with_suffix('.png').exists():
            Image.open(path.with_suffix('.png')).convert('RGB').save(path, lossless=True)
        arrays.append(np.asarray(Image.open(path), dtype=int))
    diff = np.abs(arrays[0] - arrays[1]).max(axis=2)
    print(view, diff.shape, 'max', diff.max(), 'pixels > 2', (diff > 2).sum(),
          'pixels > 8', (diff > 8).sum(), 'peak y,x', np.unravel_index(diff.argmax(), diff.shape))
