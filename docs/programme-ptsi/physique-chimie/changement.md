### Inventaire du programme : « Corps pur diphasé et changements d'état » (changement)

Programme officiel PTSI 2021 de physique-chimie, thème 3 « L'énergie : conversions et transferts »
(`/home/user/pdf-pt/prog/ptsi.txt`) : partie 3.1 « Descriptions microscopique et macroscopique d'un système à
l'équilibre », lignes 1506 à 1514 (corps pur diphasé, diagrammes (P, T) et (P, v), titre en vapeur) ; partie 3.2,
ligne 1533 (travail des forces de pression dans un diagramme de Clapeyron) ; partie 3.3, lignes 1569 à 1580
(enthalpie associée à une transition de phase, protocole de mesure d'une grandeur énergétique) ; partie 3.4,
lignes 1604 à 1606 (\(\Delta h_{12}(T)=T\,\Delta s_{12}(T)\)). S'y ajoute, de la formation expérimentale
(« Prévention des risques au laboratoire », lignes 513 à 515), la capacité « Risques liés à la pression et à la
température : adopter une attitude responsable lors de manipulations de corps chauds ou de dispositifs engageant
des hautes ou des basses pressions ».

Régénération de la 1ʳᵉ année, lot PC-4, base `21073f9`. État de départ : 10 § plus deux sections « Pour aller
plus loin », 10 méthodes, 12 exercices (dont un « Concours PT »), 40 cartes, simulateur `drawCe` à 4 modes
(courbe d'échauffement sous 1 atm, palier dans (P, v), tube scellé, glaçon dans l'eau), schémas interactifs
`ce-pt` (§2) et `ce-moments` (§5).

Chapitres voisins (renvois, pas de doublon) : `thermo1` (variables d'état, phases condensées, isothermes d'un gaz
réel et comparaison au gaz parfait), `thermo2` (premier principe, enthalpie, calorimétrie), `thermo3` (deuxième
principe, expressions fournies de l'entropie), `machines` (machines à changement d'état), `diffth` et `ecoulement`
(tables et diagrammes des fluides réels, 2ᵉ année).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| Corps pur diphasé en équilibre, diagramme de phases (P, T) : **analyser un diagramme de phase expérimental** (P, T) | §1, §2, méthode 1, EXO 01, schéma `ce-pt` | ✅ | Bloc « Au programme » réécrit ; point « diagramme expérimental » au §2 (courbes mesurées point par point, pentes, échelle logarithmique) ; tableau des pressions de saturation coupé en quatre lignes (lisible au téléphone) ; cartes 1, 2, 16, 21 réécrites en `\( … \)`. |
| **Proposer un jeu de variables d'état** suffisant pour caractériser l'état d'équilibre d'un corps pur diphasé soumis aux seules forces de pression | §3 | ✅ | Exemple « même \((P,T)\), états différents » coupé pour le téléphone ; carte 32 inchangée. |
| **Positionner les phases** dans les diagrammes (P, T) et (P, v) | §2, §4, méthodes 1 à 3, simulateur (modes « Palier », « Tube ») | ✅ | Carte 45 (positions des phases dans les deux diagrammes) ; simulateur : isotherme de vapeur réelle (\(P=rT/(v+b)\), toujours au-dessus de la cloche), étiquettes « liquide », « liquide + vapeur », « vapeur sèche », table de saturation complète jusqu'au point critique. |
| **Déterminer la composition** d'un mélange diphasé en un point d'un diagramme (P, v) (titre, règle des moments) | §5, §6, méthodes 4 et 5, EXO 04, 05, 11, schéma `ce-moments` | ✅ | Formule de la règle des moments alignée ; exemples « 10 L à 300 °C » et « liquéfier 1 kg de vapeur » coupés ; mesure « part du volume occupée par la vapeur » ajoutée au simulateur (titre massique ≠ fraction de volume). |
| Partie 3.1 (partagée avec `thermo1`) : **comparer un gaz réel au gaz parfait** sur des isothermes en coordonnées de Clapeyron ; **différence de compressibilité** liquide / gaz | §4 | ✅ | Exemple « la vapeur saturante est-elle un gaz parfait ? » (écarts de 1,6 % à 100 °C et 10 % à 200 °C) gardé, coupé pour le téléphone. |
| Partie 3.2 : **interpréter géométriquement le travail des forces de pression** dans un diagramme de Clapeyron | §7, §11 (figure du chemin fictif) | ✅ | \(\Delta u_{\text{vap}}=2\,257-169=2\,088\ \text{kJ·kg}^{-1}\) (et non 2 087) ; carte 39 corrigée de même. |
| Partie 3.2 : **exploiter les conditions imposées par le milieu extérieur** pour déterminer l'état final ; partie 3.3 : **calculer le transfert thermique** connaissant le travail et \(\Delta U\), **distinguer** \(\Delta U\) des termes d'échange | §11 (nouveau), méthode 6, EXO 11 partie B | 🔶 (\(\Delta u_{\text{vap}}\) calculé au §7, mais aucun bilan hors du cas monobare) | **Nouveau §11 « Énergie interne et bilans à volume constant »** : \(\Delta u_{12}=\Delta h_{12}-P_{12}(T)\,(v_2-v_1)\), \(Q=\Delta U\) dans un récipient rigide, chemin fictif, exemple de l'eau injectée dans une enceinte vide (état final par \(v=V/m\), \(\Delta U\), \(Q\), \(\Delta S\), entropie créée), figure du chemin dans (P, v), encadré d'erreurs ; méthode 6 : étape « récipient rigide » ; EXO 11 partie B ; cartes 43 et 44. |
| Partie 3.3 : enthalpies de fusion, de vaporisation, de sublimation : **exploiter l'extensivité de l'enthalpie et réaliser des bilans énergétiques** en prenant en compte des transitions de phase | §7, §8, méthodes 6 et 7, EXO 02, 06, 07, 08, simulateur (modes « Chauffage », « Bilan ») | ✅ | Formule du chemin fictif en `aligned` ; exemples coupés pour le téléphone ; « Méthode des mélanges » : formule en bloc ; cartes 3, 4, 24, 25 réécrites (24 : 2 591 kJ, 87 % pour vaporiser ; 25 : liquéfaction, sens strict de « condensation ») ; simulateur : chauffage sous une pression choisie (température d'ébullition et \(\Delta h_{\text{vap}}\) interpolés dans la table), bilan avec glaçon à température choisie et quatre issues (tout fond, fusion partielle, une partie de l'eau gèle, tout gèle). |
| Partie 3.3 : **mettre en œuvre un protocole expérimental de mesure** d'une grandeur thermodynamique énergétique (enthalpie de fusion…) | §8 (« Mesurer une enthalpie de fusion »), méthode 10, EXO 09 | ✅ | Formule d'exploitation alignée ; sensibilité à \(T_f\) gardée ; exemple éclair de la méthode 10 coupé ; piège de la méthode 10 complété (sécurité : eau bouillante et vapeur, renvoi au §12) ; carte 20 retouchée. |
| Partie 3.4 : **citer et utiliser** \(\Delta h_{12}(T)=T\,\Delta s_{12}(T)\) | §9, méthode 8 | ✅ | Formule alignée ; carte 30 inchangée, carte 31 réécrite en `\( … \)`. |
| Partie 3.4 : **établir un bilan entropique**, **relier la création d'entropie** à ses causes physiques | §10, méthode 9, EXO 08, EXO 11 (B3), simulateur (mode « Bilan ») | ✅ | Masse fondue non arrondie (0,1563 kg) pour retrouver 191,1 J·K⁻¹ (le calcul avec 0,156 donnait 190,8) ; bilans scindés ligne par ligne ; entropie créée affichée par le simulateur pour chaque issue du mélange ; carte 40. |
| Formation expérimentale : **risques liés à la pression et à la température** (corps chauds, hautes et basses pressions) | §12 (nouveau), EXO 03 (nouveau), méthode 10 | ❌ | **Nouveau §12 « Risques liés à la pression et à la température »** : tableau situation / origine physique / précautions (récipient fermé chauffé, liquide cryogénique, jet de vapeur, ébullition retardée, basses pressions, corps chauds), exemples chiffrés (flacon d'azote liquide bouché, vapeur et eau bouillante sur la peau, ébullition retardée au four à micro-ondes), « lire une pression » (manomètre relatif ou absolu), encadré d'erreurs ; **EXO 03** « Sécurité au laboratoire : autoclave, azote liquide et vide » ; cartes 41 et 42. |
| Hors programme : Clausius-Clapeyron, règle des phases (variance), règle de Trouton, retards au changement d'état ; \(\Delta G_{\text{vap}}\) (2ᵉ année) | « Pour aller plus loin », EXO 10, EXO 11 (A3), cartes 6, 8 à 10, 12, 13 | ✅ (signalé) | Anciens EXO 10 et 11 (tous deux hors programme) réunis en un EXO 10 à deux parties, titré « hors programme, pour aller plus loin » ; \(\Delta G_{\text{vap},m}\) signalé « vu en 2ᵉ année » dans l'EXO 11 ; préfixes « Hors programme … : » des cartes gardés ; surfusion (exigible comme bilan, EXO 07) reliée au §12. |

**Écarts relevés et corrigés** : \(\Delta u_{\text{vap}}\) arrondi à 2 087 au lieu de 2 088 kJ·kg⁻¹ (§7, carte 39) ;
191,1 J·K⁻¹ annoncé avec une masse fondue arrondie à 0,156 kg (§10) ; liens vers « 1er principe », « 2e principe »
remplacés par les noms des chapitres ; la capacité « risques liés à la pression et à la température » n'était
traitée nulle part.
