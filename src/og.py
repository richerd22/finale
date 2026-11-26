"""OG image + touch icon for The Finale: one multicolor shell bursting over a night sky, drawn in code. No brand marks."""
import math, os, random, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont
H = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get("FINALE_OUT", "/home/claude/finale")
T = lambda n, s: ImageFont.truetype(f"{H}/ttf/{n}.ttf", s)
W, Hh = 1200, 630
BG, INK, GOLD, RED, MUTED = (7, 8, 21), (243, 236, 220), (255, 194, 58), (200, 16, 46), (154, 150, 168)
COLS = [(255, 45, 58), (255, 210, 58), (61, 255, 110), (58, 123, 255), (176, 77, 255), (255, 138, 28)]
random.seed(13)


def burst(size, c, r, n, w, cols=COLS):
    layer = Image.new("RGB", size, (0, 0, 0))
    d = ImageDraw.Draw(layer)
    cx, cy = c
    for i in range(n):
        a = i / n * math.tau + random.uniform(-.04, .04)
        col = cols[i % len(cols)]
        L = r * random.uniform(.78, 1)
        for k in range(10):
            t0, t1 = k / 10, (k + .6) / 10
            fall = (t1 ** 2) * r * .12
            d.line([(cx + math.cos(a) * L * t0, cy + math.sin(a) * L * t0 + (t0 ** 2) * r * .12),
                    (cx + math.cos(a) * L * t1, cy + math.sin(a) * L * t1 + fall)], fill=tuple(int(v * (.35 + .65 * t1)) for v in col), width=w)
    return layer


im = Image.new("RGB", (W, Hh), BG)
d = ImageDraw.Draw(im)
for _ in range(90):
    x, y = random.randint(0, W), random.randint(0, Hh)
    v = random.randint(70, 170)
    d.point((x, y), fill=(v, v, v))
b = burst((W, Hh), (870, 270), 230, 44, 3)
im = ImageChops.add(im, Image.eval(b.filter(ImageFilter.GaussianBlur(10)), lambda v: int(v * .7)))
im = ImageChops.add(im, b)
d = ImageDraw.Draw(im)
d.line([(870, Hh), (870, 300)], fill=(90, 80, 70), width=2)
fade = Image.new("L", (W, Hh), 0)
fd = ImageDraw.Draw(fade)
for x in range(W):
    fd.line([(x, 0), (x, Hh)], fill=int(230 * max(0, 1 - x / 600) ** 1.4))
im = Image.composite(Image.new("RGB", (W, Hh), BG), im, fade)
d = ImageDraw.Draw(im)
n_src = sys.argv[1] if len(sys.argv) > 1 else ""
d.text((60, 80), "COLD.FYI DEEP DIVE NO. 13", font=T("ibm-plex-mono-latin-600-normal", 20), fill=MUTED)
d.text((56, 112), "THE", font=T("anton-latin-400-normal", 128), fill=INK)
d.text((56, 250), "FINALE", font=T("anton-latin-400-normal", 128), fill=GOLD)
d.text((60, 440), "How fireworks and pyro work: the color", font=T("source-serif-4-latin-400-italic", 30), fill=INK)
d.text((60, 480), "chemistry, the shows, the stage and the law.", font=T("source-serif-4-latin-400-italic", 30), fill=INK)
d.text((60, 556), "FINALE.COLD.FYI" + (f"  ·  {n_src} SOURCES" if n_src else ""), font=T("ibm-plex-mono-latin-600-normal", 20), fill=MUTED)
d.rectangle([0, Hh - 5, W, Hh], fill=RED)
im.save(f"{OUT}/og.png", optimize=True)
ic = Image.new("RGB", (180, 180), BG)
bi = burst((180, 180), (90, 84), 70, 16, 4)
ic = ImageChops.add(ic, Image.eval(bi.filter(ImageFilter.GaussianBlur(4)), lambda v: int(v * .6)))
ic = ImageChops.add(ic, bi)
ImageDraw.Draw(ic).ellipse([84, 78, 96, 90], fill=(255, 246, 224))
ic.save(f"{OUT}/apple-touch-icon.png")
print("og ok")
