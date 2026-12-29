#!/usr/bin/env python3
"""Drapeaux en PNG 800×600 pour les scènes : python moteur/flags.py fr be ch …  → moteur/flags/<code>.png
Source : flag-icons (licence MIT, npm), rendu par rsvg-convert."""
import os, subprocess, sys
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__))
for c in sys.argv[1:]:
    svg = os.path.join(D, "node_modules", "flag-icons", "flags", "4x3", f"{c}.svg")
    png = os.path.join(D, "flags", f"{c}.png")
    subprocess.run(["rsvg-convert", "-w", "800", "-h", "600", svg, "-o", png + ".tmp.png"], check=True)
    Image.open(png + ".tmp.png").convert("RGB").save(png); os.remove(png + ".tmp.png")
    print(png)
