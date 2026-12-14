### Inventaire du programme : « Oxydoréduction » (oxred)

Programme officiel PTSI 2021 de physique-chimie, thème 4 « Constitution et transformations de la matière »,
partie 4.4.2 « Réactions d'oxydo-réduction » (`/home/user/pdf-pt/prog/ptsi.txt`, lignes 1940 à 1990), avec son
commentaire : la relation de Nernst est **admise en première année**, ainsi que la relation entre la constante
d'équilibre d'une réaction d'oxydo-réduction et les potentiels standard ; les acquis acido-basiques et de
précipitation sont **réinvestis** pour étudier l'influence du milieu. S'y ajoutent les capacités de la
formation expérimentale, partie 8 « Analyses qualitatives et quantitatives » (lignes 448 à 471 : titrages
directs et indirects, suivi, indicateurs colorés de fin de titrage, courbe simulée, équivalence et virage),
que le programme réserve aux travaux pratiques, et la capacité « Réaliser une pile et étudier son
fonctionnement ». Les diagrammes potentiel-pH (fin de la partie 4.4.2) relèvent du chapitre `eph`.

Régénération de la 1ʳᵉ année, lot PC-5, base `c216f8e`. État de départ : 11 § plus « Pour aller plus loin »,
10 méthodes et « Pièges classiques », 12 exercices (dont un « Concours PT »), 33 cartes, simulateur
`drawOxred` à 4 modes (règle du γ, formule de Nernst, pile qui débite, état final), schémas interactifs
`oxr-pile` et `oxr-titrage`.

Chapitres voisins (renvois, pas de doublon) : `atome` (§9 métaux, non-métaux, oxydants et réducteurs ; §10
nombres d'oxydation extrêmes), `equilchim` (avancement, quotient de réaction, constante d'équilibre), `acidobase`
(diagrammes de prédominance, vocabulaire des titrages), `precipitation` (diagrammes d'existence, \(K_s\)), `eph`
(diagrammes potentiel-pH, stabilité dans l'eau, blocages cinétiques), `regimecontinu` (générateur de Thévenin),
`constantes` (\(\frac{RT}{F}\ln 10 \approx 0{,}06\ \text{V}\)), `thermochimie` et `electrochimie` (2ᵉ année).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| **Oxydants et réducteurs, réactions d'oxydo-réduction** ; **identifier l'oxydant et le réducteur d'un couple** | §1, §2, méthodes 1 à 3, EXO 01 | ✅ (rien pour distinguer une réaction d'oxydoréduction d'une autre réaction) | Paragraphe « Reconnaître une réaction d'oxydoréduction » au §2 (dismutation du dichlore, réaction acido-basique de HClO, précipitation de AgCl) ; étape 5 de la méthode 1 ; EXO 01 Q4 (ClO⁻/Cl⁻ en milieu basique) ; cartes 1, 2, 6 réécrites en `\( … \)`, carte 34 nouvelle. |
| **Nombre d'oxydation** | §2, méthode 1, EXO 02 | ✅ | Règles inchangées ; carte 5 réécrite (hydrures −I, peroxydes −I, OF₂). |
| **Relier la position d'un élément dans le tableau périodique et le caractère oxydant ou réducteur du corps simple** | §2 (encadré « Métaux, non-métaux »), EXO 02 | 🔶 (énoncé sans lien avec le chapitre où la capacité est traitée) | Capacité partagée avec `atome` §9 : renvoi explicite depuis le bloc « Au programme » et l'encadré des halogènes ; carte 28 inchangée. |
| **Prévoir les nombres d'oxydation extrêmes** d'un élément à partir de sa position | §2, méthode 1, EXO 02 | 🔶 (exception de l'oxygène et du fluor absente) | « sauf pour l'oxygène et le fluor » au §2 et dans la méthode 1 ; renvoi à `atome` §10 ; carte 27. |
| **Exemples d'oxydants et de réducteurs minéraux usuels** : nom, nature et formule des ions thiosulfate, permanganate, hypochlorite et du peroxyde d'hydrogène | §2 (tableau), §10, EXO 02, EXO 10, Concours PT | ✅ (tableau sans les demi-équations) | Paragraphe des demi-équations des quatre espèces (MnO₄⁻ en milieu acide, ClO⁻ en milieu basique et HClO en milieu acide, H₂O₂ oxydant et réducteur, S₄O₆²⁻/S₂O₃²⁻) et de leur couleur ; carte 26. |
| **Pile, tension à vide, potentiel d'électrode, formule de Nernst** (admise), **électrodes de référence** ; **décrire le fonctionnement d'une pile** à partir d'une mesure de tension à vide ou des potentiels d'électrode | §3, §5, §6, méthodes 4 et 6, EXO 05, EXO 08 | ✅ | Formules de Nernst et de justification coupées (`aligned`) ; méthode 6 complétée (pile qui débite, \(U = e - rI\)) ; EXO 05 enrichi (Q4 mesures en dilution, Q5 résistance interne) ; schéma `oxr-pile` : « tension à vide e », circuit abaissé pour ne plus toucher l'en-tête ; cartes 14, 15 retouchées, cartes 35 (ESH) et 36 (pont salin) nouvelles. |
| **Diagrammes de prédominance ou d'existence** : prévoir les espèces incompatibles ou majoritaires | §7, méthode 8, EXO 06 | ✅ | Cartes 37 (conventions de tracé) et 38 (domaines disjoints) nouvelles. |
| **Aspect thermodynamique** : prévoir qualitativement ou quantitativement le caractère favorisé ou défavorisé d'une réaction à partir des potentiels standard ; **dismutation et médiamutation** | §4, §8, §9, méthodes 5, 7, 9, EXO 03, EXO 07, EXO 08, EXO 09 | ✅ | Formules longues coupées (téléphone) ; EXO 07 enrichi (Q4 composition à l'équilibre et potentiel, mention du simulateur) ; cartes 9, 12, 13 retouchées (critère \(K^\circ \gtrsim 10^4\)), carte 44 (blocage cinétique) nouvelle. |
| **Influence du milieu** (acquis acido-basiques et de précipitation réinvestis) | §11, EXO 11, Concours PT | ✅ | Exemple de l'argent : contrôle par combinaison d'équations (\(K^\circ = K_1^\circ/K_s = 10^{9,25}\)) ; cartes 39 (potentiel apparent) et 40 (précipitation) nouvelles. |
| **Mettre en œuvre une réaction d'oxydo-réduction pour réaliser une analyse quantitative** ; formation expérimentale : titrages directs, indirects, suivi, **indicateurs colorés de fin de titrage**, courbe simulée, équivalence et virage | §10, méthode 10, EXO 04, EXO 10, Concours PT, schéma `oxr-titrage` | 🔶 (ni indicateur d'oxydoréduction, ni titrage en retour, ni confrontation à une courbe simulée) | Bloc « Au programme » : titrages réservés aux TP ; §10 : titrage indirect et en retour, sous-partie « Repérer l'équivalence sans électrode » (autoindicateur, indicateur spécifique, indicateur d'oxydoréduction, ferroïne), choix d'un indicateur (saut Ce⁴⁺/Fe²⁺ de 0,89 à 1,62 V), courbe mesurée avec une ECS et courbe simulée ; méthode 10 (décalage de l'ECS, choix de l'indicateur) ; EXO 04 enrichi (Q4 à Q6 : titrage par Ce⁴⁺, points remarquables, virage de la ferroïne) ; cartes 41, 42, 43 nouvelles. |
| **Réaliser une pile et étudier son fonctionnement** (capacité expérimentale) | §12 (nouveau), méthode 6, EXO 05 | ❌ (aucun montage, aucune mesure) | Nouveau **§12 « Réaliser et étudier une pile »** : protocole de la pile Daniell (décapage, pont salin, voltmètre, sécurité), potentiels mesurés avec une ECS, influence de la concentration (figure de mesures et régression, pente 0,0297 V par décade), pile qui débite (\(U = e - rI\), renvoi au générateur de Thévenin), exemple d'exploitation et erreurs classiques ; carte 45 nouvelle. |
| Hors programme en PTSI : démonstration de Nernst, \(\Delta_rG^\circ = -nF\Delta E^\circ\), capacité d'une pile, électrolyse, courbes courant-potentiel, corrosion | « Pour aller plus loin » | ✅ (signalé) | Inchangé ; le simulateur n'affiche plus la capacité (mA·h) ni l'énergie de la pile (2ᵉ année). |

Simulateur `drawOxred` (`chapitres/interactif/oxred.js`) : mode « Règle du γ » remis en page (plus de
chevauchement des valeurs de \(E^\circ\), des flèches et du texte ; bloc de texte compact au téléphone) ; mode
« Formule de Nernst » : légende des tirets et du pointillé \(E^{\circ\prime}\) dans un coin libre ; mode « Pile
qui débite » : tension à vide \(e\) en fonction des électrons transférés, mesures \(e_0\), \(e\), concentrations,
\(n(e^-)\) et \(Q = n(e^-)F\) ; mode « État final » : légende sur deux lignes au téléphone. Valeurs vérifiées
sur 18 cas (badge renseigné, toile peinte).
