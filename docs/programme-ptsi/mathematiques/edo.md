### Inventaire du programme : « Équations différentielles » (edo)

Source : programme de mathématiques PTSI 2021, section « Techniques fondamentales de calcul différentiel
et intégral » (premier semestre), partie B, sous-parties b) « Équations différentielles linéaires du
premier ordre » et c) « Équations différentielles linéaires du second ordre à coefficients constants »,
avec leurs commentaires ; préambule de la section (« Le cours sur les équations différentielles est
illustré par des exemples issus des autres disciplines scientifiques ») ; commentaire de la section
« Dérivabilité » (la méthode d'Euler comme exemple de discrétisation, présentation facultative).
Chapitres voisins : « Primitives » (`primitives` : calcul des primitives demandées par les §2 et §4),
« Nombres complexes » (`complexes`, §7 : équation du second degré, racines carrées), « Espaces
vectoriels » et « Applications linéaires » (structure des solutions reprise en algèbre linéaire) ; en
physique « Circuit linéaire du premier ordre » (`premierordre`), « Circuit RLC série » (`rlc`),
« Oscillateurs harmoniques » (`oscill`) ; en informatique « Méthodes numériques » (méthode d'Euler) ;
en 2ᵉ année « Équations différentielles (approfondissements) » (`edo2a` : ordre 2 à coefficients
variables). On y renvoie.

État de départ (commit `c96ad74`) : bloc « AU PROGRAMME · PTSI », §1 à §11, « Pour aller plus loin ·
hors programme » (second membre \(P(t)\,e^{\lambda t}\), ordre 2 à coefficients variables, variables
séparables, équations non linéaires), 10 méthodes, 12 exercices dont un « Concours PT », 53 cartes
(`edoCards`), onglet Simulateur préparé mais vide (panneau gabarit, `drawEdo` sans corps).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État | Ce qui a été fait |
|---|---|---|---|
| **b)** Équation \(y' + a(x)\,y = b(x)\), \(a\), \(b\) réelles ou complexes, continues sur un intervalle \(I\) ; équation homogène associée | §1 (définition, forme résolue, tableau d'exemples physiques) ; méthode 1 ; exercices 02, 07 | ✅ | Cartes 1, 31, 34 retouchées (forme résolue, intervalle où \(\alpha\) ne s'annule pas). Variable notée \(t\) (le programme écrit \(x\)), dit dans le bloc « AU PROGRAMME ». |
| **b)** Ensemble des solutions de l'équation homogène ; cas où \(a\) est constante | §2 (théorème \(K\,e^{-A(t)}\), démonstration, cas constant et constante de temps) ; méthode 2 ; exercice 01 | ✅ | Cartes 5, 6, 7, 27, 36 retouchées (\(K \in \mathbb K\), notation \(t\)) ; carte 35 corrigée (primitives de \(\frac1t\) sur chaque intervalle, et non « globalement sur \(\mathbb R^*\) »). |
| **b)** Principe de superposition | §3 (énoncé et démonstration, exemple de découpage du second membre) ; méthode 8 | ✅ | Cartes 4, 32 retouchées. |
| **b)** Ensemble des solutions à partir d'une solution particulière et des solutions homogènes | §3 (structure \(y = y_p + y_h\), droite et plan affines) | ✅ | Formule du §3 raccourcie (elle défilait) ; carte 3 retouchée. |
| **b)** Méthode de la variation de la constante | §4 (méthode, démonstration, deux exemples, seconds membres usuels quand \(a\) est constante, exemple thermique) ; méthodes 3, 4 ; exercices 02, 07, 10 | ✅ | Formule du §4 resserrée ; exercice 07 complété (Q4 : solutions de \(t\,y' + y = \cos t\) sur \(\mathbb R\) tout entier, unicité, dérivabilité de \(\frac{\sin t}{t}\) prolongée en 0) ; cartes 8, 30 retouchées. |
| **b)** Existence et unicité de la solution d'un problème de Cauchy | §5 (théorème, démonstration par la résolution, courbes qui ne se croisent pas, figure) ; méthode 9 ; exercices 01, 02, 07 | ✅ | Paragraphe « Champ de directions » ajouté (pente \(b(t) - a(t)\,y\), lien avec le simulateur) ; cas « Ordre 1 » du simulateur (champ de directions, famille de solutions, solution de Cauchy par un point choisi au clic) ; carte 9 retouchée (« Problème de Cauchy » au lieu de « Cauchy-Lipschitz »). |
| **c)** Équation \(y'' + a\,y' + b\,y = f(x)\), \(a\), \(b\) scalaires, \(f\) réelle ou complexe continue sur un intervalle ; équation homogène associée | §1 (définition : solution deux fois dérivable), §6 | ✅ | §1 précisé (« deux fois dérivable ») ; carte 2 corrigée (\(a\), \(b\) réels **ou complexes**, forme \(y'' + a\,y' + b\,y = f(t)\) au lieu de \(ay'' + by' + cy\)). |
| **c)** Ensemble des solutions de l'équation homogène | §6 (équation caractéristique, solutions complexes, démonstration par \(y = z\,e^{r_1 t}\)) ; méthode 5 ; exercice 03 | ✅ | Exercice 03 complété (Q4 : coefficients complexes, \(y'' + (1 - i)\,y' - i\,y = 0\), racines \(i\) et \(-1\)) ; cartes 10, 14, 37 retouchées ; carte 44 conservée. |
| **c)** Si \(a\) et \(b\) sont réels, description des solutions réelles | §7 (trois cas selon \(\Delta\), démonstration, figure des trois régimes, correspondance avec \(Q\) et \(\xi\)) ; méthode 5 ; exercices 03, 12 | ✅ | Paragraphe ajouté sur le simulateur (racines dans le plan complexe, parabole \(b = \frac{a^2}{4}\)) ; cas « Ordre 2 : trois régimes » du simulateur ; cartes 11, 12, 13, 24, 25 retouchées. |
| **c)** Principe de superposition ; ensemble des solutions à partir d'une solution particulière | §3 (valable aux deux ordres), §8 ; méthode 8 ; exercice 09 | ✅ | — |
| **c)** Solution particulière pour un second membre polynôme, \(A\,e^{\lambda x}\) (\((A, \lambda) \in \mathbb C^2\)), \(B\cos(\omega x)\), \(B\sin(\omega x)\) (\((B, \omega) \in \mathbb R^2\)) | §8 (polynôme selon \(b\) et \(a\) ; \(A\,e^{\lambda t}\) selon la multiplicité de \(\lambda\), avec justification ; sinusoïde par l'exponentielle complexe, amplitude, résonance) ; méthodes 6, 7, 8 ; exercices 04, 05, 08, 09, 12 | ✅ | Formules du §8 mises sur plusieurs lignes (elles défilaient) ; cas « Ordre 2 : second membre » du simulateur (constante, rampe, exponentielle, cosinus, sinus ; amplitude en fonction de \(\omega\) ; résonance) ; cartes 15 à 20, 38 à 40 retouchées (cas \(a = b = 0\), résonance \(a = 0\), \(b = \omega^2\)). |
| **c)** Existence et unicité de la solution d'un problème de Cauchy ; démonstration hors programme | §9 (théorème admis, méthode, exemples échelon et amplitude-phase) ; méthode 9 ; exercices 05, 09, 12 | ✅ | Mention corrigée : la démonstration n'est pas faite en 2ᵉ année non plus (le théorème y est étendu, admis) ; encadré « Pour comprendre (non exigible) » ajouté (unicité des constantes par un déterminant, réalité de la solution) ; méthode du §9 écrite avec \(h_1\), \(h_2\) (le nom \(y_1\) servait déjà à \(y'(t_0)\)) ; carte 22 retouchée. |
| Illustration par des exemples issus des autres disciplines (préambule) | §1 (tableau), §2 (constante de temps), §4 (maison), §5 (condensateur), §7 (masse-ressort, \(Q\), \(\xi\)), §10 (stabilité, RLC) ; méthode 10 ; exercices 06, 08, 10, 12 | ✅ | §10 présenté comme illustration : le critère de stabilité n'est pas exigible en mathématiques, c'est une capacité des outils mathématiques de physique-chimie (dit dans le bloc « AU PROGRAMME » et en tête du §10) ; notations \(Q\), \(\tau\), \(\xi\) réservées aux exemples physiques. |
| Méthode d'Euler (présentation facultative à propos de la dérivabilité) | §11 (schéma, exemple sans primitive usuelle, erreur d'ordre 1, figure) ; exercice 11 | ✅ signalé | Statut précisé partout : non exigible en mathématiques, capacité numérique de physique-chimie, renvois à « Méthodes numériques » et « Circuit linéaire du premier ordre » ; cas « Méthode d'Euler » du simulateur (solution exacte et approchée, erreur maximale en fonction du pas, instabilité si \(h \gt 2\) pour \(y' = -y\)) ; carte 50 préfixée « Non exigible en mathématiques ». |
| Hors programme : second membre \(P(t)\,e^{\lambda t}\), ordre 2 à coefficients variables, variation des constantes, variables séparables, non linéaire | « Pour aller plus loin » ; bloc « AU PROGRAMME » ; cartes 21, 52, 53 | ✅ signalé | Statut 2ᵉ année corrigé : l'ordre 2 à coefficients variables est au programme de PT, mais la variation des constantes et le wronskien n'y sont employés que guidés par l'énoncé ; carte 53 corrigée de même. |

Écarts relevés : aucune capacité absente. Trois affirmations inexactes sur la 2ᵉ année ont été corrigées
(démonstration du théorème de Cauchy à l'ordre 2 « vue en 2ᵉ année », variation des constantes et wronskien
présentés comme exigibles en PT) ; le §10 et le §11 portent désormais leur statut (non exigibles en
mathématiques). Les cartes 1 à 40, écrites avec la variable \(x\) et la forme \(ay'' + by' + cy\), suivent
maintenant les notations du cours (\(t\), \(y' + a(t)\,y = b(t)\), \(y'' + a\,y' + b\,y = f(t)\),
\(\mathbb K\)). Les « pièges » des méthodes, dispersés, sont regroupés en un encadré « Pièges classiques »
à la fin. Le simulateur, absent, est créé (quatre cas).
