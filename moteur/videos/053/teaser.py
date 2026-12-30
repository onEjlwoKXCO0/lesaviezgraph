"""Recolle le teaser de 053 : « Ce soir, » (piste 152, jusqu'à 30,92 s) + « où la France touche-t-elle les Pays-Bas ? » (piste 155, 0,80-2,92 s), gain ajusté.
Usage : python teaser.py Track-152.wav(48k mono) Track-155.wav(48k mono) sortie.wav"""
import sys, numpy as np, soundfile as sf
a, sr = sf.read(sys.argv[1]); b, _ = sf.read(sys.argv[2])
def act(x):
    f = x[:len(x) // 480 * 480].reshape(-1, 480); e = np.sqrt((f ** 2).mean(1)); return np.sqrt(np.mean(e[e > np.percentile(e, 60)] ** 2))
seg = b[int(0.80 * sr):int(2.92 * sr)].copy(); seg *= act(a[int(29.8 * sr):int(30.75 * sr)]) / act(seg)
fi, fo = int(.01 * sr), int(.06 * sr); seg[:fi] *= np.linspace(0, 1, fi); seg[-fo:] *= np.linspace(1, 0, fo)
head = a[:int(30.92 * sr)].copy(); head[-int(.02 * sr):] *= np.linspace(1, 0, int(.02 * sr))
sf.write(sys.argv[3], np.concatenate([head, np.zeros(int(.12 * sr)), seg, np.zeros(int(.5 * sr))]), sr)
