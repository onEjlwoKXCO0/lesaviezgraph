"""054 Où la France touche-t-elle les Pays-Bas ? (Saint-Martin, 31/12/2026 19 h) : voix piste 155 (prise 2, plus fluide que la 154).
Usage : python moteur/videos/054/mix.py Track-155.m4a /tmp/f54 output/voix/054.mp4   (voix brute jamais dans le dépôt)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))
from mixlib import prep_voice, assemble, mix, encode
src, frames, out = sys.argv[1:4]
DUR = float(os.environ.get('DUR', '33.0'))
tmp = '/tmp/mix054'; os.makedirs(tmp, exist_ok=True)
prep_voice(src, f'{tmp}/v.wav')
# question, Caraïbes/Saint-Martin, nord/sud, aucun contrôle, lagon, record, le plus fou 1648, légende, teaser
SEGS = [(0.80, 3.10, 0.08), (3.16, 6.48, 0.15), (6.78, 9.62, 0.20), (9.86, 12.80, 0.20), (13.10, 14.56, 0.20), (14.70, 18.48, 0.20),
        (18.62, 22.00, 0.25), (22.50, 29.16, 0.25), (29.48, 32.30, 0.30)]
starts = assemble(f'{tmp}/v.wav', SEGS, f'{tmp}/voice.wav')
print('départs des phrases :', starts)
if os.environ.get('ONLY_VOICE'): sys.exit()
CUES = [l.split() for l in open(os.path.join(os.path.dirname(__file__), 'cues.txt')).read().split('\n') if l.strip() and not l.startswith('#')]
mix(f'{tmp}/voice.wav', [(n, float(t), float(db)) for n, t, db in CUES], DUR, f'{tmp}/mix.wav')
encode(frames, f'{tmp}/mix.wav', DUR, out)
print('vidéo :', out)
