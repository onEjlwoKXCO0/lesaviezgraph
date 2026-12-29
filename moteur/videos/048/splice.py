"""048 Baarle (29/12/2026) : remplace le passage « la règle des maisons » (15,8 → 27,5 s) de la vidéo publiée
par la version en relief (scenes/video048b.js), images 474 à 824.
Usage : python moteur/videos/048/splice.py output/voix/048.mp4 /chemin/Track-133.m4a /tmp/f48 /tmp/048-v2.mp4
Le son du passage est refait : voix de la piste 133 (décalage constant de 1,5 s, mesuré par corrélation) + nouveaux bruitages.
La voix brute n'est jamais dans le dépôt."""
import os, sys, glob, shutil, subprocess
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))
from mixlib import prep_voice, snd, _META, ff, SR
orig, track, newf, out = sys.argv[1:5]
A, B, FPS, DUR = 15.8, 27.5, 30, 31.0
tmp = '/tmp/splice048'; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(f'{tmp}/f')
# 1. images : celles de la vidéo publiée, sauf 474-824 remplacées par le nouveau rendu
ff('-i', orig, '-vf', f'fps={FPS}', '-start_number', '0', '-q:v', '2', f'{tmp}/f/f%05d.jpg')
n = 0
for i in range(int(A * FPS), int(B * FPS)):
    src = os.path.join(newf, f'f{i:05d}.jpg')
    if os.path.exists(src): shutil.copy(src, f'{tmp}/f/f{i:05d}.jpg'); n += 1
print('images remplacées :', n)
# 2. son : vidéo publiée hors du passage ; dans le passage, voix recalée + nouveaux bruitages
ff('-i', orig, '-vn', '-ac', '1', '-ar', str(SR), f'{tmp}/orig.wav'); a, _ = sf.read(f'{tmp}/orig.wav')
prep_voice(track, f'{tmp}/v.wav', start=0.0); v0, _ = sf.read(f'{tmp}/v.wav')
# décalage exact (à l'échantillon) : corrélation des formes d'onde autour de 1,5 s, sur le passage
ka, kb = int(A * SR), int(B * SR); best, lag = -1e18, 0
for L in range(int(1.42 * SR), int(1.58 * SR), 8):
    c = float(np.dot(a[ka:kb:4], v0[ka + L:kb + L:4]))
    if abs(c) > best: best, lag = abs(c), L
for L in range(lag - 8, lag + 9):
    c = float(np.dot(a[ka:kb], v0[ka + L:kb + L]))
    if abs(c) >= best: best, lag = abs(c), L
v = v0[lag:]; v = np.pad(v, (0, max(0, len(a) - len(v))))[:len(a)]
g = float(np.dot(a[ka:kb], v[ka:kb]) / np.dot(v[ka:kb], v[ka:kb]))
print(f"décalage voix : {lag / SR:.4f} s ; gain : {g:.3f}")
CUES = [('whoosh-slow-soft', 15.85, -13), ('swipe-slow-soft', 16.30, -14), ('writing-marker-draw', 18.60, -12), ('impact-light-soft', 20.10, -11),
        ('shimmer-short-soft', 21.00, -16), ('pop-medium-in', 22.60, -9), ('swipe-medium-soft', 25.20, -12), ('pop-medium-in', 26.45, -9), ('whoosh-medium-soft', 27.00, -14)]
seg = g * v.copy()
for name, t, db in CUES:
    y = snd(name) * 10 ** (db / 20) * g; i = max(int((t - _META[name]['sync']) * SR), 0); seg[i:i + len(y)] += y[:len(seg) - i]
w = np.zeros(len(a)); fa, fb = int(A * SR), int(B * SR); x = int(0.03 * SR)
w[fa:fb] = 1; w[fa - x:fa] = np.linspace(0, 1, x); w[fb:fb + x] = np.linspace(1, 0, x)
mixd = a * (1 - w) + seg * w
sf.write(f'{tmp}/pre.wav', mixd, SR, subtype='FLOAT')
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{tmp}/pre.wav', '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
I = float([l for l in r.splitlines() if l.strip().startswith('I:')][-1].split()[1])
ff('-i', f'{tmp}/pre.wav', '-af', f'volume={-16 - I:.2f}dB,alimiter=limit=0.89:attack=2:release=60:level=disabled', '-ar', str(SR), f'{tmp}/mix.wav')
# 3. encodage
ff('-framerate', str(FPS), '-i', f'{tmp}/f/f%05d.jpg', '-i', f'{tmp}/mix.wav', '-filter_complex', '[0:v]scale=1080:1920,format=yuv420p[v];[1:a]apad[a]', '-map', '[v]', '-map', '[a]',
   '-t', str(DUR), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out)
print('vidéo :', out)
