#!/usr/bin/env python3
"""À l'heure prévue d'un carrousel : prépare tout pour que tu n'aies plus qu'à ajouter la musique.

  1. TikTok : envoie la vidéo du post en brouillon dans ta boîte TikTok (si les secrets TikTok existent).
  2. Ouvre une issue GitHub (= notification sur le téléphone) avec le lien direct vers le post sur la
     page « à publier » : un bouton y envoie les images à Instagram et copie la légende en un geste.

    GITHUB_TOKEN=... GITHUB_REPOSITORY=user/repo PUBLIC_BASE_URL=https://user.github.io/repo python scripts/remind.py
    DRY_RUN=1 python scripts/remind.py      # affiche les rappels sans rien créer

Un post est rappelé une seule fois (champ "reminded_at"). Il passe en "published" tout seul quand
insights.py retrouve la publication sur Instagram (même début de légende).
"""
from __future__ import annotations

import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import gh  # noqa: E402
import tiktok  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
POSTS = ROOT / "content/posts.json"
DRY = os.environ.get("DRY_RUN") == "1"


def tiktok_line(pid: str) -> str:
    if not tiktok.configured():
        return "🎵 **TikTok** : pas encore branché. Partage la vidéo depuis la page (bouton « TikTok »)."
    try:
        tiktok.send_draft(tiktok.video_for(pid))
        return "🎵 **TikTok** : brouillon envoyé ✓. Ouvre la notification TikTok › ajoute un son › colle la légende › Publier."
    except Exception as e:  # noqa: BLE001
        print("✗ TikTok", pid, e, file=sys.stderr)
        return f"🎵 **TikTok** : le brouillon n'est pas passé (`{str(e)[:160]}`). Partage la vidéo depuis la page (bouton « TikTok »)."


def body_for(p: dict, base: str) -> str:
    pid = p["id"]
    link = f"{base}/output/a-publier.html#p{pid}" if base else "(PUBLIC_BASE_URL manquant)"
    return "\n".join([
        f"{gh.mention()}**C'est l'heure du post {pid}** 📲",
        "",
        "👉 **Ouvre la page « À publier » depuis l'icône de ton écran d'accueil** (Chrome).",
        f"Le lien ci-dessous s'ouvre dans GitHub, où le partage d'images ne marche pas : si tu le touches, menu ⋮ › « Ouvrir dans Chrome ». {link}",
        "",
        "**Instagram (1 min)**",
        "1. Sur la page, touche **« 📲 Instagram »** (une 2e fois si les images chargent) : la légende est copiée, les images partent dans Instagram (choisis « Fil »).",
        "2. **Ratio › 4:5** (sinon Instagram coupe le haut et le bas), puis ajoute un **son tendance** (calme ou instrumental).",
        "3. Colle la légende. Paramètres avancés › Texte alternatif : bouton « Copier le texte alt » de la page.",
        ("4. **Ne coche pas « Partager sur Facebook »** : le robot publie la version Facebook native demain matin."
         if os.environ.get("FB_AUTO") == "1" else "4. Coche « Partager aussi sur Facebook »."),
        "5. Publie, puis « Ajouter à ta story ». Réponds aux commentaires pendant la 1re heure.",
        "",
        tiktok_line(pid) if not DRY else "🎵 TikTok : (DRY_RUN)",
        "",
        "<details><summary>Légende</summary>", "", "```", p.get("caption", ""), "```", "</details>",
        "",
        "Rien d'autre : le robot détecte la publication demain matin et suit les stats.",
    ])


def main() -> None:
    data = json.loads(POSTS.read_text(encoding="utf-8"))
    base = os.environ.get("PUBLIC_BASE_URL", "").rstrip("/")
    now = datetime.fromisoformat(os.environ["FAKE_NOW"]) if os.environ.get("FAKE_NOW") else datetime.now(timezone.utc)
    changed = False
    for p in sorted(data["posts"], key=lambda x: x.get("publish_at") or "9"):
        if p.get("status") != "ready" or p.get("reminded_at") or not p.get("publish_at"):
            continue
        if datetime.fromisoformat(p["publish_at"]) > now:
            continue
        title = f"📲 À publier maintenant : Nº{p['id']}"
        body = body_for(p, base)
        if DRY:
            print(title, "\n", body[:600], "…\n")
            continue
        issue = gh.create_issue(title, body, ["à publier"])
        p["reminded_at"] = now.isoformat(timespec="minutes")
        changed = True
        print("✓ rappel", p["id"], issue.get("html_url"))
    if changed:
        POSTS.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
