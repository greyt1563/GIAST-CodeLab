"""Make the web copies of the official GIAST logo (see public/brand/README.md).

Usage:  python scripts/make-brand-assets.py public/brand/giast-logo-original.jpg public
Needs Pillow. Crops away only blank white border; never redraws or recolours.
"""
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFile, ImageFont

ImageFile.LOAD_TRUNCATED_IMAGES = True  # the supplied JPEG ends 2 bytes early; all pixels decode
src, pub = sys.argv[1], sys.argv[2]
rgb = Image.open(src).convert("RGB")
mask = ImageChops.difference(rgb, Image.new("RGB", rgb.size, "white")).convert("L").point(lambda v: 255 if v > 18 else 0)
x0, y0, x1, y1 = mask.getbbox()
full = rgb.crop((x0 - 5, y0 - 5, x1 + 5, y1 + 4))  # 4-5 px white margin kept
full.save(f"{pub}/brand/giast-logo.png", optimize=True)
full.save(f"{pub}/brand/giast-logo.webp", lossless=True)
full.resize((full.width * 2, full.height * 2), Image.LANCZOS).save(f"{pub}/brand/giast-logo@2x.png", optimize=True)
# Globe mark: the content left of the first blank column gap.
gx0, gy0, gx1, gy1 = mask.crop((0, 0, x0 + 50, rgb.height)).getbbox()
side = max(gx1 - gx0, gy1 - gy0) + 4
cx, cy = (gx0 + gx1) / 2, (gy0 + gy1) / 2
left, top = round(cx - side / 2), round(cy - side / 2)
globe = rgb.crop((left, top, left + side, top + side))
globe.save(f"{pub}/brand/giast-mark.png", optimize=True)
for s in (16, 32, 48):
    globe.resize((s, s), Image.LANCZOS).save(f"{pub}/favicon-{s}.png", optimize=True)
globe.resize((180, 180), Image.LANCZOS).save(f"{pub}/apple-touch-icon.png", optimize=True)
for s in (192, 512):
    globe.resize((s, s), Image.LANCZOS).save(f"{pub}/brand/icon-{s}.png", optimize=True)
globe.save(f"{pub}/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
og = Image.new("RGB", (1200, 630), "white")
big = full.resize((full.width * 3, full.height * 3), Image.LANCZOS)
og.paste(big, ((1200 - big.width) // 2, 150))
d = ImageDraw.Draw(og)
try:
    f1 = ImageFont.truetype("segoeuib.ttf", 64)
    f2 = ImageFont.truetype("segoeui.ttf", 32)
except OSError:
    f1 = f2 = ImageFont.load_default()
for text, font, y, col in (("GIAST CodeLab", f1, 390, (29, 36, 51)), ("Scratch and Python coding practice, right in the browser", f2, 480, (74, 84, 104))):
    d.text(((1200 - d.textlength(text, font=font)) / 2, y), text, font=font, fill=col)
og.save(f"{pub}/brand/og-image.png", optimize=True)
print("logo", full.size, "mark", globe.size)
