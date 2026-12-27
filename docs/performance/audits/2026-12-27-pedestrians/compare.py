"""Archive changed regions at native resolution. Requires Pillow."""
from PIL import Image, ImageChops

control = Image.open("control0.png").convert("RGB")
assert control.size == (1201, 650)
sheet = Image.new("RGB", (700, 8 * 300))
for i in range(8):
    frame = Image.open(f"turn{i}.png").convert("RGB")
    diff = ImageChops.difference(control, frame)
    x, y, right, bottom = diff.getbbox()
    assert 230 <= x < right <= 930 and 200 <= y < bottom <= 500
    print(i, x, y, right, bottom)
    sheet.paste(frame.crop((230, 200, 930, 500)), (0, i * 300))
    if i <= 4:
        # Interior of the nearest planted sole.
        shoe = (410, 477, 445, 481)
        assert not ImageChops.difference(
            frame.crop(shoe), Image.open("turn0.png").convert("RGB").crop(shoe)
        ).getbbox()
        assert diff.crop(shoe).getbbox()
sheet.save("phases.png")
