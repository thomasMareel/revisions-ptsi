### Inventaire du programme : « Fonctions de deux variables » (fdv)

Source : programme de mathématiques PTSI 2021, section « F Fonctions de deux variables » (a) Ouverts de
\(\mathbb R^2\), fonctions continues ; b) Dérivées partielles ; c) Dérivées partielles et composées ;
d) Extremums), avec son bandeau : point de vue « essentiellement pratique », toute extension théorique
hors programme, contenu entièrement repris en 2ᵉ année. Le programme de PT (« Fonctions de plusieurs
variables », chapitre `fpv`) ne sert qu'à signaler ce qui est vu en 2ᵉ année. Voisins : `contderiv`
(dérivabilité, accroissements finis), `geometrie` et `geo3d` (produit scalaire, vecteur normal),
`incertitudes` (variations relatives), `energie` et `estat` (gradient en physique).

Inventaire fait le 2026-12-19 (lot MA-2, base `c96ad74`) sur un chapitre **nouveau** : avant, seuls
l'onglet et un paquet provisoire de 3 cartes existaient (aucun cours, aucune méthode, aucun exercice, pas
de simulateur). Après : bloc « AU PROGRAMME · PTSI », §1 à §9, « Pour aller plus loin · ce que la
2ᵉ année ajoute », 9 méthodes et « Pièges classiques », 11 exercices dont un « Concours PT », 44 cartes
(`fdvCards`), simulateur `drawFdv` (3 cas), 4 schémas interactifs, fiche `data-annee="1"`.

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé fidèlement) | § du chapitre | État | Ce qui a été fait |
|---|---|---|---|
| **a** Boules de \(\mathbb R^2\) muni de la norme euclidienne canonique | §1 ; méthode 1 ; exercice 1 | ❌ → ✅ | norme, distance, encadrement \(\max(\lvert x\rvert, \lvert y\rvert) \le \lVert (x, y)\rVert \le \lvert x\rvert + \lvert y\rvert\), boules ouverte et fermée, figure |
| **a** Ouverts | §1 ; méthode 1 ; exercice 1 | ❌ → ✅ | définition, exemples avec rayon explicite (demi-plan, plan privé d'un point, triangle), démonstration « une boule ouverte est un ouvert », contre-exemples ; fermés et bornés signalés « vus en 2ᵉ année » |
| **a** Continuité d'une fonction définie sur un ouvert de \(\mathbb R^2\), à valeurs dans \(\mathbb R\) ; étude de la continuité pas un objectif | §2 ; exercice 9 (Q1) | ❌ → ✅ | définition \(\varepsilon\)-\(\eta\), opérations admises, critère du chemin, fonction « croix » ; présentée comme outil du calcul différentiel, sans étude pour elle-même |
| **a** Représentation graphique par une surface | §2 ; schéma `fdv-surface` ; simulateur | ❌ → ✅ | surface, coupes, lignes de niveau (plan, bol, selle, cône) ; schéma 3D à faire tourner avec plan \(z = k\) |
| **b** Dérivées partielles en un point ; notations \(\frac{\partial f}{\partial x}(x_0, y_0)\), \(\frac{\partial f}{\partial y}(x_0, y_0)\) | §3 ; méthode 2 ; exercices 2, 3 ; schéma `fdv-coupes` ; simulateur (cas « Coupes ») | ❌ → ✅ | définition par les fonctions partielles, lecture géométrique (pentes des coupes), fil rouge \(x^2e^y - 3xy\), gaz parfait |
| **b** L'existence des dérivées partielles n'entraîne pas la continuité | §3 ; exercice 9 ; carte | ❌ → ✅ | fonction « croix » ; exercice 9 : continue, dérivées partielles, pas \(\mathcal C^1\) |
| **b** Fonction de classe \(\mathcal C^1\) sur un ouvert, définie par la continuité des dérivées partielles ; différentiabilité hors programme | §4 ; méthode 2 | ❌ → ✅ | définition, opérations, exemple du cône ; différentiabilité citée seulement en « Pour aller plus loin » comme hors programme (en PT aussi) |
| **b** Développement limité à l'ordre 1 d'une fonction \(\mathcal C^1\) (démonstration hors programme) ; approximation linéaire de l'accroissement | §4 ; méthode 3 ; exercices 3, 4 | ❌ → ✅ | énoncé, idée de la démonstration dans un encadré « hors programme », conséquence \(\mathcal C^1\) ⇒ continue, valeurs approchées chiffrées (erreur / distance), variations relatives \(\frac{\Delta P}{P} \approx \frac{\Delta T}{T} - \frac{\Delta V}{V}\) |
| **b** Plan tangent \(z - z_0 = \frac{\partial f}{\partial x}(x_0, y_0)(x - x_0) + \frac{\partial f}{\partial y}(x_0, y_0)(y - y_0)\) | §4 ; méthode 3 ; exercice 3 ; simulateur (cas « Plan tangent ») | ❌ → ✅ | définition, vecteur normal, exemple du fil rouge ; simulateur : erreur / \(\rho\) qui tend vers 0 |
| **b** Gradient d'une fonction \(\mathcal C^1\), notation \(\nabla f(x_0, y_0)\) ; développement limité avec le gradient ; direction de plus forte croissance | §5 ; méthode 4 ; exercices 4, 10 ; Concours PT (partie D) | ❌ → ✅ | définition, \(\overrightarrow{\operatorname{grad}}\) des physiciens, plus forte croissance justifiée par \(\lVert\nabla f\rVert\cos\alpha\), \(\nabla r\), force conservative, descente de gradient (Concours) |
| **c** Dérivée selon un vecteur ; expression \(\nabla f(x_0, y_0) \cdot u\) | §6 ; méthode 4 ; exercices 4, 9 ; schéma `fdv-direction` ; simulateur (cas « Dérivée selon un vecteur ») | ❌ → ✅ | définition, démonstration de \(D_u f = \nabla f \cdot u\) pour \(f\) de classe \(\mathcal C^1\), lecture \(\lVert\nabla f\rVert\cos\alpha\), \(u\) unitaire pour parler de pente ; contre-exemple non \(\mathcal C^1\) (exercice 9) ; la notation \(D_u f\) est dite non imposée |
| **c** Règle de la chaîne ; interprétation le long d'un arc \(\gamma\) ; \((f \circ \gamma)'(t) = \nabla f(\gamma(t)) \cdot \gamma'(t)\) | §7 ; méthode 5 ; exercices 5, 10 | ❌ → ✅ | énoncé, idée de la démonstration, exemple vérifié par calcul direct, dérivée selon un vecteur retrouvée |
| **c** Le gradient est orthogonal aux lignes de niveau | §7 ; méthode 7 ; exercices 3, 4, 5, 10 | ❌ → ✅ | démonstration, tangente à une ligne de niveau (vecteur normal \(\nabla f\)), lignes de champ et équipotentielles |
| **c** Dérivées partielles de \((u, v) \mapsto f(\varphi(u, v), \psi(u, v))\) | §8 ; méthode 6 ; exercices 6, 7 | ❌ → ✅ | énoncé, coordonnées polaires vérifiées sur \(x^2 - y^2\), fonctions radiales, première équation aux dérivées partielles (exercice 7, signalée « étudiée en 2ᵉ année ») |
| **d** Maximum, minimum, local ou global, sur une partie de \(\mathbb R^2\) | §9 ; méthode 9 ; exercices 4, 5, 8 | ❌ → ✅ | définitions ; extremums sur un arc (exercice 5) |
| **d** Point critique ; tout extremum local d'une fonction \(\mathcal C^1\) sur un ouvert est un point critique ; exemples d'étude de points critiques | §9 ; méthodes 8, 9 ; exercices 4, 8 ; Concours PT ; schéma `fdv-critiques` | ❌ → ✅ | démonstration par les fonctions partielles, réciproque fausse (col), rôle de l'ouvert ; études par le signe de \(f(A + (h, k)) - f(A)\) (somme de carrés, deux directions) ; moindres carrés (Concours PT) ; hessienne et \(rt - s^2\) en « Pour aller plus loin » (2ᵉ année) |
| Hors programme : différentiabilité, démonstration du DL, fermés et bornés, bornes atteintes, dérivées d'ordre 2, fonctions de trois variables | « Pour aller plus loin » ; encadrés « hors programme » | ✅ | regroupés en fin de cours et signalés « vus en 2ᵉ année » (renvoi `#fpv/cours`) ; jamais présentés comme exigibles |
