"""049 Quiz 5 « niveau expert » (30/12/2026) : voix piste 143 découpée avec les comptes à rebours + bruitages.
Usage : python moteur/videos/049/mix.py /chemin/Track-143.m4a [/tmp/f49 output/voix/049.mp4]   (sans images : imprime seulement les temps)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..'))
from mixlib import prep_voice, assemble, mix, encode
CD = 2.8   # compte à rebours (3, 2, 1)
# (début, fin, silence avant) dans la piste : question 1, « L'Équateur », « Numéro deux », Cambodge + « niveau facile », « Numéro trois… Afrique de l'Ouest », Bénin,
# « Numéro quatre… boss final », Paraguay, « Et le boss final », Népal + drapeau, « combien sur cinq » + teaser
SEGS = [(1.25, 3.62, 0.05), (4.45, 5.25, 0.45), (5.30, 6.40, 0.25), (6.90, 10.15, CD), (10.38, 13.45, 0.30), (13.74, 14.52, CD),
        (14.60, 17.38, 0.30), (17.58, 18.78, CD), (18.92, 20.22, 0.35), (20.56, 24.62, CD), (24.62, 30.75, 0.30)]
if __name__ == '__main__':
    src = sys.argv[1]; tmp = '/tmp/mix049'; os.makedirs(tmp, exist_ok=True)
    prep_voice(src, f'{tmp}/v.wav')
    st = assemble(f'{tmp}/v.wav', SEGS, f'{tmp}/voice.wav')
    print('départs :', st)
    if len(sys.argv) > 3:
        frames, out = sys.argv[2:4]; DUR = 39.6
        A = [st[1], st[3], st[5], st[7], st[9]]                       # réponses (Équateur, Cambodge, Bénin, Paraguay, Népal)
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
