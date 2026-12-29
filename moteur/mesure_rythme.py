#!/usr/bin/env python3
"""Mesure le rythme d'une ou plusieurs vidéos (spécifications de montage du CLAUDE.md).

Usage : python moteur/mesure_rythme.py video1.mp4 [video2.mp4 …]
- indice 0-3 s   : différence moyenne entre images successives sur les 3 premières secondes
                   (images en gris 270×480, échelle 0-255). Cible ≥ 5.
- changements/10 s : nombre d'images dont la différence dépasse 6, espacées d'au moins 9 images
                   (0,3 s), ramené à 10 s. Cible ≥ 12.
- plan fixe max  : plus longue suite d'images dont la différence reste sous 0,7, en secondes. Cible ≤ 1,5 s.
Reconstruit le 29/12/2026 et recalé sur les mesures d'origine des vidéos 043 à 048
(écart ≤ 0,1 sur l'indice, ≤ 0,6 sur les changements).
"""
import sys
import cv2
import numpy as np


def diffs(path):
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    prev, d = None, []
    while True:
        ok, f = cap.read()
        if not ok:
            break
        g = cv2.cvtColor(cv2.resize(f, (270, 480), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.int16)
        if prev is not None:
            d.append(float(np.abs(g - prev).mean()))
        prev = g
    return np.array(d), fps


def mesure(path, th=6.0, gap=9, fixe=0.7):
    d, fps = diffs(path)
    idx = d[: int(3 * fps)].mean() if len(d) else 0
    ev, last = 0, -10**9
    for i, x in enumerate(d):
        if x > th and i - last >= gap:
            ev, last = ev + 1, i
    dur = len(d) / fps
    run = best = 0
    for x in d:
        run = run + 1 if x < fixe else 0
        best = max(best, run)
    return dur, idx, ev / dur * 10 if dur else 0, best / fps


if __name__ == "__main__":
    for p in sys.argv[1:]:
        dur, idx, ch, fx = mesure(p)
        ok = lambda c: "✅" if c else "❌"
        print(f"{p.split('/')[-1]:<30} dur {dur:5.1f}s  indice0-3s {idx:5.1f} {ok(idx >= 5)}  "
              f"changements/10s {ch:5.1f} {ok(ch >= 12)}  plan fixe max {fx:4.1f}s {ok(fx <= 1.5)}")
