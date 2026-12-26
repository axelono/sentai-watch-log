"""python3 encode.py <folder of frames> [fps]: every trophy's frames become assets/base/trophies/<name>.webp (the first one, still) and .avif (all of them, moving)."""
import glob, os, re, sys
from PIL import Image
src, fps = sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else 16; out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/base/trophies'); os.makedirs(out, exist_ok=True)
for name in sorted({re.sub(r'-\d+\.png$', '', os.path.basename(f)) for f in glob.glob(src + '/*.png')}):
    frames = [Image.open(f).convert('RGBA') for f in sorted(glob.glob(f'{src}/{name}-*.png'))]
    frames[0].save(f'{out}/{name}.webp', quality=88, method=6, alpha_quality=95)
    if len(frames) > 1: frames[0].save(f'{out}/{name}.avif', save_all=True, append_images=frames[1:], duration=round(1000 / fps), quality=62, speed=4)
    print(name, len(frames), *(f"{e} {os.path.getsize(f'{out}/{name}.{e}') // 1024} KB" for e in ('webp', 'avif') if os.path.exists(f'{out}/{name}.{e}')))
