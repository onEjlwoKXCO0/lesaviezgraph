#!/usr/bin/env python3
"""Prolonge le jeton Meta de 60 jours et l'imprime sur stdout (le workflow le réenregistre en secret).
N'imprime rien si META_APP_ID / META_APP_SECRET ne sont pas définis (cas d'un jeton d'utilisateur
système, qui n'expire pas)."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import ig_api  # noqa: E402

new = ig_api.exchange_long_lived()
if not new:
    print("Pas de META_APP_ID/META_APP_SECRET : jeton supposé permanent (utilisateur système), rien à faire.", file=sys.stderr)
    sys.exit(0)
print(f"::add-mask::{new}", file=sys.stderr)
print(new)
