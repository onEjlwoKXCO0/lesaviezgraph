# Le Saviez-Graph (@lesaviezgraph) — fun facts vérifiés en infographie, automatisés et gratuits

Tout est expliqué dans **[CLAUDE.md](CLAUDE.md)** (stratégie, design, process, setup).

Démarrage rapide :
```bash
pip install playwright && playwright install chromium
python scripts/render.py        # → output/<id>/slide-XX.jpg
python scripts/reel.py 001      # → output/001/reel-boucle.mp4 + reel-revelation.mp4 (ffmpeg)
python scripts/package.py       # → dossiers « à publier » + output/a-publier.html
python scripts/calendar.py      # calendrier éditorial
python -m unittest tests/test_automation.py   # tests de l'automatisation (API simulées)
```

## Qui fait quoi

| | Le robot (GitHub Actions, gratuit) | Toi |
|---|---|---|
| **Instagram carrousel** | rendu, notification à l'heure, page avec bouton « 📲 Instagram » (images + légende en 1 geste), détection de la publication, stats | ajouter le son, coller, publier, partager en Story (≈ 1 min) |
| **Instagram Reel** (ven, sam 21 h) | choisit le meilleur carrousel, propose 3 musiques tendance, publie avec celle choisie | répondre 1, 2 ou 3 à la notification |
| **Facebook** | publication native du carrousel le lendemain matin + Reels | rien |
| **TikTok** | brouillon déposé dans ta boîte TikTok | ajouter le son, publier (≈ 30 s) |

Mise en place : onglet « Branchements » de la base éditoriale et CLAUDE.md §13.
