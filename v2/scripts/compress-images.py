"""Shrinks coloring images in public/images: grayscale, max 1000px (1500px tall for full-page portraits), optimized PNG.

    python3 v2/scripts/compress-images.py [files...]   (no args = every image over 400 KB)
"""
import sys, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'images')
files = sys.argv[1:] or [os.path.relpath(os.path.join(d, f), ROOT)
                         for d, _, fs in os.walk(ROOT) for f in fs
                         if f.endswith('.png') and os.path.getsize(os.path.join(d, f)) > 400_000]
before = after = 0
for rel in files:
    path = os.path.join(ROOT, rel)
    before += os.path.getsize(path)
    im = Image.open(path).convert('L')
    # full-page pictures (portrait) keep more pixels so they print crisply
    im.thumbnail((1000, 1500) if im.height > im.width else (1000, 1000), Image.LANCZOS)
    # Push near-white to white and near-black to black for crisp printing
    im = im.point(lambda v: 255 if v > 235 else (0 if v < 40 else v))
    im.save(path, optimize=True)
    after += os.path.getsize(path)
print(f'{len(files)} images: {before/1e6:.1f} MB -> {after/1e6:.1f} MB')
