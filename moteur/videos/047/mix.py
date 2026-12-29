"""047 Iran (version mouvement du 29/12/2026) : voix piste 132 recalée + bruitages.
Usage : python moteur/videos/047/mix.py /chemin/Track-132.m4a /tmp/f47 output/voix/047.mp4
La voix brute n'est jamais dans le dépôt."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))
from mixlib import prep_voice, assemble, mix, encode
src, frames, out = sys.argv[1:4]
DUR = 22.4
tmp = '/tmp/mix047'; os.makedirs(tmp, exist_ok=True)
prep_voice(src, f'{tmp}/v.wav')
# (début, fin, silence avant) dans la piste : question, « une deux trois », Suisse, « presque quarante », Belgique, « cinquante », Algérie, teaser
SEGS = [(2.10, 3.96, 0.08), (4.65, 6.66, 0.28), (7.18, 9.53, 0.30), (10.02, 11.69, 0.30), (12.12, 13.69, 0.30), (14.24, 16.20, 0.30), (16.47, 20.19, 0.25), (20.78, 24.50, 0.35)]
starts = assemble(f'{tmp}/v.wav', SEGS, f'{tmp}/voice.wav')
print('départs des phrases :', starts)
CUES = [('whoosh-slow-soft', 0.05, -13), ('impact-light-soft', 1.30, -10), ('impact-light-soft', 2.65, -11), ('data-number-land', 3.17, -9),
        ('whoosh-medium-soft', 4.70, -13), ('pop-small-in', 6.60, -10), ('data-countup-short', 7.30, -13), ('data-number-land', 8.46, -9),
        ('whoosh-medium-soft', 9.25, -13), ('pop-small-in', 9.55, -10), ('data-countup-short', 10.55, -13), ('data-number-land', 11.62, -9),
        ('whoosh-slow-medium', 13.35, -12), ('shimmer-short-soft', 14.40, -16), ('impact-medium-firm', 16.66, -8),
        ('whoosh-slow-soft', 17.50, -13), ('pop-small-in', 19.60, -10)]
mix(f'{tmp}/voice.wav', CUES, DUR, f'{tmp}/mix.wav')
encode(frames, f'{tmp}/mix.wav', DUR, out)
print('vidéo :', out)
