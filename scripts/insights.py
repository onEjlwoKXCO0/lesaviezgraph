#!/usr/bin/env python3
"""Collecte les stats des posts publiés + génère le rapport de performance.

    python scripts/insights.py            # appelle l'API, ajoute à data/metrics.csv, écrit reports/latest.md
    python scripts/insights.py --report   # régénère seulement le rapport depuis le CSV (pas d'API)

Score viral (0-100+) pondéré selon les signaux qu'Instagram dit privilégier :
envois (DM) > enregistrements > commentaires > likes, rapportés à la portée.
"""
from __future__ import annotations

import csv
import json
import sys
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import ig_api  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
POSTS = ROOT / "content/posts.json"
METRICS = ROOT / "data/metrics.csv"
FOLLOWERS = ROOT / "data/followers.csv"
REPORT = ROOT / "reports/latest.md"

FULL = ["reach", "views", "likes", "comments", "shares", "saved", "total_interactions", "follows", "profile_visits"]
CORE = ["reach", "views", "likes", "comments", "shares", "saved"]
COLS = ["collected_at", "post_id", "pillar", "media_id", "hours_live"] + FULL


def fetch_media(media_id: str) -> dict:
    for metrics in (FULL, CORE):
        try:
            res = ig_api.call("GET", f"{media_id}/insights", {"metric": ",".join(metrics)})
            return {m["name"]: (m.get("values") or [{}])[0].get("value", m.get("total_value", {}).get("value"))
                    for m in res.get("data", [])}
        except ig_api.IGError as e:
            last = e
    raise last  # noqa: F821


def _norm(t: str) -> str:
    return " ".join((t or "").lower().split())[:60]


def link_manual(data: dict) -> bool:
    """Mode mixte : retrouve sur Instagram les posts publiés à la main (même début de légende)
    et leur attache media_id, permalink et published_at. Renvoie True si posts.json a changé."""
    todo = [p for p in data["posts"] if not p.get("media_id") and p.get("status") in ("ready", "verified") and p.get("caption")]
    if not todo:
        return False
    try:
        media = ig_api.call("GET", f"{ig_api.user_id()}/media",
                            {"fields": "id,caption,timestamp,permalink", "limit": "50"}).get("data", [])
    except ig_api.IGError as e:
        print("✗ liste des médias", e, file=sys.stderr)
        return False
    by_cap = {_norm(m.get("caption")): m for m in media if m.get("caption")}
    changed = False
    for p in todo:
        m = by_cap.get(_norm(p["caption"]))
        if m:
            p.update(media_id=m["id"], permalink=m.get("permalink"), published_at=m.get("timestamp"), status="published")
            changed = True
            print("↺ retrouvé sur Instagram :", p["id"], m.get("permalink"))
    return changed


def collect() -> None:
    data = json.loads(POSTS.read_text(encoding="utf-8"))
    if link_manual(data):
        POSTS.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    posts = data["posts"]
    now = datetime.now(timezone.utc)
    METRICS.parent.mkdir(exist_ok=True)
    new = not METRICS.exists()
    with METRICS.open("a", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=COLS)
        if new:
            w.writeheader()
        for p in posts:
            if p.get("status") != "published" or not p.get("media_id"):
                continue
            try:
                m = fetch_media(p["media_id"])
            except ig_api.IGError as e:
                print("✗", p["id"], e, file=sys.stderr)
                continue
            pub = datetime.fromisoformat((p.get("published_at") or p["publish_at"]).replace("+0000", "+00:00"))
            row = {"collected_at": now.isoformat(timespec="minutes"), "post_id": p["id"], "pillar": p["pillar"],
                   "media_id": p["media_id"], "hours_live": round((now - pub).total_seconds() / 3600, 1)}
            row.update({k: m.get(k, "") for k in FULL})
            w.writerow(row)
            print("✓", p["id"], {k: row[k] for k in CORE})
    try:
        acc = ig_api.call("GET", ig_api.user_id(), {"fields": "followers_count,media_count"})
        new_f = not FOLLOWERS.exists()
        with FOLLOWERS.open("a", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            if new_f:
                w.writerow(["collected_at", "followers", "media_count"])
            w.writerow([now.isoformat(timespec="minutes"), acc.get("followers_count"), acc.get("media_count")])
    except ig_api.IGError as e:
        print("✗ compte", e, file=sys.stderr)


def num(v) -> float:
    try:
        return float(v)
    except (TypeError, ValueError):
        return 0.0


def score(r: dict) -> float:
    reach = num(r["reach"]) or 1
    return round((3 * num(r["shares"]) + 2 * num(r["saved"]) + num(r["comments"]) + 0.5 * num(r["likes"])) / reach * 100, 2)


def report() -> None:
    if not METRICS.exists():
        print("Pas encore de données.")
        return
    rows = list(csv.DictReader(METRICS.open(encoding="utf-8")))
    latest: dict[str, dict] = {}
    for r in rows:  # dernière mesure par post
        latest[r["post_id"]] = r
    posts = {p["id"]: p for p in json.loads(POSTS.read_text(encoding="utf-8"))["posts"]}
    ranked = sorted(latest.values(), key=score, reverse=True)
    out = [f"# Rapport performance — {datetime.now().strftime('%Y-%m-%d')}", "",
           "Score viral = (3×envois + 2×enreg. + comm. + 0,5×likes) / portée × 100", "",
           "| # | Post | Pilier | Portée | Vues | Envois | Enreg. | Envois/portée | Score |",
           "|---|---|---|---:|---:|---:|---:|---:|---:|"]
    for i, r in enumerate(ranked, 1):
        hook = next((s.get("headline", "") for s in posts.get(r["post_id"], {}).get("slides", []) if s["type"] == "hook"), "")
        hook = hook.replace("*", "")[:48]
        spr = num(r["shares"]) / (num(r["reach"]) or 1) * 100
        out.append(f"| {i} | {r['post_id']} – {hook} | {r['pillar']} | {int(num(r['reach']))} | {int(num(r['views']))} | "
                   f"{int(num(r['shares']))} | {int(num(r['saved']))} | {spr:.2f} % | **{score(r)}** |")
    by_p = defaultdict(list)
    for r in latest.values():
        by_p[r["pillar"]].append(score(r))
    out += ["", "## Par pilier (score moyen)", ""]
    for pil, sc in sorted(by_p.items(), key=lambda kv: -sum(kv[1]) / len(kv[1])):
        out.append(f"- **{pil}** : {sum(sc)/len(sc):.2f} ({len(sc)} posts)")
    out += ["", "## Règles de décision", "",
            "- Top 20 % du score → refaire le même angle (nouveau fait, même template) sous 7 jours + en faire un Reel.",
            "- Envois/portée < 0,5 % après 72 h → changer le hook (pas le fait), republier dans 6–8 semaines.",
            "- Pilier en bas du classement 3 semaines de suite → réduire sa fréquence de moitié."]
    REPORT.parent.mkdir(exist_ok=True)
    REPORT.write_text("\n".join(out) + "\n", encoding="utf-8")
    print("✓ rapport →", REPORT.relative_to(ROOT))


if __name__ == "__main__":
    if "--report" not in sys.argv:
        collect()
    report()
