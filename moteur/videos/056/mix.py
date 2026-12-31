"""056 Quiz 7 gradué (01/01/2027 12 h 30) : voix piste 160 découpée avec les comptes à rebours + bruitages.
Usage : python moteur/videos/056/mix.py Track-160.m4a [/tmp/f56 output/voix/056.mp4]   (sans images : imprime seulement les temps ; voix brute jamais dans le dépôt)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))
from mixlib import prep_voice, assemble, mix, encode
CD = 2.8   # compte à rebours (3, 2, 1)
# question, « Le Brésil, facile », « Numéro deux », Mexique + « ça se corse », « Numéro trois », Grèce, « Numéro quatre… plus dur », Thaïlande,
# « Et le boss final ? », Kazakhstan + « sans accès à la mer », « combien sur cinq » + annonce de la mer
SEGS = [(0.55, 3.10, 0.05), (3.38, 4.86, 0.45), (5.04, 5.98, 0.30), (6.60, 8.95, CD), (9.10, 10.02, 0.30), (10.58, 11.52, CD),
        (11.94, 14.98, 0.30), (15.46, 16.74, CD), (16.76, 18.30, 0.35), (18.44, 21.90, CD), (22.18, 27.62, 0.40)]
if __name__ == '__main__':
    src = sys.argv[1]; tmp = '/tmp/mix056'; os.makedirs(tmp, exist_ok=True)
    prep_voice(src, f'{tmp}/v.wav')
    st = assemble(f'{tmp}/v.wav', SEGS, f'{tmp}/voice.wav')
    print('départs :', st)
    if len(sys.argv) > 3:
        frames, out = sys.argv[2:4]; DUR = float(os.environ.get('DUR', '40.0'))
        A = [st[1], st[3], st[5], st[7], st[9]]
        C = [0.0, st[3] - CD, st[5] - CD, st[7] - CD, st[9] - CD]
        cues = []
        for i, (c, a) in enumerate(zip(C, A)):
            for k in range(3):
                t = c + k * (a - c) / 3
                if t >= 0: cues.append(('time-clock' if k < 2 else 'data-tick', t, -11))
            cues += [('pop-large-in', a, -8), ('shimmer-short-bright', a + 0.05, -15)]
            if i < 4: cues.append(('whoosh-slow-medium', a + 1.0, -13))
        cues += [('swipe-medium-soft', st[10], -13), ('whoosh-slow-hard', st[10] + 2.0, -12)]
        mix(f'{tmp}/voice.wav', cues, DUR, f'{tmp}/mix.wav'); encode(frames, f'{tmp}/mix.wav', DUR, out); print('vidéo :', out)
