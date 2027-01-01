"""061 Ta région fait la taille de quel pays ? Partie 2 (02/01/2027 14 h 30) : voix piste 168, départ coupé à 1,7 s.
Usage : python moteur/videos/061/mix.py Track-168.m4a /tmp/f61 output/voix/061.mp4   (voix brute jamais dans le dépôt)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))
from mixlib import prep_voice, mix, encode
src, frames, out = sys.argv[1:4]
DUR = float(os.environ.get('DUR', '17.7'))
tmp = '/tmp/mix061'; os.makedirs(tmp, exist_ok=True)
prep_voice(src, f'{tmp}/voice.wav', start=1.7, dur=DUR)
CUES = [l.split() for l in open(os.path.join(os.path.dirname(__file__), 'cues.txt')).read().split('\n') if l.strip() and not l.startswith('#')]
mix(f'{tmp}/voice.wav', [(n, float(t), float(db)) for n, t, db in CUES], DUR, f'{tmp}/mix.wav')
encode(frames, f'{tmp}/mix.wav', DUR, out)
print('vidéo :', out)
