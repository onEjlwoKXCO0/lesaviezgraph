#!/usr/bin/env python3
"""Calendrier éditorial.

    python scripts/calendar.py          # affiche le calendrier + écrit content/calendar.md
    python scripts/calendar.py --plan   # donne une date aux posts 'verified'/'ready' sans publish_at

Les créneaux sont définis dans SLOTS (heure de Paris : 18 h 30 = midi au Québec). Le planificateur
évite deux posts du même pilier d'affilée.
"""
from __future__ import annotations

import json
import sys
from datetime import datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
POSTS = ROOT / "content/posts.json"
TZ = ZoneInfo("Europe/Paris")
# weekday (0 = lundi) -> heure. 5 carrousels / semaine (lun, mar, mer, jeu, dim) ; vendredi et samedi 21 h = Reels
# tirés des meilleurs carrousels (voir CLAUDE.md §10). Décidé le 01/12/2026 après la recherche sur la fréquence.
SLOTS = {0: "19:00", 1: "19:00", 2: "18:00", 3: "18:30", 6: "20:30"}
JOURS = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"]


def next_slots(after: datetime):
    day = after.astimezone(TZ).replace(hour=0, minute=0, second=0, microsecond=0)
    while True:
        if day.weekday() in SLOTS:
            h, m = map(int, SLOTS[day.weekday()].split(":"))
            slot = day.replace(hour=h, minute=m)
            if slot > after:
                yield slot
        day += timedelta(days=1)


def plan(data: dict) -> None:
    posts = data["posts"]
    taken = [datetime.fromisoformat(p["publish_at"]) for p in posts if p.get("publish_at")]
    start = max(taken + [datetime.now(TZ)])
    todo = [p for p in posts if p.get("status") in ("verified", "ready") and not p.get("publish_at")]
    last_pillar = None
    gen = next_slots(start)
    while todo:
        pick = next((p for p in todo if p["pillar"] != last_pillar), todo[0])
        pick["publish_at"] = next(gen).isoformat()
        last_pillar = pick["pillar"]
        todo.remove(pick)
        print("→", pick["id"], pick["publish_at"])
    POSTS.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def show(data: dict) -> None:
    rows = sorted((p for p in data["posts"] if p.get("publish_at")), key=lambda p: p["publish_at"])
    lines = ["# Calendrier éditorial", "", "| Date | Post | Pilier | Statut | Hook |", "|---|---|---|---|---|"]
    for p in rows:
        d = datetime.fromisoformat(p["publish_at"]).astimezone(TZ)
        hook = next((s.get("headline") or s.get("statement", "") for s in p["slides"] if s["type"] in ("hook", "mytho_q")), "").replace("*", "")
        lines.append(f"| {JOURS[d.weekday()]} {d:%d/%m %H:%M} | {p['id']} | {p['pillar']} | {p['status']} | {hook[:60]} |")
    (ROOT / "content/calendar.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))


if __name__ == "__main__":
    data = json.loads(POSTS.read_text(encoding="utf-8"))
    if "--plan" in sys.argv:
        plan(data)
    show(data)
