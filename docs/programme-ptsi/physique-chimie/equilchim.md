### Inventaire du programme : « Équilibres chimiques » (equilchim)

Programme officiel PTSI 2021 de physique-chimie, thème 4 « Constitution et transformations de la matière (1) »,
partie 4.1.1 « Description d'un système et de son évolution vers un état final » (`/home/user/pdf-pt/prog/ptsi.txt`,
lignes 1077 à 1129), avec son commentaire : appuyer les applications « sur des transformations chimiques
rencontrées dans la vie courante, au laboratoire, en milieu industriel ou dans le monde du vivant ». S'y ajoutent,
côté expérimental, « Mesures de grandeurs en chimie » (mesurer un pH, une conductivité, une absorbance ; étalonner
une chaîne de mesure, lignes 422 à 435) et la capacité numérique de la partie 4.1.1.

Régénération de la 1ʳᵉ année, lot PC-5, base `c216f8e`. État de départ : bloc « AU PROGRAMME », 11 § plus « Pour
aller plus loin · température, pression et anciennes notations », 11 méthodes (dont une hors programme, sans
« Pièges classiques »), 15 exercices (EXO 01 à 11, « Concours PT », puis EXO 12 à 14 hors programme), 45 cartes,
pas de simulateur (panneau `eq-simu` vide, `drawEq` à écrire), schémas interactifs `eq-sens` (§7) et `eq-tau` (§9).

Chapitres voisins (renvois, pas de doublon) : `cinetique` (vitesse de réaction, loi de Beer-Lambert §9),
`acidobase` (constante d'acidité, pH), `precipitation` (produit de solubilité), `oxred` (constantes des
réactions d'oxydoréduction), `pynum` (dichotomie, §2), `incertitudes` (incertitude-type d'une moyenne, §2),
`thermochimie` (2ᵉ année : enthalpie libre, Van 't Hoff).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible
(ou l'inverse).

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| **Recenser les espèces physico-chimiques** présentes dans un système | §1, méthode 1, EXO 01 | ✅ | Formules coupées pour le téléphone. |
| **Décrire la composition** d'un système (concentration, fraction molaire, pression partielle) | §1, §5, méthode 1, EXO 01 | ✅ | Formule de \(P_i\) en `aligned` ; formules en ligne scindées. |
| **Identifier le caractère extensif ou intensif** d'une variable | §2, EXO 01 | ✅ | Rien à ajouter. |
| **Écrire l'équation de la réaction** qui modélise une transformation | §3, méthode 2, EXO 02 | ✅ | Équation ⟺ en `aligned` pour le téléphone. |
| **Déterminer une constante d'équilibre** | §6 (« Déterminer une constante d'équilibre »), §12, méthode 5, EXO 05, EXO 10 | 🔶 (combinaison d'équations et une mesure de pression ; aucune mesure de laboratoire réelle) | **§12 nouveau** « En travaux pratiques : mesurer une constante d'équilibre » : grandeurs mesurables (pression, pH, conductivité, absorbance), lois de Kohlrausch et de Beer-Lambert, méthode en 4 étapes, exemple chiffré de l'acide éthanoïque par conductimétrie (cinq solutions, \(K_a = (1{,}58 \pm 0{,}01)\times10^{-5}\), incertitude-type de la moyenne), code Python exécuté, spectrophotométrie, erreurs classiques ; méthode 5 (étape « Par une mesure ») et EXO 10 (Q4 conductimétrique) enrichis ; carte 39 retouchée. |
| **Décrire qualitativement et quantitativement** un système dans l'état initial ou un état d'avancement quelconque | §4, méthode 3, EXO 02 | ✅ | Formule de l'avancement isolée ; cartes 12, 18, 19 retouchées (\(\tau = \xi_f/\xi_{\max}\), unité de \(\xi\)) ; simulateur, cas « Gaz à l'eau » (quantités initiales et finales). |
| **Exprimer l'activité** (solutions très diluées, mélanges de gaz parfaits, référence à l'état standard) | §5, méthode 4, EXO 03 | ✅ | Carte 26 réécrite en formules composées (activité d'un soluté). |
| **Exprimer le quotient réactionnel** | §6, §8 (« Pression totale, volume fixé, gaz inerte »), méthode 4, EXO 03 | 🔶 (quotient d'un mélange gazeux en fonction de la pression totale non dégagé) | §8 : formule nommée « Quotient de réaction d'un mélange gazeux » \(Q_r = \prod n_i^{\nu_i}\,(P/(n_{\text{gaz}}P^\circ))^{\Delta\nu_g}\), cas du volume fixé et de \(\Delta\nu_g = 0\) ; carte 5 réécrite. |
| **Prévoir le sens de l'évolution spontanée** | §7, §8, méthode 6, EXO 06, schéma `eq-sens`, simulateur | 🔶 (perturbations : effet de la pression et d'un gaz inerte absent du cours, cartes 4 et 5 classant à tort l'effet de la pression en « vu en 2ᵉ année ») | §8 : compression (facteur \((P'/P)^{\Delta\nu_g}\), sens qui diminue le nombre de molécules de gaz), gaz inerte à volume fixé (aucun effet) ou à pression fixée (dilution), exemple chiffré N₂O₄ dans l'argon (\(\alpha\) : 0,190 → 0,251 à 1 bar maintenu ; flacon rigide : 1,0 → 1,8 bar, \(\alpha\) inchangé) ; méthode 6 : étape « Après une perturbation » et compression de N₂O₄ ; cartes 4 (Le Chatelier : hors de tout programme, et pas toujours vrai), 5 et 6 corrigées ; simulateur, cas « Gaz à l'eau » (sens direct ou indirect) et « Pression et gaz inerte ». |
| **Identifier un état d'équilibre chimique** | §8, §10, carte 38 | ✅ | Rien à ajouter. |
| **Déterminer la composition dans l'état final**, en distinguant équilibre et transformation totale | §8, §9, §10, méthodes 7 à 9, EXO 04, 07 à 11, Concours PT, simulateur | ✅ | Formules scindées ; nouvel exemple du dioxygène dissous dans un lac (§8, monde du vivant : 8,7 mg·L⁻¹) ; carte 13 (doublon de la carte 28) réécrite sur le four à chaux ; simulateur, cas « Rupture d'équilibre » (n₀ = 10,0 mmol : rupture, 0,089 bar ; 50,0 mmol : équilibre, 22,4 mmol). |
| **Capacité numérique** : déterminer l'état final à l'aide d'un langage de programmation | §11, méthode 10, EXO 11 | ✅ | Programmes Python extraits et réexécutés (sorties conformes) ; phrase sur le cas « Dichotomie » du simulateur (largeur \((b_0 - a_0)/2^n\), 30 étapes pour \(10^{-9}\)). |
| Contextes d'appui : **vie courante, laboratoire, industrie, monde du vivant** (commentaire du programme) | AU PROGRAMME, §8, §10, §12, EXO 09, 11, Concours PT | 🔶 (industrie et laboratoire présents, vie courante et vivant presque absents) | Paragraphe des contextes dans le bloc « AU PROGRAMME » (eau gazeuse, air d'une salle, dioxygène d'un lac, acide éthanoïque, four à chaux, gaz à l'eau, ammoniac) ; exemple du dioxygène dissous (truite : au moins 6 mg·L⁻¹ environ). |
| **Mesurer un pH, une conductivité, une absorbance** ; étalonner une chaîne de mesure (formation expérimentale) | §12 | ❌ | §12 (voir plus haut) ; puce « Formation expérimentale » dans le bloc « AU PROGRAMME ». |

**Hors programme signalé** : Van 't Hoff, \(\Delta_r G^\circ\), optimisation d'un procédé (« vu en 2ᵉ année ») et
« principe de Le Chatelier », \(K_c\), \(K_p\) (« hors de tout programme ») restent regroupés dans « Pour aller plus
loin » ; méthode 11 et EXO 12 à 14 titrés comme hors programme, désormais placés avant le « Concours PT », qui
termine la liste. Cartes 3, 6, 7, 10, 17, 21, 22, 24 préfixées.

**Bilan après régénération** : toutes les capacités ✅.
