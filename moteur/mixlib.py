"""Outils de son des vidéos : voix (découpe, normalisation), bruitages placés au bon moment, limiteur.

Utilisation type (dans moteur/videos/<id>/mix.py) :
    import sys; sys.path.insert(0, 'moteur'); from mixlib import *
    prep_voice('voix.m4a', 'voice.wav', start=1.6, dur=24.5)          # coupe le silence du début, -16 LUFS
    mix('voice.wav', [('pop-large-in', 3.02, -8), ...], 24.5, 'mix.wav')
Niveaux (règle du 28/12/2026, l'utilisateur ajoute une musique dans l'appli) :
    pops -8 à -10 dB · tics -11 à -14 dB · whooshes -12 à -14 dB · scintillements -16 dB.
La voix brute de l'utilisateur ne va jamais dans le dépôt : seuls les scripts et le mixage final (dans la vidéo) y vont.
"""
import json, os, subprocess
import numpy as np
import soundfile as sf

SR = 48000
SFX_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "sfx")
_META = json.load(open(os.path.join(SFX_DIR, "sfx.json")))
_cache = {}


def ff(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def prep_voice(src, out, start=0.0, dur=None):
    """Coupe le début (start, en s), normalise à -16 LUFS, mono 48 kHz, complète par du silence jusqu'à dur."""
    af = f"atrim=start={start},asetpts=PTS-STARTPTS,loudnorm=I=-16:TP=-1.5:LRA=11" + (",apad" if dur else "")  # apad sans durée = sans fin
    ff("-i", src, "-af", af, *(["-t", str(dur)] if dur else []), "-ac", "1", "-ar", str(SR), out)


def assemble(src_wav, segs, out, tail=0.6):
    """Recolle des morceaux de voix avec des silences (quiz : compte à rebours).
    segs = [(début_s, fin_s, silence_avant_s), …] dans le fichier source. Renvoie les temps de départ dans la sortie."""
    v, sr = sf.read(src_wav)
    if v.ndim > 1:
        v = v.mean(1)
    parts, t, starts = [], 0.0, []
    for a, b, gap in segs:
        parts.append(np.zeros(int(gap * sr))); t += gap
        starts.append(round(t, 3))
        seg = v[int(a * sr):int(b * sr)].copy()
        f = min(len(seg), int(0.01 * sr))  # fondu de 10 ms pour éviter les clics
        if f:
            seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
        parts.append(seg); t += len(seg) / sr
    parts.append(np.zeros(int(tail * sr)))
    sf.write(out, np.concatenate(parts), sr, subtype="FLOAT")
    return starts


def snd(name):
    if name not in _cache:
        y, _ = sf.read(os.path.join(SFX_DIR, f"{name}.48.wav"))
        _cache[name] = y.mean(1) if y.ndim > 1 else y
    return _cache[name]


def mix(voice_wav, cues, dur, out, limit=0.89):
    """Ajoute les bruitages (nom, temps visuel en s, gain en dB) à la voix, puis limiteur.
    Chaque son est placé à (temps visuel − sync), pour que l'impact tombe sur l'image."""
    v, sr = sf.read(voice_wav)
    if v.ndim > 1:
        v = v.mean(1)
    n = int(dur * SR)
    v = np.pad(v[:n], (0, max(0, n - len(v))))
    fx = np.zeros_like(v)
    for name, t, db in cues:
        y = snd(name) * 10 ** (db / 20)
        i = max(int((t - _META[name]["sync"]) * SR), 0)
        if i < len(fx):
            fx[i:i + len(y)] += y[:len(fx) - i]
    pre = out + ".pre.wav"
    sf.write(pre, v + fx, SR, subtype="FLOAT")
    # gain pour amener l'ensemble à -16 LUFS (règle du 28/12), puis limiteur
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", pre, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    I = float([l for l in r.splitlines() if l.strip().startswith("I:")][-1].split()[1])
    ff("-i", pre, "-af", f"volume={-16 - I:.2f}dB,alimiter=limit={limit}:attack=2:release=60:level=disabled", "-ar", str(SR), out)
    os.remove(pre)
    return len(cues)


def encode(frames_dir, audio, dur, out, fps=30):
    """Images f%05d.jpg + son → MP4 1080×1920 H.264 (veryfast, CRF 18), prêt à publier."""
    ff("-framerate", str(fps), "-i", os.path.join(frames_dir, "f%05d.jpg"), "-i", audio,
       "-filter_complex", "[0:v]scale=1080:1920,unsharp=5:5:0.45:5:5:0,format=yuv420p[v];[1:a]apad[a]", "-map", "[v]", "-map", "[a]",
       "-t", str(dur), "-c:v", "libx264", "-b:v", "4500k", "-maxrate", "6000k", "-bufsize", "9000k", "-c:a", "aac", "-b:a", "160k",
       "-movflags", "+faststart", out)
