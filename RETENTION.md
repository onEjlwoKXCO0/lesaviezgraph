# RETENTION.md — courbes de rétention et indicateurs (mis à jour tous les 2 jours)

> Fichier généré par `python scripts/retention_report.py` à partir de `data/retention/meta-2027-01-01.json` (relevé du 2027-01-01T11:55+01:00).
> Source : Meta Business Suite > Statistiques > Contenus (navigateur intégré). **Donnée vérifiée** sauf mention. À relire avant chaque scénario, avec le tableau « Leçons de nos résultats » de CLAUDE.md.
> Périmètre : toutes les vidéos depuis le pacte des 100 000 vues (27/12/2026).

## Comment lire
- **Passent 3 s** = vues de 3 secondes ÷ vues (la part qui ne swipe pas tout de suite). C'est notre indicateur d'ouverture n° 1.
- **Courbe à 5 / 10 / 20 s et fin** = courbe de rétention de Meta, seconde par seconde. Elle reste à ≈ 100 % jusqu'à 3 s puis chute : *hypothèse* = Meta la calcule sur les vues qui ont démarré la lecture, pas sur toutes les vues ; on la compare donc entre nos vidéos, pas à « Passent 3 s ».
- **Interactions / 1 000 vues**, **partages** : le verrou du partage (leçon 8).
- **45 ans +** : part des spectateurs de 45 ans et plus (vues de 3 s).
- Instagram : Business Suite ne donne pas la courbe (elle est dans l'appli) ; on suit vues et durée moyenne. ⬆️ = au moins 3 × la médiane Instagram de la période.

## Facebook (reels)
| Nº | Publié | Sujet | Vues | Passent 3 s | Courbe 5 s | 10 s | 20 s | Fin (dernière seconde mesurée) | Durée moy. | Interactions / 1 000 vues | Partages | 45 ans + | Pays (top 5) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 041 | 12-27 12:57 | Quiz 2 | 485 | 39 % | 73 % | 57 % | 46 % | 11 % (36 s) | 9 s | 4 | 0 | 48 % | FR 111  CA 15  BE 15  DZ 13  TN 7 |
| 042 | 12-27 22:49 | Llívia | 1 598 (+6) | 45 % | 60 % | 38 % | 27 % | 11 % (40 s) | 9 s | 4 | 1 | 86 % | FR 481  BE 60  CA 53  DZ 23  CH 20 |
| 043 | 12-28 12:39 | Combien de pays tiennent dans la France ? | 6 735 (+51) | 47 % | 78 % | 55 % | 46 % | 12 % (40 s) | 12 s | 4 | 1 | 90 % | FR 2278  BE 205  DZ 123  CA 118  TN 82 |
| 044 | 12-28 14:56 | Quiz 3 | 1 980 | 36 % | 71 % | 46 % | 37 % | 6 % (40 s) | 8 s | 5 | 0 | 81 % | FR 373  DZ 109  BE 37  CA 28  MG 19 |
| 045 | 12-28 20:21 | Point Roberts | 550 (+2) | 47 % | 77 % | 44 % | 22 % | 13 % (40 s) | 8 s | 2 | 0 | 61 % | FR 179  CA 28  BE 13  DZ 11  LU 6 |
| 046 | 12-29 11:56 | Quiz 4 niveau expert | 379 | 43 % | 70 % | 38 % | 26 % | 6 % (40 s) | 8 s | 3 | 0 | 78 % | FR 81  CA 13  DZ 12  BE 12  CH 6 |
| 047 | 12-29 16:59 | Combien de France tiennent dans l'Iran ? | 858 (+11) | 50 % | 73 % | 53 % | 41 % | 29 % (24 s) | 10 s | 5 | 0 | 79 % | FR 257  CA 38  BE 23  DZ 22  CH 15 |
| 048 | 12-30 09:56 | Baarle | 548 (+64) | 39 % | 67 % | 37 % | 18 % | 11 % (32 s) | 6 s | 7 | 0 | 79 % | FR 140  BE 38  CA 7  DZ 4  CH 4 |
| 049 | 12-30 11:39 | Quiz 5 | 369 (+25) | 37 % | 57 % | 41 % | 27 % | 3 % (40 s) | 10 s | 8 | 0 | 80 % | FR 78  DZ 11  BE 6  CD 5  CA 5 |
| 050 | 12-30 19:07 | Combien de pays tiennent dans l'Antarctique ? | 578 (+277) | 42 % | 77 % | 55 % | 39 % | 18 % (24 s) | 8 s | 5 | 0 | 76 % | FR 130  CA 18  BE 12  DZ 10  CH 8 |
| 051 | 12-30 ~19:00 | Et si chaque pays avait la taille de sa populati | 1 247 | 50 % | 87 % | 68 % | 51 % | 25 % (24 s) | 10 s | 2 | 0 | 83 % | FR 439  CA 85  BE 14  DZ 12  MA 8 |
| 052 | 12-31 ~12:30 | Quiz 6 (Ce pays  tu le trouves en trois secondes | 354 | 36 % | 67 % | 46 % | 34 % | 6 % (36 s) | 7 s | 6 | 0 | 86 % | FR 86  CA 11  BE 6  DZ 4  MA 3 |
| 053 | 12-31 ~16:30 | Quel pays est l'Italie à l'envers ? | 647 | 46 % | 90 % | 70 % | 19 % | 12 % (36 s) | 8 s | 2 | 0 | 84 % | FR 194  CA 21  DZ 13  BE 12  CH 12 |
| 055 | 12-31 ~18:00 | Ta région fait la taille de quel pays ? | 480 | 46 % | 70 % | 42 % | 26 % | 13 % (24 s) | 7 s | 2 | 0 | 84 % | FR 129  DZ 25  CA 14  BE 13  TN 6 |
| 054 | 12-31 ~19:00 | Où la France touche-t-elle les Pays-Bas ? | 691 | 40 % | 67 % | 40 % | 24 % | 13 % (36 s) | 8 s | 3 | 0 | 81 % | FR 183  BE 23  CA 15  CD 8  CH 8 |

## Instagram (reels, médiane de la période : 128 vues)
| Nº | Publié | Sujet | Vues | Durée moy. | Interactions | Partages |
|---|---|---|---|---|---|---|
| 041 | 12-27 10:56 | Quiz 2 | 116 (+1) | 8 s | 3 | 0 |
| 042 | 12-27 20:51 | Llívia | 125 (+1) | 4 s | 1 | 0 |
| 043 | 12-28 10:41 | Combien de pays tiennent dans la France ? | 146 (+2) | 14 s | 2 | 0 |
| 044 | 12-28 12:54 | Quiz 3 | 121 | 12 s | 4 | 0 |
| 045 | 12-28 18:15 | Point Roberts | 130 | 10 s | 1 | 0 |
| 046 | 12-29 09:57 | Quiz 4 niveau expert | 117 (+1) | 9 s | 1 | 0 |
| 048 | 12-29 14:25 | Baarle | 137 (+22) | 6 s | 2 | 0 |
| 049 | 12-30 09:38 | Quiz 5 | 125 (+3) | 11 s | 1 | 0 |
| 050 | 12-30 17:04 | Combien de pays tiennent dans l'Antarctique ? | 140 (+51) | 11 s | 4 | 0 |
| 051 | 12-30 21:23 | Et si chaque pays avait la taille de sa populati | 1787 (+446) ⬆️ | 11 s | 4 | 0 |
| 052 | 12-31 ~12:30 | Quiz 6 | 128 | 9 s | 1 | 0 |
| 053 | 12-31 ~16:30 | Quel pays est l'Italie à l'envers ? | 1589 ⬆️ | 12 s | 5 | 0 |
| 055 | 12-31 ~18:00 | Ta région fait la taille de quel pays ? | 1312 ⬆️ | 9 s | 10 | 0 |
| 054 | 12-31 ~19:00 | Où la France touche-t-elle les Pays-Bas ? | 125 | 8 s | 1 | 0 |
| 056 | 01-01 10:08 | Quiz 7 | 26 | 12 s | 1 | 0 |

## Constats automatiques (à valider par Claude à chaque relevé)
- Meilleure tenue à 10 s : 053 (70 %) ; pire : 048 (37 %).
- Chute moyenne entre 3 et 6 s : 35 points (c'est là qu'on perd le plus ; règle B8 : 3 récompenses avant ~4 s).
- Passent 3 s : de 36 % à 50 % (médiane 43 %).
- Vidéos ≥ 1 500 vues FB : courbe à 10 s moyenne 46 % contre 49 % pour les autres.

## Analyse de Claude

### Relevé du 01/01/2027 11 h 55 (15 reels Facebook, 15 reels Instagram, depuis le 27/12)
Médianes de la période : Facebook 578 vues (3 × = 1 734), Instagram 128 (3 × = 384). TikTok et YouTube : non relevés ici (Metricool n'a pas encore les vidéos du 30/12 au 01/01 ; YouTube Studio demande une connexion de Gauthier).
1. **Point de contrôle du 04/01 (≥ 15 000) : pas encore atteint** (donnée vérifiée). Plus haute vue depuis le pacte : 043 « pays dans la France » 6 735 vues FB (+51 en 2 jours : elle a fini sa course). Record du compte : Diomède ≈ 7 700. Il manque × 2,2 en 3 jours. TikTok 051 était à 5 599 le 31/12 au matin (capture), pas de chiffre plus récent.
2. **Le cartogramme 051 a la meilleure courbe Facebook jamais mesurée** (donnée vérifiée) : 87 % à 5 s, 68 % à 10 s, 51 % à 20 s, contre 70 / 45 / 27 % pour la médiane des 14 autres ; il ne perd que 17 points entre 3 et 6 s (moyenne 35). Mais 1 247 vues FB = 2,2 × la médiane : **la rétention ne suffit pas à déclencher Facebook** (déjà vu sur 043 contre quiz 2). Sur Instagram 1 787 vues (14 ×). Les 3 suites du 01/01 (057-059) sont donc justifiées.
3. **Instagram s'est réveillé sur les cartes qui se transforment** (donnée vérifiée) : 051 (1 787), 053 Italie à l'envers (1 589), 055 Ta région (1 312, 10 interactions, notre record IG) font 10 à 14 × la médiane, alors que tout ce qui sortait avant le 30/12 restait à 115-146. Les autres formats du même jour restent au mur (054 Pays-Bas 125, quiz 6 128). *Hypothèse* : Instagram distribue la transformation visuelle (carte qui gonfle, pays qui se retourne) et l'identité (« ta région »), pas l'explication. **Recommandation** : 053 et 055 dépassent 10 × sur Instagram → 2 à 3 suites chacun sous 48 h (règle PLAN-100K), en tête du planning.
4. **053 Italie à l'envers : la meilleure ouverture, puis un mur à la réponse** (donnée vérifiée) : 100 % jusqu'à 4 s, 85 % à 7 s, 80 % à 8 s, puis 70 → 43 % entre 10 et 12 s et 19 % à 20 s. *Hypothèse* : dès que la Nouvelle-Zélande est nommée, la question est close et rien de plus fort n'arrive. **Recommandation** : dans les suites, la réponse n'arrive qu'après 2 à 3 paliers (l'Italie tourne de 90°, puis 180°, etc.) et une 2e surprise plus forte suit immédiatement la 1re.
5. **Les bizarreries expliquées perdent le monde au milieu** (donnée vérifiée, 5 vidéos) : à 20 s, Baarle 18 %, Point Roberts 22 %, Pays-Bas/Saint-Martin 24 %, Llívia 27 %, contre 39-51 % pour les « combien » et les cartogrammes. Facebook 548-691 vues sauf Llívia (1 598). Le même sujet « La France touche les Pays-Bas » fait 616 000 vues chez un créateur, mais en humour avec personnages (interdit chez nous). **Recommandation** : plus de bizarrerie « explication » jusqu'au 16/01, sauf si elle a un compteur ou une carte qui bouge tout le long.
6. **Quiz : la condition de PLAN-100K n'est pas remplie pour le quiz 6** (donnée vérifiée) : 052 = 354 vues FB à ~23 h (< 1 000), après 046 (379) et 049 (369). Les fins s'effondrent toujours (049 : 3 % à 40 s ; 052 : 6 % à 36 s). Décision au relevé de 24 h du quiz 7 (056, 02/01 vers 12 h) : sous 1 000 vues FB, la place du quiz va à un format de créateur.
7. **L'ouverture reste stable** (donnée vérifiée) : 36-50 % passent 3 s (médiane 43 %, contre 41 % le 30/12). La chute entre 3 et 6 s baisse légèrement (35 points contre 37) ; les deux vidéos où la carte se transforme dès 0 s (051, 053) perdent le moins (12 à 17 points).
8. **Partages : 0 sur les 5 nouvelles vidéos, sur Facebook comme sur Instagram** (donnée vérifiée) ; 2 partages en tout sur ~17 500 vues FB depuis le 27/12. Le verrou n° 1 ne bouge pas.
9. **À vérifier par Gauthier** : le reel Facebook publié le 01/01 à 11 h 42 porte la légende du quiz 6 (« Espagne, Inde… ») alors que le quiz 7 du jour est « Brésil, Mexique… » ; il avait 0 vue au relevé (non compté). La 2e publication Instagram de Baarle (29/12 17 h 54) n'apparaît plus.

### Relevé du 30/12/2026 (10 reels Facebook, 11 reels Instagram, depuis le 27/12)
1. **L'ouverture reste le 1er verrou** (donnée vérifiée) : seulement 36 à 50 % des vues Facebook passent 3 s (médiane 41 %). Meilleures : Iran 50 %, pays dans la France 48 %, Point Roberts 47 %. Pires : Baarle et quiz 3 (36 %), quiz 5 (37 %).
2. **Puis on perd 37 points entre 3 et 6 s** en moyenne sur la courbe (donnée vérifiée), sur toutes les vidéos sans exception → la règle B8 (3 récompenses avant ~4 s) est confirmée et doit tenir jusqu'à 6 s.
3. **La rétention seule n'explique pas l'explosion** : 043 (6 684 vues) tient 55 % à 10 s, presque comme le quiz 2 (57 %, 485 vues). Ce qui distingue 043 : 4 enregistrements, 6 commentaires, et un public très large hors de France (Belgique 203, Algérie 123, Canada 118, Tunisie 82). *Hypothèse* : le sujet « qui parle de chez toi » déclenche la distribution, la rétention l'autorise.
4. **Les « combien de… » tiennent mieux au milieu que les bizarreries** (donnée vérifiée) : à 20 s, 41-46 % pour pays dans la France, Iran, quiz 2, contre 16 % (Baarle), 22 % (Point Roberts), 26 % (Llívia). *Hypothèse* : les compteurs et les pays qui se posent un par un retiennent ; l'explication d'une frontière perd le monde. → Sur Saint-Martin (31/12), les compteurs (87 km², 2025 → 1648) sont là pour ça ; à vérifier sur sa courbe.
5. **Les quiz s'effondrent à la fin** : quiz 5 tombe de 20 % à 2 %, quiz 3 de 30 % à 6 % dans les 8 dernières secondes. *Recommandation* : couper plus vite après la dernière réponse (teaser en ≤ 2 s).
6. **Facebook = 77-90 % de 45 ans et plus** (sauf quiz 2 : 48 %, Point Roberts : 61 %) et ≈ 99 % des vues viennent des recommandations (pas des abonnés).
7. **Instagram : 1re vraie explosion depuis Polynésie** : 051 « taille de sa population » = 1 341 vues en ~1 h 20 (médiane de la période : 122). Comme Antarctique et Polynésie, c'est une carte qui change d'échelle. *Recommandation* : si elle passe 5 000, 2 suites du même format sous 48 h (ex. par superficie maritime, par nombre de francophones, indice d'explosion nº 1 et 24).
8. **Partages ≈ 0 partout** (2 partages sur 13 000 vues Facebook) : toujours le verrou n° 1 vers 100 000.
