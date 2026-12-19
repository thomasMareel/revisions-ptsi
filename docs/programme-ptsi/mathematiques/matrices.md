### Inventaire du programme : « Calcul matriciel » (matrices)

Programme officiel PTSI 2021 de mathématiques (`/home/user/pdf-pt/prog/ptsi_maths.txt`) : trois parties.

- **Premier semestre**, section « Compléments de calcul algébrique et de trigonométrie », partie b) « Résolution de
  petits systèmes linéaires par la méthode du pivot » (lignes 409 à 413) : systèmes de deux ou trois équations à
  deux ou trois inconnues, **interprétation géométrique** (intersection de droites de \(\mathbb R^2\), de plans de
  \(\mathbb R^3\)), algorithme du pivot et notations \(L_i\leftrightarrow L_j\), \(L_i\leftarrow\lambda L_i\)
  (\(\lambda\neq0\)), \(L_i\leftarrow L_i+\lambda L_j\). Le chapitre `calculs` renvoie ici pour cette partie.
- **Premier semestre**, section « Calcul matriciel et systèmes linéaires » (lignes 928 à 986), parties a) à d), avec
  ses commentaires : initiation qui prépare l'algèbre linéaire du second semestre, « toute technicité est exclue »
  pour le pivot et le calcul d'inverse, structure de groupe de \(\mathrm{GL}_n(\mathbb K)\) vérifiée sans la
  définition axiomatique des groupes.
- **Second semestre**, section « Matrices et déterminants », partie A « Matrices et applications linéaires »
  (lignes 1520 à 1584), parties a) à d). La partie B (déterminants) relève du chapitre `det`.

Hors programme en PTSI (et en PT) : formules de Cramer, comatrice ; hors programme en PTSI, vu en PT : trace,
réduction ; matrices équivalentes : absentes des deux programmes (présentées par le chapitre `matrices2a`).

Régénération de la 1ʳᵉ année, lot MA-1, base `17a3943`. État de départ : 11 § (plus « Pour aller plus loin »),
6 démonstrations et 2 applications dépliables, 4 figures fixes, 10 méthodes (pièges dispersés en 4 encadrés),
11 exercices et un « Concours PT », 45 cartes, aucun simulateur ni schéma interactif.

Chapitres voisins (renvois, pas de doublon) : `calculs` (sommes, binôme numérique), `geometrie` (critère de
colinéarité, droites du plan), `geo3d` (plans, vecteur normal), `ev` et `applin` (bases, dimension, noyau, image,
théorème du rang : prérequis des §7 à §11), `det` (déterminant), `matrices2a` (2ᵉ année).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| **S1 · Petits systèmes** : système de 2 ou 3 équations à 2 ou 3 inconnues ; **interprétation géométrique** : intersection de droites de \(\mathbb R^2\), de plans de \(\mathbb R^3\) | §12 (nouveau), méthode 10, exercices 2, 3, 8 | ❌ | Nouveau §12 « Interprétation géométrique des systèmes » : droite \(ax+by=c\) et vecteur directeur \((-b,a)\), plan et vecteur normal ; cas \(2\times2\) par \(ad-bc\) (démonstration par la colinéarité et le pivot \(L_2\leftarrow aL_2-cL_1\)) ; tableau des positions de trois plans selon le rang et la compatibilité ; exemple « droite commune / prisme » ; lien avec le rang (S2). Schémas interactifs `mat-droites` (deux droites, curseurs \(a\), \(b\), \(c\)) et `mat-plans` (trois plans en 3D, pivot affiché, cas point / droite / prisme). Méthode 10 : étape et exemple géométriques. Exercices 2, 3, 8 : questions d'interprétation. Cartes 48, 49. |
| Algorithme du pivot et mise en évidence des opérations élémentaires ; notations \(L_i\leftrightarrow L_j\), \(L_i\leftarrow\lambda L_i\) (\(\lambda\neq0\)), \(L_i\leftarrow L_i+\lambda L_j\) | §5, §4, méthode 3, exercices 2, 5 | 🔶 (algorithme résumé en une phrase) | §5 : encadré « L'algorithme du pivot, colonne par colonne » (choix du pivot, élimination, remontée) ; schéma interactif `mat-pivot` (trois systèmes : solution unique, incompatible, infinité ; matrice augmentée étape par étape, pivots entourés, opération affichée). |
| **Opérations** : \(\mathcal M_{n,p}(\mathbb K)\), addition, multiplication par un scalaire, combinaisons linéaires | §1 | ✅ | Définition reformulée (combinaison linéaire \(\lambda A+\mu B\)). |
| Matrices élémentaires ; toute matrice est combinaison linéaire de matrices élémentaires | §1 | ✅ | Exemple chiffré ; remarque « base canonique » renvoyée au second semestre (chapitre Espaces vectoriels). |
| Produit matriciel ; **bilinéarité, associativité** ; \(AX\) combinaison linéaire des colonnes de \(A\) | §1, méthode 1, exercice 1 | 🔶 (bilinéarité et associativité citées sans preuve) | Énoncés complets (associativité, bilinéarité, \(I_n\) neutre, non-commutativité) ; démonstration de l'associativité (calcul de sommes). Exercice 1 nouveau (premiers calculs). |
| Produit d'une matrice élémentaire de \(\mathcal M_{n,p}\) par une de \(\mathcal M_{p,q}\) ; symbole de Kronecker | §1, §4 | 🔶 (formule sans justification) | Formule \(E_{ij}E_{kl}=\delta_{j,k}E_{il}\) démontrée ; réutilisée au §4 (« tout vient de \(E_{ij}A\) ») et dans l'exercice 4. |
| Transposée \(A^\top\) ; transposée d'une combinaison linéaire, d'un produit | §1 | 🔶 (\((AB)^\top=B^\top A^\top\) sans preuve) | Formule nommée « Transposée d'un produit » et démonstration ; exercice 1 (Q2). |
| Interprétation des opérations élémentaires sur les lignes **et sur les colonnes** en termes de produit matriciel | §4, exercice 5 | ✅ | Opérations sur les colonnes (produit à droite), inverses des matrices d'opérations, démonstration par \(E_{ij}A\) ; exercice 5, Q2 nouvelle (produit \(E=T_{21}(-2)P_{12}\) des deux premières opérations). |
| Écriture \(AX=B\), système homogène associé ; système compatible (\(B\) combinaison des colonnes) ; solutions \(X_0+Y\) ; pivot « sans technicité » | §5 | ✅ | Inchangé sur le fond (figure des colonnes gardée). |
| \(\mathcal M_n(\mathbb K)\) : non-commutativité si \(n\geq2\), **diviseurs de zéro, nilpotents** ; \(I_n\), matrices scalaires | §1, §2, §3 | ✅ | Pièges regroupés en fin de méthodes ; carte 46 (binôme avec un nilpotent). |
| Matrices symétriques, antisymétriques ; notations \(\mathcal S_n(\mathbb K)\), \(\mathcal A_n(\mathbb K)\) | §2, exercice 1 | 🔶 (décomposition donnée sur un exemple seulement) | Diagonale nulle d'une antisymétrique ; formule « Parties symétrique et antisymétrique » et démonstration (existence, unicité) ; exercice 1 (Q4). |
| Formule du binôme ; application au calcul de puissances | §3, méthode 2, exercices 1, 4, Concours | ✅ | Exercice 4 nouveau (\(2I_3+N\) nilpotente ; matrice \(J\) « tout à 1 », \(J^2=3J\)). |
| Produit de matrices diagonales, triangulaires supérieures, inférieures | §2 | 🔶 (sans justification) | Démonstration (produit de triangulaires, diagonale du produit, strictement triangulaire nilpotente). |
| Matrice inversible, inverse ; **groupe linéaire** \(\mathrm{GL}_n(\mathbb K)\) : propriétés de groupe vérifiées, définition axiomatique hors programme | §6 | 🔶 (\(\mathrm{GL}_n\) seulement nommé) | Nouvel encadré « Propriétés de \(\mathrm{GL}_n(\mathbb K)\) » : neutre, stabilité par produit et par passage à l'inverse, associativité, définition générale signalée hors programme, non-stabilité par somme ; démonstration (unicité de l'inverse, inverse d'un produit et d'une transposée). Carte 47. |
| Inverse d'une transposée ; inverse d'un produit | §6 | ✅ (formule sans preuve) | Démontrés dans l'encadré ci-dessus. |
| Les opérations élémentaires préservent l'inversibilité | §4 | ✅ | Inchangé (\(A\) inversible \(\iff R=QA\) inversible). |
| Calcul de l'inverse par opérations élémentaires ou par résolution de \(AX=Y\) (« toute technicité exclue ») | §6, méthode 4, exercices 5, 7 | ✅ | Justification dépliable de la méthode « \(AX=Y\) » (solution unique pour tout \(Y\) \(\Rightarrow\) \(AB=BA=I_n\)). |
| CNS d'inversibilité d'une matrice triangulaire ; inverse triangulaire ; cas des matrices diagonales | §6, §8 | 🔶 (énoncé sans preuve) | Démonstration dépliable (les deux sens, indice \(k\) minimal) ; exemple d'inverse triangulaire gardé. |
| **S2 · Matrice d'un vecteur, d'une famille, d'une application linéaire dans un couple de bases, d'un endomorphisme** ; exemples : rotation du plan, homothétie | §7 | ✅ | Repère « second semestre » en tête du §7 (frontière S1/S2) ; carte 44 retouchée (rotation et homothétie). |
| Isomorphisme \(\mathcal L(E,F)\simeq\mathcal M_{n,p}(\mathbb K)\) ; dimension de \(\mathcal L(E,F)\) ; matrice d'une combinaison linéaire | §7 | ✅ | Carte 50 nouvelle. |
| Coordonnées de l'image d'un vecteur ; matrice d'une composée ; matrices inversibles et isomorphismes, matrice de la réciproque | §7 | ✅ | Formules coupées pour le téléphone. |
| Application canoniquement associée (\(\mathcal M_{n,1}(\mathbb K)\) identifié à \(\mathbb K^n\)) ; noyau, image, rang d'une matrice (colonnes → image, lignes → équations du noyau) | §8, méthode 6, exercice 6 | ✅ | Formule coupée ; exercice 6, Q4 nouvelle (rang 1 : \(A=CL\), \(A^2=8A\)). |
| Inversibilité \(\iff\ker A=\{0\}\iff\) colonnes génératrices \(\iff\operatorname{rg}A=n\) ; **retour sur la condition d'inversibilité d'une matrice triangulaire** ; **lien entre les diverses notions de rang** | §8 | 🔶 (ni le retour sur les triangulaires ni le lien entre les rangs) | Encadré « Retour sur les matrices triangulaires (§6) » (colonnes liées dans \(\operatorname{Vect}(e_1,\ldots,e_{k-1})\)) ; premier point « Un seul rang » (colonnes, application associée, toute application représentée, pivots, lignes). |
| Inversible à gauche ou à droite \(\Rightarrow\) inversible | §8 | ✅ | Inchangé. |
| Opérations élémentaires : colonnes → image, lignes → noyau, rang conservé ; calcul du rang ; invariance du rang par transposition (admise) | §8, méthode 6 | ✅ | Inchangé. |
| Matrice de passage, inversibilité et inverse ; effet d'un changement de base sur un vecteur, une application linéaire, un endomorphisme ; recherche d'une base où la matrice est simple | §9, méthode 7, exercices 9, 10 | ✅ | Notation : l'endomorphisme des exemples et du Concours renommé \(f\) quand la base est \((u_1,u_2,u_3)\) (conflit avec \(u\)). |
| Matrices semblables ; exemples de recherche d'une matrice simple semblable | §10, méthodes 8, 9, exercice 11, Concours | ✅ | Formule de \(A^n\) coupée. |
| Système homogène : noyau, rang, dimension de l'espace des solutions ; \(AX=B\) compatible \(\iff B\in\operatorname{Im}A\) ; système de Cramer | §11, méthode 10, exercice 8 | ✅ | Carte 19 : formules de Cramer annoncées « Hors programme en PTSI (pour aller plus loin) » ; le nom « Rouché-Fontené » retiré. |
| (Hors programme) trace, matrices équivalentes, formules de Cramer, comatrice, réduction | « Pour aller plus loin » | ✅ (signalé) | Bloc programme corrigé : les matrices équivalentes ne sont nommées par **aucun** des deux programmes (le cours les présentait comme « 2ᵉ année »). |

Écarts relevés hors de ce chapitre : le bloc programme de `matrices2a` cite « matrices équivalentes (1ʳᵉ année) »,
alors que le programme de PTSI ne les nomme pas (à revoir lors de sa propre révision).
