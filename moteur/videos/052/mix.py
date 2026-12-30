"""052 Quiz 6 gradué (31/12/2026) : voix piste 151 découpée avec les comptes à rebours + bruitages.
Usage : python moteur/videos/049/mix.py /chemin/Track-151.m4a [/tmp/f52 output/voix/052.mp4]   (sans images : imprime seulement les temps)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))
from mixlib import prep_voice, assemble, mix, encode
CD = 2.8   # compte à rebours (3, 2, 1)
# (début, fin, silence avant) dans la piste : question 1, « L'Équateur », « Numéro deux », Cambodge + « niveau facile », « Numéro trois… Afrique de l'Ouest », Bénin,
# « Numéro quatre… boss final », Paraguay, « Et le boss final », Népal + drapeau, « combien sur cinq » + teaser
SEGS = [(0.58, 3.02, 0.05), (3.54, 5.24, 0.45), (5.62, 6.32, 0.30), (6.70, 8.76, CD), (8.94, 9.66, 0.30), (10.14, 10.88, CD),
        (11.32, 14.30, 0.30), (14.90, 15.58, CD), (15.82, 16.86, 0.35), (17.44, 20.74, CD), (21.06, 26.40, 0.40)]
if __name__ == '__main__':
    src = sys.argv[1]; tmp = '/tmp/mix052'; os.makedirs(tmp, exist_ok=True)
    prep_voice(src, f'{tmp}/v.wav')
    st = assemble(f'{tmp}/v.wav', SEGS, f'{tmp}/voice.wav')
    print('départs :', st)
    if len(sys.argv) > 3:
        frames, out = sys.argv[2:4]; DUR = float(os.environ.get('DUR', '40.0'))
        A = [st[1], st[3], st[5], st[7], st[9]]                       # réponses (Espagne, Inde, Vietnam, Pérou, Mongolie)
        C = [0.0, st[3] - CD, st[5] - CD, st[7] - CD, st[9] - CD]     # débuts des comptes à rebours
        cues = []
        for i, (c, a) in enumerate(zip(C, A)):
            for k in range(3):
                t = c + k * (a - c) / 3
                if t >= 0: cues.append(('time-clock' if k < 2 else 'data-tick', t, -11))
            cues += [('pop-large-in', a, -8), ('shimmer-short-bright', a + 0.05, -15)]
            if i < 4: cues.append(('whoosh-slow-medium', a + 1.0, -13))
        cues += [('swipe-medium-soft', st[10], -13), ('whoosh-slow-hard', st[10] + 2.3, -12)]
        mix(f'{tmp}/voice.wav', cues, DUR, f'{tmp}/mix.wav'); encode(frames, f'{tmp}/mix.wav', DUR, out); print('vidéo :', out)
