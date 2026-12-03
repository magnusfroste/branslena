#!/usr/bin/env python3
"""Ikoner för Bränslena: en låga på bränd orange botten. Kör: python3 gor_ikon.py"""
import os
from PIL import Image, ImageDraw

BG = (194, 94, 46)
PAPER = (251, 247, 239)
GUL = (242, 193, 78)
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "public")


def laga(d, cx, cy, s, fyll, inre=None):
    """Ritar en låga: spets upptill, rundad nertill."""
    d.polygon([
        (cx, cy - s * 0.55),
        (cx + s * 0.30, cy - s * 0.05),
        (cx + s * 0.22, cy + s * 0.28),
        (cx, cy + s * 0.38),
        (cx - s * 0.22, cy + s * 0.28),
        (cx - s * 0.30, cy - s * 0.05),
    ], fill=fyll)
    if inre:
        d.polygon([
            (cx, cy - s * 0.22),
            (cx + s * 0.14, cy + s * 0.02),
            (cx + s * 0.10, cy + s * 0.20),
            (cx, cy + s * 0.25),
            (cx - s * 0.10, cy + s * 0.20),
            (cx - s * 0.14, cy + s * 0.02),
        ], fill=inre)


def draw(size, maskable=False):
    S = size * 4
    im = Image.new("RGB", (S, S), BG)
    d = ImageDraw.Draw(im)
    cx, cy = S // 2, int(S * 0.54)
    laga(d, cx, cy, S * 0.62, PAPER, GUL)
    d.rounded_rectangle([cx - S * 0.22, cy + S * 0.30, cx + S * 0.22, cy + S * 0.40],
                        radius=int(S * 0.03), fill=(59, 59, 59))
    if not maskable:
        rq = int(S * 0.055)
        d.ellipse([S * .80 - rq, S * .20 - rq, S * .80 + rq, S * .20 + rq], fill=PAPER)
    return im.resize((size, size), Image.LANCZOS)


def main():
    draw(48).save(os.path.join(PUB, "favicon-48.png"))
    draw(192).save(os.path.join(PUB, "icon-192.png"))
    draw(512).save(os.path.join(PUB, "icon-512.png"))
    draw(180).save(os.path.join(PUB, "apple-touch-icon.png"))
    m = draw(512, maskable=True)
    full = Image.new("RGB", (512, 512), BG)
    inner = m.resize((int(512 * 0.8), int(512 * 0.8)), Image.LANCZOS)
    full.paste(inner, (51, 51))
    full.save(os.path.join(PUB, "icon-maskable-512.png"))
    print("ikoner klara")


main()
