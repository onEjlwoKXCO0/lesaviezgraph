#!/usr/bin/env python3
"""Page Facebook : republie en NATIF (pas en partage depuis Instagram, qui touche moins de monde)
chaque carrousel publié sur Instagram, le lendemain matin. 1 post par exécution (le workflow tourne
3 fois dans la matinée), pour ne pas en envoyer 3 d'un coup après le lancement.

    python scripts/facebook.py
    DRY_RUN=1 python scripts/facebook.py

Important : NE PAS cocher « Partager sur Facebook » dans Instagram, sinon doublon.
"""
from __future__ import annotations

import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

sys.path.insert(0, str(Path(__file__).parent))
import ig_api  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
POSTS = ROOT / "content/posts.json"
TZ = ZoneInfo("Europe/Paris")
DRY = os.environ.get("DRY_RUN") == "1"


def fb_caption(caption: str) -> str:
    """Même texte, sans les hashtags (peu utiles sur Facebook)."""
    lines = [ln for ln in caption.splitlines() if not ln.strip().startswith("#")]
    return "\n".join(lines).strip()


def main() -> int:
    if not os.environ.get("FB_PAGE_ID"):
        print("FB_PAGE_ID absent : rien à faire.")
        return 0
    data = json.loads(POSTS.read_text(encoding="utf-8"))
    today = (datetime.fromisoformat(os.environ["FAKE_NOW"]) if os.environ.get("FAKE_NOW") else datetime.now(timezone.utc)).astimezone(TZ).date()
    base = os.environ["PUBLIC_BASE_URL"].rstrip("/")
    due = [p for p in data["posts"] if p.get("status") == "published" and not p.get("fb_post_id") and not p.get("fb_error") and p.get("publish_at")
           and datetime.fromisoformat(p["publish_at"]).astimezone(TZ).date() < today]
    if not due:
        print("Rien à publier sur Facebook.")
        return 0
    p = sorted(due, key=lambda x: x["publish_at"])[0]
    urls = [f"{base}/output/{p['id']}/{s.name}" for s in sorted((ROOT / "output" / p["id"]).glob("slide-*.jpg"))]
    if DRY:
        print("DRY_RUN – Facebook publierait", p["id"], len(urls), "images")
        return 0
    try:
        p.update(ig_api.fb_photos_post(urls, fb_caption(p["caption"])))
        print("✓ Facebook", p["id"], p["fb_post_id"])
    except ig_api.IGError as e:
        p["fb_error"] = str(e)[:300]
        print("✗ Facebook", p["id"], e, file=sys.stderr)
    POSTS.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
