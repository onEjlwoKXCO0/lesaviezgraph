# CHECKLIST — à suivre à CHAQUE texte et CHAQUE vidéo (aucune exception)

> Créée le 28/12/2026 après la demande de l'utilisateur : « pourquoi je dois te le rappeler tous les jours ? ».
> Les règles détaillées sont dans CLAUDE.md ; cette page est la version courte et obligatoire. Un ❌ = on corrige avant d'envoyer, ou on le dit clairement à l'utilisateur.

## A. Avant d'écrire un texte
1. Relever les chiffres des 7 derniers jours (Metricool TikTok/Instagram/Facebook, YouTube Studio : « Restés pour regarder », vues de la dernière heure) et écrire 3 lignes « Ce que nos derniers chiffres changent ».
2. Relire dans CLAUDE.md : tableau « Leçons de nos résultats », « Contrôle obligatoire » 1-11, « Montage et animation ».
3. Sujet : `content/sujets-publies.md` (pas de doublon), `reports/sujets-index.md` (haut du classement), `content/planning.json` (mettre à jour les créneaux).

## B. Après avoir écrit le texte (dans content/textes/AAAA-MM-JJ.md)
4. Lancer `python scripts/check_texte.py content/textes/AAAA-MM-JJ.md` → tout doit être ✅ (question à 0 s, 2 boucles dont la 1re entre 4 et 10,5 s, aucun « abonne / partage / commente », teaser = un créneau planifié, durée 15-45 s, sources).
5. Vérifier à la main ce que le script ne voit pas : **l'accroche décrit exactement ce qu'on voit à l'image 0 et se comprend sans contexte par un inconnu (96 % de nos vues YouTube viennent de non-abonnés) ; pas de référence à un commentaire ou à une vidéo précédente dans la 1re phrase** (raté du 28/12 : « On m'a demandé plus dur », « traverser une maison » sans maison à l'écran) ; chaque chiffre a 2 sources **et vient de la dernière année publiée (vérifiée à la source, jamais un ancien fichier ; règle du 02/01/2027)** ; la chute la plus forte est en dernier ; une notion inconnue hors de France est expliquée en 3-4 mots ; consignes de ton et de prononciation.
6. Envoyer le texte complet + le tableau du contrôle.

**B8. Première récompense visuelle avant 1,5 s** (exigence du 29/12/2026, courbes de rétention) : le 1er drapeau qui se pose, la 1re réponse ou la 1re déformation doit tomber avant 1,5 s, pendant la question, et 3 récompenses avant ~4 s. Preuve : 043 a perdu 42 % avant 3 s et a chuté jusqu'au 1er drapeau (≈ 5 s), puis est resté stable (36 % à 6 s, 21 % à 29 s) ; le quiz 3 a perdu 59 % avant 3 s, sa 1re réponse arrivait à 6,6 s. Dans le texte, écrire pour chaque vidéo « 1re récompense à ≈ X s ».

## C. Avant d'envoyer une vidéo
7. Le sujet est à l'écran dès 0 s et l'action démarre tout de suite (pas d'introduction parlée sans image qui bouge : leçon de la courbe de 043, 28/12).
8. Rythme mesuré (`moteur/mesure_rythme.py`) : indice 0-3 s ≥ 5, changements ≥ 12 / 10 s, plan fixe ≤ 1,5 s. **Mais le rythme vient du mouvement (caméra, pays qui bougent, jauges, déformations), pas des pastilles : 1 seule pastille qui rebondit par phrase, sur le mot clé** (retour du 29/12 sur 047-048). Vidéo regardée en vitesse réelle : un passage qui clignote est corrigé même si le chiffre baisse.
9. Retranscription de la voix montée : aucun mot coupé ni manquant.
10. Effets sonores +6 dB (pops ≈ -8 à -10 dB, tics ≈ -11 dB) car l'utilisateur ajoute une musique ; limiteur, voix à -16 LUFS.
11. Pas de récapitulatif après la chute finale ; teaser tout de suite.
12. posts.json complet : légendes par plateforme, `caption_facebook_b`, `yt_title`, `yt_description`, commentaire épinglé (YouTube et TikTok ; **toujours en 1re ligne « Depuis quel pays regardes-tu ? 🌍 » + une question engageante liée à la vidéo** : un choix à faire, un chiffre à deviner, « écris ton pays, je te dis… » ; puis le Bonus, les chiffres et sources, les crédits d'image ; règle de l'utilisateur du 29/12/2026 ; jamais de demande de commentaire sur Facebook), objectifs à 72 h.

## D. Fin de session (obligatoire)
1. Tout ce qui a servi à fabriquer la vidéo (scène, moteur, données, sons, textures, mixage) est dans le dépôt (`moteur/`), commité et poussé. Pas de voix brute, pas de secrets.
2. `git status` propre.
