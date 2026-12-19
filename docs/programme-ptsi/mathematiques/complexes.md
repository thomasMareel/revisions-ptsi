### Inventaire du programme : « Nombres complexes » (complexes)

Source : programme de mathématiques PTSI 2021, section « Nombres complexes » (premier semestre),
sous-parties a) à h), avec leurs commentaires. Chapitres voisins qui traitent une partie des
notions : « Fonctions réelles — généralités » (`fonctions`, §8 et §9 : cercle trigonométrique, formules
d'addition et de duplication), « Calculs algébriques et arithmétique » (`calculs`, §3 et §5 : sommes,
binôme), « Polynômes » (`polynomes` : d'Alembert-Gauss, relations coefficients-racines), « Géométrie du
plan » (`geometrie`, §10 : produit scalaire et produit mixte par \(\overline z z'\)) ; on y renvoie.

État de départ (commit `17a3943`) : bloc « AU PROGRAMME · PTSI », §1 à §10, « Pour aller plus loin · hors
programme » (similitudes, construction de \(\mathbb C\)), 10 méthodes, 12 exercices dont un « Concours PT »,
56 cartes (`cpxCards`), simulateur `drawCplx` dans `index.html` (plan d'Argand : opérations et racines).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État | Ce qui a été fait |
|---|---|---|---|
| **a)** Parties réelle et imaginaire ; opérations | §1 (définition, unicité, inverse par le conjugué) ; méthode 1 ; exercice 01 | ✅ | Carte 2 retouchée ; exemple du §1 recoupé (\((1+i)^5\) contrôlé par \((1+i)^2 = 2i\)) ; formules coupées pour le téléphone. |
| **a)** Construction de \(\mathbb C\) hors programme | « Pour aller plus loin » | ✅ signalé | Rien à changer. |
| **a)** Brève extension à \(\mathbb C\) de \(\sum x^k\), de \(a^n - b^n\), du binôme | §1 (encadré « Brève extension ») ; exercice 10 Q3 | ✅ | Carte 57 ajoutée (formules de sommes valables dans \(\mathbb C\)) ; exercice 10 complété par \(\sum \binom nk \cos(k\theta)\) (binôme et angle moitié). |
| **a)** Point et vecteur associés, affixe ; plan complexe (repère orthonormé direct) | §1 (« Le plan complexe », figure) | ✅ | Carte 36 retouchée (\(\overrightarrow{AB}\), longueur). |
| **b)** Conjugaison, compatibilité avec les opérations ; image du conjugué | §2 (propriétés, figure) | ✅ | Carte 3 retouchée (rendu). |
| **b)** Module ; \(\lvert z\rvert^2 = z\overline z\), module d'un produit, d'un quotient | §2 ; méthode 1 | ✅ | Carte 6 retouchée (rendu de \(\lvert z/z'\rvert\)). |
| **b)** Interprétation de \(\lvert z - z_0\rvert\), cercles et disques | §2 (« Distance, cercles et disques », médiatrice) ; méthode 10 ; exercice 11 | ✅ | Cartes 9 et 10 retouchées (distance ; cercle, disques fermé et ouvert). |
| **b)** Inégalité triangulaire, cas d'égalité | §2 (démonstration, cas d'égalité \(z = \lambda z'\), \(\lambda \ge 0\)) ; exercice 07 Q4 | ✅ | Exemple du §2 complété (majoration et minoration d'un module, bornes atteintes) ; exercice 07 complété (encadrement \(2 \le \lvert 1 + z\rvert + \lvert 1 - z\rvert \le 2\sqrt2\) sur \(\mathbb U\)). |
| **c)** Cercle trigonométrique identifié à \(\mathbb U\) ; définition de \(e^{it}\) | §3 (définition, figure) | ✅ | Carte 58 ajoutée (\(\mathbb U\) et ses propriétés). |
| **c)** Exponentielle d'une somme | §3 (démonstration par les formules d'addition) | ✅ | Formules coupées pour le téléphone. |
| **c)** Formules d'Euler | §3 ; méthode 4 | ✅ | — |
| **c)** Angle moitié : factorisation de \(1 \pm e^{it}\), de \(e^{ip} \pm e^{iq}\) ; savoir retrouver \(\cos p \pm \cos q\), \(\sin p \pm \sin q\) | §5 (démonstration, figure du losange, factorisations retrouvées) ; méthode 3 ; exercices 07, 10 | ✅ | Cartes 32, 33, 34, 46 retouchées ; démonstration du §5 corrigée (cas \(p = 0\), \(q = t\) : la mention « en échangeant les rôles » était fausse, remplacée par la parité du cosinus et l'imparité du sinus). |
| **c)** Linéarisation ; calcul de \(\sum \cos(kt)\), \(\sum \sin(kt)\) | §6 (exemple \(\sin^4 t\), sommes, figure) ; méthodes 4, 6 ; exercices 04, 10 ; Concours PT | ✅ | Carte 59 ajoutée (\(\sum \sin(kt)\)) ; cas « Sommes » du simulateur (ligne brisée de \(e^{ikt}\), cercle porteur, résultante). |
| **c)** Formule de Moivre ; savoir retrouver \(\cos(nt)\), \(\sin(nt)\) en fonction de \(\cos t\), \(\sin t\) | §3 (énoncé), §6 (triplication, \(\cos 4t\)) ; méthode 5 ; exercice 06 | ✅ | — |
| **d)** Forme trigonométrique \(r e^{i\theta}\) (\(r \gt 0\)) ; arguments ; arguments d'un produit, d'un quotient | §4 (détermination par le quadrant, exemples) ; méthode 2 ; exercices 01, 08 | ✅ | Cartes 14, 15, 16 retouchées ; cas « Opérations » du simulateur (module, argument, forme trigonométrique, contrôle \(r\cos\theta\), \(r\sin\theta\)). |
| **d)** Transformation de \(a\cos t + b\sin t\) en \(A\cos(t - \varphi)\) | §4 (démonstration par une partie réelle) ; méthode 7 | ✅ | Carte 35 retouchée. |
| **e)** Factorisation de \(P(z)\) par \(z - a\) si \(a\) est racine | §7 (encadré « Factorisation par \(z - a\) ») | ✅ | — |
| **e)** Second degré dans \(\mathbb C\) ; racines carrées d'un complexe donné sous forme algébrique | §7 (méthode \(x^2 - y^2\), \(x^2 + y^2\), \(2xy\) ; forme canonique) ; méthode 8 ; exercice 02 | ✅ | Cartes 18, 21 retouchées. |
| **e)** Somme et produit des racines | §7 ; exercices 02, 08 Q3 | ✅ | — |
| **f)** Racines \(n\)-ièmes de l'unité, notation \(\mathbb U_n\) ; représentation géométrique | §8 (polygone régulier, somme nulle, \(j\)) ; exercice 03 | ✅ | Cartes 22, 23, 24, 25 retouchées ; cas « Racines » du simulateur (polygone, badge \(\mathbb U_n\)). |
| **f)** Racines \(n\)-ièmes d'un complexe non nul sous forme trigonométrique | §8 ; méthode 9 ; exercice 08 | ✅ | Cas « Racines » du simulateur : \(Z = R e^{i\Theta}\) déplaçable, racines sur le cercle de rayon \(R^{1/n}\). |
| **g)** \(e^z = e^{\operatorname{Re} z} e^{i\operatorname{Im} z}\), notations ; module et arguments de \(e^z\) ; exponentielle d'une somme | §9 ; méthode 9 ; exercice 09 | ✅ | Carte 17 retouchée (\(e^{z+z'}\)) ; encadré « Hors programme en PTSI (vu en 2ᵉ année) » : \(e^z\) comme somme d'une série, renvoi à « Séries entières ». |
| **g)** \(e^z = e^{z'} \iff z - z' \in 2i\pi\mathbb Z\) | §9 (démonstration) ; exercice 09 | ✅ | — |
| **h)** Module et arguments de \(\frac{c - a}{b - a}\) ; alignement, orthogonalité | §10 (figure, exemples) ; méthode 10 ; exercices 05, 11 | ✅ | Cartes 37, 38 retouchées ; cas « Quotient » du simulateur (points déplaçables, préréglages alignés, rectangle, isocèle, équilatéral). |
| **h)** \(z \mapsto az\), \(z \mapsto z + b\) : translations, homothéties, rotations ; conjugaison | §10 (liste, rotation de centre \(\Omega\), figure) ; exercice 05 | ✅ | Cartes 39, 40 retouchées ; cas « Transformations » du simulateur (translation, homothétie, rotation, \(z \mapsto az\), rotation de centre \(\Omega\), conjugaison). |
| **h)** Étude générale des similitudes hors programme | « Pour aller plus loin » ; exercice 05 (rotation et homothétie de même centre, sans la théorie des similitudes) ; carte 42 « Hors programme en PTSI (pour aller plus loin) » | ✅ signalé | Rien à changer. |

Écarts relevés : aucune capacité absente. Une erreur de rédaction (démonstration du §5) a été corrigée ;
les « pièges » des méthodes, dispersés en trois encadrés, sont regroupés en un seul encadré « Pièges
classiques » à la fin des méthodes.
