"""063 Combien de pays tiennent dans l océan Pacifique ? (02/01/2027 19 h) : voix piste 173, départ coupé à 1,0 s.
Usage : python moteur/videos/063/mix.py Track-173.m4a /tmp/f63 output/voix/063.mp4   (voix brute jamais dans le dépôt)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))
from mixlib import prep_voice, mix, encode
src, frames, out = sys.argv[1:4]
DUR = float(os.environ.get('DUR', '21.0'))
tmp = '/tmp/mix063'; os.makedirs(tmp, exist_ok=True)
prep_voice(src, f'{tmp}/voice.wav', start=1.0, dur=DUR)
CUES = [l.split() for l in open(os.path.join(os.path.dirname(__file__), 'cues.txt')).read().split('\n') if l.strip() and not l.startswith('#')]
mix(f'{tmp}/voice.wav', [(n, float(t), float(db)) for n, t, db in CUES], DUR, f'{tmp}/mix.wav')
encode(frames, f'{tmp}/mix.wav', DUR, out)
print('vidéo :', out)
