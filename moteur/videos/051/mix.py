"""051 « Le monde redimensionné : la population » (30/12/2026) : voix piste 147 resserrée + bruitages.
Usage : python moteur/videos/051/mix.py /chemin/Track-147.m4a [/tmp/f51 output/voix/051.mp4]"""
import os, sys, json
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))
from mixlib import prep_voice, assemble, mix, encode
# question · « Le Canada fond… et la Russie aussi » · « L'Australie disparaît presque, mais attends de voir l'Asie » · « L'Inde devient… »
# · « Et le plus fou, c'est le Bangladesh, plus petit que la Tunisie » · « Il devient plus grand que la Russie » · teaser
SEGS = [(1.40, 4.40, 0.08), (4.86, 7.00, 0.22), (7.20, 10.35, 0.20), (10.62, 13.00, 0.25), (13.10, 16.70, 0.30), (16.92, 18.70, 0.22), (19.00, 21.55, 0.40)]
if __name__ == '__main__':
    src = sys.argv[1]; tmp = '/tmp/mix051'; os.makedirs(tmp, exist_ok=True)
    prep_voice(src, f'{tmp}/v.wav'); st = assemble(f'{tmp}/v.wav', SEGS, f'{tmp}/voice.wav'); print('départs :', st)
    if len(sys.argv) > 3:
        frames, out = sys.argv[2:4]; DUR = float(os.environ.get('DUR', '21.6'))
        T = json.load(open(os.path.join(os.path.dirname(__file__), 'temps.json')))
        cues = [('riser-2s-soft', 0.0, -14), ('data-decrease-medium', T['canada'], -12), ('data-decrease-medium', T['russie'], -12), ('data-decrease-short', T['australie'], -12),
                ('whoosh-slow-medium', T['asie'], -12), ('pop-large-in', T['inde'], -8), ('whoosh-fast-soft', T['bangladesh'] - 0.3, -14), ('shimmer-short-bright', T['bangladesh'], -14),
                ('data-bar-grow', T['barres'], -12), ('pop-large-in', T['plusgrand'], -8), ('whoosh-slow-soft', T['teaser'], -13)]
        mix(f'{tmp}/voice.wav', cues, DUR, f'{tmp}/mix.wav'); encode(frames, f'{tmp}/mix.wav', DUR, out); print('vidéo :', out)
