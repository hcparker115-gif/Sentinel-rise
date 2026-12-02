# Compare original vs port screenshots: python3 diff.py <orig_dir> <port_dir> [names...]
import sys
from PIL import Image, ImageChops, ImageStat

orig, port = sys.argv[1], sys.argv[2]
names = sys.argv[3:] or ["plan_overview", "plan_close", "plan_far", "battle_mid", "battle_end", "battle_detail"]
worst = 0.0
for n in names:
    a = Image.open(f"{orig}/{n}.png").convert("RGB")
    b = Image.open(f"{port}/{n}.png").convert("RGB")
    d = ImageChops.difference(a, b)
    mean = sum(ImageStat.Stat(d).mean) / 3
    big = sum(1 for p in d.convert("L").get_flattened_data() if p > 24) / (a.width * a.height)
    worst = max(worst, mean)
    print(f"{n:15s} mean abs diff/channel {mean:5.2f}  pixels off by >24: {100 * big:5.2f}%")
sys.exit(0 if worst < 2 else 1)
