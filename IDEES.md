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
