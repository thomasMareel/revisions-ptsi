### Inventaire du programme : « Polynômes » (polynomes)

Source : programme de mathématiques PTSI 2021, second semestre, section « Polynômes » (parties a à f),
avec son bandeau : exploiter les polynômes pour les équations algébriques et les fonctions numériques ;
décomposition en éléments simples « uniquement dans des situations simples », comme outil de calcul
(intégration, dérivation, sommes). Programme de PT (2ᵉ année) : seul le polynôme caractéristique y figure
(chapitre « Réduction ») ; polynômes d'endomorphisme, PGCD, Bézout, Gauss, interpolation de Lagrange et
fonctions symétriques élémentaires sont hors programme dans les deux années.

Chapitre inventorié au commit de base `17a3943` (lot MA-1 de la régénération) : bloc « AU PROGRAMME ·
PTSI », §1 à §11, « Pour aller plus loin · hors programme », 10 méthodes, 12 exercices dont un « Concours
PT », 40 cartes (`polCards`), aucun simulateur ni schéma interactif. Le contenu existant était juste
(calculs revérifiés avec sympy) et couvrait déjà presque tout le programme ; les manques portaient sur
l'algorithme de division (pas de programmation), l'exploitation pour les fonctions numériques (bandeau),
et quelques règles de calcul (divisibilité, multiplicités d'un produit).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.
État noté « avant → après » la régénération.

| Capacité exigible (texte du programme, abrégé fidèlement) | § du cours | État | Ce qui a été fait |
|---|---|---|---|
| **a)** Ensemble \(\mathbb K[X]\) (construction hors programme) ; combinaison linéaire et produit, formule du binôme | §1 | ✅ → ✅ | Rappel \(\mathbb R[X] \subset \mathbb C[X]\) (sert aux §9-§10) ; formule des coefficients d'un produit mise sur deux lignes (débordait). |
| **a)** Degré, coefficient dominant, polynôme unitaire ; \(\mathbb K_n[X]\) | §2 | ✅ → ✅ | Carte ajoutée sur \(\mathbb K_n[X]\) (stable par combinaison linéaire, pas par produit). |
| **a)** Degré d'une somme, d'un produit ; le produit de deux polynômes non nuls est non nul | §2 | ✅ → ✅ | Carte 2 réécrite : « produit non nul » au lieu de « intègre » (mot hors programme). |
| **a)** Composition | §1, §2 | 🔶 → ✅ | Démonstration de \(\deg(P \circ Q) = \deg P \cdot \deg Q\) (coefficient \(a_nb^n\)) ajoutée au §2. |
| **b)** Divisibilité, diviseurs, multiples | §3 | 🔶 → ✅ | Définition corrigée (constantes non nulles, polynôme nul) ; nouvel encadré « Règles de calcul » (combinaison, transitivité, polynômes associés, associé unitaire) avec démonstration. |
| **b)** Théorème de la division euclidienne | §3 | ✅ → ✅ | « Huit étapes » corrigé en « neuf » dans l'exemple de \(X^n\) ; carte 4 complétée (définition par \(A = BQ\)). |
| **b)** Algorithme de la division euclidienne | §3, méthode 3, exercice 01 | 🔶 → ✅ | Schéma interactif `pol-division` (potence pas à pas, 4 exemples, figure fixe de repli) ; fonction Python `division(A, B)` exécutée et testée sur deux exemples. |
| **c)** Fonction polynomiale ; racine (ou zéro), caractérisation par la divisibilité ; lien avec les équations algébriques (« Nombres complexes ») | §4 | 🔶 → ✅ | Paragraphe sur la résolution d'une équation algébrique par factorisations successives (renvoi complexes §7). |
| **c)** Méthode de Horner pour l'évaluation | §4, méthode 5, exercice 02 | ✅ → ✅ | Exercice Horner + Python remonté en 2ᵉ position ; carte 29 raccourcie (débordait sur téléphone). |
| **c)** Nombre de racines d'un polynôme non nul majoré par le degré ; détermination par la fonction polynomiale | §5, méthode 7 | ✅ → ✅ | Carte 8 corrigée (« au plus \(n\) », même avec multiplicité ; exactement \(n\) dans \(\mathbb C\)). |
| **c)** Multiplicité d'une racine ; polynôme scindé | §6, §8 | 🔶 → ✅ | Encadré « Compter avec multiplicité » (produit, \(\prod (X-a_i)^{m_i} \mid P\), \(\sum m_i \le \deg P\)) avec démonstration ; encadré « Signe au voisinage d'une racine » ; schéma interactif `pol-multiplicite` (réglage de \(k\), \(m\), dérivée et racine de Rolle) ; exercice 03 complété (racine double imposée). |
| **c)** Somme et produit des racines d'un polynôme scindé (fonctions symétriques élémentaires hors programme) | §6, méthode 9 | ✅ → ✅ | Mention explicite du hors-programme dans le bloc AU PROGRAMME ; l'ancien exercice 11 (relations de Viète complètes) remplacé par un exercice au programme ; cartes 13-14 reformulées sans « Viète » et en notations du cours. |
| **d)** Dérivée formelle ; lien avec la dérivée de la fonction polynomiale (\(\mathbb K = \mathbb R\)) ; combinaison linéaire, produit, Leibniz | §7 | ✅ → ✅ | Carte ajoutée sur la dérivée formelle et son degré. |
| **d)** Formule de Taylor polynomiale ; caractérisation de la multiplicité par les dérivées successives | §8, méthode 6 | ✅ → ✅ | Formule de Taylor mise sur deux lignes (débordait). |
| **e)** Théorème de d'Alembert-Gauss (démonstration hors programme) | §9 | ✅ → ✅ | — |
| **e)** Irréductibles de \(\mathbb C[X]\), décomposition ; factorisation de \(X^n - 1\) dans \(\mathbb C[X]\) | §9, exercice 10 | ✅ → ✅ | Exemple étendu aux racines \(n\)-ièmes d'un complexe (\(X^3 + 8\)). |
| **e)** Irréductibles de \(\mathbb R[X]\), décomposition ; deux racines conjuguées d'un polynôme réel ont même multiplicité | §10, méthode 8, exercice 06 | ✅ → ✅ | Factorisation réelle générale de \(X^{2p+1} - 1\) et \(X^{2p} - 1\) (vérifiée pour \(n = 2\) à 9) ; encadré corrigé (degrés 1 et 3 ont toujours une racine réelle, contre-exemple \(X^4 + 1\)) ; carte ajoutée sur la décomposition dans \(\mathbb R[X]\). |
| **f)** Décomposition en éléments simples sur \(\mathbb C\) et \(\mathbb R\) à pôles simples (démonstration hors programme) ; forme fournie si racine multiple ou facteur irréductible de degré 2 | §11, méthode 10, exercices 07, 09, 11 | ✅ → ✅ | Exemple « de \(\mathbb C\) à \(\mathbb R\) » (regroupement de pôles conjugués pour \(1/(X^3 - 1)\)) ; questions des cartes 17-18 sans sigle « DES » ni « résidu ». |
| **f)** Application au calcul de primitives, de dérivées \(k\)-ièmes | §11, exercices 09, 11 | ✅ → ✅ | Formule de la dérivée \(n\)-ième valable aussi pour un pôle complexe ; nouvel usage : dérivées \(n\)-ièmes de \(1/(1+x^2)\) par les pôles \(\pm i\) ; renvoi aux primitives de \(\frac{bx+c}{x^2+px+q}\) (« Primitives », §7-§8). |
| **Bandeau** Exploiter les polynômes pour les fonctions numériques | §12 (nouveau), §6, méthode 7, exercice 08, Concours C5 | ❌ → ✅ | Nouveau §12 « Polynômes réels et fonctions numériques » : degré impair (TVI), Rolle (\(P\) scindé ⇒ \(P'\) scindé, racines entrelacées, avec démonstration), signe ; exemple \(X^3 - 3X + 1\) localisé par dichotomie ; nouvel exercice 08 (\(X^3 + pX + q\)) ; question C5 du Concours (racines de \(T_n'\)) ; carte Rolle. |
| Hors programme signalé comme tel | « Pour aller plus loin » | ✅ → ✅ | Renvoi corrigé vers « Calculs algébriques » §9 (PGCD) ; carte 40 (Lagrange) préfixée « Hors programme (pour aller plus loin) ». |
