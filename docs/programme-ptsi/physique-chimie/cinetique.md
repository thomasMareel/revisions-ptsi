### Inventaire du programme : « Cinétique chimique » (cinetique)

Programme officiel PTSI 2021 de physique-chimie, thème 4 « Transformations de la matière », partie 4.1.2
« Évolution temporelle d'un système chimique » (`/home/user/pdf-pt/prog/ptsi.txt`, lignes 1136 à 1178), avec son
commentaire : dégager **expérimentalement** les facteurs cinétiques concentration et température, puis modéliser
par des lois d'ordre simple et la loi d'Arrhenius ; déterminations d'ordre par méthode différentielle ou intégrale,
avec logiciels ou programmes, en réacteur fermé parfaitement agité. S'y ajoutent la formation expérimentale
(lignes 473 à 478 : « mettre en œuvre des suivis cinétiques », « suivi en continu d'une grandeur physique »,
conditions simplifiant la loi de vitesse, énergie d'activation ; matériel : spectrophotomètre, conductimètre),
l'annexe Python (dérivée approchée, méthode d'Euler, régression linéaire) et les mesures et incertitudes (écarts
normalisés, pas \(R^2\)). Les mécanismes réactionnels ne sont au programme ni de PTSI ni de PT.

Régénération de la 1ʳᵉ année, lot PC-5, base `c216f8e`. État de départ : 12 § plus « Pour aller plus loin ·
mécanismes réactionnels et catalyse », 11 méthodes (dont une hors programme), 14 exercices (dont un « Concours
PT », placé avant deux exercices hors programme), 42 cartes, simulateur `drawCin` à 4 modes (lois de vitesse,
méthode intégrale, dégénérescence, température), schémas interactifs `cin-arrhenius` (§3) et `cin-ordres` (§7).

Chapitres voisins (renvois, pas de doublon) : `incertitudes` (écarts normalisés, régression linéaire),
`pynum` (dérivée approchée, méthode d'Euler), `equilchim` (état final, \(K^\circ\)), `thermochimie` et
`electrochimie` (2ᵉ année).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| Vitesses de consommation et de formation ; vitesse de réaction (réaction unique sans accumulation d'intermédiaires) : **relier la vitesse de réaction à la vitesse de consommation d'un réactif ou de formation d'un produit** | §1, méthode 1, exercice 1 | ✅ | Formules coupées pour le téléphone (méthode 1, exercice 1). |
| Facteurs cinétiques concentration et température, **dégagés expérimentalement** (commentaire du programme) | §3, schéma `cin-arrhenius` | 🔶 (exemples chiffrés, aucune expérience) | §3 : exemple « mettre en évidence les deux facteurs au laboratoire » (thiosulfate et acide, croix masquée, quatre essais : ordre partiel 1 et facteur 1,9 pour 10 °C) ; formules de la trempe et du réfrigérateur coupées ; nouvelle carte 43 (méthodes chimiques et physiques, trempe). |
| Lois de vitesse : réactions sans ordre, ordres 0, 1, 2, ordre global, ordre apparent ; **exprimer la loi de vitesse et déterminer la constante cinétique** à une température donnée | §4, §5, §6, §8, §10 | ✅ | Formules coupées (§8, §9, §10) ; cartes 4, 5, 6, 8 retouchées (temps de demi-réaction, « indépendant », pas de « vs »), carte 19 (acte élémentaire), carte 20 (ordre partiel \(\alpha\)). |
| **Temps de demi-vie d'un réactif, temps de demi-réaction** (notions) | §7 | 🔶 (seul le temps de demi-réaction était défini ; cartes 4, 6, 8 parlaient de « demi-vie d'une réaction ») | §7 renommé « Temps de demi-réaction et temps de demi-vie » : définitions distinctes (\(\xi(t_{1/2})=\xi_f/2\) ; \([\mathrm A]=[\mathrm A]_0/2\)), cas où elles coïncident, exemple A + 2 B où A n'a pas de temps de demi-vie, erreurs classiques ; cartes 4, 6, 8, 25 retouchées ; exercices 2, 10 (Q3) et 12 (Q2) s'en servent. |
| **Déterminer la vitesse de réaction à différentes dates** par une méthode numérique ou graphique | §2, §12, méthode 2, exercice 5 | ✅ | Erreur corrigée au §2 (différence avant : \(6{,}57\times10^{-7}\) et 1,2 %, et non 6,59 et 1,4 %) ; méthode 2 : différence centrée en fraction. |
| **Déterminer un ordre** par la méthode différentielle ou à l'aide des temps de demi-réaction | §7, §10, méthodes 4 et 5, exercices 5 et 6 | ✅ | Erreur corrigée au §10 (vitesses initiales : \(n=1{,}98\), non 1,99) ; exercice 5 : calcul de \(n\) rendu cohérent avec les vitesses non arrondies. |
| **Confirmer un ordre par la méthode intégrale**, strictement limitée à un unique réactif ou à un cas qui s'y ramène (dégénérescence, proportions stœchiométriques) | §5, §6, §8, §10, §12, méthode 6, simulateur | ✅ (mais le simulateur retenait l'ordre de plus grand \(\lvert r\rvert\), contraire au cours) | Simulateur, mode « Méthode intégrale » refait : régressions pondérées, barres \(\pm2u\), bande des écarts normalisés, réglages du bruit et de la durée du suivi ; un ordre est compatible si presque tous les \(\lvert z\rvert\le2\), confirmé s'il est le seul. Exercice 11 : écarts normalisés des ordres rejetés chiffrés (28 et 147). |
| **Établir une loi de vitesse à partir du suivi temporel d'une grandeur physique** | §9, §13, méthode 8, exercices 7, 10, 11, 12 | ✅ | §9 renvoie au §13 pour le choix de la grandeur ; méthode 8 étendue (« concevoir un suivi physique ») ; tableaux d'exercices coupés pour le téléphone. |
| **Déterminer l'énergie d'activation** à partir de valeurs de la constante cinétique à différentes températures | §11, §12, méthode 9, exercices 8, 9, Concours PT | ✅ | Formules coupées (exercices 8, 9, Concours B1 et C1) ; erreur corrigée dans le Concours (\(\ln 92{,}9=4{,}532\)) ; cartes 16 (\(K^\circ\)) et 23 (définition par la loi d'Arrhenius) retouchées. |
| Formation expérimentale : **mettre en œuvre des suivis cinétiques**, suivi en continu, **conditions simplifiant la loi de vitesse**, **déterminer une énergie d'activation** | §3, §8, §13, méthodes 7 à 9, exercice 12 | 🔶 (pas de protocole : choix de la longueur d'onde, du thermostat, de l'excès, de la durée ; aucune mesure d'\(E_a\) en TP) | **§13 nouveau** « En travaux pratiques : réaliser un suivi cinétique » : méthodes chimiques et physiques, choix de la grandeur (absorbance, conductivité, pression), allure d'un spectre et choix de \(\lambda\), conditions d'un bon suivi (thermostat : \(\mathrm dk/k=E_a\,\mathrm dT/(RT^2)\), origine des dates, excès, durée et cadence, blanc), exemple « concevoir le suivi du fil rouge », mesure de \(E_a\) à concentrations égales, exemple d'horloge chimique (\(E_a=48\ \text{kJ·mol}^{-1}\) par régression) ; méthodes 7 et 9 complétées ; **exercice 12 nouveau** « Préparer un suivi cinétique au laboratoire » ; cartes 44 et 45. |
| Capacité numérique (annexe Python) : dérivée approchée, **méthode d'Euler**, régression linéaire | §12, méthode 10, exercice 11, Concours D1 | 🔶 (pas de méthode d'Euler) | §12 : quatrième programme (Euler sur A + B, comparé au pseudo-ordre 1, exécuté), exemple d'interprétation, régression pondérée `w=1/uy` dans les pièges numériques. Les six programmes du chapitre ont été exécutés : sorties conformes aux commentaires. |

**Hors programme signalé** : mécanismes, étape cinétiquement déterminante, pré-équilibre, catalyse restent dans
« Pour aller plus loin », méthode 11 et l'exercice 13 (les deux anciens exercices hors programme réunis en un seul,
parties A et B), titrés « hors programme en PTSI, pour aller plus loin » ; cartes 17, 18, 21 préfixées.

**Bilan après régénération** : toutes les capacités ✅.
