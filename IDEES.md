# IDEES.md — Idées en attente (Le Saviez-Graph)

> Les idées gardées pour plus tard, avec leur statut et ce qui doit se passer pour qu'on les lance.
> Claude relit ce fichier à chaque bilan (mercredi et dimanche) et quand l'indice d'explosion sort (tous les 3 jours).
> Une idée ne passe en production que si sa condition de lancement est remplie. Sinon, elle attend.
> Chaque relevé de l'indice d'explosion (tous les 3 jours) recopie le classement en bas de ce fichier, avec une priorité. Chaque scan de vidéos ajoute ici les nouvelles idées repérées. Claude choisit les sujets à produire dans ce classement, P1 d'abord.

## 1. Série « Le monde redimensionné » (cartogrammes)
- **Idée de l'utilisateur, 29/12/2026.** Chaque pays prend une taille proportionnelle à une donnée (population, francophones…) au lieu de sa superficie, et se déforme sur le globe.
- **Statut : LANCÉE le 29/12/2026 (condition remplie).** L'indice du 29/12 la classe n° 1 : un short français « Et si chaque pays avait une taille proportionnelle à sa population » a fait 156 000 vues en 1 jour (saturation 48 %). Épisode 1 (population) à produire en priorité dès que le moteur de déformation est prêt.
- Ancien statut : en attente jusqu'au 16/01/2027.
- **Pourquoi pas maintenant :**
  - aucune preuve récente en vidéo courte, seulement des articles de 2015 à 2018 (NPR, Forum économique mondial, Our World in Data) ;
  - l'image 0 se comprend moins bien sans le son qu'une forme posée dans une autre (leçon 3) ;
  - il faut construire un moteur de déformation, soit plusieurs jours de travail.
- **Condition de lancement :** l'indice d'explosion la classe dans le top 3 (requêtes dans `content/sujets-candidats.json`), ou bien l'échéance du 16/01 est passée.
- **Épisodes prévus :**
  1. la population (le Canada et la Russie fondent, l'Inde, la Chine et le Nigeria enflent) ;
  2. les francophones (fierté, Afrique ; chiffres à vérifier) ;
  3. puis les Coupes du monde gagnées, les prix Nobel, le café bu par habitant.
- **Exclu :** les armées, les budgets militaires et tout thème que Meta peut classer « politique ». Toutes nos vidéos sortent sur les 4 plateformes, et ce classement coupe les recommandations sur Facebook et Instagram.

## 2. Chaîne YouTube Shorts en anglais
- **Proposée par Claude le 29/12/2026, accord de l'utilisateur pour un test.**
- **Principe :** une chaîne séparée, créée avec le même compte Google (compte de marque). Les mêmes vidéos sont refaites en anglais, avec le texte à l'écran et la voix de l'utilisateur en anglais. Aucune pénalité pour contenu réutilisé, puisque ce sont nos propres vidéos adaptées à un nouveau public.
- **Statut :** à lancer après la reconstruction du moteur. 1re vidéo : la Diomède.
- **Ce qui décide :** après 7 vidéos, une médiane d'au moins 3 fois celle de la chaîne française (environ 1 000 vues par vidéo) → on développe ; sinon on arrête.
- **À trancher par l'utilisateur :** une vidéo de la chaîne anglaise compte-t-elle pour l'objectif des 100 000 ?

## 3. Le spectateur dans l'histoire
- Exemple : « Tu es Napoléon. Tu as besoin d'argent. » (recherche du 18/12).
- **Statut :** idée pour janvier, après l'échéance.

## 4. Veille Earth Glitch (@earthglitch.clips, Instagram), relevée le 31/12/2026 19 h 15
- **Compte :** 20 reels, 2 492 abonnés. Cartes du monde plates façon dessin animé, drapeaux qui remplissent les pays, deux icônes et une question en haut ; durée 36 à 92 s. Relevé fait dans le navigateur intégré (Instagram connecté), vues de la grille et j'aime / commentaires de chaque reel.

| Reel (date) | Vues IG | J'aime | Comm. | Type |
|---|---|---|---|---|
| Who voted NO to food being a human right? (28/12) | 1 M | 108 K | 1 116 | vote de l'ONU (politique) |
| What if everyone went back to where they came from? (25/12) | 825 K | 51 K | 726 | immigration (politique) |
| What if the UK gave back all the stolen treasures? (24/12) | 722 K | 71 K | 1 503 | restitutions (débat politique) |
| Does your country wash or wipe? (27/12) | 620 K | 8,3 K | **1 481** | habitude par pays (identité, humour) |
| What if billionaires controlled the world? (28/11) | 531 K | 55 K | 1 081 | « et si » hors géographie |
| Fewest countries to cross, Norway → North Korea (26/12) | 225 K | 4,1 K | 235 | énigme de carte (géographie pure) |
| What if the rules only applied to you? (15/12) | 64,9 K | 6,7 K | 91 | « et si » |
| How far apart is Russia and the USA? (26/12) | 2 949 | 75 | 2 | fait de carte simple |
| Paid leave for new mothers (29/12) | 2 025 | 109 | 3 | donnée par pays sans débat |

- **YouTube, mêmes vidéos :** Norvège → Corée du Nord 41 735 vues en 4 jours ; les autres environ 1 200 → chez eux, c'est Instagram qui explose.
- **Ce qui distingue les gagnants :** une question qui pousse chaque spectateur à écrire son pays ou son avis (« What did they take from your country? 👇 », « Guess before the map fills up 👇 »), sur une carte du monde entière. « Wash or wipe » fait 1 481 commentaires pour 620 K vues (0,24 %, environ 25 fois notre taux). Les faits de carte sans débat (Russie-États-Unis, congé maternité) font 2 000 à 3 000 vues.
- **Idées tirées (une ligne = un sujet) :**
  - **P1 « Combien de pays faut-il traverser, au minimum, de X à Y ? »** Preuve : 225 K sur Instagram et 41,7 K sur YouTube en 5 jours ; géographie pure, compatible avec nos règles. Notre version : départ de la France ou de la Belgique vers un pays lointain, avec un passage surprise (petite frontière que personne ne connaît), et « devine ton chiffre avant la fin ». Exemples à vérifier : France → Chine, Portugal → Corée du Nord, Belgique → Inde. Moteur : globe + route tracée pays par pays (proche de 047). **Statut : à produire dans les 3 jours.**
  - **P1 « Ton pays se lave ou s'essuie ? »** (620 K, 1 481 commentaires : le meilleur déclencheur de commentaires de la liste). Condition : une source fiable par pays (enquête publiée) ; sans source, on ne le fait pas (§8).
  - **Écartés :** vote de l'ONU sur l'alimentation, « everyone went back », restitution des trésors (sujets politiques, que Meta peut classer « politique ») ; milliardaires (hors niche) ; Russie-États-Unis (déjà fait : Diomède, et 2 949 vues chez eux) ; congé maternité (2 025 vues : pas de demande).

## 5. Veille du 01/01/2027 (relevé automatique, YouTube Shorts + Instagram)
- **Méthode :** recherche YouTube (30 requêtes : créateurs de PLAN-100K et `sujets-candidats.json`) dans le navigateur intégré, filtre ≥ 100 000 vues et ≤ 30 jours ; chaîne et durée vérifiées avec yt-dlp quand c'était possible. Attention : YouTube traduit les titres anglais en français, la langue d'origine est indiquée quand elle a été vérifiée.
- **whatsonearth2026 (Instagram) :** toujours 83 publications, aucun nouveau reel depuis le relevé du 30/12.

| Vidéo (lien) | Chaîne | Vues | Publiée | Mécanique | Pour nous |
|---|---|---|---|---|---|
| [How Many Countries Fit in the Pacific Ocean?](https://www.youtube.com/shorts/jt_x3FBzX6Q) (EN, 14 s) | Scale Check | 200 066 | 28/12 | les 195 pays tombent un par un à taille réelle, du plus petit au plus grand | **P1** « Combien de pays tiennent dans le Pacifique ? » |
| [How Many Countries REALLY Fit in the Pacific?](https://www.youtube.com/shorts/wxaO2FFhBVM) | non relevée | 323 000 | ~29/12 | même idée, vraies formes | preuve n° 2 du même sujet |
| [Jusqu'où va l'Italie si elle tourne comme une aiguille d'horloge ?](https://www.youtube.com/shorts/jmVqPH74Wgg) | non relevée (yt-dlp en échec) | 152 000 | 31/12 (19 h avant le relevé) | un pays tourne autour d'un point, on regarde où il tombe | **P1** suite de notre 053 (Italie à l'envers, IG 1 589) |
| [What If Every Country Spun Like a Clock Hand?](https://www.youtube.com/shorts/AoqT15oEfB0) | non relevée | 161 000 | 31/12 | même mécanique, tous les pays | preuve n° 2 |
| [What If Every Country Became as Big as Its Name Is Long?](https://www.youtube.com/shorts/FxFA0lQbxdk) (EN, 41 s) | Globe ball | 236 419 | 27/12 | cartogramme : taille = longueur du nom | **P1** cartogramme (famille de 051) avec les noms français |
| [What If Every Country Was as Big as Its Name Is Long?](https://www.youtube.com/shorts/jmDsLRmuTBk) | non relevée (countryballs) | 2 100 000 | 31/12 | même idée avec personnages | preuve du sujet, pas du style (personnages interdits) |
| [What If the World Map Was in Alphabetical Order?](https://www.youtube.com/shorts/2gJymP0OJak) (EN, 43 s) | Crustline | 196 932 | 29/12 | chaque pays va à côté de son voisin alphabétique ; « qui serait ton voisin ? » | **P1** avec l'ordre alphabétique français (identité du spectateur) |
| [One Flag on This Map Is WRONG](https://www.youtube.com/shorts/SSuqgZNNmzA) (EN, 18 s) | Globequake | 274 473 | 29/12 | quiz : un drapeau faux (ancien) sur une carte, 4 s par manche, 3 niveaux | **P1** quiz nouvelle formule (ou 3e format créateur si le quiz perd sa place) |
| [Guess the 10 Countries by Missing Letters!](https://www.youtube.com/shorts/WqUhStk9ulY) | non relevée | 478 000 | ~24/12 | quiz lettres manquantes | P2 quiz |
| [Which Country Gets the Most Snow?](https://www.youtube.com/watch?v=McBnkBSAxFM) (EN, 71 s) | GeoGlobeTales | 729 024 (17 920 j'aime) | 26/12 | carte du monde d'une donnée de saison, réponse inattendue | **P1** « Le pays où il neige le plus » (janvier) |
| [New Zealand Fell Off The Map](https://www.youtube.com/watch?v=tdgjkCpaIdM) (42 s) | NationVS | 714 254 | 30/12 | pays oublié sur les cartes, en histoire avec personnages | P3 (personnages ; la Nouvelle-Zélande vient d'être traitée en 053) |
| [La France plus petite que le Texas ?](https://www.youtube.com/watch?v=lqhe96mHIDk) (FR, 16 s) | Pays en boules | 217 661 | 26/12 | comparaison de taille France / État américain | P2 « Combien de France dans le Texas / l'Alaska ? » (Alaska déjà vu en 036 : angle à changer) |
| [Pourquoi le Portugal n'est pas espagnol ?](https://www.youtube.com/shorts/zgbX1PcR6d8) | non relevée | 611 000 | 30/12 | question d'histoire-géo sur deux voisins | P2 (histoire ; pas de guerre à l'écran) |
| [Pourquoi la Belgique n'est pas française ?](https://www.youtube.com/shorts/xo3HeCHXCSo) | non relevée | 146 000 | 31/12 | même formule | P2, public belge |
| [La France touche les Pays-Bas… et la Belgique est furieuse](https://www.youtube.com/shorts/NqEV44xIDRw) | non relevée (personnages) | 616 000 | ~24/12 | notre sujet 054 en humour | leçon : même sujet, 616 K chez eux, 691 chez nous |
| [Combien de pays tiennent en Eurasie ?](https://www.youtube.com/shorts/fxqOPq3LGUo) | non relevée | 159 000 | 31/12 | série « combien de pays tiennent » | P2 |
| [Les 7 continents en 13 secondes](https://www.youtube.com/shorts/q9I4n7r_kwI) | non relevée | 194 000 | 31/12 | carte très courte, rythme | P3 |
| [Mysterious Underground City (Derinkuyu)](https://www.youtube.com/shorts/BD5Zf28CfqQ) | non relevée | 688 000 | 30/12 | ville souterraine | P2 (déjà P1 de l'indice ; hors carte) |
| [Le meilleur plat de chaque pays](https://www.youtube.com/shorts/8OV4lZxCpQQ) | non relevée | 170 000 | 26/12 | « … de chaque pays » | P2 (sources par pays à trouver) |

- **Écartés :** carte de Noël de GeoGlobeTales (3 M, saison passée) ; Kaliningrad (résultats politiques et militaires) ; « La France offre la Corse à la Belgique » (personnages).

### Sujets proposés pour le 02/01 et le 03/01 (décision de Claude, 01/01/2027)
| Jour, heure | Place | Sujet | Preuve |
|---|---|---|---|
| 02/01 12 h 30 | quiz ou 3e format créateur | Un drapeau est faux sur cette carte (drapeaux anciens, 3 niveaux) | Globequake 274 K en 3 j |
| 02/01 14 h 30 | format créateur | Combien de pays tiennent dans l'océan Pacifique ? | Scale Check 200 K (3 j) + 323 K |
| 02/01 16 h 30 | suite de 053 | Et si la France tournait comme une aiguille d'horloge ? (où tombe-t-elle à 90°, 180°…) | 152 K et 161 K en 1 j ; notre 053 IG 1 589 (12 ×) |
| 02/01 19 h | suite de 055 | Ton pays fait la taille de quelle région française ? (Belgique, Suisse, Tunisie…) | notre 055 IG 1 312 (10 ×), record d'interactions IG |
| 03/01 12 h 30 | quiz ou 3e format créateur | Devine ces pays avec des lettres en moins | 478 K (8 j) ; version FR 279 K (indice du 31/12) |
| 03/01 14 h 30 | format créateur | Et si la carte du monde était rangée par ordre alphabétique ? | Crustline 197 K (3 j) |
| 03/01 16 h 30 | suite de 051 | Et si chaque pays avait la taille de la longueur de son nom ? | Globe ball 236 K ; 2,1 M en 1 j ; notre 051 |
| 03/01 19 h | format créateur | Quel pays reçoit le plus de neige au monde ? | GeoGlobeTales 729 K (6 j) |

Règle du quiz : si le quiz 7 (056) passe 1 000 vues Facebook à 24 h, les places de 12 h 30 sont des quiz ; sinon ce sont des formats de créateurs (les deux sujets ont leur propre preuve externe, ils restent valables). Faits à vérifier à 2 sources avant les textes (drapeaux anciens, superficies, neige : méthode de mesure à préciser).

<!-- classement-auto:debut -->
## Classement automatique des idées (indice d'explosion du 2026-12-31)

Priorité : P1 = top 3 (à produire dans les 3 jours), P2 = rangs 4 à 8 (à planifier), P3 = le reste (en attente). Avant de lancer une idée : vérifier `content/sujets-publies.md` et la condition de lancement de sa fiche ci-dessus.

| Priorité | # | Idée | Requête | Indice | Vitesse (vues/j) | Saturation |
|---|---|---|---|---|---|---|
| P1 | 1 | Ville souterraine en Turquie — preuve whatsonearth2026 38 K | Derinkuyu ville souterraine | 377 250 | 503 000 | 50 % |
| P1 | 2 | Je recolle tous les continents (Pangée) — preuve whatsonearth2026 753 K vues | Pangée continents recollés | 178 824 | 253 333 | 59 % |
| P1 | 3 | … de chaque pays : plats nationaux | plat national de chaque pays carte | 116 265 | 134 000 | 26 % |
| P2 | 4 | Combien de France dans l'Iran ? | Iran taille réelle | 76 267 | 104 000 | 53 % |
| P2 | 5 | Belgique (public) | Belgique géographie | 56 667 | 85 000 | 67 % |
| P2 | 6 | Antarctique | Antarctique taille | 46 883 | 77 600 | 79 % |
| P2 | 7 | Le monde redimensionné par la population | si la taille des pays dépendait de leur population | 43 680 | 56 000 | 44 % |
| P2 | 8 | Le monde redimensionné par la population (EN) | world map if countries were sized by population | 36 960 | 56 000 | 68 % |
| P3 | 9 | Série Combien de France | combien de France dans | 36 375 | 48 500 | 50 % |
| P3 | 10 | Quiz 5 pays | quiz pays du monde | 32 824 | 46 500 | 59 % |
| P3 | 11 | Je transforme la carte : fusionner / échanger des pays — preuve whatsonearth2026 44-63 K | fusionner la France avec | 32 312 | 47 000 | 62 % |
| P3 | 12 | Québec (public) | Québec géographie | 31 263 | 44 000 | 57 % |
| P3 | 13 | Russie | Russie taille | 30 789 | 39 000 | 42 % |
| P3 | 14 | Je transforme la carte avec des chiffres réels — preuve whatsonearth2026 552 K | pont entre la France et les États-Unis | 26 793 | 42 500 | 74 % |
| P3 | 15 | Combien de pays tiennent dans la France ? | combien de pays tiennent dans la France | 24 474 | 31 000 | 42 % |
| P3 | 16 | Le pays le plus étrange | pays le plus étrange du monde | 23 467 | 32 000 | 53 % |
| P3 | 17 | Algérie (public) | Algérie plus grand pays d'Afrique | 22 769 | 32 000 | 57 % |
| P3 | 18 | Bizarrerie : la Russie coupée de la Russie | Kaliningrad | 18 850 | 19 500 | 7 % |
| P3 | 19 | Le monde redimensionné par les francophones | carte du monde nombre de francophones | 18 406 | 31 000 | 81 % |
| P3 | 20 | Baarle (Belgique / Pays-Bas) | Baarle | 16 204 | 29 167 | 89 % |
| P3 | 21 | Suisse (public) | Suisse géographie | 13 810 | 19 333 | 56 % |
| P3 | 22 | Bizarrerie : l'île qui change de pays | île des Faisans | 13 333 | 20 000 | 67 % |
| P3 | 23 | Lune contre Australie | Australie plus large que la Lune | 12 817 | 21 500 | 81 % |
| P3 | 24 | Lune contre Australie (EN) | Australia wider than the moon | 11 180 | 21 500 | 96 % |
| P3 | 25 | Quiz drapeaux | quiz drapeaux combien sur 20 | 7 920 | 12 000 | 68 % |
| P3 | 26 | D'où ça vient vraiment : marques que tu crois américaines (texte + drapeaux, pas de logo) | marques que tu crois américaines | 6 540 | 10 900 | 80 % |
| P3 | 27 | D'où ça vient vraiment : dessins animés de ton enfance (noms seuls, pas de personnage) | dessins animés de chaque pays | 6 229 | 9 733 | 72 % |
| P3 | 28 | Groenland | Groenland taille | 5 843 | 9 600 | 78 % |
| P3 | 29 | Micronations / plus petit pays | plus petit pays du monde | 5 740 | 9 567 | 80 % |
| P3 | 30 | … de chaque pays : prénoms (identité du spectateur) — preuve whatsonearth2026 famille « de chaque pays » 205-810 K | prénom le plus donné dans chaque pays | 3 438 | 5 429 | 73 % |
| P3 | 31 | Carte de Mercator / vraie taille | vraie taille des pays | 3 120 | 3 900 | 40 % |
| P3 | 32 | Le jumeau à l'envers : l'Italie retournée tombe sur la Nouvelle-Zélande (preuve : warm.sector 21,7 K envois) | Nouvelle-Zélande Italie à l'envers | 2 250 | 4 000 | 88 % |
| P3 | 33 | Le monde redimensionné par les budgets militaires (YouTube seulement) | dépenses militaires par pays carte | 1 067 | 1 920 | 89 % |
| P3 | 34 | Pays non reconnus | pays qui n'existent pas | 953 | 1 800 | 94 % |
| P3 | 35 | Classement animé des géants | plus grands pays du monde | 893 | 1 462 | 78 % |
| P3 | 36 | Île aux serpents (Queimada Grande) — preuve whatsonearth2026 18 K | île interdite Brésil serpents | 712 | 1 300 | 90 % |
| P3 | 37 | Enclaves | enclave pays | 700 | 1 400 | 100 % |
| P3 | 38 | Bizarrerie : la ville coupée des États-Unis | Point Roberts | 682 | 1 300 | 95 % |
| P3 | 39 | Îles isolées | île la plus isolée du monde | 325 | 536 | 79 % |
<!-- classement-auto:fin -->
