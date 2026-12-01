#!/usr/bin/env python3
"""TikTok : envoie la vidéo d'un post en BROUILLON dans la boîte de réception TikTok (Content Posting
API, mode « upload »). Tu ouvres la notification TikTok, ajoutes un son tendance et publies.

Pourquoi un brouillon et pas une publication directe : sans audit TikTok, une appli ne peut publier
qu'en privé, et l'API ne sait pas choisir un son tendance. Le brouillon contourne les deux.

    python scripts/tiktok.py --auth-url          # 1re fois : lien d'autorisation à ouvrir sur le téléphone
    python scripts/tiktok.py --exchange CODE     # 1re fois : échange le code contre les jetons
    python scripts/tiktok.py --draft 003         # envoie le brouillon du post 003
    python scripts/tiktok.py --refresh           # rafraîchit le jeton (chaque semaine, workflow)
    DRY_RUN=1 python scripts/tiktok.py --draft 003

Secrets : TIKTOK_CLIENT_KEY, TIKTOK_CLIENT_SECRET, TIKTOK_REFRESH_TOKEN (180 jours, CHANGE à chaque
rafraîchissement : le nouveau est écrit dans .tiktok_refresh, que le workflow réenregistre en secret).
Variable : PUBLIC_BASE_URL (sert d'adresse de retour : <PUBLIC_BASE_URL>/tiktok/callback.html).
Limites TikTok : 5 brouillons en attente par 24 h, 6 requêtes/minute.
"""
from __future__ import annotations

import json
import os
import secrets
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
API = "https://open.tiktokapis.com/v2"
NEW_REFRESH = ROOT / ".tiktok_refresh"
DRY = os.environ.get("DRY_RUN") == "1"


class TikTokError(RuntimeError):
    pass


def _send(req: urllib.request.Request) -> dict:
    """Seul point de sortie réseau (remplacé par un faux dans les tests)."""
    try:
        with urllib.request.urlopen(req, timeout=90) as r:
            body = r.read().decode()
            return json.loads(body) if body.strip() else {}
    except urllib.error.HTTPError as e:
        raise TikTokError(f"{req.get_method()} {req.full_url.split('?')[0]} -> {e.code}: {e.read().decode(errors='replace')}") from None


def configured() -> bool:
    return all(os.environ.get(k) for k in ("TIKTOK_CLIENT_KEY", "TIKTOK_CLIENT_SECRET", "TIKTOK_REFRESH_TOKEN"))


def redirect_uri() -> str:
    return os.environ.get("PUBLIC_BASE_URL", "").rstrip("/") + "/tiktok/callback.html"


def _token_call(fields: dict) -> dict:
    fields = {"client_key": os.environ["TIKTOK_CLIENT_KEY"], "client_secret": os.environ["TIKTOK_CLIENT_SECRET"], **fields}
    req = urllib.request.Request(f"{API}/oauth/token/", data=urllib.parse.urlencode(fields).encode(), method="POST",
                                 headers={"Content-Type": "application/x-www-form-urlencoded"})
    res = _send(req)
    if "access_token" not in res:
        raise TikTokError(f"jeton refusé : {res}")
    return res


def access_token() -> str:
    res = _token_call({"grant_type": "refresh_token", "refresh_token": os.environ["TIKTOK_REFRESH_TOKEN"]})
    if res.get("refresh_token") and res["refresh_token"] != os.environ["TIKTOK_REFRESH_TOKEN"]:
        NEW_REFRESH.write_text(res["refresh_token"])          # le workflow le remet en secret
        os.environ["TIKTOK_REFRESH_TOKEN"] = res["refresh_token"]
    return res["access_token"]


def send_draft(video: Path) -> str:
    """Envoie une vidéo locale en brouillon. Renvoie le publish_id."""
    size = video.stat().st_size
    if DRY:
        print(f"DRY_RUN – brouillon TikTok : {video} ({size} octets)")
        return "dry-run"
    tok = access_token()
    init = _send(urllib.request.Request(
        f"{API}/post/publish/inbox/video/init/", method="POST",
        data=json.dumps({"source_info": {"source": "FILE_UPLOAD", "video_size": size, "chunk_size": size,
                                         "total_chunk_count": 1}}).encode(),
        headers={"Authorization": f"Bearer {tok}", "Content-Type": "application/json; charset=UTF-8"}))
    if (init.get("error") or {}).get("code", "ok") != "ok":
        raise TikTokError(f"init : {init['error']}")
    data = init["data"]
    _send(urllib.request.Request(data["upload_url"], data=video.read_bytes(), method="PUT", headers={
        "Content-Type": "video/mp4", "Content-Length": str(size), "Content-Range": f"bytes 0-{size - 1}/{size}"}))
    return data["publish_id"]


def video_for(pid: str) -> Path:
    for name in ("reel-revelation.mp4", "reel-boucle.mp4"):
        for p in (ROOT / "output" / pid / "a-publier" / name, ROOT / "output" / pid / name):
            if p.exists():
                return p
    raise TikTokError(f"pas de vidéo pour le post {pid} (lancer package.py)")


def main(argv: list[str]) -> int:
    if "--auth-url" in argv:
        q = urllib.parse.urlencode({"client_key": os.environ["TIKTOK_CLIENT_KEY"], "response_type": "code",
                                    "scope": "user.info.basic,video.upload", "redirect_uri": redirect_uri(),
                                    "state": secrets.token_urlsafe(8)})
        print(f"https://www.tiktok.com/v2/auth/authorize/?{q}")
        return 0
    if "--exchange" in argv:
        code = argv[argv.index("--exchange") + 1]
        res = _token_call({"grant_type": "authorization_code", "code": code, "redirect_uri": redirect_uri()})
        NEW_REFRESH.write_text(res["refresh_token"])
        print("✓ jetons obtenus, portée :", res.get("scope"), "— refresh token écrit dans .tiktok_refresh")
        return 0
    if "--refresh" in argv:  # garde la connexion vivante (le refresh token dure 180 jours et change à chaque fois)
        access_token()
        print("✓ jeton TikTok rafraîchi")
        return 0
    if "--draft" in argv:
        pid = argv[argv.index("--draft") + 1]
        print("✓ brouillon TikTok envoyé :", send_draft(video_for(pid)))
        return 0
    print(__doc__)
    return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
