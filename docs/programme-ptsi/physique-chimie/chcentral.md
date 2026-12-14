### Inventaire du programme : « Mouvement dans un champ central » (chcentral)

Programme officiel PTSI 2021 de physique-chimie, thème 2 « Mouvements et interactions », second semestre,
partie 2.6 « Mouvements dans un champ de force centrale conservatif » (`/home/user/pdf-pt/prog/ptsi.txt`,
lignes 1326 à 1381), avec son commentaire : la nature de la trajectoire se **discute sur le graphe de
l'énergie potentielle effective** ; pour le champ newtonien, on ne poursuit l'étude que pour la
**trajectoire circulaire** ; le caractère elliptique des états liés est **affirmé sans étude géométrique**,
et l'énergie de l'ellipse s'obtient **à partir des constantes du mouvement** (moment cinétique et énergie).

Régénération de la 1ʳᵉ année, lot PC-3, base `d6a8265`. État de départ : 10 § plus « Pour aller plus loin »,
10 méthodes, 12 exercices (dont un « Concours PT »), 43 cartes, simulateur `drawOrbit` à 4 cas
(lancement, énergie potentielle effective, transfert d'orbite, autres lois de force), 6 figures dont 2
schémas interactifs (`cc-aires`, `cc-epeff`).

Chapitres voisins (renvois, pas de doublon) : `mcinc` (théorème du moment cinétique, §2 \(L_z\), §7 masse
reliée à un fil passant par un trou), `energie` (§6 mouvement conservatif à une dimension), `cinept` (§3
coordonnées polaires), `mecpt` (§5 loi de la gravitation), `pynum` (§6 méthode d'Euler), `constantes` (§4
valeurs numériques), `coniques` (mathématiques, hors programme ici).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| **Établir la conservation du moment cinétique** à partir du théorème du moment cinétique | §1 | ✅ | Renvois à `mcinc` (§2, §7) ; formule de conservation mise sur deux lignes (téléphone) ; exemple chiffré du satellite remis en forme ; carte 1 réécrite (moment nul car force colinéaire à \(\overrightarrow{OM}\), référentiel galiléen, \(O\) fixe). |
| **Conséquences** : mouvement plan, **loi des aires** | §1, §2 | ✅ | Calculs revérifiés (Terre au périhélie et à l'aphélie) ; cartes 2, 30, 31, 32, 34 et 39 relues, 10 et 11 harmonisées (\(r_p\), \(v_p\), comme le cours). |
| **Exprimer l'énergie mécanique** d'un système conservatif ponctuel **à partir de l'équation du mouvement** | §3, §4 | ✅ (démonstration au §3) | Tableau des \(E_p\) complété (origines, signe de \(f(r)\)) ; second chemin au §4 : **équation du mouvement radial** \(m\ddot r=mC^2/r^3+f(r)=-\mathrm dE_{p,\text{eff}}/\mathrm dr\), multipliée par \(\dot r\) ; carte 33. |
| **Conservation de l'énergie mécanique**, **construire une énergie potentielle effective** | §3, §4 | ✅ (renvoi faux) | Renvoi corrigé : « Énergie mécanique » **§6** (mouvement conservatif à une dimension), et non §3 ; formule de \(E_{p,\text{eff}}\) sur trois lignes ; cartes 21 et 27 réécrites. |
| **Décrire qualitativement le mouvement radial** à l'aide de \(E_{p,\text{eff}}\) | §4 | 🔶 (lecture du graphe seulement) | Nouvel encadré « **Le mouvement radial, étape par étape** » (périastre, fond du puits, apoastre, retour ; cas de diffusion) ; mode « Énergie potentielle effective » du simulateur synchronisé avec l'orbite. |
| **Relier le caractère borné** du mouvement radial à la valeur de l'énergie mécanique | §5 | ✅ | Figure « répulsion coulombienne / ressort » redessinée (\(r_{\min}\), \(r_{\max}\) portés sur l'axe, lisible au téléphone) ; tableau de synthèse au §11 ; cartes 7, 26 et 35 corrigées. |
| **Capacité numérique** : obtenir des trajectoires avec un langage de programmation | §10, méthode 10, EXO 10 | ✅ | Code et résultats revérifiés (apogée 25 714 km, dérive d'Euler 20 662 et 12 955 km) ; figures des trajectoires (orbites fermées tracées sur un tour) et de la rosette redessinées ; carte 42 réécrite. |
| **Lois de Kepler** : les énoncer pour les planètes, les **transposer aux satellites terrestres** | §6 | ✅ | Tableau des planètes transposé (4 colonnes, lisible au téléphone) ; exemple « peser le Soleil » revérifié ; **carte 44** (énoncés et transposition). |
| **Mouvement circulaire** : uniforme, période ; **3ᵉ loi de Kepler** pour le cercle, **généralisation admise** à l'ellipse | §7, §8 | ✅ | Formules \(v\), \(T\), \(T^2/R^3\) séparées et nommées ; ISS : 92,8 min, « environ quinze tours et demi par jour » ; carte 3 précise « établie pour un cercle, admise pour une ellipse ». |
| **Énergie mécanique** du mouvement circulaire, et du mouvement elliptique **en fonction du demi-grand axe** | §7, §8 | ✅ | « Vitesse sur une orbite elliptique » devient une formule nommée ; exemples (comète de Halley, freinage de l'ISS) revérifiés ; cartes 14, 22, 29 et 38 réécrites. |
| **Différencier les orbites** des satellites terrestres selon leurs **missions** (géostationnaire, localisation, navigation, météorologie) | §9 | 🔶 (tableau seulement ; localisation et navigation à peine expliquées) | Nouvel encadré « **Navigation, localisation, météorologie : pourquoi ces orbites** » (quatre signaux GNSS, plans inclinés de 55° ; Argos et effet Doppler, décalage de 25° par tour ; Meteosat et Metop) ; tableau complété (polaire héliosynchrone 700 à 850 km) ; figure à l'échelle redessinée ; cas « Satellites terrestres » du simulateur ; **carte 45**. |
| **Altitude d'un satellite géostationnaire**, **localisation dans le plan équatorial** | §9 | ✅ | Rayon en formule nommée ; altitude **35 786 km au-dessus de l'équateur** (rayon équatorial 6 378 km), unicité de l'orbite ; carte 24 complétée (plan équatorial, sens de rotation). |
| Vitesse de libération (application de §5, non citée par le programme) | §9 | ✅ | Formule nommée ; direction du lancement indifférente « pourvu que la trajectoire ne recoupe pas le sol » ; cartes 6, 17 et 23 réécrites. |
| Vue d'ensemble (commentaire du programme) | §11 (nouveau) | ❌ | Nouveau **§11 · Synthèse** : grandeurs conservées, tableau \(E_m\) → bornes → trajectoire, démarche en cinq étapes, ordres de grandeur (ISS, GPS, géostationnaire, Lune, Terre) ; « Pièges classiques » (12) en fin de Méthodes. |
| Hors programme : formule de Binet, coniques, 3ᵉ loi démontrée pour l'ellipse, nature parabolique ou hyperbolique | Pour aller plus loin | ✅ (bien signalé) | Laissé en fin de chapitre, renvoi au chapitre de mathématiques `coniques` ; le simulateur ne donne plus l'excentricité dans ses mesures et signale l'équation de la conique comme hors programme. |
