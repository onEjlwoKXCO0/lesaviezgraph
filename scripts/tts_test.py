"""Essai Chatterbox Multilingual sur le robot GitHub (CPU) : vitesse et qualité.
Génère les phrases du 004 avec la voix intégrée (ou une voix de référence si VOICE_REF est donné)."""
import os, time, json
t0 = time.time()
import torch, torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
torch.set_num_threads(os.cpu_count() or 4)
m = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
load = time.time() - t0
lines = [
    ("1A", "Combien d'énergie ton cerveau consomme-t-il ?", 0.6, 0.4),
    ("1B", "Combien d'énergie ton cerveau consomme-t-il ?", 0.8, 0.3),
    ("2", "Il pèse environ deux pour cent de ton corps.", 0.6, 0.4),
    ("3", "Mais il consomme environ vingt pour cent de ton énergie.", 0.6, 0.4),
    ("4", "Dix fois plus que son poids.", 0.6, 0.4),
    ("5", "Et ça, même au repos.", 0.6, 0.4),
    ("6", "Envoie ça à quelqu'un qui dit avoir trop réfléchi aujourd'hui.", 0.6, 0.4),
    ("7", "Suis Le Saviez-Graph : un fait vérifié par jour.", 0.6, 0.4),
]
ref = os.environ.get("VOICE_REF") or None
os.makedirs("tts-out", exist_ok=True)
report = {"cpu": os.cpu_count(), "load_s": round(load, 1), "lines": []}
for name, text, ex, cfg in lines:
    torch.manual_seed(42)
    s = time.time()
    wav = m.generate(text, language_id="fr", audio_prompt_path=ref, exaggeration=ex, cfg_weight=cfg, temperature=0.8)
    dt = time.time() - s
    dur = wav.shape[-1] / m.sr
    ta.save(f"tts-out/{name}.wav", wav, m.sr)
    report["lines"].append({"line": name, "gen_s": round(dt, 1), "audio_s": round(dur, 2)})
    print(name, f"{dt:.1f} s de calcul pour {dur:.2f} s d'audio", flush=True)
report["total_s"] = round(time.time() - t0, 1)
json.dump(report, open("tts-out/report.json", "w"), indent=1)
print(json.dumps(report, indent=1))
