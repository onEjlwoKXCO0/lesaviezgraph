#!/usr/bin/env python3
"""Transforme un carrousel rendu (output/<id>/slide-*.jpg) en Reel vertical 1080x1920 (MP4, sans musique).

Usage :
    python scripts/reel.py 001                      # -> output/001/reel-boucle.mp4 + reel-revelation.mp4
    python scripts/reel.py 001 --format complet     # toutes les slides (sauf sources) -> reel-complet.mp4

Formats testés au lancement (on garde celui qui est le plus regardé jusqu'au bout) :
    boucle      l'accroche seule, 6 s, qui tourne en boucle pendant la lecture
    revelation  accroche › chiffre clé › partage, ≈ 8 s
Le champ optionnel "reel": {"reveal": 3} d'un post force la slide « révélation » (numéro 1-based).

Pourquoi : Reels et TikTok poussent la vidéo plus loin que les carrousels. On ajoute la musique
tendance directement dans l'app au moment de publier (l'API ne permet pas les sons sous licence).
Dépendances (gratuites) : ffmpeg, Pillow.
"""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
BRAND = json.loads((ROOT / "design/brand.json").read_text(encoding="utf-8"))
C = BRAND["colors"]
W, H = 1080, 1920
FONT = ROOT / "assets/fonts"


def frame(slide: Path, out: Path, motto: str) -> None:
    """Pose la slide 4:5 au centre d'un fond 9:16 de la même couleur, signature en haut, devise en bas."""
    im = Image.open(slide).convert("RGB").resize((1080, 1350))
    bg = Image.new("RGB", (W, H), im.getpixel((6, 6)))
    y = (H - 1350) // 2 + 30
    bg.paste(im, (0, y))
    d = ImageDraw.Draw(bg)
    try:
        f = ImageFont.truetype(str(FONT / "space-grotesk-latin-700-normal.woff2"), 44)
    except OSError:
        f = ImageFont.load_default(40)
    d.text((72, y - 110), BRAND["handle"], fill=C["ink"], font=f)
    try:
        fm = ImageFont.truetype(str(FONT / "archivo-latin-900-normal.woff2"), 64)
    except OSError:
        fm = f
    if motto:
        d.text((72, y + 1350 + 50), motto, fill=C["ink"], font=fm)
    bg.save(out, quality=95)


REVEAL_TYPES = ("bignum", "versus", "mytho_a", "compare", "scale", "dots", "waffle", "timeline", "map")


def encode(frames: list[Path], durs: list[float], out: Path, fade: float = 0.35) -> None:
    """Enchaîne des images fixes en MP4 H.264 30 i/s, avec fondus entre elles."""
    cmd = ["ffmpeg", "-y", "-loglevel", "error"]
    for f, du in zip(frames, durs):
        cmd += ["-loop", "1", "-t", f"{du + (fade if len(frames) > 1 else 0):.2f}", "-i", str(f)]
    parts, last, off = [], "[0:v]", 0.0
    for i in range(1, len(frames)):
        off += durs[i - 1]
        lab = f"[x{i}]"
        parts.append(f"{last}[{i}:v]xfade=transition=fade:duration={fade}:offset={off:.2f}{lab}")
        last = lab
    filt = (";".join(parts) + f";{last}format=yuv420p,fps=30[v]") if parts else "[0:v]format=yuv420p,fps=30[v]"
    cmd += ["-filter_complex", filt, "-map", "[v]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
            "-movflags", "+faststart", str(out)]
    subprocess.run(cmd, check=True)


def pick(post: dict, slides: list[Path], fmt: str) -> tuple[list[int], list[float]]:
    """Indices (0-based) des slides et durées selon le format.
    boucle      : l'accroche seule, 6 s (la vidéo tourne en boucle pendant qu'on lit)
    revelation  : accroche › slide « révélation » › partage, ≈ 8 s
    complet     : toutes les slides sauf les sources"""
    types = [s["type"] for s in post["slides"]]
    if fmt == "boucle":
        return [0], [6.0]
    if fmt == "revelation":
        r = (post.get("reel") or {}).get("reveal")
        idx = (r - 1) if r else next((i for i, t in enumerate(types) if i > 0 and t in REVEAL_TYPES), 1)
        cta = types.index("cta") if "cta" in types else len(slides) - 1
        return [0, idx, cta], [3.2, 3.0, 2.2]
    ids = [i for i, t in enumerate(types) if t != "sources"]
    return ids, [3.2] + [2.6] * (len(ids) - 1)


def make_reels(post_id: str, formats: list[str], render: bool = True) -> list[Path]:
    posts = {p["id"]: p for p in json.loads((ROOT / "content/posts.json").read_text(encoding="utf-8"))["posts"]}
    post = posts[post_id]
    src = ROOT / "output" / post_id
    if render:
        subprocess.run([sys.executable, str(ROOT / "scripts/render.py"), post_id], check=True,
                       env=dict(os.environ, RENDER_MODE="reel"), stdout=subprocess.DEVNULL)
    slides = sorted((src / "reel-frames").glob("slide-*.jpg"))
    if not slides:
        raise SystemExit(f"Aucune slide dans {src}/reel-frames")
    motto = BRAND.get("motto", "")
    types = [s["type"] for s in post["slides"]]
    outs = []
    with tempfile.TemporaryDirectory() as tmp:
        for fmt in formats:
            ids, durs = pick(post, slides, fmt)
            frames = []
            for k, i in enumerate(ids):
                f = Path(tmp) / f"{fmt}-{k:02d}.jpg"
                frame(slides[i], f, "" if types[i] == "cta" else motto)   # la slide partage porte déjà la devise
                frames.append(f)
            out = src / f"reel-{fmt}.mp4"
            encode(frames, durs, out)
            outs.append(out)
            print(f"✓ {out.relative_to(ROOT)} ({sum(durs):.1f} s, {len(frames)} slide{'s' if len(frames) > 1 else ''})")
    return outs


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("post_id")
    ap.add_argument("--format", default="tests", choices=["tests", "boucle", "revelation", "complet"],
                    help="tests = boucle + revelation (les 2 formats en test au lancement)")
    a = ap.parse_args()
    fmts = ["boucle", "revelation"] if a.format == "tests" else [a.format]
    make_reels(a.post_id, fmts)


if __name__ == "__main__":
    main()
