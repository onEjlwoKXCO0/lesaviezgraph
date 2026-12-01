"""Mini client GitHub Issues (notifications téléphone via l'app GitHub). Zéro dépendance."""
from __future__ import annotations

import json
import os
import urllib.request

API = "https://api.github.com"


def _send(req: urllib.request.Request):
    """Seul point de sortie réseau (remplacé par un faux dans les tests)."""
    with urllib.request.urlopen(req, timeout=30) as r:
        body = r.read().decode()
        return json.loads(body) if body.strip() else {}


def _req(method: str, path: str, payload: dict | None = None):
    repo, token = os.environ["GITHUB_REPOSITORY"], os.environ["GITHUB_TOKEN"]
    return _send(urllib.request.Request(
        f"{API}/repos/{repo}/{path}", method=method,
        data=json.dumps(payload).encode() if payload is not None else None,
        headers={"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json"}))


def mention() -> str:
    owner = os.environ.get("GITHUB_REPOSITORY_OWNER")
    return f"@{owner} " if owner else ""


def create_issue(title: str, body: str, labels: list[str] | None = None) -> dict:
    return _req("POST", "issues", {"title": title, "body": body, "labels": labels or []})


def comments(number: int) -> list[dict]:
    return _req("GET", f"issues/{number}/comments?per_page=100") or []


def comment(number: int, body: str) -> dict:
    return _req("POST", f"issues/{number}/comments", {"body": body})


def close(number: int) -> dict:
    return _req("PATCH", f"issues/{number}", {"state": "closed"})
