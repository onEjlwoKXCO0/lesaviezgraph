"""053 L'Italie à l'envers (31/12/2026, 16 h 30) : voix piste 152 + teaser recollé (« Ce soir, » de la 152 + « où la France touche-t-elle les Pays-Bas ? » de la 155).
Usage : python moteur/videos/053/mix.py /tmp/v152fix.wav /tmp/f53 output/voix/053.mp4   (voix brute jamais dans le dépôt)
Recollage du teaser : voir videos/053/teaser.py."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))
from mixlib import prep_voice, assemble, mix, encode
src, frames, out = sys.argv[1:4]
DUR = float(os.environ.get('DUR', '32.6'))
tmp = '/tmp/mix053'; os.makedirs(tmp, exist_ok=True)
prep_voice(src, f'{tmp}/v.wav')
# (début, fin, silence avant) : question, retourne-la, même taille, attends équateur, Rome/Wellington, Alpes/volcans, le plus fou, creuse, teaser
SEGS = [(1.55, 4.45, 0.08), (5.35, 8.95, 0.25), (9.20, 10.56, 0.25), (10.56, 13.46, 0.15), (13.88, 18.90, 0.25), (19.36, 22.06, 0.25),
        (22.18, 24.68, 0.30), (25.04, 29.80, 0.30), (29.80, 33.40, 0.35)]
starts = assemble(f'{tmp}/v.wav', SEGS, f'{tmp}/voice.wav')
print('départs des phrases :', starts)
if os.environ.get('ONLY_VOICE'): sys.exit()
CUES = [l.split() for l in open(os.path.join(os.path.dirname(__file__), 'cues.txt')).read().split('\n') if l.strip() and not l.startswith('#')]
CUES = [(n, float(t), float(db)) for n, t, db in CUES]
mix(f'{tmp}/voice.wav', CUES, DUR, f'{tmp}/mix.wav')
encode(frames, f'{tmp}/mix.wav', DUR, out)
print('vidéo :', out)
