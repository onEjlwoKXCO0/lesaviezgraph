"""060 Et si chaque pays avait la taille de sa richesse ? (02/01/2027 12 h 30) : voix piste 166.
PIB 2025 (le 02/01) : la phrase « plus petite que l'Italie » est coupée (en 2025, Russie 2 561 Md$ > Italie 2 559) : voix 1,5-5,27 s puis 6,50 s → fin.
Usage : python moteur/videos/060/mix.py Track-166.m4a /tmp/f60 output/voix/060.mp4   (voix brute jamais dans le dépôt)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))
from mixlib import prep_voice, assemble, mix, encode
src, frames, out = sys.argv[1:4]
DUR = float(os.environ.get('DUR', '18.05'))
tmp = '/tmp/mix060'; os.makedirs(tmp, exist_ok=True)
prep_voice(src, f'{tmp}/v.wav')
assemble(f'{tmp}/v.wav', [(1.5, 5.27, 0.0), (6.50, 21.0, 0.18)], f'{tmp}/voice.wav', tail=1.0)
CUES = [l.split() for l in open(os.path.join(os.path.dirname(__file__), 'cues.txt')).read().split('\n') if l.strip() and not l.startswith('#')]
mix(f'{tmp}/voice.wav', [(n, float(t), float(db)) for n, t, db in CUES], DUR, f'{tmp}/mix.wav')
encode(frames, f'{tmp}/mix.wav', DUR, out)
print('vidéo :', out)
