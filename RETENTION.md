# RETENTION.md — courbes de rétention et indicateurs (mis à jour tous les 2 jours)

> Fichier généré par `python scripts/retention_report.py` à partir de `data/retention/meta-2026-12-30.json` (relevé du 2026-12-30T22:55+01:00).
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
| 042 | 12-27 22:49 | Pourquoi cette ville espagnole est entourée par  | 1 592 | 45 % | 60 % | 38 % | 26 % | 11 % (40 s) | 9 s | 4 | 1 | 86 % | FR 478  BE 60  CA 53  DZ 23  CH 20 |
| 043 | 12-28 12:39 | Combien de pays tiennent dans la France ? | 6 684 | 48 % | 78 % | 55 % | 46 % | 12 % (40 s) | 12 s | 4 | 1 | 90 % | FR 2261  BE 203  DZ 123  CA 118  TN 82 |
| 044 | 12-28 14:56 | Quiz 3 | 1 980 | 36 % | 71 % | 46 % | 37 % | 6 % (40 s) | 8 s | 5 | 0 | 81 % | FR 373  DZ 109  BE 37  CA 28  MG 19 |
| 045 | 12-28 20:21 | Pourquoi cette ville américaine est coupée des É | 548 | 47 % | 77 % | 44 % | 22 % | 13 % (40 s) | 8 s | 2 | 0 | 61 % | FR 178  CA 28  BE 13  DZ 11  LU 6 |
| 046 | 12-29 11:56 | Quiz 4 niveau expert | 379 | 43 % | 70 % | 38 % | 26 % | 6 % (40 s) | 8 s | 3 | 0 | 78 % | FR 81  CA 13  DZ 12  BE 12  CH 6 |
| 047 | 12-29 16:59 | Combien de France tiennent dans l'Iran ? | 847 | 50 % | 73 % | 53 % | 41 % | 29 % (24 s) | 10 s | 5 | 0 | 79 % | FR 256  CA 38  BE 22  DZ 22  CH 15 |
| 048 | 12-30 09:56 | Pourquoi ce village est un puzzle de deux pays ? | 484 | 36 % | 68 % | 37 % | 16 % | 9 % (32 s) | 6 s | 6 | 0 | 77 % | FR 118  BE 24  CA 7  DZ 4  CI 3 |
| 049 | 12-30 11:39 | Quiz 5 (Ce pays  tu le trouves en trois secondes | 344 | 37 % | 56 % | 41 % | 26 % | 2 % (40 s) | 6 s | 9 | 0 | 80 % | FR 75  DZ 10  BE 6  CD 5  CA 4 |
| 050 | 12-30 19:07 | Combien de pays tiennent dans l'Antarctique ? | 301 | 38 % | 72 % | 48 % | 36 % | 19 % (24 s) | 7 s | 7 | 0 | 82 % | FR 74  BE 7  CA 6  CH 6  MG 5 |

## Instagram (reels, médiane de la période : 122 vues)
| Nº | Publié | Sujet | Vues | Durée moy. | Interactions | Partages |
|---|---|---|---|---|---|---|
| 041 | 12-27 10:56 | Quiz 2 | 115 | 8 s | 3 | 0 |
| 042 | 12-27 20:51 | Llívia | 124 | 4 s | 1 | 0 |
| 043 | 12-28 10:41 | Combien de pays tiennent dans la France ? | 144 | 13 s | 2 | 0 |
| 044 | 12-28 12:54 | Quiz 3 | 121 | 12 s | 4 | 0 |
| 045 | 12-28 18:15 | Point Roberts | 130 | 10 s | 1 | 0 |
| 046 | 12-29 09:57 | Quiz 4 niveau expert | 116 | 9 s | 1 | 0 |
| 048 | 12-29 14:25 | Baarle | 133 | 6 s | 2 | 0 |
| 048 | 12-29 17:54 | Baarle (2e publication IG) | 115 | 4 s | 0 | 0 |
| 049 | 12-30 09:38 | Quiz 5 | 122 | 12 s | 1 | 0 |
| 050 | 12-30 17:04 | Combien de pays tiennent dans l'Antarctique ? | 89 | 11 s | 3 | 0 |
| 051 | 12-30 21:23 | Et si chaque pays avait la taille de sa populati | 1341 ⬆️ | 11 s | 3 | 0 |

## Constats automatiques (à valider par Claude à chaque relevé)
- Meilleure tenue à 10 s : 041 (57 %) ; pire : 048 (37 %).
- Chute moyenne entre 3 et 6 s : 37 points (c'est là qu'on perd le plus ; règle B8 : 3 récompenses avant ~4 s).
- Passent 3 s : de 36 % à 50 % (médiane 41 %).
- Vidéos ≥ 1 500 vues FB : courbe à 10 s moyenne 46 % contre 45 % pour les autres.

## Analyse de Claude

### Relevé du 30/12/2026 (10 reels Facebook, 11 reels Instagram, depuis le 27/12)
1. **L'ouverture reste le 1er verrou** (donnée vérifiée) : seulement 36 à 50 % des vues Facebook passent 3 s (médiane 41 %). Meilleures : Iran 50 %, pays dans la France 48 %, Point Roberts 47 %. Pires : Baarle et quiz 3 (36 %), quiz 5 (37 %).
2. **Puis on perd 37 points entre 3 et 6 s** en moyenne sur la courbe (donnée vérifiée), sur toutes les vidéos sans exception → la règle B8 (3 récompenses avant ~4 s) est confirmée et doit tenir jusqu'à 6 s.
3. **La rétention seule n'explique pas l'explosion** : 043 (6 684 vues) tient 55 % à 10 s, presque comme le quiz 2 (57 %, 485 vues). Ce qui distingue 043 : 4 enregistrements, 6 commentaires, et un public très large hors de France (Belgique 203, Algérie 123, Canada 118, Tunisie 82). *Hypothèse* : le sujet « qui parle de chez toi » déclenche la distribution, la rétention l'autorise.
4. **Les « combien de… » tiennent mieux au milieu que les bizarreries** (donnée vérifiée) : à 20 s, 41-46 % pour pays dans la France, Iran, quiz 2, contre 16 % (Baarle), 22 % (Point Roberts), 26 % (Llívia). *Hypothèse* : les compteurs et les pays qui se posent un par un retiennent ; l'explication d'une frontière perd le monde. → Sur Saint-Martin (31/12), les compteurs (87 km², 2025 → 1648) sont là pour ça ; à vérifier sur sa courbe.
5. **Les quiz s'effondrent à la fin** : quiz 5 tombe de 20 % à 2 %, quiz 3 de 30 % à 6 % dans les 8 dernières secondes. *Recommandation* : couper plus vite après la dernière réponse (teaser en ≤ 2 s).
6. **Facebook = 77-90 % de 45 ans et plus** (sauf quiz 2 : 48 %, Point Roberts : 61 %) et ≈ 99 % des vues viennent des recommandations (pas des abonnés).
7. **Instagram : 1re vraie explosion depuis Polynésie** : 051 « taille de sa population » = 1 341 vues en ~1 h 20 (médiane de la période : 122). Comme Antarctique et Polynésie, c'est une carte qui change d'échelle. *Recommandation* : si elle passe 5 000, 2 suites du même format sous 48 h (ex. par superficie maritime, par nombre de francophones, indice d'explosion nº 1 et 24).
8. **Partages ≈ 0 partout** (2 partages sur 13 000 vues Facebook) : toujours le verrou n° 1 vers 100 000.
