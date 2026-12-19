# Rapport — régénération 1A : matrices (Calcul matriciel), lot MA-1

Base : `17a3943`. Inventaire : `docs/programme-ptsi/mathematiques/matrices.md` (programme PTSI de mathématiques :
« Résolution de petits systèmes linéaires par la méthode du pivot » du premier semestre, section « Calcul matriciel
et systèmes linéaires » du premier semestre, partie A « Matrices et applications linéaires » du second semestre).
`CHAPTERS` n'a pas été modifié (pas de simulateur : `drawFn:null` gardé).

**Ajouts au cours (§1 à §11 gardés, numéros et titres gardés)**

- Bloc « AU PROGRAMME · PTSI » réécrit **semestre par semestre** : premier semestre (§1 à §6 et §12, petits
  systèmes compris), second semestre (§7 à §11), avec les capacités du programme abrégées et leurs § ; hors
  programme corrigé (voir plus bas).
- §1 : définition des combinaisons linéaires ; matrices élémentaires (remarque « base canonique » renvoyée au
  second semestre) ; produit : associativité, bilinéarité, neutre, \(E_{ij}E_{kl}=\delta_{j,k}E_{il}\), avec
  **démonstration** ; transposée d'un produit nommée et **démontrée**.
- §2 : diagonale nulle d'une antisymétrique ; formule « Parties symétrique et antisymétrique » ; **démonstration**
  (produit de triangulaires, strictement triangulaire nilpotente, unicité de la décomposition).
- §4 : opérations sur les colonnes, inverses des matrices d'opérations, **démonstration** par \(E_{ij}A\).
- §5 : encadré « L'algorithme du pivot, colonne par colonne » et **schéma interactif `mat-pivot`**.
- §6 : définition reprise (unicité, \(\mathrm{GL}_n(\mathbb K)\)) ; nouvel encadré **« Propriétés de
  \(\mathrm{GL}_n(\mathbb K)\) »** (propriétés de groupe vérifiées, définition générale hors programme, pas stable
  par somme) ; **démonstrations** (unicité de l'inverse, inverse d'un produit, d'une transposée ; CNS
  d'inversibilité d'une triangulaire, dans les deux sens) ; justification de la méthode « résoudre \(AX=Y\) ».
- §7 : repère **« Second semestre »** (frontière S1/S2 visible : §7 à §11 s'appuient sur Espaces vectoriels et
  Applications linéaires). §8 : point « Un seul rang » (lien entre les notions de rang) ; encadré « Retour sur les
  matrices triangulaires (§6) », tous deux demandés par le programme.
- **§12 · Interprétation géométrique des systèmes** (nouveau, premier semestre) : droites \(ax+by=c\) et
  vecteur directeur \((-b,a)\), plans et vecteur normal ; deux équations à deux inconnues selon \(ad-bc\)
  (démonstration) ; tableau des positions de trois plans selon le rang et la compatibilité (point, droite, plan,
  plans parallèles, « prisme ») ; exemple ; lien avec le rang. **Schémas interactifs `mat-droites` et `mat-plans`**.
- Méthodes : les 4 encadrés « Piège » dispersés fusionnés en un encadré final **« Pièges classiques »** (six
  pièges) ; méthode 10 : étape « traduire géométriquement » et exemple étendu.
- Exercices : **exercice 1 nouveau** (premiers calculs : produits, transposée, inverse, partie symétrique, \(T^n\)
  par récurrence et par le binôme ; il absorbe l'ancien exercice 7, dont la seconde moitié faisait doublon) ;
  **exercice 4 nouveau** (puissances par le binôme avec \(N\) nilpotente, inverse par une relation, matrice
  \(J\) « tout à 1 ») ; questions ajoutées : interprétation géométrique (exercices 2, 3, 8), produit des matrices
  d'opérations (exercice 5, Q2), matrice de rang 1 \(A=CL\), \(A^n=8^{n-1}A\) (exercice 6, Q4). Ordre revu pour
  une difficulté croissante (ancien 4 → 7, anciens 8 et 9 échangés), Concours PT en fin.
- Téléphone : environ trente formules coupées (`aligned`, `gathered`, phrase scindée) ; avertissements « formule
  qui défile » au téléphone passés de 46 à 14 (matrices \(3\times3\) larges, matrices augmentées avec flèches).
- Tous les calculs (cours, méthodes, exercices, cartes, schémas) refaits avec sympy ; aucun code Python affiché
  dans ce chapitre.

**Erreurs et défauts corrigés**

- Aucune erreur de calcul trouvée dans la base.
- Bloc programme : les matrices équivalentes étaient données comme « 2ᵉ année » ; aucun des deux programmes
  (PTSI, PT) ne les nomme : corrigé (ici et dans « Pour aller plus loin »).
- Notation : l'endomorphisme des exemples des §9-§10 (figure comprise) et du Concours s'appelait \(u\) alors que
  la base était \((u_1,u_2,u_3)\) : renommé \(f\). Exercice 7 (ancien 4) : second membre \(b\) confondu avec une
  coordonnée : \(B\).
- Exercice 7 : ligne de calcul du déterminant hors de la formule ; « le déterminant égal à 1 explique les
  coefficients entiers » (affirmation non justifiée) reformulé.
- Cartes : les cartes 1 à 30, écrites en Unicode, étaient mal découpées par la mise en forme automatique (carte 18 :
  \(\det(A^{-1})\) illisible) : réécrites en `\\( … \\)` ; carte 19 : nom « Rouché-Fontené » (hors programme)
  retiré, préfixe « Hors programme en PTSI (pour aller plus loin…) » ; carte 22 coupée (débordait au téléphone) ;
  carte 44 : rotation et homothétie (exemples du programme).

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 11 § + hors programme | 12 § + hors programme | §12 nouveau ; compléments aux §1, §2, §4 à §8 |
| Démonstrations dépliables | 6 (+ 2 applications) | 13 (+ 1 justification, 2 applications) | §1 (×2), §2, §4, §6 (×2), §12 |
| Schémas interactifs | 0 | 3 | `mat-pivot` (§5), `mat-droites`, `mat-plans` (§12) ; 4 figures fixes gardées |
| Méthodes | 10 | 10 | méthode 10 complétée ; « Pièges classiques » unique en fin |
| Exercices | 11 + Concours | 11 + Concours | + exercices 1 et 4 nouveaux ; anciens 1 et 7 réunis ; questions ajoutées aux exercices 2, 3, 5, 6, 8 |
| Cartes | 45 (dont 12 `cat`) | 50 (dont 18 `cat`) | 5 ajoutées en fin (binôme avec un nilpotent, \(\mathrm{GL}_n\), deux droites, trois plans, \(\mathcal L(E,F)\simeq\mathcal M_{n,p}\)) ; 31 retouchées sur place, sans déplacement (1 à 30, 44) ; `cat:'form'` ajouté aux cartes 8, 15, 16, 23 |

Conservation de la progression : `node tools/regen/migration.js base.html index.html mat` donne « mat : 45 → 50 ;
états conservés 45/45 » (chaque carte retouchée garde son état, par son rang).

**Schémas interactifs** (`chapitres/interactif/matrices.js`, « dépend : trace-maths » ; figures fixes de repli) :
`mat-pivot` (trois systèmes : solution unique, incompatible, infinité ; curseur « étape » : matrice augmentée,
opération, pivots entourés, système équivalent, conclusion) ; `mat-droites` (\(D_1 : x+2y=4\) fixe,
\(D_2 : ax+by=c\) réglable : pivot, \(ad-bc\), point commun ou parallélisme) ; `mat-plans` (trois plans en 3D,
rotation à la souris et au clavier, \(L_3\) réglable : un point, une droite, prisme, plans confondus deux à deux).
Contrôlés comme la suite `interactions` (montage, figure de repli masquée, réglage qui change la figure, rotation,
lettres ≥ 12 px et rien hors cadre au téléphone) sur ordinateur et à 390 px. **Pas de simulateur** : le chapitre
n'en avait pas et les trois schémas couvrent ce qu'un simulateur apporterait (pivot pas à pas, géométrie des
systèmes).

**Fiche de révision** : `fiches/src/matrices.html` (`data-annee="1"`, domaine « Algèbre »), **2 pages** en aperçu
(`node tools/fiches.js matrices --apercu`), pages relues (colonnes pleines, rien de coupé). `--site` n'a pas été
lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : seuls les messages des fiches (matrices absente de
`__FICHES` ; onglet « fiche » sans fiche pour les chapitres du lot) ; `check_js.py` : 0 bloc en erreur ;
`node --check chapitres/interactif/matrices.js` OK ; suite `site --chapitres=matrices` : 15 contrôles OK ; suite
`mobile --chapitres=matrices` : 16 contrôles OK ; `apercu-chapitre.js matrices` ordinateur et `--telephone` :
« ✓ aucun problème », aucune formule qui défile sur ordinateur, 14 au téléphone (lisibles par défilement du
cadre) ; captures des onglets et des 50 cartes relues.

**Points d'attention**

- Registre des fiches : à composer par le coordinateur avec `node tools/fiches.js --site`.
- Hors de ce chapitre : le bloc programme de `matrices2a` cite « matrices équivalentes (1ʳᵉ année) », alors que le
  programme de PTSI ne les nomme pas.
- Cartes 16, 18, 24, 25, 27 (déterminant, chapitre Déterminants) gardées, avec renvoi à ce chapitre.
- 50 cartes (au-delà de 45) : les 5 cartes ajoutées couvrent des notions du programme absentes du paquet
  (interprétation géométrique, \(\mathrm{GL}_n\), \(\dim\mathcal L(E,F)\), binôme avec un nilpotent).
- `docs/programme-ptsi/mathematiques/` est créé par ce lot : un `README.md` de ce dossier (liste des inventaires,
  comme en physique-chimie) reste à écrire à l'intégration.
