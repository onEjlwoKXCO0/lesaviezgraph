"""059 Et si chaque pays avait la taille de ses francophones ? (01/01/2027 19 h) : voix piste 164, départ coupé à 1,4 s.
Usage : python moteur/videos/059/mix.py Track-164.m4a /tmp/f59 output/voix/059.mp4   (voix brute jamais dans le dépôt)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))
from mixlib import prep_voice, mix, encode
src, frames, out = sys.argv[1:4]
DUR = float(os.environ.get('DUR', '20.4'))
tmp = '/tmp/mix059'; os.makedirs(tmp, exist_ok=True)
prep_voice(src, f'{tmp}/voice.wav', start=1.4, dur=DUR)
CUES = [l.split() for l in open(os.path.join(os.path.dirname(__file__), 'cues.txt')).read().split('\n') if l.strip() and not l.startswith('#')]
mix(f'{tmp}/voice.wav', [(n, float(t), float(db)) for n, t, db in CUES], DUR, f'{tmp}/mix.wav')
encode(frames, f'{tmp}/mix.wav', DUR, out)
print('vidéo :', out)
