"""Indice d'explosion des sujets (shorts YouTube), sans clé d'API.

Pour chaque requête de content/sujets-candidats.json, lit la page de résultats YouTube,
relève les shorts (vues, âge) et calcule :
  - vitesse = vues/jour du meilleur short de 30 jours ou moins
  - demande = vues du meilleur short de moins d'un an
  - saturation = part des shorts récents (30 j ou moins) sous 2 000 vues
  - indice = vitesse × (1 − saturation / 2)
Écrit reports/sujets-index.md (classement) et data/sujets-index.csv (historique).
"""
import csv, datetime as dt, json, os, re, sys, time, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UNITS = {"hour": 1 / 24, "day": 1, "week": 7, "month": 30, "year": 365, "minute": 1 / 1440, "second": 1 / 86400}
MULT = {"thousand": 1e3, "million": 1e6, "billion": 1e9, "K": 1e3, "M": 1e6, "B": 1e9}
RX = re.compile(r",\s*([\d.,]+)\s*(thousand|million|billion|K|M|B)?\s*views?,\s*(\d+)\s*(second|minute|hour|day|week|month|year)s?\s*ago", re.I)


def parse_access(text):
    """'Titre, 560 thousand views, 7 days ago - play Short' -> (titre, vues, âge en jours)."""
    m = RX.search(text or "")
    if not m:
        return None
    n = float(m.group(1).replace(",", "")) * MULT.get((m.group(2) or "").lower() if m.group(2) and m.group(2).lower() in MULT else (m.group(2) or ""), 1)
    age = int(m.group(3)) * UNITS[m.group(4).lower()]
    return text[: m.start()].strip(), int(n), max(age, 1 / 24)


def fetch(q):
    url = "https://www.youtube.com/results?" + urllib.parse.urlencode({"search_query": q, "hl": "en", "gl": "FR"})
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "en-US,en;q=0.9", "Cookie": "CONSENT=YES+1"})
    html = urllib.request.urlopen(req, timeout=30).read().decode("utf-8", "ignore")
    m = re.search(r"var ytInitialData = (\{.*?\});</script>", html, re.S)
    if not m:
        return []
    out = []

    def walk(o):
        if isinstance(o, dict):
            v = o.get("shortsLockupViewModel")
            if v:
                p = parse_access(v.get("accessibilityText"))
                if p:
                    out.append(p)
            for x in o.values():
                walk(x)
        elif isinstance(o, list):
            for x in o:
                walk(x)

    walk(json.loads(m.group(1)))
    return out


def score(shorts):
    recent = [s for s in shorts if s[2] <= 30]
    year = [s for s in shorts if s[2] <= 365]
    best = max(recent, key=lambda s: s[1] / max(s[2], 1), default=None)
    vit = best[1] / max(best[2], 1) if best else 0  # âge plancher 1 jour : pas d'extrapolation des vidéos de quelques heures
    dem = max((s[1] for s in year), default=0)
    sat = (sum(1 for s in recent if s[1] < 2000) / len(recent)) if recent else 0
    return {"vitesse": round(vit), "demande": dem, "saturation": round(sat, 2), "indice": round(vit * (1 - sat / 2)), "n_recent": len(recent), "best": best}


def n(x):
    return f"{int(x):,}".replace(",", "\u202f")


def write_idees(rows, today):
    """Recopie le classement dans IDEES.md, entre deux marqueurs, avec une priorité par palier."""
    path = os.path.join(ROOT, "IDEES.md")
    if not os.path.exists(path):
        return
    txt = open(path, encoding="utf-8").read()
    A, B = "<!-- classement-auto:debut -->", "<!-- classement-auto:fin -->"
    lines = [A, f"## Classement automatique des idées (indice d'explosion du {today})", "",
             "Priorité : P1 = top 3 (à produire dans les 3 jours), P2 = rangs 4 à 8 (à planifier), P3 = le reste (en attente). "
             "Avant de lancer une idée : vérifier `content/sujets-publies.md` et la condition de lancement de sa fiche ci-dessus.", "",
             "| Priorité | # | Idée | Requête | Indice | Vitesse (vues/j) | Saturation |", "|---|---|---|---|---|---|---|"]
    for i, r in enumerate(rows, 1):
        pr = "P1" if i <= 3 else ("P2" if i <= 8 else "P3")
        lines.append(f"| {pr} | {i} | {r['angle']} | {r['q']} | {n(r['indice'])} | {n(r['vitesse'])} | {int(r['saturation']*100)} % |")
    block = "\n".join(lines + [B])
    if A in txt and B in txt:
        txt = txt[:txt.index(A)] + block + txt[txt.index(B) + len(B):]
    else:
        txt = txt.rstrip() + "\n\n" + block + "\n"
    open(path, "w", encoding="utf-8").write(txt)


def main():
    cands = json.load(open(os.path.join(ROOT, "content", "sujets-candidats.json")))["candidats"]
    today = dt.date.today().isoformat()
    rows = []
    pre = json.load(open(sys.argv[2])) if len(sys.argv) > 2 and sys.argv[1] == "--json" else None
    for c in cands:
        if pre is not None:  # relevé fait dans le navigateur (même calcul), quand YouTube n'est pas joignable d'ici
            r = pre.get(c["q"])
            if not r:
                continue
            b = r["best"]
            vit = b[1] / max(b[2], 1) if b else 0
            s = {"vitesse": round(vit), "demande": r["dem"], "saturation": r["sat"], "indice": round(vit * (1 - r["sat"] / 2)), "n_recent": r["nr"], "best": b}
        else:
            try:
                s = score(fetch(c["q"]))
            except Exception as e:  # une requête qui échoue ne bloque pas les autres
                print("échec", c["q"], e, file=sys.stderr)
                continue
            time.sleep(2)
        if s["n_recent"] == 0 and s["demande"] == 0:
            print("aucun short trouvé", c["q"], file=sys.stderr)
            continue
        rows.append({**c, **s})
    if not rows:
        sys.exit("aucun résultat : YouTube injoignable ou page changée")
    rows.sort(key=lambda r: -r["indice"])
    os.makedirs(os.path.join(ROOT, "reports"), exist_ok=True)
    with open(os.path.join(ROOT, "reports", "sujets-index.md"), "w") as f:
        f.write(f"# Indice d'explosion des sujets — {today}\n\nShorts YouTube (recherche FR). Vitesse = vues/jour du meilleur short de 30 jours ou moins (âge compté au moins 1 jour). Saturation = part des shorts récents sous 2 000 vues. Indice = vitesse × (1 − saturation/2). Ce sont des indices de demande, pas des certitudes.\n\n")
        f.write("| # | Requête | Notre angle | Indice | Vitesse (vues/j) | Meilleur short ≤ 1 an | Saturation | Meilleur short récent |\n|---|---|---|---|---|---|---|---|\n")
        for i, r in enumerate(rows, 1):
            b = r["best"]
            age = f"{b[2]*24:.0f} h" if b and b[2] < 1 else (f"{b[2]:.0f} j" if b else "")
            bt = f"{b[0][:60].replace('|', '/')} ({n(b[1])} vues, {age})" if b else "—"
            f.write(f"| {i} | {r['q']} | {r['angle']} | {n(r['indice'])} | {n(r['vitesse'])} | {n(r['demande'])} | {int(r['saturation']*100)} % | {bt} |\n")
    write_idees(rows, today)
    path = os.path.join(ROOT, "data", "sujets-index.csv")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    new = not os.path.exists(path)
    with open(path, "a", newline="") as f:
        w = csv.writer(f)
        if new:
            w.writerow(["date", "requete", "indice", "vitesse", "demande", "saturation", "n_recent"])
        for r in rows:
            w.writerow([today, r["q"], r["indice"], r["vitesse"], r["demande"], r["saturation"], r["n_recent"]])
    print(f"{len(rows)} sujets classés")


if __name__ == "__main__":
    main()
