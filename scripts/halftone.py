#!/usr/bin/env python3
"""Transforme une image (fichier local ou URL d'une image libre de droits) en visuel aux couleurs
de la marque, pour les gabarits avec `image`. Trois styles :

  dots     trame de points d'imprimerie (par défaut)
  dither   grain fin façon journal / gravure (diffusion d'erreur)
  duotone  photo continue en deux tons encre/crème (le plus détaillé)

    python scripts/halftone.py source.jpg sortie.png --w 1080 --h 560 --style dots --cell 5 --focus 0.45 0.3 --zoom 1.4
"""
from __future__ import annotations
import argparse, io, math, urllib.request
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageOps


def _load(src: str) -> Image.Image:
    if src.startswith(("http://", "https://")):
        with urllib.request.urlopen(src, timeout=30) as r:
            return Image.open(io.BytesIO(r.read()))
    return Image.open(src)


def _hex(c: str) -> tuple[int, int, int]:
    c = c.lstrip("#")
    return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))


def _frame(img: Image.Image, w: int, h: int, focus=(0.5, 0.5), zoom: float = 1.0) -> Image.Image:
    """Recadre au format w:h autour du point `focus` (0-1, 0-1), avec un zoom optionnel (>1 = plus serré)."""
    iw, ih = img.size
    ratio = w / h
    cw, ch = (iw, iw / ratio) if iw / ih < ratio else (ih * ratio, ih)
    cw, ch = cw / max(zoom, 1.0), ch / max(zoom, 1.0)
    cx, cy = focus[0] * iw, focus[1] * ih
    x0 = min(max(cx - cw / 2, 0), iw - cw)
    y0 = min(max(cy - ch / 2, 0), ih - ch)
    return img.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((w, h), Image.LANCZOS)


def make_halftone(src: str, out: str | Path, w: int, h: int, fg: str, bg: str,
                  cell: int = 6, gamma: float = 1.0, invert: bool = False, channel: str = "L",
                  style: str = "dots", focus=(0.5, 0.5), zoom: float = 1.0, sharpen: bool = True) -> Path:
    """channel : "L" (luminance) ou "R"/"G"/"B" pour séparer des zones de même luminosité
    (ex. "B" : un ciel bleu devient clair, des pierres orangées deviennent sombres)."""
    base = _load(src).convert("RGB")
    base = base.getchannel(channel) if channel in ("R", "G", "B") else base.convert("L")
    img = _frame(base, w, h, tuple(focus), zoom)
    img = ImageOps.autocontrast(img, cutoff=1)
    if sharpen:  # garde les contours nets avant la trame
        img = img.filter(ImageFilter.UnsharpMask(radius=2, percent=120, threshold=2))
    if gamma != 1.0:
        img = img.point(lambda v: int(255 * (v / 255) ** gamma))
    if invert:  # fond sombre : les zones claires deviennent des points/grains clairs
        img = ImageOps.invert(img)
    fgc, bgc = _hex(fg), _hex(bg)

    if style == "duotone":
        canvas = ImageOps.colorize(img, black=fgc, white=bgc)
    elif style == "dither":
        g = max(1, cell // 3)                      # taille du grain en px
        small = img.resize((w // g, h // g), Image.LANCZOS).convert("1")   # Floyd-Steinberg
        small = small.resize((w, h), Image.NEAREST).convert("L")
        canvas = ImageOps.colorize(small, black=fgc, white=bgc)
    else:  # dots
        img = img.filter(ImageFilter.GaussianBlur(cell / 6))
        scale = 3  # sur-échantillonnage pour des points nets
        canvas = Image.new("RGB", (w * scale, h * scale), bgc)
        d = ImageDraw.Draw(canvas)
        px = img.load()
        rmax = cell * 0.62
        for yi, y in enumerate(range(0, h, cell)):
            off = (cell / 2) if yi % 2 else 0  # grille décalée façon trame d'imprimerie
            for x in range(0, w + cell, cell):
                cx, cy = x + off, y + cell / 2
                v = px[min(int(cx), w - 1), min(int(cy), h - 1)] / 255
                r = rmax * math.sqrt(max(0.0, 1 - v))
                if r > 0.3:
                    d.ellipse([(cx - r) * scale, (cy - r) * scale, (cx + r) * scale, (cy + r) * scale], fill=fgc)
        canvas = canvas.resize((w, h), Image.LANCZOS)
    out = Path(out); out.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out)
    return out


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("src"); a.add_argument("out")
    a.add_argument("--w", type=int, default=1080); a.add_argument("--h", type=int, default=560)
    a.add_argument("--fg", default="#151515"); a.add_argument("--bg", default="#F3EEE3")
    a.add_argument("--cell", type=int, default=6); a.add_argument("--invert", action="store_true")
    a.add_argument("--channel", default="L", choices=["L", "R", "G", "B"])
    a.add_argument("--style", default="dots", choices=["dots", "dither", "duotone"])
    a.add_argument("--focus", type=float, nargs=2, default=[0.5, 0.5]); a.add_argument("--zoom", type=float, default=1.0)
    o = a.parse_args()
    print(make_halftone(o.src, o.out, o.w, o.h, o.fg, o.bg, o.cell, invert=o.invert, channel=o.channel,
                        style=o.style, focus=o.focus, zoom=o.zoom))
