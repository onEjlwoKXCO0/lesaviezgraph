# SOP technique — mises en place réutilisables

> Procédures déjà réalisées et vérifiées, à réutiliser telles quelles dans d'autres projets.
> **Règle : chaque nouvelle mise en place technique (outil, connecteur, MCP, automatisation) est ajoutée ici le jour même**, avec les étapes réelles, les pièges rencontrés et la façon de vérifier que ça marche.
> Ordinateur de référence : Windows, Claude Desktop, Anaconda installé dans `C:\Users\Gauthier\Nouveau dossier`.

---

## 0. Règles communes

- **Jamais de clé, jeton ou mot de passe dans la conversation.** Ils vont dans les fichiers de configuration locaux ou dans les secrets GitHub.
- **Avant de dire « impossible »**, chercher sur le web s'il existe un MCP ou un outil qui le fait (raté du 24/12/2026 : on a affirmé à tort que les MCP NASA/Google ne renvoyaient pas d'images).
- **Vérifier l'état d'un serveur MCP local** : depuis une conversation reliée à l'ordinateur, Claude appelle `get_device_info` → champ `localMcpServers` (états : announced, failed, starting…). Dans l'appli : Paramètres › Application de bureau › « Serveurs MCP locaux ».
- **Redémarrer Claude Desktop pour de vrai** : fermer la fenêtre ne suffit pas. Gestionnaire des tâches (Ctrl + Maj + Échap) › clic droit sur chaque ligne « Claude » › Fin de tâche, puis relancer.
- **Licences** : vérifier la licence d'une image ou d'une donnée avant de la publier, et noter la mention obligatoire.

---

## 1. Ajouter un serveur MCP local à Claude Desktop (Windows) — procédure générique

1. **Installer le serveur dans un environnement Python séparé** (Anaconda Prompt) :
   ```
   conda create -n <nom> python=3.11 -y
   conda activate <nom>
   pip install "<paquet>"
   where <commande>
   ```
   Garder le chemin affiché par `where` (ex. `C:\Users\Gauthier\Nouveau dossier\envs\<nom>\Scripts\<commande>.exe`).
2. **Ouvrir le bon fichier de configuration** : Claude Desktop › Paramètres › Application de bureau › « Modifier la configuration ». Ne pas deviner le chemin : sur ce PC, c'est `C:\Users\Gauthier\AppData\Local\Claude-Data\claude_pzs8sxrjxfjjc\claude_desktop_config.json` (et non `%APPDATA%\Claude\` comme dans la plupart des tutos).
3. **Ajouter la section `mcpServers`** tout en haut du fichier, juste après la première `{` (la virgule finale est obligatoire car d'autres réglages suivent) :
   ```
   "mcpServers": {
     "<nom>": {
       "command": "C:\\chemin\\vers\\<commande>.exe",
       "args": [],
       "env": { "VARIABLE": "valeur" }
     }
   },
   ```
   Doubles barres `\\` obligatoires dans les chemins. Si la section existe déjà, ajouter le bloc à l'intérieur, séparé par une virgule.
4. **Enregistrer** (Ctrl+S), **tuer tous les processus Claude** (§0), relancer.
5. **Vérifier** : le serveur apparaît dans « Serveurs MCP locaux » (« Démarrage » puis actif), et ses outils arrivent dans la conversation (`mcp__remote-devices__<nom>__…` dans une session cloud reliée à l'ordinateur).
6. **Donner accès au dossier de sortie** : Claude demande l'accès (`device_request_folder_access`, en lecture seule si possible) puis récupère les fichiers avec `device_stage_files`.

Pièges vus : fichier modifié mais serveur absent = mauvais fichier ou appli pas vraiment redémarrée ; une extension (ex. Blender) n'apparaît pas dans ce fichier, c'est normal.

---

## 2. gis-mcp — images satellite (mis en place le 24/12/2026)

**À quoi ça sert** : télécharger de vraies images satellite (Sentinel-2, Landsat) en fichiers GeoTIFF, pour les gros plans des vidéos (îles, détroits, villes) à la place de formes dessinées.

- Projet : https://github.com/mahdin75/gis-mcp (licence MIT). Données via Microsoft Planetary Computer, sans clé.
- **Installation** (§1) :
  ```
  conda create -n gis python=3.11 -y
  conda activate gis
  pip install "gis-mcp[satellite-imagery]"
  where gis-mcp
  mkdir %USERPROFILE%\Documents\lsg-satellite
  ```
- **Configuration** :
  ```
  "gis-mcp": {
    "command": "C:\\Users\\Gauthier\\Nouveau dossier\\envs\\gis\\Scripts\\gis-mcp.exe",
    "args": [],
    "env": { "GIS_MCP_STORAGE_PATH": "C:\\Users\\Gauthier\\Documents\\lsg-satellite" }
  }
  ```
- **Utilisation par Claude** : outil `download_satellite_imagery` avec `bbox` = `"lon_min,lat_min,lon_max,lat_max"`, `datetime` = `"2023-06-01/2025-09-30"`, `cloud_cover_lt` = 10, `filename`. Le fichier arrive dans `Documents\lsg-satellite\satellite_imagery\`. Claude le récupère (`device_stage_files`), puis le convertit en image couleur (rasterio : bandes B04, B03, B02, étirement des percentiles 1-99,7 %, gamma ≈ 1,8).
- **Pièges** :
  - Un `bbox` à cheval sur deux tuiles Sentinel peut renvoyer une bande quasi vide (1er essai Diomède : 117 px de large) → resserrer le `bbox` sur le sujet et relancer.
  - Résolution 10 m/pixel : parfait pour une île ou une ville, trop fin pour un pays entier (prendre alors le globe).
  - Les bords sans données (noirs) sont à remplir avec la couleur de la mer avant le montage.
- **Licence (vérifiée)** : données Copernicus Sentinel libres pour reproduction, diffusion et modification ; mention obligatoire **« Contains modified Copernicus Sentinel data [année] »**, à l'écran et dans le commentaire épinglé.

---

## 3. Blender MCP (installé en décembre 2026, actuellement en « Échec »)

**À quoi ça sert** : laisser Claude piloter Blender (scènes 3D, rendu) depuis la conversation.

- Projet : https://github.com/ahujasid/blender-mcp. Prérequis : Blender 3.0+, Python 3.10+, **uv**.
- **Notre installation** : sous forme d'**extension Claude Desktop** (Paramètres › Application de bureau › Extensions › Blender ; commande `uv run blender-mcp`). Elle n'apparaît donc pas dans `claude_desktop_config.json`.
- **Installation depuis zéro (README à jour)** :
  1. Installer uv avec l'installeur officiel : `winget install --id=astral-sh.uv -e`, puis ouvrir un nouveau terminal.
  2. Côté Claude : extension Blender, ou dans la configuration (§1) `"blender": { "command": "uvx", "args": ["mcp-for-blender"] }`. Si erreur `spawn uvx ENOENT` : mettre le chemin complet donné par `where uvx`.
  3. Côté Blender : `uvx mcp-for-blender install-addon`, puis Edit › Preferences › Add-ons › activer « Interface: MCP for Blender ».
  4. Dans Blender : touche N dans la vue 3D › onglet « MCP for Blender » › « Start MCP Server » (port 9876).
- **Pièges** :
  - État « Échec / Connection closed » : Blender n'est pas ouvert ou son serveur n'est pas démarré. Ouvrir Blender, démarrer le serveur, puis « Réessayer » dans Claude.
  - Ne pas lancer la commande `uvx` soi-même dans un terminal ; ne pas utiliser Blender MCP depuis Cursor et Claude en même temps.
  - Si ça échoue encore : redémarrer Claude Desktop (§0) et Blender.
- **Statut dans ce projet** : non utilisé pour les vidéos (le globe est fait en HTML/Three.js, plus rapide et exact).

---

## 4. Metricool — statistiques TikTok, Instagram, Facebook, YouTube (branché le 23/12/2026)

**À quoi ça sert** : Claude lit lui-même les statistiques des 4 réseaux, sans captures d'écran.

- **Offre gratuite** : 1 marque, 1 profil par réseau, 30 jours d'historique ; les abonnés Instagram/TikTok ne sont comptés qu'à partir du jour de connexion.
- **Ordre de connexion qui marche** :
  1. Instagram en compte **professionnel** (Créateur) **lié à la Page Facebook** (Facebook › Paramètres › Comptes liés).
  2. Dans Metricool, connecter **Facebook d'abord**. Dans la fenêtre d'autorisations Facebook, **garder cochée** « Afficher une liste des Pages que vous gérez » (sinon erreur « Advanced Permissions »), et garder la Page du projet cochée dans chaque section (on peut décocher les autres Pages).
  3. Instagram ensuite (erreur « profile not Business/Creator » = Facebook pas encore connecté ou compte pas pro).
  4. **TikTok** : choisir « Connect a TikTok business account » (plus de métriques), même avec un compte TikTok personnel ; rien à changer dans TikTok, la bibliothèque musicale est conservée.
  5. **YouTube** : se connecter avec le compte Google qui possède la chaîne (vérifier dans l'appli YouTube › photo de profil › Changer de compte : l'email apparaît sous la chaîne).
- **Côté Claude** : connecteur Metricool (claude.ai › connecteurs). Marque du projet : 9200394. Outils : `getAnalyticsDataByMetrics`, `getAnalyticsAvailableMetrics`, `getBrandSettings` ; publication possible avec `createScheduledPost`, **uniquement avec l'accord explicite de l'utilisateur**.
- **Codes utiles** : Instagram reels `IGRE*`, Facebook reels `FBRE*`, TikTok `TKPO*`, YouTube `YTVP*`.
- **Pièges** :
  - Heures Facebook renvoyées en **UTC** (+1 h pour Paris l'hiver).
  - TikTok et YouTube : données cumulées « jusqu'à hier », vides le jour de la connexion ; YouTube peut rester vide plus longtemps.
  - `TKPO13` (taux de vidéo regardée en entier) **ne correspond pas à l'appli TikTok** : ne pas l'utiliser. Vues et temps moyen concordent.

---

## 5. SFX Brain — effets sonores CC0 (connecté le 24/12/2026)

**À quoi ça sert** : bruitages (whoosh, pop, impact) placés aux bons moments du montage.
- Connecteur distant, rien à installer : claude.ai › Customize › Connectors › connecteur personnalisé › `https://sfx-brain.vercel.app/mcp`.
- 320 sons CC0 (aucune mention obligatoire), avec point de synchronisation et volume conseillé.
- Méthode imposée par le serveur : `get_mixing_guide` → `get_playbook` → `suggest_sound_plan` (moments clés + `voiceover: true`) → `get_embed_snippet` ; placer chaque son à « temps visuel − point de synchro », seulement sur les moments clés, 3 sons superposés au maximum.
- À vérifier au premier usage : que les fichiers audio se téléchargent depuis l'environnement de Claude (sinon autoriser le domaine dans Settings › Capabilities).

## 6. yt-dlp — télécharger les vidéos de référence (branché le 24/12/2026)

- yt-dlp (https://github.com/yt-dlp/yt-dlp, licence Unlicense) + ffmpeg, installés sur le PC dans l'env conda `gis` : `conda activate gis`, `pip install -U yt-dlp`, `conda install -c conda-forge ffmpeg -y`. L'environnement de Claude ne peut pas joindre YouTube/TikTok : tout se fait sur le PC.
- Serveur MCP : `@kevinwatt/yt-dlp-mcp` (le serveur `@gtvar/yt-dlp-mcp` plante au démarrage : « Server does not support completions », ne pas l'utiliser). Pré-télécharger une fois : `npx -y @kevinwatt/yt-dlp-mcp@latest` puis Ctrl+C (sinon « Request timed out » au 1er démarrage).
- winget absent sur ce PC : on met yt-dlp et ffmpeg dans le PATH du serveur via `cmd /c set PATH=… && npx …` :
  ```
  "yt-dlp": {
    "command": "cmd",
    "args": ["/c", "set", "PATH=C:\\Users\\Gauthier\\Nouveau dossier\\envs\\gis\\Scripts;C:\\Users\\Gauthier\\Nouveau dossier\\envs\\gis\\Library\\bin;%PATH%", "&&", "npx", "-y", "@kevinwatt/yt-dlp-mcp@latest"],
    "env": { "YTDLP_DOWNLOADS_DIR": "C:\\Users\\Gauthier\\Documents\\lsg-satellite\\refs" }
  }
  ```
- Outils : `ytdlp_search_videos`, `ytdlp_download_video` (url, resolution, startTime, endTime), `ytdlp_get_video_metadata`, `ytdlp_download_transcript`, `ytdlp_get_video_comments`… Fichiers dans `Documents\lsg-satellite\refs`, récupérés par `device_stage_files`. Testé OK le 24/12/2026 (recherche YouTube + extrait de 8 s en 480p).
- Usage : analyse privée uniquement, jamais de republication.
- Agent-Reach (https://github.com/Panniantong/Agent-Reach) : **non retenu** le 24/12/2026 : TikTok, Instagram et Facebook seulement expérimentaux ou payants, et il copie une session de connexion de Chrome (risque pour les comptes ; le projet conseille un compte secondaire).

## 7. Pixabay — photos et vidéos libres (branché le 24/12/2026)

- Serveur : `@hanoak/pixabay-mcp-server` (npx, Node 20+). Clé gratuite : se connecter sur pixabay.com puis ouvrir pixabay.com/api/docs (la clé y apparaît). **La clé va seulement dans le fichier de configuration, jamais dans la conversation.**
- Bloc à mettre **à l'intérieur** de `mcpServers` (erreur faite le 24/12 : bloc placé en dehors, serveur invisible) :
  ```
  "pixabay": {
    "command": "cmd",
    "args": ["/c", "npx", "-y", "@hanoak/pixabay-mcp-server"],
    "env": { "PIXABAY_API_KEY": "TA_CLE_ICI" }
  }
  ```
  `cmd /c` évite l'erreur `spawn npx ENOENT` de Windows.
- Outils : `pixabay_search_images`, `pixabay_get_image`, `pixabay_search_videos`, `pixabay_get_video`.
- Téléchargement : l'environnement de Claude doit avoir `pixabay.com` et `cdn.pixabay.com` autorisés (Settings › Capabilities) ; sinon refus 403. Testé OK le 24/12/2026 à 20 h 45 (effet immédiat, sans nouvelle session).
- Licence (résumé vérifié le 24/12/2026) : gratuit, sans crédit obligatoire, modification permise ; interdit : revendre ou diffuser la photo telle quelle seule, usage commercial avec marques ou logos visibles, usage trompeur ou immoral (surtout avec des personnes reconnaissables), usage comme marque. Pour nous : photo intégrée au montage, crédit « via Pixabay » dans le commentaire épinglé par politesse.
- Pièges : les lieux précis sont mal couverts (recherche « Saint Nicholas church Demre » → cathédrales de Saint-Pétersbourg) : vérifier que la photo montre bien le bon lieu avant de l'utiliser.
- Pexels : clé API non délivrée le 24/12/2026 (à retenter plus tard, même procédure avec `mcp-pexels`).

## Modèle pour une nouvelle entrée

```
## N. <Outil> — <à quoi ça sert> (mis en place le JJ/MM/AAAA)
- Projet / lien officiel, licence, coût
- Installation : commandes exactes
- Configuration : bloc exact (sans secret)
- Vérification : comment savoir que ça marche
- Utilisation par Claude : outils et paramètres
- Pièges rencontrés et solutions
- Licence / mention obligatoire
```

## Moteur de globe (reconstruit le 29/12/2026)
- Tout est dans `moteur/` (voir `moteur/README.md`) : `npm ci` dans `moteur/`, puis `python moteur/capture.py <scène> stills:… | video:DUREE <dossier>`.
- Piège 1 : Chrome sans écran tente de joindre accounts.google.com (refusé) → options `--no-first-run --disable-sync --disable-background-networking` dans `capture.py`.
- Piège 2 : avec le bloom, le reflet du soleil sur l'océan fait une tache blanche floue → reflet ramené à 0,02 dans `globe.html` ; nuages peints masqués en mode capture.
- Piège 3 : huggingface.co est refusé → pas de modèle Whisper pour l'instant (retranscription à faire autrement).
- Vérification faite : la scène Mercator rendue par le nouveau moteur donne la même image que la vidéo 034 publiée ; `mesure_rythme.py` retrouve les mesures d'origine de 043 à 048 (écart ≤ 0,6).

## Retranscription de la voix (29/12/2026)
- Réseau : l'utilisateur a autorisé `huggingface.co` puis `*.hf.co` (claude.ai › Paramètres › Capacités) ; le modèle se télécharge depuis cas-server/cas-bridge.xethub.hf.co.
- `pip install --break-system-packages faster-whisper` ; modèle `small`, `device="cpu", compute_type="int8"` (≈ 1 min pour 30 s d'audio).
- Piège : la version d'`av` installée refuse l'argument `metadata_errors` → ne pas passer un chemin de fichier : convertir en wav 16 kHz mono (ffmpeg), le lire avec soundfile (`dtype="float32"`) et passer le tableau à `transcribe`.
- Contrôle : chaque phrase du texte doit apparaître dans l'ordre (la ponctuation et l'orthographe des noms propres de Whisper ne comptent pas).

## Photo du globe en haute définition (29/12/2026)
- Source : NASA Blue Marble Next Generation (domaine public, crédit « NASA Earth Observatory »), 21 600 × 10 800 px, https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-topography-bathymetry/july/world.topo.bathy.200407.3x21600x10800.jpg (domaine autorisé par l'utilisateur dans claude.ai › Paramètres › Capacités).
- Réduite à 8192 × 4096 (`moteur/textures/earth-bm-8k.jpg`, Pillow LANCZOS, qualité 92) ; `capture.py` utilise TEX=8192 par défaut ; `globe.html` charge ce fichier dès que TEX > 4096.
- Piège : 16 384 px fait planter Chrome (mémoire : le globe crée plusieurs images de cette taille ; 7 Go disponibles). 2 rendus 8K en parallèle passent, 3 c'est la limite.

## Image satellite d'une petite île (30/12/2026, Saint-Martin)
1. Outil `gis-mcp` › `download_satellite_imagery` sur le PC (Sentinel-2 L2A, Planetary Computer), boîte serrée autour de l'île, période de 2-3 semaines.
2. Si l'image est coupée en biais ou noire d'un côté : l'île est au bord de la fauchée de cette orbite. Changer de date pour tomber sur l'autre orbite relative (Saint-Martin : orbite 39, tuile 20QMF, pas 139). Nuages : tester plusieurs dates de la même orbite.
3. Zone plus grande qu'un téléchargement : 2 boîtes qui se chevauchent, puis `rasterio.merge` (même projection UTM).
4. Couleurs : étirement 2-98 %, saturation ×1,15, JPEG 10 m/px. Bords : élargir l'image de 700 px couleur mer et fondre (flou 60 px) pour que la caméra puisse dézoomer sans bord visible.
5. Mention « Contains modified Copernicus Sentinel data 2025 » à l'écran et dans le commentaire épinglé.

## Courbes de rétention seconde par seconde (30/12/2026)
- **Facebook : oui, sans rien installer.** Navigateur intégré (déjà connecté à Meta) › https://business.facebook.com/latest/insights/content › clic sur le reel › `get_page_text` : la section « Rétention de l'audience » donne la série « Primary » (% restants à chaque seconde), + vues comparées aux vues types (P25/P75), âge/genre, régions, pays, part des recommandations. Enregistrer dans `data/retention/fb-<id>-<date>.csv`.
- **Instagram :** Business Suite ne donne que la durée moyenne (pas de courbe). La courbe existe dans l'appli Instagram (Statistiques du reel › Rétention, depuis août 2025) → captures de l'utilisateur.
- **YouTube :** YouTube Studio › Contenu › vidéo › Statistiques › Rétention de l'audience. Il faut que l'utilisateur se connecte lui-même à Google dans le navigateur intégré (Claude ne se connecte jamais à Google), sinon captures.
- **TikTok :** TikTok Studio (web ou appli) › Analytics › vidéo › Taux de rétention ; connexion par l'utilisateur, sinon captures.
- Metricool ne donne que des moyennes (FB durée moyenne, IG rétention moyenne et taux d'abandon 3 s, TikTok % vidéo complète).
- **Relevé complet automatisé (tous les 2 jours)** : charger `scripts/meta_retention.js` dans la page « Contenus » de Business Suite, `await __collect()`, puis `await __curves([[nº, début du titre, "JJ décembre"], …])` pour chaque reel FB, sauvegarder `{releve, source, table, retention_fb}` dans `data/retention/meta-AAAA-MM-JJ.json` (champs comme le relevé du 30/12 ; nº = id de posts.json), puis `python scripts/retention_report.py` → `RETENTION.md` ; Claude réécrit la section « Analyse de Claude ».
