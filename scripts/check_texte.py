"""Contrôle automatique d'un fichier de textes de voix (content/textes/AAAA-MM-JJ.md).

À lancer AVANT d'envoyer des textes à l'utilisateur : python scripts/check_texte.py content/textes/2026-12-29.md
N'envoyer que si tout est ✅, et coller le tableau sous les textes.

Vérifie, pour chaque vidéo (section « ## 12 h 30 · Titre ») :
- ligne 1 : une question, 12 mots maximum ;
- 2 boucles ouvertes au moins, placées après ~4 s, la 1re avant ~10,5 s (temps estimés : 0,34 s par mot + 0,6 s par phrase, + 3 s de compte à rebours par pays dans un quiz) ;
- aucune demande explicite (abonne, partage, commente, like, tag) ;
- teaser final aligné sur l'un des 3 créneaux suivants de content/planning.json (série : « la partie cinq, demain midi » est valable si elle est planifiée) ;
- durée estimée entre 15 et 45 s ;
- une ligne de sources ou de chiffres sourcés dans la section.
"""
import json, os, re, sys, datetime as dt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BOUCLES = ["attends", "le plus fou", "tiens-toi bien", "pour s'échauffer", "niveau facile", "et après", "mais ce n'est pas tout", "le pire", "boss final", "tu vas voir"]
INTERDIT = re.compile(r"\b(abonne|abonnez|partage|partagez|commente|commentez|like|likez|tague|identifie)\b", re.I)


def norm(s):
    return s.lower().replace("’", "'")


def check(path):
    txt = open(path, encoding="utf-8").read()
    day = re.search(r"(\d{4}-\d{2}-\d{2})", os.path.basename(path)).group(1)
    plan = json.load(open(os.path.join(ROOT, "content", "planning.json")))["creneaux"]
    plan.sort(key=lambda c: c["quand"])
    sections = re.split(r"\n## ", txt)[1:]
    ok_all = True
    rows = []
    for sec in sections:
        head = sec.split("\n")[0]
        m = re.match(r"(\d{1,2}) h ?(\d{2})?", head)
        when = f"{day}T{int(m.group(1)):02d}:{m.group(2) or '00'}" if m else None
        lines = [re.sub(r"^\d+\.\s*", "", l).strip() for l in sec.split("\n") if re.match(r"^\d+\.\s", l)]
        quiz = "quiz" in norm(head)
        t, starts = 0.0, []
        for i, l in enumerate(lines):
            starts.append(t)
            words = len([w for w in re.sub(r"\*\([^)]*\)\*", "", l).split() if re.search(r"\w", w)])
            t += words * 0.34 + 0.6 + (3.0 if quiz and 1 <= i <= len(lines) - 2 else 0)
        dur = t
        res = {}
        res["question à 0 s"] = "?" in lines[0] and len([w for w in lines[0].split() if re.search(r"\w", w)]) <= 12
        loops = [(i, starts[i]) for i, l in enumerate(lines[1:-1], 1) if any(b in norm(l) for b in BOUCLES)]
        res["2 boucles"] = len(loops) >= 2
        res["1re boucle 4-10,5 s"] = bool(loops) and 4.0 <= loops[0][1] <= 10.5
        res["aucun appel interdit"] = not any(INTERDIT.search(l) for l in lines)
        fut = [c for c in plan if when and c["quand"] > when][:3]  # les 3 créneaux suivants (24 h avec 3 vidéos par jour)
        nxt = fut[0] if fut else None
        teaser = norm(lines[-1])
        hit = next((c for c in fut if any(norm(w) in teaser for w in c["mots"])), None)
        res["teaser = un des 3 créneaux suivants"] = bool(hit)
        res["durée 15-45 s"] = 15 <= dur <= 45
        res["sources"] = bool(re.search(r"^(Sources|Chiffres)\s*:", sec, re.M))
        ok = all(res.values())
        ok_all &= ok
        rows.append((head, res, dur, loops, nxt))
    for head, res, dur, loops, nxt in rows:
        print(f"\n## {head}  (≈ {dur:.0f} s ; boucles à {', '.join(f'{s:.0f} s' for _, s in loops) or '—'} ; créneau suivant : {nxt['sujet'] if nxt else '—'})")
        for k, v in res.items():
            print(f"  {'✅' if v else '❌'} {k}")
    print("\nRÉSULTAT :", "tout est vert, envoi possible" if ok_all else "À CORRIGER avant envoi")
    return ok_all


if __name__ == "__main__":
    sys.exit(0 if check(sys.argv[1]) else 1)
