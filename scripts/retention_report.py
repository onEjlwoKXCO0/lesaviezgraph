#!/usr/bin/env python3
"""Génère RETENTION.md à partir des relevés Meta Business Suite (data/retention/meta-AAAA-MM-JJ.json).

Usage : python scripts/retention_report.py            (dernier relevé, comparé au précédent)
Le relevé lui-même se fait dans le navigateur intégré avec scripts/meta_retention.js (voir SOP-TECHNIQUE.md).
"""
import glob, json, os, statistics as st

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
files = sorted(glob.glob(os.path.join(ROOT, "data/retention/meta-*.json")))
if not files:
    raise SystemExit("aucun relevé dans data/retention/")
cur = json.load(open(files[-1]))
prev = json.load(open(files[-2])) if len(files) > 1 else None


def at(ret, s):
    return ret[s] if ret and len(ret) > s else None


def f(x, suf=" %"):
    return "–" if x is None else f"{x:.0f}{suf}"


def views_prev(plat, vid):
    if not prev:
        return None
    for r in prev["table"]:
        if r["plat"] == plat and r.get("id") == vid:
            return r["vues"]
    return None


fb = [r for r in cur["table"] if r["plat"] == "FB"]
ig = [r for r in cur["table"] if r["plat"] == "IG"]
R = cur.get("retention_fb", {})
rows, stats = [], []
for r in sorted(fb, key=lambda r: r["date"]):
    vid = r.get("id")
    d = R.get(vid, {})
    ret = d.get("ret")
    p3 = 100 * r["vues3s"] / r["vues"] if r.get("vues3s") and r["vues"] else None
    r5, r10, r20 = at(ret, 5), at(ret, 10), at(ret, 20)
    fin = ret[-1] if ret else None
    fin_s = f"{fin:.0f} % ({len(ret)-1} s)" if ret else "–"
    drop = (at(ret, 3) - at(ret, 6)) if ret and len(ret) > 6 else None
    inter = 1000 * r["interactions"] / r["vues"] if r["vues"] else None
    pv = views_prev("FB", vid)
    evo = f" (+{r['vues'] - pv})" if pv is not None and r["vues"] > pv else ""
    stats.append(dict(id=vid, titre=r["titre"], vues=r["vues"], p3=p3, r10=r10, r20=r20, drop=drop, age45=d.get("age45")))
    rows.append(f"| {vid} | {r['date'][5:]} | {r['titre'][:48]} | {r['vues']:,}{evo} | {f(p3)} | {f(r5)} | {f(r10)} | {f(r20)} | {fin_s} | {r['duree_moy']} s | {f(inter, '')} | {r['partages']} | {f(d.get('age45'))} | {d.get('pays', '–')} |".replace(",", " "))

ok = [s for s in stats if s["r10"] is not None]
best10 = max(ok, key=lambda s: s["r10"]) if ok else None
worst10 = min(ok, key=lambda s: s["r10"]) if ok else None
drops = [s["drop"] for s in ok if s["drop"] is not None]
p3s = [s["p3"] for s in stats if s["p3"] is not None]
big = [s for s in stats if s["vues"] >= 1500]
small = [s for s in stats if s["vues"] < 1500 and s["r10"] is not None]

ig_med = st.median([r["vues"] for r in ig]) if ig else 0
ig_rows = []
for r in sorted(ig, key=lambda r: r["date"]):
    flag = " ⬆️" if ig_med and r["vues"] >= 3 * ig_med else ""
    pv = views_prev("IG", r.get("id"))
    evo = f" (+{r['vues'] - pv})" if pv is not None and r["vues"] > pv else ""
    ig_rows.append(f"| {r.get('id','')} | {r['date'][5:]} | {r['titre'][:48]} | {r['vues']}{evo}{flag} | {r['duree_moy']} s | {r['interactions']} | {r['partages']} |")

out = f"""# RETENTION.md — courbes de rétention et indicateurs (mis à jour tous les 2 jours)

> Fichier généré par `python scripts/retention_report.py` à partir de `{os.path.relpath(files[-1], ROOT)}` (relevé du {cur['releve']}).
> Source : {cur['source']}. **Donnée vérifiée** sauf mention. À relire avant chaque scénario, avec le tableau « Leçons de nos résultats » de CLAUDE.md.
> Périmètre : toutes les vidéos depuis le pacte des 100 000 vues (27/12/2026).

## Comment lire
- **Passent 3 s** = vues de 3 secondes ÷ vues (la part qui ne swipe pas tout de suite). C'est notre indicateur d'ouverture n° 1.
- **Courbe à 5 / 10 / 20 s et fin** = courbe de rétention de Meta, seconde par seconde. Elle reste à ≈ 100 % jusqu'à 3 s puis chute : *hypothèse* = Meta la calcule sur les vues qui ont démarré la lecture, pas sur toutes les vues ; on la compare donc entre nos vidéos, pas à « Passent 3 s ».
- **Interactions / 1 000 vues**, **partages** : le verrou du partage (leçon 8).
- **45 ans +** : part des spectateurs de 45 ans et plus (vues de 3 s).
- Instagram : Business Suite ne donne pas la courbe (elle est dans l'appli) ; on suit vues et durée moyenne. ⬆️ = au moins 3 × la médiane Instagram de la période.

## Facebook (reels)
| Nº | Publié | Sujet | Vues | Passent 3 s | Courbe 5 s | 10 s | 20 s | Fin (dernière seconde mesurée) | Durée moy. | Interactions / 1 000 vues | Partages | 45 ans + | Pays (top 5) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
{chr(10).join(rows)}

## Instagram (reels, médiane de la période : {ig_med:.0f} vues)
| Nº | Publié | Sujet | Vues | Durée moy. | Interactions | Partages |
|---|---|---|---|---|---|---|
{chr(10).join(ig_rows)}

## Constats automatiques (à valider par Claude à chaque relevé)
- Meilleure tenue à 10 s : {best10['id'] if best10 else '–'} ({f(best10['r10']) if best10 else '–'}) ; pire : {worst10['id'] if worst10 else '–'} ({f(worst10['r10']) if worst10 else '–'}).
- Chute moyenne entre 3 et 6 s : {f(st.mean(drops), '') if drops else '–'} points (c'est là qu'on perd le plus ; règle B8 : 3 récompenses avant ~4 s).
- Passent 3 s : de {f(min(p3s)) if p3s else '–'} à {f(max(p3s)) if p3s else '–'} (médiane {f(st.median(p3s)) if p3s else '–'}).
- Vidéos ≥ 1 500 vues FB : courbe à 10 s moyenne {f(st.mean([s['r10'] for s in big if s['r10'] is not None])) if [s for s in big if s['r10'] is not None] else '–'} contre {f(st.mean([s['r10'] for s in small])) if small else '–'} pour les autres.
"""
path = os.path.join(ROOT, "RETENTION.md")
MARK = "## Analyse de Claude"
keep = ""
if os.path.exists(path):
    old = open(path).read()
    if MARK in old:
        keep = old[old.index(MARK):]
open(path, "w").write(out + "\n" + (keep or MARK + "\n\n(à écrire à chaque relevé)\n"))
print("RETENTION.md écrit :", len(rows), "reels FB,", len(ig_rows), "reels IG")
