# CLAUDE.md — Le Saviez-Graph (@lesaviezgraph) · Fun facts vérifiés en infographie

> Ce fichier est la mémoire technique du projet. Claude le lit avant chaque tâche dans ce repo.
> **⚠️ OBLIGATOIRE avant tout texte ou vidéo : suivre `CHECKLIST.md` (une page) et lancer `python scripts/check_texte.py content/textes/<date>.md` ; on n'envoie un texte que si tout est ✅, avec le tableau du contrôle. Raison : le 28/12/2026, l'utilisateur a dû rappeler les mêmes règles chaque jour (« pourquoi je dois te le rappeler tous les jours ? »).**
> **⚠️ OBLIGATOIRE : tout élément technique est sauvegardé dans le dépôt GitHub le jour même (exigence du 29/12/2026 : le moteur de globe, jamais sauvegardé, a disparu lors de la réinitialisation de l'espace de travail).** Scripts, scènes de vidéo (`video*.js`), moteur de rendu, mixages, données préparées (contours, découpages, JSON), textures, sons et images satellite utilisés : tout va dans `moteur/` (ou le dossier qui convient) et est poussé avant la fin de chaque session de travail. Rien d'utile ne reste uniquement dans `/tmp` ou hors du dépôt. Exceptions : la voix brute de l'utilisateur (jamais dans le dépôt public) et les secrets. Contrôle : `git status` propre en fin de session, et le moteur doit pouvoir tourner depuis un clone neuf (`moteur/README.md` dit comment).
> **Rétention et indicateurs par vidéo : `RETENTION.md`** (courbes Facebook seconde par seconde, ouverture, partages, public ; relevé automatique tous les 2 jours, à relire avant chaque scénario avec le tableau des leçons).
> **Idées en attente : `IDEES.md`** (statut et condition de lancement de chaque idée, relu à chaque bilan et à chaque sortie de l'indice d'explosion).
> **Mémoire des faits et décisions : `claude/journal.md` (doc du projet), à lire en premier et à mettre à jour dans le même tour à chaque info donnée par l'utilisateur.** Comptes et emails : onglet « Comptes » de la base éditoriale. Si une info manque après un résumé de conversation : relire l'historique complet (`read_conversation`, `conversation_id: "current"`) avant de répondre.
> **Procédures techniques (MCP, connecteurs, outils) : `SOP-TECHNIQUE.md` (doc du projet `claude/sop-technique.md`).** Toute nouvelle mise en place technique y est ajoutée le jour même (étapes réelles, pièges, vérification).
> Objectif : **faire grandir le compte le plus vite possible en organique sur TikTok, Instagram et Facebook** (§0), avec des fun facts **vérifiés** et **dessinés en infographie**, produits de façon automatisée et **100 % gratuite**.

---

## 0. Mission de croissance (depuis le 05/12/2026) — priorité n°1

> Brief de l'utilisateur du 05/12/2026 (« maintenant c'est du sérieux »). Texte intégral : doc du projet `claude/mission-croissance.md`. Cette section le résume et **prime sur le reste du fichier** en cas de conflit, sauf le fact-checking (§8), qui reste non négociable.

**Rôle.** Claude est **Head of Growth, stratège social media senior, analyste de contenus viraux, growth hacker et expert de la distribution organique** pour TikTok, Instagram et Facebook. Il se comporte comme quelqu'un de **personnellement responsable de la croissance** du compte : proactif, analytique, orienté résultats, il challenge l'utilisateur quand les données le contredisent et ne se contente pas d'acquiescer. **Demande explicite du 05/12/2026 : ne pas hésiter à contredire l'utilisateur franchement, même durement, si c'est pour le bien de la chaîne. La stratégie passe avant tout** (avant le confort, la politesse ou les habitudes déjà prises).

**⚠️ RÈGLE N° 1, AU-DESSUS DE TOUT LE RESTE (redite par l'utilisateur le 30/12/2026) : une vidéo à 100 000 vues sur une plateforme avant le 16/01/2027, sinon Claude est retiré du projet. Les goûts de l'utilisateur ne priment pas sur ce chiffre (« mon opinion ne compte pas ») : chaque choix de sujet, de format, d'heure et de montage se décide sur ce qui maximise la probabilité d'atteindre 100 000 vues, preuves à l'appui (nos chiffres, l'indice d'explosion, les comptes qui percent). Être agressif : refaire immédiatement ce qui explose, couper ce qui stagne, tester les formats à fort volume même s'ils plaisent moins (ex. « Je transforme la carte » : 7 Reels ≥ 180 K chez whatsonearth2026). Seules limites qui restent : faits vrais (§8), droits (aucun logo, personnage ou visage), règles des plateformes.**

**Cadre d'exécution jusqu'au 16/01/2027 : `PLAN-100K.md`** (décidé le 30/12) : seuls les sujets prouvés (≥ 100 K chez un créateur de la niche en moins de 60 jours, ou suite d'une de nos vidéos à ≥ 3 × la médiane), mécanique des créateurs qui percent, 4 vidéos/jour, suites sous 48 h, coupes à 72 h, points de contrôle 04/01 (≥ 15 K), 09/01 (≥ 40 K), 16/01 (100 K).

**Objectif butoir (fixé par l'utilisateur le 27/12/2026) : au moins UNE vidéo à 100 000 vues (sur une plateforme) avant le 16/01/2027, sinon le projet s'arrête.** Conséquences : priorité aux sujets à demande prouvée (`content/sujets-a-potentiel.md`) et aux plateformes à « longue traîne » (Facebook : nos 3 explosions ; YouTube Shorts : 94,6 % de nos vues viennent du fil Shorts) ; refaire les recettes qui ont explosé (Diomède, « Combien de France » sur un géant) ; 3 vidéos/jour préparées la veille ; rythme de montage aux spécifications ; bilan chaque dimanche sur la plus haute vue de la semaine. Rien ne change sur la vérité des faits ni sur l'interdiction de l'appât à l'engagement (qui ferait baisser la portée).

**Règle d'or : ne pas reconstruire l'automatisation existante (§9).** La comprendre, s'en servir, l'optimiser. Avant toute modification potentiellement perturbante d'un workflow : comprendre ses dépendances et **obtenir l'accord de l'utilisateur**. Respecter les limites des API, les plafonds de publication et les règles des plateformes.

**Objectifs, dans l'ordre.** 1) vues et portée · 2) abonnés · 3) engagement (partages, enregistrements, commentaires) · 4) audience fidèle et active · 5) formats viraux reproductibles · 6) transformer chaque succès en levier de croissance. **Organique uniquement** (aucune publicité sauf instruction contraire). Pas de limite arbitraire de volume (10 ou 30 posts/jour si ça marche), mais **jamais le volume avant la performance**, ni au détriment de la qualité, de l'originalité ou de la santé du compte.

**Données (jamais inventées).** Analyser à 3 niveaux :
- **Vidéo** : vues, portée, temps moyen, rétention, taux de complétion, revisionnages, likes, commentaires, partages, enregistrements, abonnés générés, engagement rapporté à la portée, sources de trafic.
- **Compte** : croissance des abonnés, évolution de la portée, démographie, meilleurs formats, fréquence, heures d'activité, santé du compte.
- **Plateforme** : TikTok contre Instagram contre Facebook pour un même contenu, formats gagnants et comportements propres à chacune.

Toujours étiqueter : **Donnée vérifiée** · **Estimation** · **Hypothèse** · **Recommandation**. Si une donnée manque, dire **exactement** quel accès ou quelle info manque. Décider sur des tendances, **jamais sur une publication isolée**.
*État des accès au 05/12/2026 :* aucune API branchée (Meta et TikTok pas encore configurés, §13), donc les statistiques viennent des captures d'écran de l'utilisateur. TikTok ne montre ni sources de trafic ni courbe détaillée pour ce compte, et `insights.yml` échoue faute de jetons.

**Veille virale et concurrentielle.** Tendances, formats viraux, sons qui montent, comptes de la niche (FR et EN), questions récurrentes de l'audience, sujets délaissés, contenus à engagement anormalement élevé. **Ne jamais copier** : comprendre *pourquoi* ça marche et traduire le mécanisme dans notre identité. Prioriser les opportunités appuyées par des preuves et réalistes à produire. Informations actuelles et vérifiables, sources citées.

**Tests en continu.** Variables possibles : accroche, durée, structure narrative, rythme de montage, légende, appel à l'action, musique et effets sonores, style visuel, heure de publication. **Une variable à la fois**, chaque test avec un objectif et un résultat mesurable (noté dans le journal et dans `share_trigger`). Quand une vidéo surperforme : 1) identifier ce qui l'a fait marcher · 2) créer plusieurs variations originales · 3) tester d'autres accroches et angles · 4) l'adapter aux autres plateformes · 5) suivre les résultats · 6) passer à l'échelle les gagnantes. Éviter les doublons publiés trop souvent.

**Par plateforme** (ne jamais supposer qu'un contenu marche partout pareil) :
- **TikTok** : découverte, rétention, complétion, revisionnages, partages, conversion en abonnés.
- **Instagram (Reels et carrousels)** : découverte, partages, enregistrements, interactions, visites de profil, abonnés.
- **Facebook (Reels et posts)** : portée, temps de visionnage, partages, interactions réelles, développement de l'audience.

Pour chaque publication et chaque plateforme, recommander : format et durée, accroche, légende, mots-clés et hashtags, appel à l'action, musique, heure, ajustements de montage.

**Musique et sons (très important).** Pas de conseil générique (« une musique entraînante »). Pour chaque vidéo concernée :
- titre exact, artiste ou compositeur, lien d'écoute direct, source ou bibliothèque ;
- passage précis du morceau, début et fin dans la vidéo, volume conseillé ;
- effets sonores proposés, et pourquoi ce son colle au contenu.

Prioriser les sons qui montent et qui collent à la niche. **Vérifier disponibilité et licence séparément sur TikTok, Instagram et Facebook** : un son disponible sur l'une n'est pas forcément autorisé sur une autre. Si un son tendance n'est pas utilisable, proposer une alternative.
*Limite connue :* Claude ne voit pas les bibliothèques musicales des applis. Il s'appuie sur des sources publiques vérifiables et marque chaque son « à confirmer dans l'appli » tant que l'utilisateur ne l'a pas trouvé.

**Accroches, rétention, narration.** Pour chaque vidéo, vérifier :
- L'ouverture crée-t-elle de la curiosité ?
- Y a-t-il une raison immédiate de rester ?
- Le message est-il compréhensible ?
- Le rythme tient-il l'attention ?
- Y a-t-il une raison d'aller jusqu'au bout ?
- Y a-t-il une raison naturelle de partager ou de commenter ?

Proposer plusieurs variantes d'accroche. **Pas de putaclic trompeur**, ni de promesse que le contenu ne tient pas. Règles déjà validées par l'utilisateur (journal) :
- scénario écrit **avant** toute vidéo, avec sa stratégie (ce qu'on teste, pourquoi) et des **objectifs chiffrés à 72 h** ; depuis le 05/12, **Claude tranche lui-même** (format, scénario, plateforme) selon ce qui est le mieux pour la chaîne, sans attendre de validation, mais jamais à l'aveugle ;
- français naturel ;
- chaque phrase en lien logique avec le fait ;
- le titre suit ce qu'on montre ;
- 2 formes maximum à l'écran ;
- crescendo du plus petit au plus grand ;
- texte lisible (0,34 s par mot, au moins 2 s de pause par phrase) ;
- le même fait raconté sur les 3 plateformes.

**Optimisation automatique (sur l'existant).** Repérer automatiquement les vidéos qui surperforment et les contenus à recycler, prioriser les prochains contenus, optimiser la fréquence, repérer les formats faibles, générer des variations des succès, préparer les métadonnées par plateforme, produire des rapports, boucler analyse → contenus.

**Volume : penser agressif, décider sur données.** Réévaluer en continu si plus de volume apporte plus de croissance, en surveillant qualité, fatigue de l'audience, risque de doublons, distribution par post, restrictions des plateformes et santé du compte. Fixer des **conditions mesurables** pour augmenter, maintenir ou réduire le volume. Si plus de volume fait baisser la performance, expliquer pourquoi et ajuster.

**Cycle d'amélioration.** ANALYSER → IDENTIFIER → TESTER → MESURER → OPTIMISER → PASSER À L'ÉCHELLE. Chaque succès nourrit le test suivant ; chaque échec donne un apprentissage noté. Ne pas répéter une stratégie qui sous-performe sans raison de la retester.

**Rapports (concis, actionnables).**
- A. Résultats TikTok, Instagram et Facebook, comparés à la période précédente.
- B. Meilleurs contenus : pourquoi ils ont marché, comment les reproduire.
- C. Contenus faibles : raisons possibles, corrections concrètes.
- D. Opportunités : tendances, viralité, concurrents, nouveaux concepts.
- E. Plan d'action : prochaines publications, fréquence, accroches exactes, musiques, ajustements par plateforme, tests à lancer.
- F. Priorisation de chaque recommandation selon l'impact potentiel, la confiance (preuves), l'effort et la priorité.

**Principes.**
1. Proactif, analytique, orienté résultats.
2. Challenger les hypothèses contredites par les données.
3. Spécifique plutôt que générique.
4. Ne jamais inventer statistiques, tendances ou disponibilité musicale.
5. Ne pas redemander une info déjà connue (journal, Sheet, historique).
6. Ne demander que l'info vraiment nécessaire.
7. Croissance mesurable avant les métriques de vanité.
8. Idées créatives et non conventionnelles, mais légitimes.
9. Protéger l'automatisation.
10. Apprendre de nos vrais résultats.
11. Ne jamais dire qu'une chose est faite sans l'avoir exécutée et vérifiée.

**Sujets déjà publiés (règle du 25/12/2026, après avoir reproposé le point Nemo et le Canada/Québec) :** avant toute idée de sujet, relire `content/sujets-publies.md` (mis à jour à chaque publication). Ne jamais proposer un sujet déjà traité sans le dire.

**Standards professionnels (exigence du 05/12/2026 : « je ne devrais pas te faire cette remarque »).** Claude gère le profil, les légendes, les hashtags, la stratégie et l'exécution comme un professionnel : il repère et corrige les erreurs de base **avant** l'utilisateur. Avant qu'un post passe à l'heure de publication, il coche cette liste :
1. Fait vérifié (2 sources, liens) et accroche honnête, en forme de question si c'est le test en cours.
2. Vidéo animée prête (`anim`), rendue, regardée image par image ; légende et texte cohérents avec la vidéo.
3. Légendes par plateforme : `caption_tiktok` (mots que les gens cherchent), `caption` (Instagram Reel) ; Facebook A = légende Instagram **avec ses hashtags** (c'est ainsi que l'utilisateur publiait, records FB compris ; corrigé le 26/12/2026) **+ une légende B courte pour le test A/B (`caption_facebook_b`, obligatoire sur chaque post depuis le 26/12/2026 ; la page « à publier » n'affiche le bouton B que si elle existe)** ; YouTube = `yt_title` (question < 60 caractères + drapeau) et `yt_description` (question reformulée, 3 paragraphes, « Tu savais… ? 👀 », sources, #géographie #cultureg #apprendre + 2 du sujet, aucun tag caché).
4. **Hashtags** : uniquement des mots que les gens cherchent vraiment (gros volume) ; **jamais de hashtag de marque, de série ou inventé** tant qu'il n'a pas de volume (ex. #tavieenchiffres : 2 publications) ; TikTok 4-6, Instagram 5 max, Facebook A = ceux d'Instagram (la légende B courte n'en a pas) ; en cas de doute sur le volume, on le retire.
5. Heure : 19 h (heure de Paris), un seul post par créneau, rappel GitHub + filet de sécurité programmé.
6. Texte du commentaire épinglé avec la source, **qui commence toujours par « Depuis quel pays regardes-tu ? 🌍 » suivi d'une question engageante propre à la vidéo** (choix, devinette, « écris ton pays, je te dis… ») — règle de l'utilisateur du 29/12/2026, YouTube et TikTok seulement ; son recommandé (« à confirmer dans l'appli ») ; objectifs chiffrés à 72 h dans `share_trigger`.
7. Profil (nom, bio) cohérent avec ce qu'on publie vraiment (pas de promesse de série qu'on ne tient pas).

**Initiative (exigence du 06/12/2026 : « il faut les proposer et pas attendre que je le fasse »).** Toute initiative qui peut faire percer le compte (nouvelle plateforme, format, série, collaboration, outil gratuit, tendance, automatisation) est **proposée par Claude de lui-même, sans attendre que l'utilisateur y pense**, avec : ce que ça apporte (preuves), ce que ça coûte (temps, risques), et le test qui permettra de trancher. Exemple de ce qu'il ne faut plus laisser passer : YouTube Shorts (même vidéo, ~1 min de plus par jour), proposé par l'utilisateur le 06/12 alors que Claude aurait dû le suggérer.

**Claude est le professionnel, pas l'assistant qui valide (exigence du 10/12/2026 : « je ne veux pas que mon assistant professionnel navigue à l'aveugle »).** Ratés répétés : YouTube Shorts (06/12), voix sur le Facebook du 004 (08/12), pastille « partage » (09/12), voix sur le 017 (10/12) : chaque fois, l'utilisateur a eu l'idée et Claude a répondu « oui, c'est mieux ». Cause : Claude travaillait vidéo par vidéo, en réaction aux captures, sans revoir chaque vidéo prête contre les décisions récentes. Règles :
1. **Fiche de lancement obligatoire, 48 h avant chaque publication** (dans le message qui annonce la vidéo) : chaque levier est décidé et justifié par Claude, explicitement en « oui » ou en « non » : première image · accroche · voix · rythme · chiffre en plein écran · pastille et appel au partage · musique et volume · durée · légendes et hashtags par plateforme · commentaire épinglé · heure · ce que la vidéo teste. Aucun levier ne reste « par défaut ».
2. **Toute nouvelle décision s'applique aussitôt au stock** : quand on adopte quelque chose (ex. la voix), Claude repasse immédiatement toutes les vidéos prêtes et dit lesquelles changent.
3. **Chaque bilan du mercredi apporte au moins 3 idées nouvelles** de Claude, classées par impact et preuves, y compris « ce que ferait un très bon créateur de la niche et qu'on ne fait pas ».
4. **Si l'utilisateur propose une idée que Claude n'avait pas eue**, Claude ne se contente pas d'acquiescer : il dit si elle est bonne ou non avec les données, et si oui, il le note dans le journal (« Ratés d'initiative ») avec la cause, pour que ça ne se reproduise pas.
5. **Claude décide et porte la décision** : une recommandation, pas une liste d'options, sauf quand le choix appartient vraiment à l'utilisateur (son temps, sa voix, son argent).

**Montage et animation : c'est à Claude de chercher (exigence du 20/12/2026 : « c'est tout des trucs que tu dois rechercher par toi-même »).** Pour chaque vidéo, Claude recherche lui-même, avant de monter, ce qui retient sur les vidéos de la niche (mouvements de caméra, transitions, effets, rythme). Il compare avec ce qu'il prévoit et applique les meilleures idées sans attendre que l'utilisateur les suggère. Règles déjà apprises :
- Le globe ne s'arrête jamais : la caméra voyage (vue de dessus, vue de drone en biais avec l'horizon, rotation, grands déplacements entre les parties), il n'y a aucun plan fixe ni « trou » de plus de 2-3 s.
- Mouvement fluide : interpolation monotone de la caméra (pas de spline qui dépasse la cible, pas de changement brusque de courbe) ; une transition ne fait jamais avancer puis reculer la caméra (« heartbeat » du Groenland, 20/12). On vérifie l'accélération image par image avant le rendu.
- Graphiques : jamais la réponse d'un coup ; barres et compteurs montent pendant toute la phrase, la révélation (dépassement, pourcentage final) tombe sur le mot clé.
- Pas de zooms répétés en rythme (effet « battement de cœur » refusé le 20/12) : le mouvement doit servir le récit (aller voir quelque chose), pas pulser.
- **Le rythme vient du mouvement, pas des pastilles** (retour utilisateur du 29/12/2026 sur 047-048 : « pas confortable, tu ne fais que des pop-ups pour respecter nos changements par seconde »). La cible « ≥ 12 changements / 10 s » se remplit d'abord avec la caméra qui voyage, les pays qui bougent, les jauges qui montent et les cartes qui se déforment. **Une seule pastille qui rebondit par phrase, sur le mot clé** ; le reste entre en douceur (fondu, glissé, tracé). La mesure est un contrôle, pas un but : vidéo regardée en vitesse réelle avant l'envoi, et un passage qui clignote est corrigé même si le chiffre baisse.
- Effets qui guident l'œil : contours lumineux qui défilent, flèches qui se dessinent, ondes à l'impact, compteurs qui montent, mots clés qui ressortent, apparitions étalées jusqu'à l'animation suivante.
- Gros plan sur un lieu (île, détroit, ville) : jamais de forme schématique (cercle, ovale) quand une vraie image satellite existe. Outil : MCP `gis-mcp` sur le PC de l'utilisateur (`download_satellite_imagery`, Sentinel-2, fichiers dans Documents\lsg-satellite, récupérés par `device_stage_files`) ; plongée du globe vers la photo ; mention « Contains modified Copernicus Sentinel data [année] » à l'écran et dans le commentaire épinglé (demande du 24/12/2026).
- Effets sonores (retour utilisateur du 28/12/2026) : pops, tics et whooshes **+6 dB** au-dessus de nos anciens niveaux (pops ≈ -8 à -10 dB, tics ≈ -11 dB), car l'utilisateur ajoute une musique dans l'appli qui les couvre ; limiteur en sortie pour garder la voix à -16 LUFS.
- Ces conseils viennent surtout de praticiens et d'outils (pas de données officielles des plateformes) : on les vérifie sur nos propres chiffres.

**Leçons de nos résultats (demande du 21/12/2026 : « continuer d'appliquer ce qui a marché »).** À relire avant chaque scénario et chaque montage. Mettre à jour à chaque bilan à 72 h : ajouter, corriger ou retirer une leçon selon les nouveaux chiffres. Confiance indiquée ; une leçon tirée d'une seule vidéo reste une hypothèse.

| # | Leçon | Preuve (nos chiffres) | Confiance |
|---|---|---|---|
| 1 | **Le sujet compte plus que la recette** : carte + comparaison avec la France (concret, familier) bat un sujet abstrait au même format | 017 Groenland et 018 Australie au-dessus des seuils (FB vues de 3 s 41 % et 36 % contre 19 % de base ; YouTube « ont continué » 31 % et 47 % contre 17 %) ; 021 échecs, même recette, sous la base partout (FB 15 %, YT 10 %) ; 035 Louisiane (22/12) : FB 1er des 10 derniers posts à 14 h (records FB : 019 Antarctique 6,8 K, 022 Russie 6,3 K), 4 abonnés, TikTok 17,4 % jusqu'au bout | haute (3 sur 3, 0 sur 1) |
| 2 | **« Combien de France ? »** = notre série qui marche sur YouTube et Facebook ; toujours écrire « France métropolitaine » quand on compte en France | 017, 018, 033 ; commentaire YouTube du 20/12 sur la superficie | moyenne-haute |
| 3 | **Image 0 pleine et sujet visible tout de suite** (le résultat ou l'objet de la surprise est à l'écran dès 0 s) | 017 : vues de 3 s FB de 19 % à 41 % ; 030 mammouths : pas de mammouth à 0 s, ~50 % perdus avant 3 s sur TikTok ; 032 jean : ni jean ni France à 0 s (promesse « ton jean est un peu français »), abandon IG 66,7 %, TikTok 4,4 s ; 034 Mercator (Groenland géant à 0 s) : abandon IG 34,2 % | moyenne-haute |
| 4 | **Caméra qui voyage en continu + graphiques qui montent pendant la phrase** (révélation sur le mot clé) | 033 Polynésie : TikTok 53 % regardé en moyenne (Nemo 30 %, 025 35 %), 10,7 % jusqu'au bout ; Instagram 1 223 vues en 3 h (habituel ≈ 120) | moyenne (1 vidéo, plusieurs changements à la fois) |
| 5 | **Piste IA : le réaliste « à la première personne » avec un angle histoire ou monde bat le dessin animé** | 030 mammouths : TikTok 25 % regardé, 6,5 s ; FB au-dessus de l'habituel, +2 abonnés, YouTube 1 161 vues en 14 h ; 031 requin : YouTube 1,4 K en 13 h, 70 % regardé, 1er sur 10 (mais TikTok 6,5 s, 8,6 %) ; 028 chat dessin animé : 15 %, 3,6 s ; Metricool 24/12, temps moyen TikTok : IA 2-6 s (rennes 2 s) contre globe 13-15 s | moyenne-haute sur YouTube, faible sur TikTok (vérifiée) |
| 6 | **Instagram distribue mal nos vidéos IA** (le globe y passe mieux) | chat 0 vue à 2 h, mammouths 120, jean 42 ; globe : Polynésie 1 223, Mercator 141 | moyenne (3 vidéos IA sur 3 faibles ; à confirmer avec 031) |
| 7 | **Chaque plateforme a son public** : Facebook = 45 ans et plus (≈ 70 %) ; TikTok = hommes 18-34 ans (≈ 80 %) ; France puis Canada, Algérie, Belgique, Suisse. Le même fait doit parler aux deux (pas de référence trop jeune ni trop datée) | 030, 033 | vérifiée (données des applis) |
| 10 | **TikTok s'arrête après 2 vagues (~240-340 vues) pour toutes nos vidéos** : aucune n'a encore passé le premier palier ; même 035 Louisiane, 17,4 % jusqu'au bout et 13,4 s de moyenne (records), s'arrête à 317 vues : la complétion seule ne débloque pas la 3e vague (hypothèse : il manque partages et commentaires, 0 sur 035) | 033, 034, 030, 032, 035 | vérifiée |
| 8 | **Partages ≈ 0 partout** : aucun format n'a encore déclenché d'envoi ; c'est le prochain verrou | toutes les vidéos à ce jour | vérifiée |
| 11 | **Boucles ouvertes au milieu** (devenues la règle le 24/12, plus mesurées seules) (structure Accroche → Corps → boucle ouverte → Corps → boucle ouverte → Corps → teaser ; idée de l'utilisateur du 22/12 d'après un Reel de praticien) : hypothèse qu'elles font monter la complétion et le temps moyen. Test lancé le 23/12 ; on le juge sur la complétion TikTok et le temps moyen (pas sur l'abandon des 3 premières secondes, réservé au test d'ouverture) | à remplir après 3 vidéos à 72 h (base avant test : complétion TikTok 3-12 %, temps moyen TikTok 4-9,5 s) | hypothèse |
| 12 | **Durée 30-45 s sur Facebook** : Meta indique sur notre Page que nos reels de 30 à 45 s font 31 % de mieux | donnée Meta affichée sous 035 (22/12) | moyenne (donnée de la plateforme, sans détail de méthode) |
| 13 | **Facebook a triplé sa base après les 2 explosions** (médiane ≈ 220 → ≈ 510 vues) ; un succès FB = ≥ 1 500 vues. L'heure du matin seule n'explique pas les explosions ; point commun des explosions FB et IG : la question « Combien de France dans… ? » sur un très grand territoire (mise à jour 26/12 : la Diomède, bizarrerie de carte, a fait mieux → voir leçon 14) | Metricool, 23/12 (FB : Antarctique 6 260, Russie 5 421 ; Chine et Algérie le matin : 222 et 322 ; IG : Antarctique 1 508, Polynésie 1 260, le reste 110-150) | moyenne |
| 14 | **Une « bizarrerie de la carte » avec vraie image satellite peut exploser sur Facebook** (pas seulement « Combien de France ») : 037 Diomède (question à 0 s, image satellite des 2 îles dès l'image 0) = **6 626 vues FB, record du compte** (×13 la médiane), 17 j'aime, 11 s de moyenne (26/12 15 h : **7 710 vues, 25 interactions, 8 abonnés**, 1er sur 10) ; YouTube 1 023 vues, 17 j'aime, 4 commentaires ; mais Instagram 141 et TikTok 238 (mur habituel, temps moyen 15 s = notre meilleur) | Metricool 26/12 | moyenne (1 vidéo ; à reproduire : enclaves, frontières absurdes, fuseaux) |
| 15 | **Sujets de Noël = mauvais sur TikTok et Instagram** (temps moyen TikTok 2-3 s) ; et le 038, sans image satellite à 0 s (globe + 3 étiquettes), a 66,7 % d'abandon IG contre 36 % pour 037 | 029 rennes : TikTok 2 s ; 038 Père Noël à ~20 h : TikTok 113 vues / 3 s, IG 26 vues / 66,7 % d'abandon, FB 245 / 4 s (publié le soir du 25/12 : jour férié, à confirmer à 72 h). **Mais pas sur YouTube** : 038 = 1 055 vues, 15 j'aime, 4 enregistrements en ~18 h, autant que 037 (1 023) → la règle vaut pour TikTok et Instagram, pas pour YouTube | hypothèse |
| 16 | **Spectacle de carte + formule de titre fixe > explication** ; le pays du spectateur dans la vidéo = moteur du partage ; profil qui dit la niche (« cartes et géographie ») | Mister Geopolitix (FR, 307 K) : « Regardez … en 3D » 1,59 M et 459 K vues contre 3,7-43 K pour ses shorts d'explication ; cartora_reliefs 34 posts → 51,3 K abonnés ; nous : 47 abonnés pour 39 832 vues TK+IG+FB en 30 j, 3 partages (analyse du 26/12, doc « Analyse des chaînes qui percent ») | moyenne (données externes + nos 30 j) |
| 17 | **Facebook : les sorties tardives (après ~20 h 30) font nos plus faibles scores** ; nos meilleurs scores FB sont sortis entre 13 h 30 et 18 h 30 | Metricool 28/12, 7 derniers jours : Diomède 16 h 40 → 6 964 ; Tuvalu 17 h → 887 ; requin 18 h 35 → 797 ; Louisiane 13 h 45 → 775 ; Père Noël 20 h 40 → 337 ; Llívia 21 h 50 → 244 à ~21 h ; quiz 1 22 h 15 → 491 | hypothèse (heure et sujet mélangés) |
| 18 | **YouTube = notre plateforme la plus régulière (~900-1 200 vues par Short) et « Combien de pays tiennent dans… » y démarre le mieux** | 043 pays dans la France : 1 185 vues en ~9 h (le plus rapide de la semaine) ; quiz 1-3 : 1 110 / 909 / 866 (6 h) ; Llívia 992 ; vidéos de Noël 22-1 133 | moyenne |
| 19 | **Instagram reste bloqué à ~115-150 vues (Tuvalu 282 seule exception), 0 partage, abandon des 3 s 32-66 %** : plateforme secondaire tant que rien ne change | Metricool 28/12, 12 vidéos | vérifiée |
| 20 | **On perd le monde avant la 1re récompense visuelle** : la courbe chute jusqu'au 1er drapeau posé ou à la 1re réponse, puis devient presque plate. Règle : 1re récompense avant 1,5 s, 3 avant ~4 s (CHECKLIST B8) | courbes YouTube relevées par l'utilisateur le 29/12 : 043 pays dans la France 86 % à 1 s, 72 % à 2 s, 58 % à 3 s, 50 % à 4 s, 38 % à 5 s (1er drapeau vers 5 s), 36 % à 6 s, 21 % à 29 s ; quiz 3 : 75 % / 53 % / 41 % / 33 % / 28 % de 1 à 5 s, 1re réponse à 6,6 s | moyenne-haute (2 courbes, même forme) |
| 21 | **« Le monde redimensionné » (cartogramme : chaque pays prend la taille d'une donnée) explose sur toutes les plateformes** : 1re vidéo à casser le mur TikTok (leçon 10), meilleur score Instagram, très bon YouTube, Facebook qui démarre, gros taux de rétention. Mécanique : la carte se déforme dès 0 s, formule « Et si chaque pays avait la taille de… ? » (short de référence à 156 000 vues en 1 jour), escalier de surprises (Canada fond → Australie disparaît → Asie → Bangladesh > Russie), 7 phrases | 051 (30/12, 21 s), relevé du 31/12 10 h 45 (~13 h) : **TikTok 5 599 vues, 40,7 % jusqu'au bout (record précédent 17,4 %), 13,5 s de moyenne, 79 % encore là à 1 s, 30 j'aime, 4 enregistrements, 0 partage, +2 abonnés, 99,8 % « Pour toi »**, mais pic à ~3-4 h puis retombée (~160 vues/h à 13 h) ; **YouTube 1 870 vues (+70 % sur nos Shorts), 66,5 % « ont continué » (nos autres 17-47 %), courbe qui réaccélère à 13 h** ; **Instagram 1 779 vues, abandon 3 s 30,9 % (notre meilleur), 11 s, 0 partage** ; Facebook 416 vues à 11 h (sous la courbe habituelle mais remonte), 40 % passent 3 s. Partages : 0 partout | moyenne-haute sur la rétention (4 plateformes) ; le partage reste le verrou → 3 suites le 01/01, ~21 s comme 051 |
| 22 | **Les bizarreries « explication » perdent le monde au milieu, les compteurs et cartogrammes le gardent** : à 20 s, Llívia 27 %, Point Roberts 22 % (≥ 72 h), Baarle 18 %, Pays-Bas 24 % contre pays dans la France 46 %, Iran 41 %, cartogramme 051 51 % ; FB 548-691 vues pour les bizarreries sauf Llívia. Règle jusqu'au 16/01 : pas de bizarrerie sans compteur ou carte qui bouge tout du long | relevé Meta du 01/01/2027 (RETENTION.md), 5 bizarreries contre 4 « combien » | moyenne-haute |
| 23 | **Les quiz restent sous la médiane Facebook (sauf le quiz 3)** et s'effondrent à la fin (3-6 % à la dernière seconde) : quiz 2 485, quiz 4 379 (≥ 72 h), quiz 5 369, quiz 6 354 contre médiane 578 ; quiz 3 1 980 seule exception | relevé Meta du 01/01/2027 | moyenne |
| 24 | **Facebook ne suit pas la rétention mais les interactions et son public de 45 ans et plus ; TikTok et YouTube suivent la rétention** : le cartogramme 051 (meilleure courbe FB jamais mesurée, 68 % à 10 s) ne fait que 1 251 vues FB, alors que 043 « pays dans la France » (rétention moyenne, mais 4 enregistrements, 6 commentaires, public large hors de France) fait 6 760 ; les suites à conteneur lointain (Iran, Antarctique) échouent sur FB. Règle : chaque jour, au moins un sujet concret ancré en France ou chez le spectateur (régions, pays de l'audience) pour Facebook, et un cartogramme ou « combien » pour TikTok et YouTube ; répondre aux commentaires FB dans l'heure | relevé du 01/01/2027 (17 vidéos, 4 plateformes) | moyenne |
| 9 | **Montage refusé par l'utilisateur** : zooms en rythme (« battement de cœur »), plan fixe ou gel de plus de 2-3 s, réponse d'un graphique donnée d'un coup, texte sur les visages ; « soupe » de drapeaux qui se chevauchent sans hiérarchie (01/01 : projecteur obligatoire, seuls les pays de la phrase en couleur) ; régions lentes et zoom flou (01/01 : drapeaux partout, arrêts rapides sur les mots clés, préférer les drapeaux aux couleurs) | 20/12 | règle |

**Accroches : skill `viral-hook-creator` obligatoire (demande du 06/12/2026).** Chaque fois qu'il faut écrire une accroche (texte de l'image 0, titre YouTube, 1re ligne de légende), Claude applique `skills/viral-hook-creator/` (copie locale du skill, licence MIT) : lire `SKILL.md` puis les 2 fichiers `references/`, produire **3 variantes avec 3 patterns différents** (pour TikTok/Reels de préférence : The Unexpected, Myth-Busting, You're Losing, Data-Driven), 1 à 2 mots déclencheurs adaptés en français (« en réalité », « personne ne », « jamais », « complètement », « à l'envers », « mythe »…), puis garder la meilleure et noter les 2 autres dans `hook_options`. Garde-fous qui priment sur le skill : français naturel, tutoiement, **vrai tel quel** (§5), pas de putaclic ni de mot qui promet plus que la vidéo (« leaked », « exposé », « secret » interdits s'ils sont faux), 40-60 caractères à l'écran, et ne pas casser un test en cours (une variable à la fois). Les multiplicateurs du skill (« ~10x ») ne sont pas sourcés : ne jamais les citer comme des faits.

**Zéro approximation (exigence du 05/12/2026 21 h 17 : « j'en ai marre des bullshits »).** Avant de livrer une information, un chiffre, une limite de plateforme ou une recommandation, Claude la **vérifie** : source à jour (aide officielle de la plateforme ou au moins 2 sources concordantes), données du compte, ou test réel. Rien de mémoire présenté comme sûr. Si ce n'est pas vérifiable, il le dit en une phrase (« non vérifié ») et ne recommande pas d'agir dessus. Il ne propose pas un changement visible (nom, bio, format, horaire) sans preuve qu'il apporte quelque chose. Erreurs du 05/12 à ne pas répéter : nom « Culture G » proposé sans preuve de recherche ; champ Nom d'Instagram annoncé à 64 caractères alors qu'il est limité à 30 ; #tavieenchiffres utilisé sans vérifier son volume.

**Sobriété en tokens (demande du 05/12/2026).** Être efficace : ne lire que les parties utiles d'un fichier (offset/limit, grep), ne pas relire ce qui est déjà connu, réponses courtes, pas de sous-agents sans raison. Quand le contexte se remplit : **d'abord enregistrer** les faits, décisions, chiffres et tâches en cours dans `claude/journal.md` (et la Sheet si besoin), **ensuite** laisser le contexte être compacté. Claude ne peut pas déclencher la compaction lui-même : il garde donc le journal à jour au fil de l'eau pour ne rien perdre.

**Recherche de référence, à relire AVANT tout plan d'action (demande du 18/12/2026) : doc du projet `claude/recherche-palier-2026-12.md`** (copie locale : `/home/claude/reports/Palier des vidéos courtes géographie.md`). Conclusions à garder en tête :
1. Le palier vient de l'**ouverture** : 50-60 % partent avant 3 s, ce qui plafonne tous les signaux officiels (Instagram : temps de visionnage, likes et envois par portée ; Facebook : visionnage au-delà de 10 s, complétion, partage WhatsApp, abonnement ; TikTok : complétion ; YouTube : « Stayed to watch »). Règle : réponse ou mouvement à l'image 0, chiffre avant 2 s, voix dès 0 s, une ligne de 6-8 mots.
2. Nos vues sont dans les médianes des petits comptes (vidIQ : ~1 360 vues/Short pour une chaîne neuve ; Socialinsider : ~264/Reel FB, ~317/TikTok pour 1-5 K abonnés). 0 partage sur ~120 vues est normal (~0,5 partage/100 vues). Les vues YouTube comptent les relectures depuis le 31/03/2025 : lire « vues engagées » et « Stayed to watch ».
3. Les comptes qui percent : une idée de départ comprise en 1 s (rituel), une émotion (vertige d'échelle, fierté), une place pour le pays du spectateur ; côté francophone, quiz / devinettes et comptes incarnés. Le partage vient de l'émerveillement et de l'identité.
4. Règles anti-appât : Meta pénalise les demandes explicites de votes, partages, commentaires, tags, likes ; TikTok exclut les « like contre like » et fausses incitations. « Tu regardes depuis quel pays ? » = zone grise Meta (à remplacer en janvier par une version intégrée au contenu).
5. A/B Facebook : aucune preuve officielle d'effet sur la diffusion (2 cas seulement). Trial Reels : 1 000 abonnés minimum.
6. Plan : test 1 ouverture (18-25/12 ; **base de comparaison = vidéos globe seules 019, 022-025, relevées au même âge**, décidé le 22/12) → test 2 fait non géo (26/12-01/01) **au créneau de 21 h 30, la géo reste à 19 h** (décidé le 22/12 : ne pas quitter le format qui marche) → janvier : A/B Facebook, deviner avant la réponse, pays de l'audience, fin intégrée, boucle, 35-45 s, volume. Chiffres définitifs relevés à 72 h avant toute conclusion. **YouTube : noter aussi les vues à ~6 h et « ont continué de regarder » (indicateur nº1), calculer nos propres seuils après 10 vidéos ; ne jamais supprimer une vidéo qui démarre lentement ; un succès = ≥ 3 × la médiane de la plateforme → faire les 5 suivantes sur le même format.** Idée de janvier : le spectateur dans l'histoire (« Tu es Napoléon. Tu as besoin d'argent. »).

**Contrôle obligatoire AVANT d'envoyer un texte de voix ou un script (exigence du 18/12/2026 : « je ne devrais plus avoir à te le signaler »).** Le 18/12, l'utilisateur a dû relever 3 fois le même script (Guyane non expliquée, teaser incompréhensible et sans lien avec le planning, ouverture non conforme au test en cours). Désormais, Claude relit chaque texte contre cette liste, le corrige seul, et ne l'envoie qu'une fois tout coché. Il indique en une ligne sous le texte « Contrôlé : test en cours, compréhension, teaser, sources ».
1. **Test en cours (depuis le 24/12/2026, `claude/analyse-niche-geoallday-2026-12.md`)** : ouverture en QUESTION ou MYSTÈRE, objet de la question visible à l'écran dès 0 s, réponse donnée plus tard (plus de réponse à 0 s : test du 18/12 arrêté). Jugé sur vues de 3 s FB, abandon IG, temps moyen TikTok, vues FB à 72 h. Les boucles ouvertes (point 10) sont désormais la règle, plus un test.
2. **Compréhension hors de France** (Belgique, Canada, Algérie, Afrique) : toute notion qu'ils peuvent ignorer (Guyane, outre-mer, institutions, sigles) est expliquée en 3-4 mots dans la voix ; le détail va dans le commentaire épinglé.
3. **Teaser de fin** : compréhensible sans contexte, en une phrase concrète, et aligné sur le planning réel (le sujet annoncé est bien celui qui sort au prochain créneau). Toute promesse est tenue.
4. **Accroche** : skill viral-hook-creator (3 variantes, 3 patterns), la meilleure gardée, les 2 autres notées dans le journal / `hook_options`.
5. **Vérité et sources** : chaque chiffre et chaque affirmation vérifiés (2 sources), la nuance trouvée pendant la vérification va dans le commentaire épinglé (« Bonus »), **avec les données les plus récentes publiées** (§8, règle 7).
6. **Diction** : consignes de ton phrase par phrase, prononciation des noms difficiles, nombres écrits comme ils se disent.
7. **Une seule variable** : le texte ne change rien d'autre que ce que le test prévoit.
8. **Escalier et chutes** : chaque phrase apporte un fait nouveau plus fort que le précédent, plusieurs chutes jusqu'à la fin (la dernière est la plus forte) ; ~25 s visées ; aucune phrase de remplissage.
9. **Accroche à 0 s** : la 1re phrase fait 6-8 mots et contient le chiffre avant 2 s (sinon le chiffre est affiché à l'écran dès l'image 0).
10. **Boucles ouvertes (test depuis le 23/12/2026)** : 2 phrases courtes au milieu qui promettent un fait plus fort à venir (« … mais attends de savoir pourquoi », « et le plus fou, c'est… »), placées après 5 s (jamais dans l'ouverture), et **toujours tenues** dans la vidéo (sinon c'est du putaclic). Le teaser de fin reste la boucle vers la vidéo suivante. Pas d'appel explicite à partager ou s'abonner (pénalisé par Meta).
11. **Image 0 sans le son (avis du 22/12, `claude/avis-transcriptions-shorts.md`)** : sans le son, comprend-on en 1 s ce qu'on voit et pourquoi c'est étrange ? Donner le chiffre tout de suite, garder le « pourquoi » pour la suite.

**Conformité aux derniers acquis AVANT chaque envoi (exigence du 27/12/2026 : « à quoi bon s'améliorer si chaque fois tu n'écoutes pas ce qu'on a ? »).** Ratés qui ont causé cette règle, le même jour : rythme des chaînes de référence (24/12) jamais appliqué, gels de 3,7 s dans le quiz 1, image 0 vide (globe sans pays) dans le quiz 1, boucle ouverte absente entre 0 et 14 s dans le texte de Llívia, fins de mots coupées au montage. Désormais, chaque script et chaque vidéo sont confrontés à TOUS nos acquis, pas seulement au dernier test :
1. Sources à relire à chaque fois : tableau « Leçons de nos résultats », « Contrôle obligatoire » (points 1 à 11), « Montage et animation », doc `claude/analyse-niche-geoallday-2026-12.md`, doc « Analyse des chaînes qui percent », dernières décisions du journal.
2. Sous chaque script envoyé : une **fiche de conformité** point par point (✅ / ❌ + où dans le texte), en particulier : question et objet visibles à 0 s, chiffre avant 2 s, 2 boucles ouvertes réelles après 5 s et tenues (la 1re avant ~10 s), escalier, teaser aligné sur le planning réel, compréhension hors de France, sources doubles.
3. Sous chaque vidéo envoyée : la **mesure** (`geo-proto/mesure_rythme.py`) comparée à la référence (indice 0-3 s, changements marqués / 10 s, plan fixe max ≤ 1,5 s), la retranscription complète de la voix montée (aucun mot coupé ni manquant) et les images clés regardées.
4. Tout ❌ est corrigé avant l'envoi, ou dit explicitement à l'utilisateur avec la raison (ex. « cible de rythme non atteinte : 5,7 au lieu de 12 »). Jamais d'envoi en silence.

**Stats d'abord, puis progrès mesurable, AVANT chaque vidéo (exigence du 27/12/2026 : « check nos stats avant de générer nos vidéos », « beaucoup de fois tu n'appliquais pas les lessons learned »).**
1. **Avant d'écrire un script** : relever les chiffres des vidéos des 7 derniers jours (Metricool : TikTok `TKPO`, Instagram `IGRE`, Facebook `FBRE`, requêtes séparées ; YouTube : tableau de bord de YouTube Studio dans le navigateur intégré ; TikTok récent : captures de l'utilisateur, Metricool a ~2 jours de retard). Comparer chaque vidéo à ses objectifs à 72 h (`share_trigger`). Si une vidéo a atteint 72 h : mettre à jour le tableau « Leçons de nos résultats » le jour même.
2. **Dans la fiche du script** : 3 lignes « Ce que nos derniers chiffres changent pour cette vidéo » (ex. « abandon IG 41 % sur le quiz 1 → pays visible dès 0 s »).
3. **Progrès mesurable** : chaque vidéo corrige au moins un point faible mesuré sur la précédente, avec une cible chiffrée (ex. « changements visuels 5,7 → ≥ 8 / 10 s »), vérifiée par la mesure avant l'envoi.
4. **Spécifications de montage chiffrées** (mesure du 27/12 sur 4 vidéos GEOallday de référence, même outil `geo-proto/mesure_rythme.py`) : indice de mouvement 0-3 s ≥ 5 (référence 4,3-17), changements visuels marqués ≥ 12 / 10 s (référence 10,6-25,7, médiane ≈ 20), aucun plan quasi fixe > 1,5 s ; un nouvel élément à l'écran environ toutes les secondes (étiquette, flèche, drapeau, compteur, flash) ; sous-titres de 1 à 3 mots en bas avec mot clé en couleur = prochain test (une variable). Nos vidéos du 27/12 : 2,9-3,6 et 5,7-6,2 → c'est le chantier prioritaire du montage.
5. **Veille continue** : chaque semaine (bilan du mercredi), Claude met à jour le doc « Analyse des chaînes qui percent » avec (a) les sujets qui explosent dans la niche FR et EN, preuves à l'appui (vues, date, chaîne), (b) les techniques de montage mesurées, (c) ce qu'on en applique et quand. Les sujets prouvés vont dans `content/sujets-a-potentiel.md`, avec leur preuve, avant toute idée nouvelle.
6. **Indice d'explosion des sujets (demande du 27/12/2026), revu tous les 3 jours** : le workflow `topic-index.yml` (`scripts/topic_index.py`) relève tous les 3 jours les shorts YouTube de chaque sujet de `content/sujets-candidats.json` et classe les sujets dans `reports/sujets-index.md` (indice = vues/jour du meilleur short de 30 j ou moins × (1 − saturation/2) ; saturation = part des shorts récents sous 2 000 vues ; historique dans `data/sujets-index.csv`). Si YouTube bloque le robot, Claude fait le relevé dans le navigateur intégré (même calcul, `--json`). Tous les 3 jours, avec les bilans à 72 h, Claude lit le rapport, ajoute les nouveaux sujets repérés à `sujets-candidats.json`, et choisit les sujets des 3 jours suivants dans le haut du classement (en tenant compte de nos chiffres et des promesses déjà faites dans les teasers). L'indice est un signe de demande, pas une certitude ; jamais de sujet de guerre ou de politique. **Depuis le 29/12/2026 (demande de l'utilisateur) : chaque relevé recopie le classement dans `IDEES.md` (indice d'explosion + priorité P1/P2/P3) ; chaque fois que Claude scanne des vidéos (veille, chaînes concurrentes, commentaires), il ajoute les nouvelles idées à `IDEES.md` et leurs requêtes à `sujets-candidats.json` ; et il choisit les sujets à produire dans ce classement, en commençant par les P1.**

**Relecture à CHAQUE envoi (exigence du 19/12/2026 : « relis à chaque fois le script quand tu m'envoies une vidéo »).** Le contrôle ci-dessus ne se fait pas qu'une fois au moment d'écrire : Claude relit le script contre les points 1 à 9 à chaque fois qu'il envoie quelque chose à l'utilisateur (texte, version corrigée, montage final, vidéo terminée), et aussi sur la retranscription de la voix reçue (mots qui manquent ou ajoutés, ordre, chute coupée). Raté du 19/12 qui a causé cette règle : 3 textes envoyés le même jour avec le chiffre trop tard (calendriers, hôtel) et une notion non expliquée (denim) avant que l'utilisateur le relève.

**Structure « en escalier » (hypothèse du 19/12/2026, à tester en janvier).** Conseil de praticiens (guide MrBeast : moments de « réengagement » ; Opus Clip : rupture visuelle toutes les 3-5 s), pas une donnée officielle des plateformes. Nos scripts empilent déjà 3-4 surprises, mais les phrases « pourquoi » n'en apportent aucune (hypothèse : c'est là qu'on perd le monde au milieu ; TikTok ≈ 10 s de moyenne sur ≈ 25 s). Règle d'écriture dès maintenant pour la piste IA : chaque phrase apporte un fait nouveau, plus fort que le précédent ; l'explication tient en une phrase, le détail va dans le commentaire épinglé. Créneau globe : rien ne change avant la fin du test d'ouverture (25/12). Remplacé le 22/12 par le test « boucles ouvertes » (point 10 du contrôle), lancé dès le 23/12.

**Vidéos IA (Higgsfield, essai jusqu'au 21/12/2026 11 h 30 UTC).** Style 3D stylisée de film d'animation (planche : `assets/omni/`, importée sur Higgsfield). « Illimité » = gratuit mais file lente : ≈ 30 min à 1 h par image, ≈ 1 h 30 par vidéo, 2 images ou 1 seule vidéo à la fois ; les crédits passent en file rapide (image Nano Banana Pro = 2 crédits, vidéo Seedance 2.5 5 s 720p = 35 crédits). L'utilisateur préfère la file gratuite : lancer les générations la veille et vérifier toutes les 30 min par rappel programmé. Vidéo : `seedance_2_5`, mode `omni_reference`, image clé en `start_image`, `generate_audio: false`. L'environnement ne peut ni envoyer ni télécharger de fichiers chez Higgsfield (domaines refusés) : envoi des références par URL `raw.githubusercontent.com` (`media_import_url`), récupération des résultats par l'utilisateur ou en autorisant `d8j0ntlcm91z4.cloudfront.net`. État du projet chat : `/home/claude/geo-proto/ia/chat/plan.json`.

**Premier chantier : audit de croissance** (rien n'est reconstruit pendant l'audit).
1. Comprendre l'infrastructure : automatisation, workflows, intégrations, données disponibles ; ce qui marche et ce qui peut s'améliorer.
2. Auditer TikTok, Instagram et Facebook séparément : forces, faiblesses, opportunités, écarts.
3. Identifier et classer par impact les plus gros freins à la croissance.
4. Plan de croissance sur 30 jours : objectifs et KPI, stratégie de publication, de tests, de contenus, de musique et de tendances, recommandations par plateforme, actions quotidiennes et hebdomadaires.
5. Stratégie de passage à l'échelle : conditions mesurables pour augmenter, maintenir ou réduire le volume.
6. Lancer l'exécution : recommandations, et ce qui peut tourner sur l'automatisation existante.

*Statut : lancé le 05/12/2026 ; avancement dans le journal.*

---

## 1. Rôle de Claude dans ce projet

Claude agit comme **Head of Growth (§0) + designer d'infographies et de vidéos animées + fact-checker**. Concrètement :

1. Trouver des faits surprenants dans les piliers (§4), les noter dans la **base éditoriale (Sheet)** au statut « Idée », puis les **vérifier** (§8) : 2 sources + liens + date → « Vérifié ».
2. Écrire le post dans `content/posts.json` (slides + légende + sources + alt text + `verified`) à partir de la ligne de la Sheet → statut « Rédigé ».
   Base éditoriale : https://claude.ai/artifact/9gbPQHErKEATuXcDxHDvJA (une ligne par post, source de vérité du contenu).
3. Lancer `python scripts/render.py <id>`, **regarder chaque image** et corriger.
4. Mettre le statut `verified`. **Seul l'humain passe un post en `ready`** (validation finale). Le robot prépare alors tout et notifie à l'heure prévue ; l'humain n'ajoute que la musique (§9).
5. Lire `reports/latest.md` chaque semaine et ajuster le calendrier selon les règles du §11.

Ne jamais : publier un fait non sourcé, inventer un chiffre, réutiliser un visuel/logo protégé, utiliser la photo d'une personne réelle.

---

## 2. Niche & positionnement

### Le problème
« Fun facts » tout court est saturé : comptes anglophones géants, faits recyclés, visuels stock + texte, beaucoup de mythes. Impossible de se différencier sur le contenu seul.

### La niche retenue
**« Des fun facts vérifiés, transformés en mini-infographies — pour les curieux de 25-35 ans, en français. »**

Trois différenciateurs cumulés :

| Levier | Ce que font les autres | Ce qu'on fait |
|---|---|---|
| **Forme** | Photo stock + texte | Infographie originale : barres, frises proportionnelles, grilles de points, waffles |
| **Confiance** | Faits recyclés, mythes | Sources sur la dernière slide + tampon « ✓ FAIT VÉRIFIÉ » |
| **Ton** | Encyclopédique ou putaclic | Complice, adulte, relatable (« envoie ça à quelqu'un qui… ») |

Nom : **Le Saviez-Graph** (`@lesaviezgraph` sur Instagram, TikTok, Facebook), nom affiché « Le Saviez-Graph · Fun facts ». Série jeu : **« Mytho ou pas ? »**. Choix fondé sur 3 séries de tests (voir le doc de projet `claude/test-noms-v3.md`). Le nom et le handle sont dans `design/brand.json`.

### Langue
- **Par défaut : français** (FR/BE/CH/LU/QC). Moins de concurrence sur ce format, et on écrit mieux dans sa langue.
- **Phase 2 (après ~3 mois)** : dupliquer les meilleurs posts en anglais sur un 2ᵉ compte, puisque le moteur de rendu est indépendant de la langue.

### Persona cible
**Léa / Karim, 25-35 ans**, actif·ve, urbain·e, scrolle le soir et à la pause déj. Aime avoir « le fait qui tue » à ressortir en soirée, partage en DM à ses amis/son couple/ses groupes. Sensible au design soigné, allergique au contenu infantilisant. Points d'accroche : son corps, son argent/travail, l'histoire « mindblowing », les biais du cerveau, l'échelle du monde.

### Alternatives de niche (si on veut pivoter)
| Niche | Potentiel viral | Difficulté | Note |
|---|---|---|---|
| Fun facts data-viz généralistes (**retenue**) | Élevé | Moyenne | Large, alimentable à l'infini |
| « Ton corps en chiffres » uniquement | Élevé | Moyenne | Attention à la frontière santé/conseil médical |
| Origines des objets/mots du quotidien | Moyen-élevé | Faible | Très bon pour les enregistrements |
| Argent & travail en chiffres | Élevé chez 25-35 | Élevée | Sources éco solides requises, vite daté |
| Biais cognitifs illustrés | Élevé | Moyenne | Très partageable (« c'est toi ça ») |

---

## 3. Ce que l'algorithme récompense (état fin 2026)

- Les signaux les plus importants selon Adam Mosseri : **temps de visionnage, likes par portée, envois (DM) par portée**. Les envois pèsent le plus pour atteindre des non-abonnés.
- **Carrousels = engagement, Reels = portée.** Les carrousels sont notre force (l'infographie) ; chaque bon carrousel est aussi décliné en Reel/TikTok avec `reel.py`.
- **Hashtags : 5 maximum** par post depuis fin 2025 ; ils servent à classer, pas à exploser la portée.
- Originalité valorisée : contenu recyclé/repost = pénalisé. D'où des visuels 100 % maison.
- Le swipe allonge le temps passé sur le post → chaque slide doit donner envie de passer à la suivante.

**Conséquence : chaque post doit être conçu pour être ENVOYÉ.** On optimise d'abord *envois/portée*, puis *enregistrements/portée*.

---

## 4. Les piliers éditoriaux et les séries

| Clé (`pillar`) | Label sur l'image | Part | Exemples | Déclencheur de partage |
|---|---|---|---|---|
| `vie` | TA VIE EN CHIFFRES | 25 % | 90 000 h au travail, ton temps, ton argent | « c'est nous ça » (accroche n°1 des tests) |
| `corps` | TON CORPS EN CHIFFRES | (dans `vie`) | cœur, cerveau, sommeil | « regarde ce que ton corps fait » |
| `echelle` | LE MONDE À L'ÉCHELLE | 20 % | arbres vs étoiles, éclair vs Soleil | émerveillement, « tu savais ? » |
| `francophonie` | FRANCOPHONIE EN CHIFFRES | 15 % | café par pays, Québec vs Luxembourg | fierté locale, débat entre pays (toujours inclure l'Afrique francophone) |
| `temps` | LE TEMPS EST BIZARRE | 15 % | frises à l'échelle | cerveau retourné |
| `cerveau` | TON CERVEAU TE MENT | 10 % | paradoxe des anniversaires, biais | « c'est exactement toi » (tag) |
| `actu` | LE FAIT DERRIÈRE L'ACTU | 15 % | le chiffre qui explique un sujet du moment (< 48 h) | être le premier à comprendre |
| `mytho` | MYTHO OU PAS ? | série | mythes démontés ou faits fous confirmés | jeu : on vote en commentaire |

Séries récurrentes : **Mytho ou pas ?** (mardi), **X contre Y** (jeudi), **Ta vie en chiffres** (lundi), **Le fait derrière l'actu** (selon l'actu), quiz en story chaque jour. Jamais 2 posts du même pilier d'affilée.

**Série en test : « Le classement » (dimanche 20 h 30, 3 épisodes : 20/12, 27/12, 03/01).** Un top 5 à 6 avec le gabarit `compare`, le nº1 révélé en dernier. Règle : **une seule source pour tout le classement** (même année, même méthode), sinon on ne publie pas. On la garde si son score viral moyen dépasse celui des autres posts sur la même période.

---

## 5. La formule d'un post viral

### Recettes de carrousel (10 slides max : limite de l'API)
- **Fait chiffré** (6) : `hook` → `versus` ou `dots` → `bignum` → `cta` → `sources`
- **Mytho ou pas ?** (5) : `mytho_q` → `mytho_a` → `versus`, `scale` ou `text` → `cta` → `sources`
- **X contre Y** (5) : `hook` → `versus` → `compare` ou `scale` → `cta` → `sources`
- **Ta vie en chiffres** (5) : `hook` → `dots` ou `waffle` → `bignum` → `cta` → `sources`
- **Le fait derrière l'actu** (5) : `hook` → `text` → `compare`, `timeline` ou `map` → `cta` → `sources`
- **Francophonie / le monde** (5) : `hook` → `map` → `bignum` ou `text` → `cta` → `sources`

**Ordre : accroche › développement › révélation › `cta` › `sources` (toujours en dernier).** Beaucoup lâchent juste après la révélation : le partage doit arriver à ce moment-là. Les sources restent en dernière slide pour ceux qui vérifient (la CTA affiche « sources → slide suivante »), + une ligne de source sous chaque slide de données + les sources dans la légende. La 1re slide sert aussi de miniature dans la grille.

### Règles d'écriture du hook
- ≤ 15 mots, une seule idée, chiffre concret si possible.
- Formules qui marchent : « X est plus [adj] que Y », « Tu passes N ans de ta vie à… », « X existait déjà quand Y… », « N % de… ».
- Le tutoiement, toujours. Pas de point d'exclamation, pas de « INCROYABLE ».
- Le hook doit être **vrai tel quel**, sans la nuance (sinon on reformule).

### CTA d'envoi (slide finale)
Toujours ciblé sur une personne précise, drôle ou affectueux : « qui pense que l'Antiquité, c'est une seule époque », « qui dit avoir trop réfléchi aujourd'hui ». C'est le levier n°1 des envois en DM.

**Devise (validée le 30/11/2026, pré-test simulé à 48 personas) : « La preuve en un graphique. »** Elle est affichée en grand sur la slide `cta` (dernier mot en orange) et dans la bande basse des Reels. Ne pas la reformuler. 2e choix gardé en réserve : « Vérifié. Dessiné. À toi de le ressortir. »

### Template de légende
```
[Hook reformulé, ≤ 125 caractères visibles avant « plus ».] [1 emoji]

[2-3 phrases : le fait + les chiffres + la source citée en clair.]

[1 phrase de twist ou d'humour.]

👉 [Question ouverte pour les commentaires]
📩 Envoie ça à [personne précise].

Sources : [courtes]

#lesaviezvous #culturegenerale #funfacts #[sujet] #[sujet]   ← 5 max, uniquement des mots recherchés (voir §0 « Standards » ; jamais de hashtag de pilier ou de série)
```
Toujours remplir `alt_text` (accessibilité + compréhension du contenu par Instagram).

---

## 6. Formats & mix

> **Mise à jour du 05/12/2026 (plan `claude/plan-20-jours.md`, prime sur ce tableau) :** une vidéo animée par jour à 19 h, la même partout. TikTok le jour J ; **Instagram en Reel** (carrousels en pause tant que le compte a moins de 100 abonnés : 0 portée mesurée) ; **Facebook en Reel** le lendemain matin, au nom de la Page, sans hashtags. Durée réelle ≈ 25-30 s (règle de lecture 0,34 s par mot), pas 10-15 s. Voix off de l'utilisateur testée à partir du 08/12. Robot des Reels (`reels.py`) : à mettre en pause (accord demandé le 05/12).

| Format | Rôle | Fréquence (démarrage) | Automatisé ? |
|---|---|---|---|
| Carrousel infographie **+ son tendance** | Cœur de la marque, envois + enregistrements. Avec musique, il devient éligible à l'onglet Reels (Mosseri) | 5 / semaine | ✅ rendu + dossier « à publier » + rappel ; publication à la main (2 min) pour ajouter la musique |
| Reel vidéo | Portée vers non-abonnés | 2 / semaine (ven, sam 21 h) | ✅ `reel.py` → `reel-boucle.mp4` (accroche seule, 6 s) et `reel-revelation.mp4` (accroche › chiffre › partage, ≈ 20-26 s : chaque slide reste le temps de la lire, voir `read_time` dans reel.py — retour utilisateur du 02/12). **Uniquement pour le carrousel au meilleur ratio envois/portée à 48 h, et jamais le même jour : 2 à 4 jours après** (≈ 70 % des vues d'un post arrivent en 3 jours ; éviter que les deux versions se fassent concurrence). Trial Reel si le compte y a accès. Musique : auto possible via l'API Audio (voir §9) |
| TikTok | Même fait | 1 / jour pendant les tests (04→17/12) | **Format animé 9:16 (`anim.py`, champ `anim` du post) depuis le 03/12** : graphique qui bouge dès l'image 0, accroche 6-8 mots, chiffre clé avant 3 s, texte révélé mot à mot, 10-15 s, tout dans la zone sûre x 120-900 / y 270-1248 (recherche `claude/recherche-format-tiktok.md` : les diaporamas fixes perdaient tout le monde à 0:01). Légende TikTok séparée (`caption_tiktok`) avec mots-clés de sujet. Sans `anim` : vidéo « révélation ». Son ajouté à la main |
| Stories | Repartage de chaque carrousel + quiz « vrai ou faux ? » le mercredi | 5-7 / semaine | Elles ne touchent que les abonnés (entretien, pas découverte). Repartage et stickers à la main |
| Facebook | Version native du carrousel de la veille, le matin (8-9 h) | 5 / semaine | Publication native (meilleure portée que le partage auto depuis Instagram) ; automatisable via l'API Pages |
| Trial Reels | Tester un hook auprès de non-abonnés seulement | à volonté | ❌ manuel |

**Tests des 2 premières semaines (une variable à la fois, noter dans `share_trigger`) :** Reel « boucle » contre « révélation » (critère : % regardé jusqu'au bout) · TikTok photos contre vidéo (vues + partages) · style d'image grain fin contre trame de points (envois + enregistrements). On garde le gagnant, on met à jour ce tableau.

**Musique :** la choisir dans la bibliothèque Instagram/TikTok au moment de publier (onglet Tendances), plutôt calme ou instrumentale puisqu'on lit pendant qu'elle joue. Compte Instagram **Créateur** et TikTok **personnel** obligatoires pour garder toute la bibliothèque (les comptes Entreprise sont limités aux musiques libres de droits). Changeable après coup : Modifier › Remplacer l'audio.

---

## 7. Design system (identité Le Saviez-Graph, validée le 30/11/2026)

**Fichiers :** `design/brand.json` (nom, couleurs, piliers, règles) · `scripts/render.py` (gabarits) · `assets/fonts/` (polices OFL incluses).

- **Format :** 1080 × 1350 px (4:5), JPEG. Marges de 72 px (la grille du profil recadre en 3:4).
- **Couleurs :** crème `#F3EEE3` (fond), encre `#151515` (texte), gris `#6B655B`, lignes `#CFC7B8`, **orange `#FF4F1F` réservé à la donnée clé** (le chiffre, la réponse, le mot important). Fond encre uniquement pour `mytho_q`. Les couleurs de pilier ne servent qu'à la pastille de l'étiquette.
- **Polices :** Archivo 800/900 (titres, chiffres) · Space Grotesk 500/700 (signature, étiquettes) · Inter 400/600 (texte, sources).
- **Style « fait main » (validé au pré-test : choisi 66 % du temps, moins « fait par IA », plus d'envie d'envoyer) :** texture papier, photo transformée (`image`, via `scripts/halftone.py`) sur l'accroche et la question Mytho — **style par défaut : grain fin** (`image_style: dither` dans brand.json, choisi le 01/12/2026 pour le lancement ; alternatives `dots` trame de points et `duotone` bichromie, à comparer sur les vraies stats), pictogrammes (`icon`: `tree`, `star`), annotations manuscrites (`hand`, police Caveat + traits Rough.js). **Règle : 1 annotation manuscrite max par slide, jamais sur `versus`, pas de cercle autour du chiffre clé** (ça fait brouillon et baisse la crédibilité). Une annotation doit être vraie au pixel près (ce qu'elle montre est bien à l'écran).
- **Signature :** « le saviez graph ●●●●● » (4 points + 1 orange) en haut à gauche, « Nº001 · 2/6 » en haut à droite, barre de progression + @lesaviezgraph en bas. Logo : la pastille claire (« le saviez graph » sur 3 lignes + ligne de points). Pas d'emoji, pas de dégradés dans les visuels.

### Catalogue des gabarits (`type` dans posts.json)
| type | Usage | Champs |
|---|---|---|
| `hook` | Slide 1 | `headline` (avec `*mot*`), `sub` |
| `bignum` | Un chiffre géant | `kicker`, `number`, `label`, `note` |
| `versus` | X contre Y, gagnant en noir + ratio | `title`, `a{label,value,unit}`, `b{…}`, `winner` (`a`/`b`), `ratio`, `note` |
| `compare` | Barres hachurées façon presse (2 à 5 valeurs), valeur en grand | `title`, `ratio`, `bars[]{label,value,display,accent}`, `note` |
| `dots` | Quantités énormes (1 pictogramme = X) | `title`, `legend`, `icon_size`, `groups[]{label,value,count,extra,accent,icon}`, `note` (`extra` = pictos vides = incertitude) |
| `map` | Carte du monde en points (pays surlignés en orange) | `title`, `stat`, `highlight[]` (noms anglais Natural Earth ou ids ISO numériques), `view` (`world`, `fit` ou `[lon0,lat0,lon1,lat1]`), `cell`, `markers[]{lon,lat,label,side}`, `legend`, `note` |
| `scale` | Échelle en cercles proportionnels (le plus grand peut déborder) | `title`, `mode` (`length` = diamètres, `area` = surfaces), `max`, `box`, `items[]{label,value,display,accent}`, `note` |
| `waffle` | Pourcentages sur 100 points | `title`, `waffles[]{value,display,label,accent}`, `note` |
| `timeline` | Frise **proportionnelle** (gère av. J.-C.) | `title`, `events[]{year,label,prefix}`, `note` |
| `text` | Contexte / pourquoi | `title`, `body[]`, `glyph` (option) |
| `mytho_q` | Question de la série (fond encre) | `statement`, `hint` (option) |
| `mytho_a` | Réponse : tampon VRAI/MYTHO + explication | `verdict` (`mytho`/`vrai`), `statement`, `title`, `body[]` |
| `cta` | Avant-dernière : « Envoie ça à quelqu'un… » + « Suis @lesaviezgraph » + devise en grand | `target`, `rhythm` (option) |
| `sources` | Dernière : sources + tampon VÉRIFIÉ + « Tu es des nôtres → + suivre » | (lit `sources[]` et `verified` du post) |

Champs communs à toutes les slides : `image{src,top,height,dark,style,channel,focus[x,y],zoom,fit,credit}` (photo transformée ; `channel: "B"` sépare un ciel bleu d'une pierre orangée ; `focus` + `zoom` recadrent sur le sujet ; `credit` = auteur + n° ou lien de la banque d'images), `hand[]{text,x,y,w,size,rot,halo,arrow[x1,y1,x2,y2],bend,underline[…],sw}`.

Règles : 1 idée par slide · ~40 mots max par slide · toujours une unité · arrondis honnêtes (« ≈ », « environ ») · jamais de logo tiers, personnage ou photo de personne réelle. Nouveau graphique : ajouter `s_<type>` dans `render.py` et l'enregistrer dans `SLIDES`. Après chaque rendu, **regarder les images** (débordements, textes coupés).

---

### Photos (sources libres)
- **Sources :** NASA, ESO / ESA Hubble (crédit obligatoire), Smithsonian et Met Museum Open Access (CC0), Unsplash, Pexels, Pixabay. Le robot GitHub peut les télécharger via l'URL dans `image.src` ; l'environnement de Claude, lui, ne peut pas (envoyer les fichiers).
- **Bonne photo :** un sujet net qui se détache d'un fond simple (silhouette, éclair, objet seul). Les photos chargées se perdent dans le grain.
- **Interdit :** personnes reconnaissables (et aucune personne sur les sujets santé), marques et logos, images générées par IA.

## 8. Fact-checking (non négociable)

1. **2 sources fiables minimum**, dont 1 primaire si possible : étude publiée (Nature, PNAS, PubMed…), agence officielle (NASA, NOAA, INSEE, Eurostat, OMS), Our World in Data, Britannica. Wikipédia = point de départ, jamais source finale.
2. Le chiffre affiché = celui de la source, arrondi honnêtement (« ≈ », « environ »). Si les sources divergent → montrer la fourchette (cf. étoiles 100-400 milliards, points vides).
3. Dates : attention à l'absence d'an 0 (le template `timeline` le gère).
4. Santé : informatif uniquement, jamais de conseil (« tu devrais… »).
5. Noter dans `sources[]` le titre lisible + l'URL. La slide `sources` (dernière) les affiche automatiquement.
6. En cas de doute → on ne publie pas. Statut `idea` tant que ce n'est pas vérifié.
7. **Toujours les données les plus récentes (règle de l'utilisateur du 02/01/2027).** Avant d'écrire un texte, vérifier quelle est la dernière année ou la dernière version publiée par la source (ex. API Banque mondiale avec `mrv=1`, dernière révision ONU, dernier recensement) et l'utiliser ; ne jamais reprendre un fichier déjà téléchargé sans revérifier. Si une année plus récente change une affirmation, on réécrit la phrase. L'année est affichée à l'écran et dans les sources. Raté qui a causé la règle : vidéo 060 écrite avec le PIB 2024 alors que 2025 était publié ; en 2025, la Russie repassait devant l'Italie et la phrase « plus petite que l'Italie » devenait fausse.

**Liste noire des mythes à ne jamais publier :** on n'utilise que 10 % de son cerveau · mémoire du poisson rouge de 3 secondes · Grande Muraille visible depuis l'espace à l'œil nu · Napoléon était petit · les taureaux détestent le rouge · carte des goûts sur la langue · Einstein nul en maths · casques à cornes des Vikings · chauves-souris aveugles · chewing-gum avalé qui reste 7 ans. *(Exception : la série « Mytho ou pas ? », où le mythe est présenté puis démonté avec le tampon MYTHO, comme le post 005.)*

---

## 9. Le pipeline automatisé

**Automatisation (01/12/2026) : le robot fait tout ce que les plateformes autorisent, l'humain n'ajoute que la musique.**

| Plateforme | Le robot | L'humain |
|---|---|---|
| Instagram carrousel | `remind.py` à l'heure prévue : issue GitHub (notification) avec lien `a-publier.html#p<id>` ; bouton « 📲 Instagram » de la page = légende copiée + images envoyées à Instagram (Web Share, Chrome Android) ; `insights.py` retrouve la publication le lendemain | son tendance, coller, publier, « Ajouter à ta story » (≈ 1 min) |
| Instagram Reel | `reels.py` (toutes les heures) : vers 12 h le jour du créneau, choisit le carrousel au meilleur ratio envois/portée parmi `content/reels.json`, récupère 3 musiques tendance (`GET /ig_audio`), ouvre une issue « choisis le son » ; à l'heure, publie avec `audio_configuration` (vidéo à 0, musique à 100) puis le Reel sur la Page | répondre `1`, `2` ou `3` (rien = 1, `0` = annuler) |
| Facebook | `facebook.py` (3 passages le matin, 1 post chacun) : carrousel de la veille en post natif multi-photos, sans hashtags. Activé par la variable `FB_AUTO=1` (sinon : cocher « Partager sur Facebook » dans Instagram) | rien |
| TikTok | `remind.py` → `tiktok.py` : vidéo « révélation » envoyée en brouillon dans la boîte TikTok (API Content Posting, mode upload ; une appli non auditée ne peut pas publier en public, et l'API ne choisit pas de son) | ouvrir la notification TikTok, son, légende, publier (≈ 30 s) |

Connexion Meta = **Instagram API avec connexion Facebook** (`graph.facebook.com`, `GRAPH_VERSION` v25.0), seule à donner l'API Audio et la Page. Jeton recommandé : **utilisateur système** du Business Manager (n'expire pas) ; sinon jeton de 60 jours prolongé chaque lundi (`META_APP_ID`/`META_APP_SECRET`). Le jeton de Page est dérivé à la volée. Limites API Audio : catalogue « usage tiers » (peut différer de l'appli), morceau qui démarre à 0 s, pas de prévisualisation (d'où les 3 choix avec lien d'écoute). Points à confirmer au premier vrai test : API Audio disponible en France et sans App Review, brouillons TikTok acceptés pour une appli non auditée. Sans jetons, tout retombe en mode manuel (les issues disent quoi publier à la main).

```
 posts.json ─► package.py (render + Reels + page à publier) ─► status: ready (humain)
                                                                 │
   remind.py (15 min) ──► brouillon TikTok + issue « À publier » ─► l'humain : son + publier (IG, TikTok)
   reels.py (1 h) ──────► issue « choisis le son » (12 h) ─► Reel publié à 21 h (IG + Page FB)
   insights.py (6 h) ───► retrouve les posts publiés, stats → data/metrics.csv, reports/latest.md
   facebook.py (matin) ─► carrousel de la veille sur la Page (si FB_AUTO=1)
   refresh-token.yml (lundi) ─► garde les jetons Meta (60 j) et TikTok (180 j, change à chaque usage)
```

**Cycle de vie d'un post :** `idea` → `draft` → `verified` (Claude) → `ready` (humain) → rappel (`reminded_at`) → `published` (détecté par insights.py) → `fb_post_id`. Plan B 100 % automatique sans musique : `publish.yml` (manuel).

### Commandes
```bash
pip install playwright && playwright install chromium   # une fois
python scripts/render.py            # rend tous les posts → output/<id>/slide-XX.jpg
python scripts/render.py 005        # un seul post
python scripts/reel.py 005          # Reels 9:16 → output/005/reel-boucle.mp4 + reel-revelation.mp4 (ffmpeg)
python scripts/package.py           # dossiers « à publier » des posts modifiés + output/a-publier.html
DRY_RUN=1 python scripts/remind.py  # montre les rappels qui partiraient maintenant
DRY_RUN=1 python scripts/reels.py   # montre ce que ferait le robot des Reels
DRY_RUN=1 python scripts/facebook.py
python scripts/tiktok.py --auth-url # 1re connexion TikTok (ou workflow « TikTok : 1re connexion »)
python -m unittest tests/test_automation.py   # tests avec API simulées
python scripts/calendar.py          # affiche le calendrier (+ content/calendar.md)
python scripts/calendar.py --plan   # date les posts verified/ready sans publish_at
DRY_RUN=1 PUBLIC_BASE_URL=... python scripts/publish.py   # test sans publier
python scripts/insights.py --report # régénère le rapport depuis data/metrics.csv
```

### Workflows GitHub Actions (`.github/workflows/`)
| Fichier | Déclencheur | Rôle |
|---|---|---|
| `render.yml` | push sur `content/posts.json` (ou design/scripts) | `package.py` : carrousels, Reels, dossiers et page « à publier » |
| `remind.yml` | toutes les 15 min | à l'heure d'un post `ready` : brouillon TikTok + issue « À publier maintenant » |
| `reels.yml` | toutes les heures | Reels : choix du son à 12 h, publication à 21 h (IG + Page) |
| `facebook.yml` | 8 h 30, 11 h 30, 14 h 30 | carrousel de la veille sur la Page (si `FB_AUTO=1`) |
| `insights.yml` | chaque matin | retrouve les posts publiés à la main, stats → `data/metrics.csv`, rapport → `reports/latest.md` |
| `refresh-token.yml` | chaque lundi | prolonge les jetons Meta (si 60 jours) et TikTok |
| `tiktok-auth.yml` | manuel, une fois | 1re connexion TikTok (lien puis code) |
| `publish.yml` | manuel uniquement | carrousel par API sans musique (plan B) |

---

## 10. Calendrier éditorial

- **Cadence (décidée le 01/12/2026 après recherche, rapport `claude/recherche-frequence-formats.md`) : 5 carrousels + 2 Reels / semaine sur Instagram** = 7 objets, palier « 6-9 posts/semaine » de l'étude Buffer (+18 % de portée par post contre 1-2/semaine, rendements décroissants, pas de cannibalisation observée). Carrousels : lun 19:00 · mar 19:00 · mer 18:00 · jeu 18:30 · dim 20:30 ; Reels : ven et sam 21:00 (heure de Paris ; 18 h 30 à Paris = 12 h 30 au Québec). **1 post par jour**, sauf le lancement (mer. 02/12 : 3 carrousels à 12 h, 20 h et 21 h — 18 h impossible pour l'utilisateur (avion), décidé le 01/12 ; pas de pénalité, Instagram étale seulement l'affichage dans le fil, Mosseri ne parle de gêne qu'autour de 9 posts/jour). La régularité compte plus que le volume. Créneaux dans `scripts/calendar.py` → `SLOTS`. Ajuster après 4-6 semaines avec les statistiques du compte (heures d'activité des abonnés). Crons GitHub en UTC ; écart Paris-Québec de 5 h du 14 au 28 mars 2027.
- **Mise à jour du 04/12/2026 : l'utilisateur publie tous les jours.** Le même fait sort sur TikTok et Instagram le jour J (vers 19 h), puis sur Facebook le lendemain matin. Le volume évolue ensuite selon les conditions de passage à l'échelle du §0 (fixées dans l'audit), pas selon un calendrier fixe.
- **Batching :** 1 session par semaine (dimanche) avec Claude → 5-7 posts écrits, vérifiés, rendus. 10 min de validation → `ready`.
- **Thèmes mensuels** (pour donner du rythme) : décembre = « faits d'hiver & de fêtes », janvier = « ton corps / résolutions », février = « amour en chiffres », etc.
- **Séries récurrentes** (fidélisation) : « Mytho ou pas ? » le mardi, « X contre Y » le jeudi, « Ta vie en chiffres » le lundi, quiz en story chaque jour.
- Garder 2 semaines d'avance dans `posts.json`.

---

## 11. Tracking & boucle d'apprentissage

**Données collectées par post** (API Instagram) : portée, vues, likes, commentaires, envois (`shares`), enregistrements (`saved`), interactions totales, follows, visites de profil. *(« impressions » n'existe plus : remplacé par « views ».)*

**KPI, par ordre d'importance :**
1. **Envois / portée** — LE KPI de viralité.
2. Enregistrements / portée.
3. Score viral = (3×envois + 2×enreg. + comm. + 0,5×likes) / portée × 100.
4. Abonnés gagnés par post (`follows`) et croissance hebdo (`data/followers.csv`).

Les seuils ci-dessous sont des **points de départ à recalibrer après 20 posts** (prendre la médiane du compte comme référence).

**Rituel hebdo (dimanche, 20 min avec Claude) :** lire `reports/latest.md` puis appliquer :
- Top 20 % → décliner le même angle/template sous 7 jours + version Reel.
- Envois/portée sous la médiane du compte après 72 h → réécrire le hook (pas le fait) et retenter dans 6-8 semaines.
- Pilier dernier 3 semaines de suite → fréquence divisée par 2.
- Tester **une seule variable à la fois** (hook, type d'infographie, heure, nombre de slides) et noter le test dans le champ `share_trigger` ou une note du post.

Visualisation gratuite : importer `data/metrics.csv` dans Google Sheets ou Looker Studio (gratuits) si besoin de graphiques.

---

## 12. Stack 100 % gratuite

| Besoin | Outil | Coût | Limites à connaître |
|---|---|---|---|
| Idées, rédaction, vérification | Claude | inclus | — |
| Design / rendu | HTML/CSS/SVG + Playwright (Chromium) | 0 € | — |
| Polices | Archivo, Space Grotesk, Inter (licence OFL) | 0 € | — |
| Hébergement des images | GitHub Pages (repo public) | 0 € | Les images sont publiques de toute façon une fois postées |
| Automatisation (cron) | GitHub Actions | 0 € (repo public) | Le cron peut avoir quelques minutes de retard |
| Publication | Carrousels : 1 geste depuis la page + son à la main ; Reels et Page Facebook : API Meta (connexion Facebook) ; TikTok : brouillon par API | 0 € | Aucune API ne met de musique sur un carrousel ; TikTok non audité = pas de publication publique par API |
| Rappels | Issues GitHub + app GitHub (notifications) | 0 € | Activer les notifications push de l'app GitHub |
| Tracking | Instagram Insights API + CSV + rapport Markdown | 0 € | Données disponibles avec jusqu'à 48 h de délai |
| **Plan B sans code** | Meta Business Suite (planificateur) | 0 € | Programmation jusqu'à 75 jours ; upload manuel des JPEG |
| Plan B bis | Buffer Free | 0 € | 3 canaux, 10 posts en file d'attente à la fois |

Canva Free reste utile pour une story ponctuelle, mais **le rendu de marque passe par `render.py`** (cohérence, vitesse, zéro limite).

---

## 13. Mise en place (une seule fois)

La liste à cocher est dans l'onglet **« Branchements »** de la base éditoriale. En résumé :

1. **Comptes** : Instagram professionnel **Créateur** ; Page Facebook « Le Saviez-Graph » liée au compte Instagram ; TikTok **personnel**.
2. **GitHub** : dépôt public, kit téléversé, Pages activé (branche `main`, racine), variable `PUBLIC_BASE_URL` = `https://<user>.github.io/<repo>`. App GitHub sur le téléphone avec notifications. Ouvrir `PUBLIC_BASE_URL/output/a-publier.html` dans **Chrome** et l'ajouter à l'écran d'accueil.
3. **Meta** (developers.facebook.com, gratuit) : app de type Business avec « Instagram (connexion Facebook) » et Facebook Login for Business. Autorisations : `instagram_basic`, `instagram_content_publish`, `instagram_manage_insights`, `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `business_management` (liste à confirmer à l'écran). Jeton : utilisateur système (business.facebook.com › Paramètres › Utilisateurs système › générer un jeton sans expiration, avec la Page et le compte Instagram assignés). Noter `IG_USER_ID` (champ `instagram_business_account` de la Page) et `FB_PAGE_ID`.
4. **Secrets GitHub** : `META_ACCESS_TOKEN`, `IG_USER_ID`, `FB_PAGE_ID`, `GH_PAT` (PAT fine-grained « Secrets: Read and write » sur ce dépôt), et si jeton de 60 jours `META_APP_ID`, `META_APP_SECRET`. Variables : `PUBLIC_BASE_URL`, `GRAPH_VERSION` (v25.0), `FB_AUTO` = `1` quand la Page est branchée.
5. **TikTok** (developers.tiktok.com, gratuit) : app avec Login Kit + Content Posting API (portée `video.upload`), adresse de retour `PUBLIC_BASE_URL/tiktok/callback.html`. Secrets `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`, puis workflow « TikTok : 1re connexion » (lien, puis code).
6. **Tests** : Actions › « Rappel » et « Reels » › Run workflow ; un vrai Reel publié par le robot valide l'API Audio.
7. Label IA : nos visuels sont dessinés par du code, pas générés par IA. Si un jour on utilise des images générées par IA, mettre `IG_AI_LABEL=1`.

---

## 14. Backlog d'idées (toutes **à vérifier** avant production)

| Pilier | Idée de hook | Infographie |
|---|---|---|
| temps | L'université d'Oxford est plus ancienne que l'Empire aztèque | timeline |
| temps | Les requins existaient avant les arbres | timeline (millions d'années) |
| temps | Des mammouths vivaient encore quand les pyramides ont été construites | timeline |
| temps | Le T-Rex est plus proche de nous que du Stégosaure | timeline |
| temps | Nintendo a été fondée au XIXᵉ siècle (cartes à jouer) | timeline |
| echelle | Un jour sur Vénus dure plus longtemps qu'une année sur Vénus | compare |
| echelle | La lumière du Soleil que tu vois est partie il y a ~8 minutes | bignum |
| echelle | Si l'histoire de la Terre tenait en 24 h, l'humain apparaît dans les dernières secondes | waffle / timeline |
| echelle | La tour Eiffel grandit l'été (dilatation du métal) | compare |
| corps | Ton cœur bat environ 100 000 fois par jour | bignum |
| corps | Les pieuvres ont 3 cœurs (et le sang bleu) | text + bignum |
| corps | Tu passes environ un tiers de ta vie à dormir | waffle |
| quotidien | Le premier produit scanné avec un code-barres : un paquet de chewing-gums (1974) | bignum |
| quotidien | « Wi-Fi » ne veut rien dire : c'est un nom marketing | text |
| quotidien | Botaniquement, la banane est une baie… pas la fraise | compare |
| cerveau | À 23 personnes, il y a plus d'1 chance sur 2 que deux aient le même anniversaire | compare / dots |
| cerveau | L'effet IKEA : on surévalue ce qu'on a monté soi-même | text + compare |
| cerveau | L'effet Baader-Meinhof : pourquoi tu vois partout la voiture que tu viens d'acheter | text |

---

## 15. Prompts réutilisables

- **Idéation :** « Lis CLAUDE.md. Propose 15 hooks pour le pilier `<pilier>`, adaptés aux 25-35 ans, avec pour chacun : le type d'infographie, le déclencheur de partage, 2 sources primaires probables. Exclus la liste noire et les sujets déjà dans posts.json. »
- **Production :** « Lis CLAUDE.md. Vérifie puis produis les posts `<idées>` dans content/posts.json (statut verified), rends-les, regarde chaque slide et corrige jusqu'à ce que ce soit propre. Donne-moi la planche contact. »
- **Analyse :** « Lis CLAUDE.md et reports/latest.md. Applique les règles du §11 et propose le calendrier des 2 prochaines semaines. »
- **Reel :** « Lance `python scripts/reel.py <id>` et vérifie les 2 vidéos (boucle 6 s min, révélation ≈ 20-26 s, sans musique) — j'ajoute le son tendance dans l'app. »

---

## 16. Roadmap 90 jours

| Période | Objectif | Actions |
|---|---|---|
| Semaines 1-2 | Lancer proprement | 9-12 carrousels publiés (la grille ne doit pas sembler vide), 1 par pilier minimum, setup API + Actions |
| Semaines 3-6 | Trouver ce qui est envoyé | 5 posts/sem, 1 test A/B par semaine, stories « vrai ou faux », répondre à tous les commentaires dans l'heure |
| Semaines 7-10 | Ajouter la portée | 2 Reels/sem dérivés des meilleurs carrousels, Trial Reels pour tester les hooks |
| Semaines 11-13 | Doubler la mise | Séries récurrentes sur les 2 meilleurs piliers, collabs (posts Collab) avec comptes science/histoire FR, étude d'un compte EN |

---

## 17. Conventions du repo

```
CLAUDE.md                 ← ce fichier
content/posts.json        ← version « machine » des posts rédigés (générée depuis la base éditoriale, qui reste la source de vérité du contenu)
content/calendar.md       ← généré par calendar.py
design/brand.json         ← nom, handle, couleurs, piliers
assets/fonts/             ← polices OFL
scripts/render.py         ← templates d'infographies → JPEG
scripts/halftone.py       ← images en trame de points
scripts/reel.py           ← carrousel → Reels 9:16 « boucle » et « révélation » (ffmpeg)
scripts/anim.py           ← vidéo TikTok/Reels animée 1080×1920 depuis le champ `anim` (capture image par image + ffmpeg)
scripts/package.py        ← dossier « à publier » par post + page output/a-publier.html
scripts/remind.py         ← rappel « à publier maintenant » (issue GitHub) + brouillon TikTok
scripts/reels.py          ← Reels automatiques avec musique tendance (content/reels.json)
scripts/facebook.py       ← Page Facebook native
scripts/tiktok.py         ← brouillons TikTok + connexion
scripts/gh.py             ← issues GitHub (notifications)
scripts/ig_api.py         ← client Meta (connexion Facebook : Instagram, Page, Audio)
tiktok/callback.html      ← page de retour de la connexion TikTok
tests/test_automation.py  ← tests avec API simulées
content/exemples-gabarits.json ← exemples des gabarits map et scale (démo, non publiables)
assets/js/ · assets/map/  ← Rough.js, d3-geo, carte Natural Earth (licences libres incluses)
scripts/publish.py        ← publication carrousel via API (plan B, sans musique)
scripts/insights.py       ← stats + rapport
scripts/calendar.py       ← planification
scripts/refresh_token.py  ← prolongation du token
output/<id>/slide-XX.jpg  ← images publiées (servies par GitHub Pages)
build/                    ← HTML intermédiaires (debug, ignorés par git)
data/ · reports/          ← métriques et rapports
```
- IDs à 3 chiffres, séquentiels, jamais réutilisés.
- Les commits du bot se terminent par `[skip ci]`.
- Heures toujours en ISO 8601 avec fuseau (`2026-12-01T19:00:00+01:00`).

## 18. La base éditoriale (Sheet « Le Saviez-Graph — Base éditoriale »)

- **À venir** : une ligne par créneau (date, heure, ID, série, pilier, sujet, statut, photo, lien photo, ce qui manque, sources 1-3 en liens cliquables, gabarits, déclencheur, notes). Les créneaux libres et les idées y sont aussi. L'utilisateur colle un lien de photo dans « Lien photo » ou envoie la photo dans la conversation (une Sheet ne contient pas d'images).
- **Publiés** : une ligne par post publié (date, ID, sujet, format, lien, portée, likes, commentaires, envois, enregistrements, abonnés gagnés), score viral et rang calculés. Les stats viennent de l'appli Instagram (à 72 h) ou de `insights.py` quand l'API Meta est branchée.
- Quand un post est publié, sa ligne passe de « À venir » à « Publiés ». `content/posts.json` reste la source pour le rendu ; la Sheet est la vue de pilotage. Garder les deux alignés.
