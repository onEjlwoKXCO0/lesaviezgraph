"""050 « Combien de pays tiennent dans l'Antarctique ? » (30/12/2026) : voix piste 146 resserrée + bruitages.
Usage : python moteur/videos/050/mix.py /chemin/Track-146.m4a [/tmp/f50 output/voix/050.mp4]"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))
from mixlib import prep_voice, assemble, mix, encode
# question · « L'Inde » · « un » · « L'Argentine : deux » · « Le Kazakhstan : trois » · « Et attends… » · « L'Algérie, le plus grand pays d'Afrique »
# · « quatre. Le Mexique : cinq. Mais le plus fou… de la place » · « pour toute la France métropolitaine » · teaser
SEGS = [(2.12, 4.14, 0.08), (4.52, 5.10, 0.12), (5.18, 5.52, 0.06), (5.75, 6.92, 0.18), (7.17, 8.42, 0.20), (8.68, 10.28, 0.25),
        (10.56, 12.75, 0.25), (12.86, 16.92, 0.12), (17.27, 19.30, 0.30), (19.72, 24.60, 0.35)]
if __name__ == '__main__':
    src = sys.argv[1]; tmp = '/tmp/mix050'; os.makedirs(tmp, exist_ok=True)
    prep_voice(src, f'{tmp}/v.wav'); st = assemble(f'{tmp}/v.wav', SEGS, f'{tmp}/voice.wav'); print('départs :', st)
    if len(sys.argv) > 3:
        frames, out = sys.argv[2:4]; DUR = float(os.environ.get('DUR', '23.4'))
        import json; T = json.load(open(os.path.join(os.path.dirname(__file__), 'temps.json')))
        cues = [('whoosh-slow-soft', 0.0, -13)]
        for k, t in enumerate(T['poses']): cues += [('impact-medium-soft', t, -9 if k < 5 else -7), ('whoosh-fast-soft', t - 0.45, -15)]
        cues += [('shimmer-medium-soft', T['reste'], -15), ('pop-large-in', T['poses'][5], -8), ('shimmer-short-bright', T['poses'][5] + 0.05, -14), ('whoosh-slow-medium', T['teaser'], -12)]
        mix(f'{tmp}/voice.wav', cues, DUR, f'{tmp}/mix.wav'); encode(frames, f'{tmp}/mix.wav', DUR, out); print('vidéo :', out)
