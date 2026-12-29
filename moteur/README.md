# Moteur de globe — Le Saviez-Graph

Fabrique les vidéos 1080×1920 (30 i/s) : un globe Three.js avec la vraie photo satellite (NASA Blue Marble), les frontières Natural Earth, et une scène par vidéo (caméra, pays, étiquettes, compteurs, sous-titres).

Reconstruit le 29/12/2026 à partir du kit globe (VACATION WARS 4, `globe-standalone.html`) après la perte de l'ancien moteur, qui n'avait jamais été sauvegardé. **Règle : tout ce qui sert à une vidéo est commité ici le jour même.**

## Installer (depuis un clone neuf)
```bash
cd moteur && npm ci            # three, topojson-client, world-atlas, flag-icons
pip install --break-system-packages playwright opencv-python-headless soundfile numpy pillow rasterio
# Chrome : /usr/bin/google-chrome (sinon : python -m playwright install chromium, puis CHROME=… vide)
```

## Fabriquer une vidéo
1. **Scène** : `moteur/scenes/videoXXX.js` (copier une scène existante). Elle définit `window.seek(t)` et met `window.videoReady = true`.
   API du globe : `window.globe` = `{ scene, spin, tilt, camera, composer, earthMat, earth, clouds, byId, COUNTRIES, buildHighlight, tracePath, hitTest, toVec, TEX_W, TEX_H, setAutoSpin, step }`.
   Repère : `toVec(lat, lon)` → x = cos la cos lo, y = sin la, z = −cos la sin lo ; viser un lieu : `spin.y = −π/2 − lon`, `tilt.x = 0,9 × lat`.
2. **Images de contrôle** : `python moteur/capture.py videoXXX.js stills:0,2,6 /tmp/s` → regarder chaque image.
3. **Rendu** : `python moteur/capture.py videoXXX.js video:DUREE /tmp/f` (≈ 2,5 images/s ; `FLIST="0-95,260-275"` pour ne refaire que des morceaux). Plusieurs rendus peuvent tourner en même temps (port libre automatique).
4. **Son** : script `moteur/videos/<id>/mix.py` avec `mixlib` (`prep_voice`, `assemble` pour les comptes à rebours, `mix` avec les bruitages, `encode`).
5. **Contrôle** : `python moteur/mesure_rythme.py output/voix/<id>.mp4` (cibles : indice 0-3 s ≥ 5, changements ≥ 12/10 s, plan fixe ≤ 1,5 s), puis retranscription de la voix montée, puis images clés regardées.

## Contenu
| Chemin | Rôle |
|---|---|
| `globe.html` | page du globe (kit + photo NASA, frontières fines, sans nuages ni reflet en mode capture) ; charge `?scene=` |
| `capture.py` | serveur local + Chrome sans écran : images de contrôle ou toutes les images |
| `mesure_rythme.py` | mesure du rythme (recalée sur 043-048) |
| `mixlib.py` | voix, bruitages (+6 dB, règle du 28/12), limiteur, encodage |
| `flags.py`, `flags/` | drapeaux PNG (flag-icons, MIT) |
| `sfx/` | 97 bruitages CC0 (SFX Kit by Wyzowl, via sfx-brain-kit) + `sfx.json` (point d'impact) |
| `textures/` | NASA Blue Marble Next Generation juillet 2004, 8192×4096 (`earth-bm-8k.jpg`, par défaut depuis le 29/12, tiré du 21 600 px de assets.science.nasa.gov ; crédit « NASA Earth Observatory ») ; ancienne 4096 et Black Marble (domaine public). 16 384 = mémoire insuffisante (7 Go) |
| `scenes/` | une scène par vidéo (`videoPF.js` Polynésie, `videoMC.js` Mercator : récupérées ; les autres sont à refaire) |
| `data/` | données préparées (contours OSM, découpages, images satellite Sentinel-2 converties) |
| `fonts` | lien vers `assets/fonts` (Archivo, Space Grotesk, Inter, OFL) |

## Images satellite (gros plans)
Sentinel-2 via le MCP `gis-mcp` sur le PC de l'utilisateur (`download_satellite_imagery`, Documents\lsg-satellite), récupérées par `device_stage_files`, converties en JPG dans `data/` avec leur géoréférence. Mention obligatoire à l'écran et dans le commentaire épinglé : « Contains modified Copernicus Sentinel data [année] ».

## Manque connu (29/12/2026)
- Retranscription de la voix : faster-whisper, voir SOP-TECHNIQUE.md (nécessite *.hf.co autorisé).
