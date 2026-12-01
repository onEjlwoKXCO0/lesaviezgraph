"""Client Meta (Instagram API avec connexion Facebook + Page Facebook) — zéro dépendance, gratuit.

Pourquoi la connexion Facebook (et plus « Instagram Login ») : c'est la seule qui donne accès à
l'API Audio (musique tendance sur les Reels, lancée le 01/06/2026) et à la Page Facebook.

Variables d'environnement (secrets GitHub) :
  META_ACCESS_TOKEN  jeton utilisateur : idéalement celui d'un « utilisateur système » (Business
                     Manager, n'expire pas) ; sinon un jeton long de 60 jours (refresh_token.py le prolonge)
  IG_USER_ID         id du compte Instagram pro (champ instagram_business_account de la Page)
  FB_PAGE_ID         id de la Page Facebook liée
  META_APP_ID / META_APP_SECRET   facultatifs : seulement pour prolonger un jeton de 60 jours
  GRAPH_VERSION      défaut v25.0
  IG_ACCESS_TOKEN    ancien nom de META_ACCESS_TOKEN, encore accepté
"""
from __future__ import annotations

import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request

HOST = os.environ.get("GRAPH_HOST", "https://graph.facebook.com").rstrip("/")
VERSION = os.environ.get("GRAPH_VERSION", "v25.0")
RUPLOAD = "https://rupload.facebook.com/video-upload"


class IGError(RuntimeError):
    pass


def _send(req: urllib.request.Request) -> dict:
    """Seul point de sortie réseau (remplacé par un faux dans les tests)."""
    try:
        with urllib.request.urlopen(req, timeout=90) as r:
            return json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        raise IGError(f"{req.get_method()} {req.full_url.split('?')[0]} -> {e.code}: {e.read().decode(errors='replace')}") from None


def token() -> str:
    tok = os.environ.get("META_ACCESS_TOKEN") or os.environ.get("IG_ACCESS_TOKEN")
    if not tok:
        raise IGError("META_ACCESS_TOKEN manquant")
    return tok


def call(method: str, path: str, params: dict | None = None, *, tok: str | None = None,
         versioned: bool = True, host: str | None = None, headers: dict | None = None) -> dict:
    params = {k: (json.dumps(v) if isinstance(v, (dict, list)) else v) for k, v in (params or {}).items() if v is not None}
    if not (headers and "Authorization" in headers):
        params["access_token"] = tok or token()
    base = (host or HOST).rstrip("/")
    url = f"{base}/{VERSION}/{path.lstrip('/')}" if versioned else f"{base}/{path.lstrip('/')}"
    data = None
    if method == "GET":
        url += "?" + urllib.parse.urlencode(params)
    else:
        data = urllib.parse.urlencode(params).encode()
    return _send(urllib.request.Request(url, data=data, method=method, headers=headers or {}))


def user_id() -> str:
    uid = os.environ.get("IG_USER_ID")
    if not uid:
        raise IGError("IG_USER_ID manquant")
    return uid


def page_id() -> str:
    pid = os.environ.get("FB_PAGE_ID")
    if not pid:
        raise IGError("FB_PAGE_ID manquant")
    return pid


_PAGE_TOKEN: str | None = None


def page_token() -> str:
    """Jeton de Page, dérivé du jeton utilisateur (pas besoin de le stocker)."""
    global _PAGE_TOKEN
    if not _PAGE_TOKEN:
        res = call("GET", page_id(), {"fields": "access_token"})
        _PAGE_TOKEN = res.get("access_token") or ""
        if not _PAGE_TOKEN:
            raise IGError("pas de jeton de Page : vérifier pages_show_list / pages_manage_posts")
    return _PAGE_TOKEN


# ------------------------------------------------------------------ Instagram
def wait_finished(container_id: str, tries: int = 40, pause: float = 5) -> None:
    for _ in range(tries):
        st = call("GET", container_id, {"fields": "status_code"}).get("status_code")
        if st == "FINISHED":
            return
        if st in ("ERROR", "EXPIRED"):
            raise IGError(f"conteneur {container_id} : {st}")
        time.sleep(pause)
    raise IGError(f"conteneur {container_id} : délai dépassé")


def _publish(container_id: str) -> dict:
    media = call("POST", f"{user_id()}/media_publish", {"creation_id": container_id})
    info = call("GET", media["id"], {"fields": "permalink,timestamp"})
    return {"media_id": media["id"], "permalink": info.get("permalink"), "published_at": info.get("timestamp")}


def publish_carousel(image_urls: list[str], caption: str, alt_text: str | None = None, ai_label: bool = False) -> dict:
    if not 2 <= len(image_urls) <= 10:
        raise IGError(f"{len(image_urls)} images (un carrousel en accepte 2 à 10)")
    uid, children = user_id(), []
    for i, url in enumerate(image_urls):
        params = {"image_url": url, "is_carousel_item": "true"}
        if i == 0 and alt_text:
            params["alt_text"] = alt_text
        try:
            children.append(call("POST", f"{uid}/media", params)["id"])
        except IGError as e:  # alt_text refusé sur un enfant -> sans
            if "alt_text" not in params:
                raise
            params.pop("alt_text")
            children.append(call("POST", f"{uid}/media", params)["id"])
            print("  (texte alt refusé par l'API :", str(e)[:120], ")")
    for c in children:
        wait_finished(c)
    car = call("POST", f"{uid}/media", {"media_type": "CAROUSEL", "children": ",".join(children), "caption": caption,
                                        "is_ai_generated": "true" if ai_label else None})
    wait_finished(car["id"])
    return _publish(car["id"])


def search_audio(n: int = 3, min_ms: int = 12000, query: str | None = None) -> list[dict]:
    """Musiques tendance autorisées pour l'usage par API (sans requête = tendances)."""
    res = call("GET", "ig_audio", {"audio_type": "music", "user_id": user_id(), "search_query": query})
    tracks = [t for t in res.get("data", []) if int(t.get("duration_in_ms") or 0) >= min_ms]
    return [{"audio_id": str(t["audio_id"]), "title": t.get("title", "?"), "artist": t.get("display_artist", ""),
             "preview": t.get("on_platform_audio_preview_link") or t.get("download_url") or "",
             "duration_s": round(int(t.get("duration_in_ms") or 0) / 1000)} for t in tracks[:n]]


def publish_reel(video_url: str, caption: str, audio_id: str | None = None, share_to_feed: bool = True,
                 cover_url: str | None = None) -> dict:
    params = {"media_type": "REELS", "video_url": video_url, "caption": caption,
              "share_to_feed": "true" if share_to_feed else "false", "cover_url": cover_url}
    if audio_id:  # nos vidéos sont muettes : son de la vidéo à 0, musique à 100
        params["audio_configuration"] = {"audio_id": audio_id, "audio_volume": 100, "video_volume": 0}
    cont = call("POST", f"{user_id()}/media", params)
    wait_finished(cont["id"], tries=60)
    return _publish(cont["id"])


# ------------------------------------------------------------------ Page Facebook
def fb_photos_post(image_urls: list[str], message: str) -> dict:
    """Publication native multi-photos sur la Page (photos non publiées puis post qui les attache)."""
    pt, pid = page_token(), page_id()
    ids = [call("POST", f"{pid}/photos", {"url": u, "published": "false"}, tok=pt)["id"] for u in image_urls]
    params = {"message": message}
    for i, fid in enumerate(ids):
        params[f"attached_media[{i}]"] = {"media_fbid": fid}
    res = call("POST", f"{pid}/feed", params, tok=pt)
    return {"fb_post_id": res.get("id")}


def fb_reel(video_url: str, description: str) -> dict:
    pt, pid = page_token(), page_id()
    start = call("POST", f"{pid}/video_reels", {"upload_phase": "start"}, tok=pt)
    vid = start["video_id"]
    call("POST", vid, host=RUPLOAD, headers={"Authorization": f"OAuth {pt}", "file_url": video_url})
    for _ in range(40):
        st = call("GET", vid, {"fields": "status"}, tok=pt).get("status", {})
        if (st.get("uploading_phase") or {}).get("status") == "complete" or st.get("video_status") in ("upload_complete", "ready"):
            break
        if st.get("video_status") == "error":
            raise IGError(f"Reel Facebook {vid} : {st}")
        time.sleep(5)
    call("POST", f"{pid}/video_reels", {"video_id": vid, "upload_phase": "finish", "video_state": "PUBLISHED",
                                        "description": description}, tok=pt)
    return {"fb_reel_id": vid}


# ------------------------------------------------------------------ jeton
def exchange_long_lived() -> str | None:
    """Prolonge un jeton utilisateur de 60 jours (inutile avec un utilisateur système)."""
    app, secret = os.environ.get("META_APP_ID"), os.environ.get("META_APP_SECRET")
    if not (app and secret):
        return None
    res = call("GET", "oauth/access_token", {"grant_type": "fb_exchange_token", "client_id": app,
                                             "client_secret": secret, "fb_exchange_token": token()})
    return res.get("access_token")
