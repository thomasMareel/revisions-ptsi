### Inventaire du programme : « Cinématique du point » (cinept)

Programme officiel PTSI 2021 de physique-chimie, thème 2 « Mouvements et interactions », premier semestre,
partie 2.1 « Description et paramétrage du mouvement d'un point » (`/home/user/pdf-pt/prog/ptsi.txt`, lignes 917
à 966), avec son commentaire : mettre en place les coordonnées cartésiennes, polaires, cylindriques et
sphériques ; familiariser progressivement avec les **projections et dérivations de vecteurs** et
l'**algébrisation des grandeurs** ; mener des **analyses qualitatives** de systèmes réels assimilés à un point,
notamment sur les mouvements **rectilignes et circulaires**.

Régénération de la 1ʳᵉ année, lot PC-3, base `d6a8265`. État de départ : bloc « AU PROGRAMME » et 9 §
plus « Pour aller plus loin », 9 méthodes, 12 exercices (dont un « Concours PT »), 39 cartes, simulateur
`drawCpt` à 4 cas (polaires, tir, Frenet, roue) et deux schémas interactifs (`cpt-polaire`, `cpt-frenet`).

Chapitres voisins (renvois, pas de doublon) : `mecpt` (lois de Newton, référentiels galiléens, §2),
`energie`, `oscill` (oscillateur harmonique, cité au §10), `mcinc`, `chcentral` (mouvements plans en
polaires), `mvtsolide` ; en SI, `cine` (composition des mouvements, torseurs cinématiques) et `liaisons`
(degrés de liberté d'un solide) ; `pynum` « Méthodes numériques » (dérivée approchée, §9) et
`incertitudes` (régression, §9).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| Espace et temps classiques, référentiel, **caractère relatif du mouvement**, **caractère absolu** des distances et des durées : citer une situation où la description classique est prise en défaut | §1 | ✅ | Calculs revérifiés (TGV, muons, GPS) ; formule des muons raccourcie (téléphone) ; carte 45 (ce qui dépend du référentiel, ce qui n'en dépend pas). |
| **Exprimer à partir d'un schéma le déplacement élémentaire** dans les différents systèmes, **construire le trièdre local**, en déduire géométriquement la vitesse en cartésiennes et cylindriques | §2, §3, §4 | 🔶 (cartésiennes sans figure ; projection d'un vecteur jamais expliquée) | Nouvelle figure des **coordonnées cartésiennes et du déplacement élémentaire** (pavé de côtés \(\mathrm dx\), \(\mathrm dy\), \(\mathrm dz\)) ; paragraphes « Projeter un vecteur » et « Déplacement élémentaire » réécrits (une coordonnée à la fois) ; figures cylindrique et sphérique recadrées pour le téléphone ; cartes 40 et 41 (trièdre sphérique). |
| **Établir** position, déplacement élémentaire, vitesse et accélération **en cartésiennes et cylindriques** seulement | §2, §3 | ✅ | Formules longues mises sur deux lignes ; démonstration de l'accélération en polaires en deux lignes ; carte 3 (dérivées de \(\vec e_r\), \(\vec e_\theta\)) réécrite en formules composées, carte 12 reformulée (terme \(2\dot r\dot\theta\)). |
| **Identifier les degrés de liberté**, **choisir un système de coordonnées** adapté | §5, §11 | ✅ | Nouveau **§11 · Synthèse** : tableau des systèmes de coordonnées (cylindriques / sphériques, après un paragraphe sur les cartésiennes), tableau des mouvements de référence (mouvement, outil, à retenir) et démarche en quatre étapes. |
| Mouvement à **vecteur accélération constant** : vitesse et position en fonction du temps ; **trajectoire en cartésiennes** | §6 | ✅ | Figure des tirs redessinée **à l'échelle** (même échelle sur les deux axes, portées 20,4 / 35,3 / 40,8 m) ; équations horaires nommées dans le Formulaire ; cartes 6 et 8 réécrites (la formule de la flèche s'affichait faussement), carte 25 (\(\vec a=\vec g\), axe précisé) ; mode « Accélération constante » du simulateur : composantes \(v_x\) (constante) et \(v_y\) affichées. |
| Mouvement **circulaire uniforme et non uniforme** : position, vitesse, accélération en polaires planes | §7 | ✅ | Formules mises en forme ; centrifugeuse revérifiée ; cartes 13 (terme centripète), 18 (valeurs composées, `cat:'val'`), 24 et 42 (rôle de chaque composante) ; simulateur, mode polaire : badge selon le cas (circulaire uniforme, non uniforme, spirale, rectiligne), projections de \(\vec a\), échelles adaptées au mouvement. |
| Trajectoire connue, **repère de Frenet** : situer qualitativement \(\vec v\) et \(\vec a\) ; liens entre composantes de \(\vec a\), courbure, norme de la vitesse et sa variation | §8 | ✅ | Exemples revérifiés ; simulateur, mode Frenet : projections de \(\vec a\) sur \(\vec T\) et \(\vec N\), badge qui suit le mouvement (accélère, ralentit, sommet), angle entre \(\vec v\) et \(\vec a\) ; notation \(x=A\cos\omega t\) (plus de « a » ambigu). |
| **Réaliser et exploiter quantitativement un enregistrement vidéo** : évolution temporelle des vecteurs vitesse et accélération | §9, Méthode 9 | ✅ | Chronophotographie redessinée à partir des données du programme Python (vitesses en \(M_1\), \(M_3\), \(M_5\), \(M_7\) ; accélérations bruitées en \(M_1\) à \(M_7\)) ; exemple de la Méthode 9 corrigé (numérateur \(-0{,}019\) m, \(a_y\approx-11{,}9\ \text{m·s}^{-2}\)) ; **nouveau mode « Pointage vidéo » du simulateur** (cadence, erreur de pointage, différences centrées, ajustement parabolique), cité au §9. |
| Commentaire : **projections et dérivations** de vecteurs, **algébrisation** des grandeurs | §2, §3, §10 | 🔶 | Paragraphe « Projeter un vecteur » (§2) ; au §10, grandeurs algébriques \(v_x\), \(a_x\) et produit \(v_xa_x\) (accéléré / ralenti). |
| Commentaire : **analyses qualitatives** de mouvements réels, **rectilignes** et circulaires | §7, §10 (nouveau) | 🔶 (rien sur le mouvement rectiligne ni la lecture de graphes) | Nouveau **§10 · Mouvement rectiligne : lire \(x(t)\), \(v(t)\) et \(a(t)\)** (pente, aire algébrique, demi-tour, accéléré ou ralenti ; figure du métro ; balle lancée verticalement ; piston sinusoïdal) ; **Méthode 10** (ascenseur) ; EXO 02 Q4 (graphes et distance d'arrêt par l'aire) ; cartes 43 et 44. |
| Hors programme : composition des vitesses (vue en SI), vitesse et accélération en sphériques | §4, Pour aller plus loin | ✅ (signalé) | Laissé en fin de chapitre, formule mise sur deux lignes ; vitesse en sphériques marquée « non exigible » dans le §11 et la fiche ; carte 16 réécrite (préfixe « Hors programme en physique-chimie (vu en SI) » conservé). |
