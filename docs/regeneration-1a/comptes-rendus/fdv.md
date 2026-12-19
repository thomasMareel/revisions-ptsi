# Rapport — régénération 1A : fdv (Fonctions de deux variables), lot MA-2

Base `c96ad74`. Inventaire : `docs/programme-ptsi/mathematiques/fdv.md`.

## Ajouts et corrections

- **Chapitre nouveau** : au départ, il n'y avait que des panneaux vides (« à écrire »), 3 cartes provisoires
  et un gabarit de simulateur. Il couvre la section « Fonctions de deux variables » du programme de
  PTSI, items a à d, tous ❌ → ✅.
- **Cours** : bloc « AU PROGRAMME · PTSI » (capacités exigibles, renvois aux §, hors-programme), puis :
  - §1 Norme, boules et ouverts de ℝ² ;
  - §2 Surface, lignes de niveau, continuité ;
  - §3 Dérivées partielles ;
  - §4 Classe \(\mathcal C^1\) et développement limité à l'ordre 1 ;
  - §5 Gradient ;
  - §6 Dérivée selon un vecteur ;
  - §7 Règle de la chaîne et lignes de niveau ;
  - §8 Dérivées partielles d'une composée ;
  - §9 Extremums et points critiques ;
  - « POUR ALLER PLUS LOIN · CE QUE LA 2ᵉ ANNÉE AJOUTE », qui regroupe le hors-programme : fermés et
    bornés, bornes atteintes, ordre 2 et Schwarz, hessienne, EDP, trois variables. Le chapitre `fpv` les
    traite bien tous, et le bloc renvoie à `#fpv/cours`.
  - Un fil rouge parcourt tout le cours : \(f(x, y) = x^2 e^y - 3xy\) en \((1, 0)\).
  - Notations : \(\mathcal C^1\), \(\nabla f(x_0, y_0)\), \(D_u f(A) = \nabla f(A)\cdot u\).
  - Toutes les démonstrations du programme sont données : boule ouverte, \(D_u f\) par le DL,
    \(\nabla f\) orthogonal aux lignes de niveau, condition nécessaire d'extremum.
  - Un schéma fixe (boules ouverte et fermée) et quatre schémas interactifs (`fdv-surface`, `fdv-coupes`,
    `fdv-direction`, `fdv-critiques`).
- **Méthodes 0 → 9**, plus « Pièges classiques » :
  - ouverts ;
  - dérivées partielles et classe \(\mathcal C^1\) ;
  - valeur approchée et plan tangent ;
  - dérivée selon un vecteur et plus forte pente ;
  - règle de la chaîne ;
  - changement de variables ;
  - tangente à \(f(x, y) = k\) ;
  - points critiques ;
  - nature d'un point critique par une étude directe.
- **Exercices 0 → 11**, tous inventés :
  - 1 boules et ouverts ;
  - 2 dérivées partielles et gradients ;
  - 3 approximation affine ;
  - 4 randonnée sur une colline ;
  - 5 température le long d'une ellipse ;
  - 6 polaires et fonctions radiales ;
  - 7 première EDP par \(g(u, v) = f(u + v, u - v)\) ;
  - 8 trois points critiques ;
  - 9 continue, avec dérivées partielles, mais pas \(\mathcal C^1\) ;
  - 10 chemin d'une goutte d'eau ;
  - Concours PT : la droite des moindres carrés vue comme le minimum de \(S(a, b)\), avec une descente
    de gradient en Python. Le code a été exécuté : sortie 0,9700 / 12,0600 pour \(\rho = 0{,}02\), et
    divergence pour \(\rho = 0{,}04\).
- **Tous les calculs vérifiés en Python** (cours, méthodes, exercices, Concours). En relecture, l'exercice 4
  a été corrigé : la direction est « nord-ouest », et non « ouest-nord-ouest », car (−5, 4) est à 141°.
- **Cartes 3 → 44** (`fdvCards`). Plusieurs formules sont coupées en plusieurs `\( … \)` pour passer à la
  ligne au téléphone, avec `\({} + …\)` pour garder l'espacement. Migration
  (`tools/regen/migration.js`) : états conservés 0/3. C'est attendu : le paquet provisoire n'avait
  jamais été publié avec un contenu.
- **`fpv`** : une phrase ajoutée dans l'intro, avec un renvoi vers `#fdv/cours`.

## Simulateur

Le gabarit est remplacé par `chapitres/interactif/fdv.js` (« dépend : trace-maths », `window.drawFdv`). Le
panneau `fdv-simu` est rempli, et `#fdv-canvas{ --h:600px; }` est ajouté dans la région SIMU.

Il s'appelle « Géométrie d'une fonction de deux variables » et propose 4 surfaces : fil rouge, bol, selle,
\(x e^{-x^2-y^2}\). Le point \((x_0, y_0)\) est réglable. Trois cas (`data-fdv-mode`) :

- **Coupes et dérivées partielles** : surface en 3D (on la tourne en la glissant) avec les deux coupes, et
  les graphes des fonctions partielles avec leurs tangentes de pente \(\partial f/\partial x\) et
  \(\partial f/\partial y\).
- **Plan tangent** : plan tangent en 3D, \(M = (x_0 + h, y_0 + k)\) à la distance \(\rho\) dans la direction
  \(\theta\), et graphe de \(|\text{erreur}|/\rho\), qui tend vers 0.
- **Dérivée selon un vecteur** : lignes de niveau, \(\nabla f\) et \(u_\theta\), puis graphe de
  \(\theta \mapsto D_u f = \nabla f\cdot u\) avec son maximum \(\|\nabla f\|\).

Une mise en page compacte est prévue pour le téléphone, où la toile mesure environ 405 px de haut. Les
captures ont été regardées à l'ordinateur et au téléphone, en clair et en sombre.

## Fiche

`fiches/src/fdv.html`, `data-annee="1"`, 2 pages. Contenu :
- bandeau : tableau objet / formule / lecture, sur 7 lignes ;
- §1 à §9 ;
- 4 méthodes ;
- rédaction type (§9, exemple 2) ;
- pièges.

Composée en essai seulement (pas de `--site`).

## Contrôles

- `node tools/chapitres.js` : OK.
- `validate.py` : seuls les messages du registre et de l'onglet des fiches.
- `check_js.py` → 0 bloc en erreur.
- `node --check chapitres/interactif/fdv.js` : OK.
- `apercu-chapitre.js fdv` et `--telephone` → ✓ aucun problème, aucune information.
- Fiche → ✓ (2 pages).
- Suites `site` et `mobile` (`--chapitres=fdv`) → TOUT EST OK.

## Points d'attention

- **README des inventaires** : `docs/programme-ptsi/mathematiques/README.md` est à mettre à jour (ligne
  `fdv`). Je n'avais pas le droit de modifier ce fichier.
- **Région SIMU** : la ligne `#fdv-canvas{ --h:600px; }` est placée après `#fpv-canvas`. Un conflit de
  fusion est possible avec un autre rédacteur du lot.
- **Notations** : `fdv` écrit \(\mathcal C^1\), alors que `fpv` (2ᵉ année) écrit \(C^1\). Le produit scalaire est
  noté par un point, \(\nabla f\cdot u\), comme le demande la consigne, alors que `fpv` utilise
  \(\langle\,,\rangle\).
- **Ordre dans `CHAP_GROUPS`** : inchangé. `fdv` vient après `series` / `series2a` et ferme l'Analyse de
  1ʳᵉ année, ce qui est cohérent avec le second semestre du programme.
- **Hors-programme** : les EDP, la hessienne et les fermés-bornés sont présentés comme vus en 2ᵉ année
  (programme de PT, section B). L'exercice 7 résout une EDP uniquement par le §8, et le dit.
