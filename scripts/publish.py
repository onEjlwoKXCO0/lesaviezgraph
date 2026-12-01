#!/usr/bin/env python3
"""Publie le prochain carrousel 'ready' dont l'heure est passée (1 post max par exécution).

    PUBLIC_BASE_URL=https://<user>.github.io/<repo> python scripts/publish.py
    DRY_RUN=1 python scripts/publish.py     # montre ce qui serait publié, sans appel API

Les images doivent être accessibles publiquement en JPEG (exigence de l'API Meta) :
on utilise GitHub Pages qui sert le dossier output/.
"""
from __future__ import annotations

import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import ig_api  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
POSTS = ROOT / "content/posts.json"
DRY = os.environ.get("DRY_RUN") == "1"
AI_LABEL = os.environ.get("IG_AI_LABEL") == "1"  # label "Info IA" si visuels générés par IA


def due_posts(posts: list[dict]) -> list[dict]:
    now = datetime.now(timezone.utc)
    ready = [p for p in posts if p.get("status") == "ready" and p.get("publish_at")]
    ready = [p for p in ready if datetime.fromisoformat(p["publish_at"]) <= now]
    return sorted(ready, key=lambda p: p["publish_at"])


def publish(post: dict) -> dict:
    base = os.environ["PUBLIC_BASE_URL"].rstrip("/")
    slides = sorted((ROOT / "output" / post["id"]).glob("slide-*.jpg"))
    urls = [f"{base}/output/{post['id']}/{s.name}" for s in slides]
    if DRY:
        print("DRY_RUN – publierait :", post["id"], *urls, sep="\n  ")
        return {}
    return ig_api.publish_carousel(urls, post["caption"], post.get("alt_text"), ai_label=AI_LABEL)


def main() -> int:
    data = json.loads(POSTS.read_text(encoding="utf-8"))
    due = due_posts(data["posts"])
    if not due:
        print("Rien à publier.")
        return 0
    post = due[0]
    try:
        result = publish(post)
    except Exception as e:  # noqa: BLE001
        post["status"] = "error"
        post["last_error"] = str(e)[:500]
        print("✗", post["id"], e, file=sys.stderr)
        if not DRY:
            POSTS.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        return 1
    if not DRY:
        post.update(result, status="published")
        post.pop("last_error", None)
        POSTS.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print("✓ publié", post["id"], result.get("permalink"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
