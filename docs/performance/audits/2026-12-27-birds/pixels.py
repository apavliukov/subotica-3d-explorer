from PIL import Image
import numpy as np


def read(name):
    with Image.open(name + ".png") as image:
        assert image.size == (1201, 650)
        return np.asarray(image.convert("RGB"), dtype=int)


for view in ("theatre", "sky"):
    reference = read(view + "-control")
    for step in range(4):
        delta = abs(read(f"{view}-{step}") - reference).max(axis=2)
        y, x = np.nonzero(delta)
        points = set(zip(*np.nonzero(delta >= 16)))
        areas = []
        while points:
            stack = [points.pop()]
            area = 0
            while stack:
                row, col = stack.pop()
                area += 1
                for i in range(row - 1, row + 2):
                    for j in range(col - 1, col + 2):
                        if (i, j) in points:
                            points.remove((i, j))
                            stack.append((i, j))
            areas.append(area)
        print(view, step, x.min(), y.min(), x.max(), y.max(), len(x),
              delta.max(), sum(areas), len(areas), *sorted(areas))
