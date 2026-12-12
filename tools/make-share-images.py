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
    price_txt = "\u20b9" + str(p["price"]); pf = sans_b(64)
    d.text((x, 385), price_txt, font=pf, fill=(243, 217, 139))
    if p.get("mrp", 0) > p["price"]:
        mx = x + d.textlength(price_txt, font=pf) + 22
        mrp_txt = "\u20b9" + str(p["mrp"]); mf = sans(32)
        d.text((mx, 412), mrp_txt, font=mf, fill=muted)
        mw = d.textlength(mrp_txt, font=mf)
        d.line((mx - 2, 433, mx + mw + 2, 433), fill=(224, 103, 90), width=3)
        off = f"{round((1 - p['price'] / p['mrp']) * 100)}% OFF"; of = sans_b(22)
        ox = mx + mw + 18
        d.rectangle((ox, 412, ox + d.textlength(off, font=of) + 20, 448), outline=(224, 103, 90), width=2, fill=(52, 24, 22))
        d.text((ox + 10, 415), off, font=of, fill=(255, 179, 168))
    d.text((x, 480), "Order on WhatsApp", font=sans(26), fill=muted)

    path = os.path.join(OUT, p["key"] + ".jpg")
    bg.save(path, quality=88, optimize=True)
    print("wrote", os.path.relpath(path, ROOT))

# ---------- Home page preview: the whole range in one picture ----------
bg = Image.new("RGB", (W, H), (11, 11, 14))
glow = Image.new("RGB", (W, H), (0, 0, 0))
ImageDraw.Draw(glow).ellipse((150, 230, 1050, 760), fill=(110, 86, 40))
bg = Image.blend(bg, glow.filter(ImageFilter.GaussianBlur(120)), 0.55)
d = ImageDraw.Draw(bg)
gold, cream, muted = (201, 164, 92), (241, 234, 217), (163, 157, 144)

def centered(text, f, y, fill, spacing=0):
    if spacing:
        widths = [d.textlength(ch, font=f) for ch in text]
        total = sum(widths) + spacing * (len(text) - 1); x = (W - total) / 2
        for ch, w in zip(text, widths):
            d.text((x, y), ch, font=f, fill=fill); x += w + spacing
    else:
        d.text(((W - d.textlength(text, font=f)) / 2, y), text, font=f, fill=fill)

centered("PARK AVENUE", serif(64), 34, cream, spacing=10)
centered("UP TO 29% OFF MRP  ·  ORDER ON WHATSAPP", sans(22), 118, gold)

slot_w = W // len(data); prod_h = 330; top = 168
for i, p in enumerate(data):
    cx = slot_w * i + slot_w // 2
    prod = Image.open(os.path.join(ROOT, p["img"])).convert("RGBA")
    s = prod_h / prod.height
    prod = prod.resize((max(1, round(prod.width * s)), prod_h), Image.LANCZOS)
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse((cx - prod.width // 2 - 10, top + prod_h - 14, cx + prod.width // 2 + 10, top + prod_h + 14), fill=(0, 0, 0, 170))
    sh = sh.filter(ImageFilter.GaussianBlur(10)); bg.paste(sh, (0, 0), sh)
    bg.paste(prod, (cx - prod.width // 2, top), prod)
    nf = serif(32)
    d.text((cx - d.textlength(p["name"], font=nf) / 2, top + prod_h + 22), p["name"], font=nf, fill=cream)
    price = "\u20b9" + str(p["price"]); pf = sans_b(28)
    mrp = "\u20b9" + str(p.get("mrp", p["price"])); mf = sans(22)
    pw, mw, gap = d.textlength(price, font=pf), d.textlength(mrp, font=mf), 12
    sx = cx - (pw + gap + mw) / 2; y = top + prod_h + 66
    d.text((sx, y), price, font=pf, fill=(243, 217, 139))
    d.text((sx + pw + gap, y + 6), mrp, font=mf, fill=muted)
    d.line((sx + pw + gap - 2, y + 21, sx + pw + gap + mw + 2, y + 21), fill=(224, 103, 90), width=2)

path = os.path.join(OUT, "home.jpg")
bg.save(path, quality=88, optimize=True)
print("wrote", os.path.relpath(path, ROOT))
