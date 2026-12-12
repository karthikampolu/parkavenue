"""Make the WhatsApp / social preview pictures (1200x630) for each product.

Usage:  python tools/make-share-images.py
Reads product details from products.js and writes images/share/<key>.jpg.
Re-run after changing a product's name, size, price or photo.
"""
import json, os, re, subprocess
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "images", "share")
W, H = 1200, 630

# Read product data straight from products.js via Node so there is one source of truth.
data = json.loads(subprocess.check_output(
    ["node", "-e", "const m=require('./products.js');console.log(JSON.stringify(m.PERFUMES))"],
    cwd=ROOT, text=True))

FONTS = "C:/Windows/Fonts"
def font(names, size):
    for n in names:
        p = os.path.join(FONTS, n)
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()
serif = lambda s: font(["georgia.ttf", "times.ttf"], s)
sans = lambda s: font(["segoeui.ttf", "arial.ttf"], s)
sans_b = lambda s: font(["seguisb.ttf", "segoeuib.ttf", "arialbd.ttf"], s)

def hex_rgb(h):
    h = h.lstrip("#"); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

os.makedirs(OUT, exist_ok=True)
for p in data:
    mood = hex_rgb(p["mood"])
    bg = Image.new("RGB", (W, H), (11, 11, 14))
    # soft coloured glow behind the product
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    ImageDraw.Draw(glow).ellipse((90, 40, 610, 600), fill=tuple(int(c * 0.55) for c in mood))
    glow = glow.filter(ImageFilter.GaussianBlur(110))
    bg = Image.blend(bg, Image.eval(glow, lambda v: v), 0.6)
    d = ImageDraw.Draw(bg)

    # product photo
    prod = Image.open(os.path.join(ROOT, p["img"])).convert("RGBA")
    scale = 540 / prod.height
    prod = prod.resize((max(1, round(prod.width * scale)), 540), Image.LANCZOS)
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).ellipse((350 - prod.width // 2 - 20, 560, 350 + prod.width // 2 + 20, 600), fill=(0, 0, 0, 160))
    shadow = shadow.filter(ImageFilter.GaussianBlur(14))
    bg.paste(shadow, (0, 0), shadow)
    bg.paste(prod, (350 - prod.width // 2, 45), prod)

    # text
    gold, cream, muted = (201, 164, 92), (241, 234, 217), (163, 157, 144)
    x = 680
    d.text((x, 150), "PARK AVENUE", font=sans_b(26), fill=gold, spacing=0)
    name_font = serif(78 if len(p["name"]) <= 10 else 66)
    d.text((x, 195), p["name"], font=name_font, fill=cream)
    d.text((x, 300), p["size"], font=sans(30), fill=muted)
    d.line((x, 362, x + 90, 362), fill=gold, width=2)
    d.text((x, 385), "\u20b9" + str(p["price"]), font=sans_b(64), fill=(243, 217, 139))
    d.text((x, 480), "Order on WhatsApp", font=sans(26), fill=muted)

    path = os.path.join(OUT, p["key"] + ".jpg")
    bg.save(path, quality=88, optimize=True)
    print("wrote", os.path.relpath(path, ROOT))
