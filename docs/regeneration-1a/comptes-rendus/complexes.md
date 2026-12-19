# Rapport — régénération 1A : complexes (Nombres complexes), lot MA-1

Base `17a3943`. Inventaire : `docs/programme-ptsi/mathematiques/complexes.md` (toutes les capacités de la
section « Nombres complexes » du programme de PTSI sont couvertes ; similitudes et construction de
\(\mathbb C\) signalées hors programme).

## Ajouts et corrections

- **Programme** : bloc « AU PROGRAMME · PTSI » gardé ; l'introduction présente le simulateur, le
  paragraphe hors programme ajoute « vu en 2ᵉ année : \(e^z\) comme somme d'une série ».
- **Cours** : §1 à §10 gardés (numéros et titres), aucune section nouvelle (rien ne manquait).
  - §2 : exemple complété (majorer et minorer un module par l'inégalité triangulaire, bornes atteintes).
  - §5 : **erreur corrigée** dans la démonstration (cas \(p = 0\), \(q = t\) : « en échangeant les
    rôles » ne donnait pas \(1 - e^{it}\) ; remplacé par la parité du cosinus et l'imparité du sinus).
  - §9 : encadré « Hors programme en PTSI (vu en 2ᵉ année) » : \(e^z = \sum z^n/n!\), renvoi au chapitre
    « Séries entières » (§9).
  - Affichage : une cinquantaine de formules longues coupées (`aligned`, `gathered`) ou scindées en
    plusieurs formules en ligne ; plus aucune formule ne défile, ni sur ordinateur ni sur téléphone
    (cours, méthodes, exercices).
- **Méthodes** : 10 → 10. Les trois encadrés de pièges (après les méthodes 2 et 8, et à la fin) sont
  regroupés en un seul encadré final « Pièges classiques » (9 pièges) ; exemples éclair recoupés.
- **Exercices** : 12 → 12, remis en ordre de difficulté : l'ancien exercice 05 (sommes trigonométriques,
  ★★★) devient le 10, les anciens 06 à 10 deviennent 05 à 09 (aucun renvoi par numéro dans le site).
  Ajouts : exercice 07 Q4 (\(2 \le |1 + z| + |1 - z| \le 2\sqrt2\) sur \(\mathbb U\), cas d'égalité,
  lecture dans le triangle \(AMB\)) ; exercice 10 Q3 (\(\sum \binom nk \cos(k\theta) = 2^n\cos^n\frac\theta2
  \cos\frac{n\theta}2\) et son pendant en sinus, contrôle numérique) ; exercice 01 Q4 réécrite (arguments
  modulo \(2\pi\), contrôles). Concours PT inchangé sur le fond (formules coupées).
- Tous les calculs du cours, des méthodes, des exercices et des cartes vérifiés (sympy et numérique) ; à
  part la démonstration du §5, aucune erreur trouvée.

## Cartes

56 → 59. Ajoutées en fin de paquet : 57 (formules de sommes valables dans \(\mathbb C\)), 58
(\(\mathbb U\) et ses propriétés), 59 (\(\sum \sin(kt)\)). Retouchées sur place (rendu en `\( … \)`,
précisions, débordements au téléphone) : 2, 3, 6, 9, 10, 14, 15, 16, 17, 18, 21, 22, 23, 24, 25, 32, 33,
34, 35, 36, 37, 38, 39, 40, 42, 46, 56. `tools/regen/migration.js` : « états conservés 56/56 » (questions
et réponses retouchées toutes deux : 10, 18, 21, 22, 35 à 40, appariées à elles-mêmes).

## Simulateur

Refait dans `chapitres/interactif/complexes.js` (en-tête « dépend : trace-maths », `window.drawCplx`,
même nom que l'ancien), 5 cas (`data-cpx-mode`) :
- **Opérations** : \(z_1\), \(z_2\) déplaçables ; somme (parallélogramme), produit et quotient (arcs
  d'argument), conjugué, carré, inverse ; cas « \(z_1\) seul » : module, argument, forme trigonométrique et
  contrôle \(r\cos\theta\), \(r\sin\theta\) ; division par 0 signalée.
- **Racines** : \(Z = R e^{i\Theta}\) déplaçable, ses \(n\) racines sur le cercle de rayon \(R^{1/n}\)
  (polygone régulier), badge \(\mathbb U_n\) quand \(Z = 1\) ; réglage par défaut : racines cubiques de
  \(8i\) (exemple du cours).
- **Transformations** : translation, homothétie, rotation, \(z \mapsto az\), rotation de centre
  \(\Omega\), conjugaison, appliquées à une figure déplaçable ; écriture complexe, nature, points fixes.
- **Quotient** : \(A\), \(B\), \(C\) déplaçables, \(Z = \frac{c - a}{b - a}\), \(|Z| = AC/AB\),
  \(\arg Z\) ; préréglages (alignés, rectangle, rectangle isocèle, équilatéral) et badges correspondants.
- **Sommes** : ligne brisée des \(e^{ikt}\), cercle porteur, résultante \(S\) comparée à la formule
  du §6.

Ancien code retiré d'`index.html` (bloc « NOMBRES COMPLEXES — PLAN D'ARGAND » : `render`, `drawCplx`) ;
panneau `cpx-simu` réécrit (chaque réglage a son `<label for>`) ; région SIMU : la ligne
`#cc-canvas, #cpx-canvas{ --h:480px; }` est scindée en `#cc-canvas{ --h:480px; }` et
`#cpx-canvas{ --h:540px; }`. Vérifié sur ordinateur et téléphone, cas par cas et option par option :
toile peinte, badge renseigné, 5 mesures remplies, aucune erreur JavaScript.

## Fiche

`fiches/src/complexes.html`, `data-annee="1"`, domaine « Algèbre », 2 pages : bandeau des écritures et
des règles de calcul (module et argument d'un produit, d'un quotient, d'une puissance), puis §1 à §10 et
pièges classiques. Composée en aperçu seulement (`--apercu`) : le registre `__FICHES` reste à régénérer.

## Contrôles

`node tools/chapitres.js` ; `validate.py` (seuls messages : fiches, registre non régénéré) ;
`check_js.py` (20 blocs, 0 en erreur) ; `node --check chapitres/interactif/complexes.js` ;
`apercu-chapitre.js complexes` et `--telephone` : ✓ aucun problème, captures regardées ; suites `site`
et `mobile` avec `--chapitres=complexes` : tout est OK ; migration des cartes : 56/56.

## Points d'attention (hors de mes fichiers)

- Le gestionnaire `resize` du grand script appelle encore `drawCplx` s'il existe : sans danger (amorce, qui
  ne charge rien tant que l'onglet n'est pas ouvert), laissé tel quel.
- `docs/interface.md` › liste des hauteurs de toiles des simulateurs à la demande : y ajouter
  `#cpx-canvas`.
- Suite `interactions` non lancée (consigne de charge) : le contrat des simulateurs (≥ 3 boutons
  `data-cpx-mode`, toile peinte, badge, au plus une mesure vide) a été vérifié par un script à part.
