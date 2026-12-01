#!/usr/bin/env python3
"""Reels Instagram automatiques avec musique tendance (API Audio de Meta, connexion Facebook).

Le plan est dans content/reels.json (créneaux du vendredi et du samedi 21 h). Lancé toutes les heures :

  1. Le jour du Reel, dès 12 h (heure de Paris) : choisit le carrousel candidat qui a le meilleur ratio
     envois/portée (data/metrics.csv), récupère 3 musiques tendance et ouvre une issue GitHub
     « choisis le son » (notification sur le téléphone, avec un lien d'écoute par musique).
  2. À l'heure du créneau : lit ta réponse dans l'issue (1, 2 ou 3 ; 0 = ne pas publier ;
     sans réponse = la 1), publie le Reel avec cette musique, puis le Reel sur la Page Facebook.

Sans jetons Meta, l'issue sert de rappel : publier la vidéo à la main depuis la page « à publier ».

    python scripts/reels.py               # fait ce qui est dû maintenant
    DRY_RUN=1 python scripts/reels.py     # montre ce qui serait fait
"""
from __future__ import annotations

import csv
import json
import os
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

sys.path.insert(0, str(Path(__file__).parent))
import gh  # noqa: E402
import ig_api  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
PLAN = ROOT / "content/reels.json"
POSTS = ROOT / "content/posts.json"
METRICS = ROOT / "data/metrics.csv"
TZ = ZoneInfo("Europe/Paris")
PREPARE_HOUR = 12
DRY = os.environ.get("DRY_RUN") == "1"
VIDEO = {"boucle": "reel-boucle.mp4", "révélation": "reel-revelation.mp4", "revelation": "reel-revelation.mp4"}


def now() -> datetime:
    fake = os.environ.get("FAKE_NOW")  # tests
    return datetime.fromisoformat(fake) if fake else datetime.now(timezone.utc)


def slot_time(s: dict) -> datetime:
    return datetime.fromisoformat(f"{s['date']}T{s.get('time', '21:00')}").replace(tzinfo=TZ)


def meta_ready() -> bool:
    return bool((os.environ.get("META_ACCESS_TOKEN") or os.environ.get("IG_ACCESS_TOKEN")) and os.environ.get("IG_USER_ID"))


def ratio_by_post() -> dict[str, tuple[float, float]]:
    """Dernière mesure de chaque post : (envois/portée, enregistrements/portée)."""
    if not METRICS.exists():
        return {}
    last: dict[str, dict] = {}
    with METRICS.open(encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            last[r["post_id"]] = r
    out = {}
    for pid, r in last.items():
        reach = float(r.get("reach") or 0) or 1
        out[pid] = (float(r.get("shares") or 0) / reach, float(r.get("saved") or 0) / reach)
    return out


def candidates(slot: dict, posts: dict[str, dict], t: datetime) -> list[str]:
    if slot.get("candidates"):
        return slot["candidates"]
    week = [p for p in posts.values() if p.get("publish_at")
            and t - timedelta(days=7) <= datetime.fromisoformat(p["publish_at"]) <= t - timedelta(days=2)]
    return [p["id"] for p in sorted(week, key=lambda p: p["publish_at"])]


def pick(slot: dict, posts: dict[str, dict], t: datetime, used: set[str]) -> str | None:
    cands = [c for c in candidates(slot, posts, t) if c in posts and c not in used]
    if not cands:
        return None
    ratios = ratio_by_post()
    return max(cands, key=lambda c: (ratios.get(c, (-1, -1)), -cands.index(c)))


def video_url(pid: str, fmt: str) -> str:
    base = os.environ["PUBLIC_BASE_URL"].rstrip("/")
    return f"{base}/output/{pid}/{VIDEO.get(fmt, 'reel-revelation.mp4')}"


def prepare(slot: dict, posts: dict, used: set[str], t: datetime) -> None:
    pid = pick(slot, posts, t, used)
    if not pid:
        slot.update(status="skipped", note="aucun carrousel candidat")
        print("– créneau", slot["date"], ": aucun candidat")
        return
    slot["post_id"] = pid
    fmt = slot.get("format", "révélation")
    hook = next((s.get("headline") or s.get("statement", "") for s in posts[pid]["slides"] if s["type"] in ("hook", "mytho_q")), "").replace("*", "")
    head = f"{gh.mention()}**Reel de ce soir {slot.get('time', '21:00')}** : Nº{pid} « {hook} » (format {fmt})"
    if meta_ready():
        tracks = [] if DRY else ig_api.search_audio(3)
        slot["tracks"] = tracks
        lines = [head, "", "**Choisis la musique** : réponds `1`, `2` ou `3` en commentaire (sans réponse, je prends la 1 ; `0` = ne pas publier).", ""]
        lines += [f"{i}. **{tr['title']}** — {tr['artist']} ({tr['duration_s']} s) · [écouter]({tr['preview']})" for i, tr in enumerate(tracks, 1)]
        if not tracks:
            lines.append("_Aucune musique tendance renvoyée par l'API : le Reel partira sans musique, ou publie-le à la main._")
        title = f"🎵 Reel {slot['date']} : choisis le son (Nº{pid})"
    else:
        base = os.environ.get("PUBLIC_BASE_URL", "").rstrip("/")
        lines = [head, "", "Pas encore de jetons Meta : publie ce Reel à la main avec un son tendance.",
                 f"👉 {base}/output/a-publier.html#p{pid} (bouton « Reel »)"]
        title = f"🎬 Reel {slot['date']} à publier à la main (Nº{pid})"
    if DRY:
        print(title, "\n  " + "\n  ".join(lines[2:]))
        return
    issue = gh.create_issue(title, "\n".join(lines), ["reel"])
    slot.update(issue=issue.get("number"), status="prepared" if meta_ready() else "manual",
                prepared_at=t.isoformat(timespec="minutes"))
    print("✓ issue Reel", slot["date"], pid, issue.get("html_url"))


def read_choice(slot: dict) -> int:
    owner = os.environ.get("GITHUB_REPOSITORY_OWNER")
    choice = 1
    for c in gh.comments(slot["issue"]):
        if owner and (c.get("user") or {}).get("login") != owner:
            continue
        m = re.search(r"\b([0-3])\b", c.get("body") or "")
        if m:
            choice = int(m.group(1))
    return choice


def publish(slot: dict, posts: dict, t: datetime) -> None:
    pid = slot["post_id"]
    choice = 1 if DRY else read_choice(slot)
    if choice == 0:
        slot.update(status="skipped", note="annulé par l'utilisateur")
        if not DRY:
            gh.comment(slot["issue"], "OK, pas de Reel pour ce créneau.")
            gh.close(slot["issue"])
        print("– Reel annulé", slot["date"])
        return
    tracks = slot.get("tracks") or []
    audio = tracks[choice - 1]["audio_id"] if len(tracks) >= choice else None
    url, caption = video_url(pid, slot.get("format", "révélation")), posts[pid]["caption"]
    if DRY:
        print(f"DRY_RUN – publierait le Reel {pid} : {url} (musique {audio})")
        return
    res = ig_api.publish_reel(url, caption, audio)
    slot.update(res, status="published", audio_id=audio)
    msg = f"✅ Reel publié : {res.get('permalink')}"
    if os.environ.get("FB_PAGE_ID"):
        try:
            slot.update(ig_api.fb_reel(url, caption))
            msg += " · aussi publié sur la Page Facebook"
        except ig_api.IGError as e:
            msg += f" · Page Facebook : échec ({str(e)[:150]})"
    gh.comment(slot["issue"], msg)
    gh.close(slot["issue"])
    print("✓", msg)


def main() -> int:
    plan = json.loads(PLAN.read_text(encoding="utf-8"))
    posts = {p["id"]: p for p in json.loads(POSTS.read_text(encoding="utf-8"))["posts"]}
    t = now()
    used = {s["post_id"] for s in plan["slots"] if s.get("post_id")}
    changed = False
    for slot in plan["slots"]:
        st, when = slot.get("status"), slot_time(slot)
        if st in ("published", "skipped", "manual", "error"):
            continue
        try:
            if st is None and t >= when.replace(hour=PREPARE_HOUR, minute=0) and t < when + timedelta(hours=6):
                prepare(slot, posts, used, t)
                used.add(slot.get("post_id"))
                changed = True
            elif st == "prepared" and t >= when:
                publish(slot, posts, t)
                changed = True
        except Exception as e:  # noqa: BLE001
            slot.update(status="error", error=str(e)[:400])
            changed = True
            print("✗ Reel", slot["date"], e, file=sys.stderr)
            if slot.get("issue") and not DRY:
                try:
                    gh.comment(slot["issue"], f"❌ Échec de la publication automatique : `{str(e)[:300]}`\n\nPublie-le à la main depuis la page « à publier ».")
                except Exception:  # noqa: BLE001
                    pass
    if changed and not DRY:
        PLAN.write_text(json.dumps(plan, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
