# Rapport — régénération 1A : contderiv (Continuité et dérivabilité), lot MA-1

Base `17a3943`. Inventaire : `docs/programme-ptsi/mathematiques/contderiv.md`.

## Ajouts et corrections

- **Programme** (section « Fonctions d'une variable réelle : limites et continuité, dérivabilité ») :
  le chapitre couvrait déjà presque tout. Bloc « AU PROGRAMME · PTSI » complété (dérivabilité sur un
  intervalle, activités non exigibles : dichotomie, Euler, vitesse de convergence et Newton ; §13 ;
  simulateur ; hors-programme absent aussi du programme de PT).
- **Cours** : §1 à §12 gardés.
  - §4 : énoncé « image d'un intervalle » précisé (pour \(f\) continue strictement monotone, bornes de
    \(f(I)\) = limites aux bornes de \(I\), une borne de \(I\) appartient à \(I\) si et seulement si la
    borne correspondante appartient à \(f(I)\)) et démonstration ajoutée (TVI, caractérisation des
    intervalles, limite monotone).
  - §6 : définition de « dérivable sur \(I\) » et de la fonction dérivée.
  - §9 : exemple « suivre la tangente : la méthode de Newton » sur \(x^3 + x - 1\) (itérés et erreurs
    calculés, comparaison avec les 20 étapes de la dichotomie), présenté comme non exigible.
  - §12 : renvoi à la 2ᵉ année (« Fonctions vectorielles »).
  - **§13 nouveau** « Les grands théorèmes et leurs hypothèses » : tableau (TVI, bornes atteintes,
    bijection continue, extremum local, Rolle, égalité et inégalité des accroissements finis, monotonie,
    limite de la dérivée) avec un contre-exemple par hypothèse manquante, et une rédaction modèle.
  - Neuf formules longues (§7, §9, §11, §12, hors programme, exercice 9) coupées en `aligned` /
    `gathered` : plus aucune ne défile à l'ordinateur.
- **Erreur corrigée** : exercice 4, Q2, affirmait que \(g'(x) = -\sin x - 1\) s'annule en \(\pi/2\)
  (\(g'(\pi/2) = -2\)) ; corrigé : \(g' \le -1 \lt 0\). Concours PT, A3 : « change de courbure » remplacé
  par « traverse sa tangente (point d'inflexion, vocabulaire hors programme en PTSI) ».
- Tous les calculs du chapitre (cours, méthodes, exercices) revérifiés en Python : aucune autre erreur.
- **Méthodes** 10 → 10 (relues). **Exercices** 12 → 12 : l'exercice 4 gagne une Q4 (bornes atteintes :
  minoration d'une fonction continue strictement positive sur un segment, contre-exemple sur \(]0, 1]\)).
- **Cartes** 41 → 49 : 8 ajoutées en fin de paquet pour des notions du programme sans carte
  (développement à l'ordre 1, condition nécessaire d'extremum, réciproque d'une bijection continue,
  image d'un segment, suite contractante, nombre d'étapes de la dichotomie, opérations sur les
  \(\mathcal C^k\), fonctions complexes). Réponses retouchées sur place (questions inchangées) : 1
  (« pour tout \(x \in I\) »), 11 et 12 (hypothèses des accroissements finis, forme lipschitzienne),
  13 (intervalle), 14 et 20 (réécrites en `\( … \)` : elles débordaient au téléphone). Migration
  (`tools/regen/migration.js`) : 41/41 états conservés.

## Simulateur

Nouveau, `chapitres/interactif/contderiv.js` (« dépend : trace-maths », `window.drawCd`), panneau
`cd-simu` rempli, `#cd-canvas{ --h:560px; }` dans la région SIMU. « Les grands théorèmes sur un
graphe », 3 cas (`data-cd-mode`) :
- **Valeurs intermédiaires** (s'ouvre sur \(x^3 + x = 1\), exemple du §4) : courbe, droite \(y = \gamma\),
  encadrements \([a_n, b_n]\) de la dichotomie, longueur \((b - a)/2^n\), étapes pour \(10^{-6}\), solutions
  exactes ; contre-exemples : \(\gamma\) hors de \([f(a), f(b)]\), trois racines (\(x^5 - 3x + 1\)),
  partie entière (discontinue).
- **Rolle et accroissements finis** (s'ouvre sur \(x^3 - 3x\) sur \([-1{,}6 ; 2]\), figure du §8) : corde,
  tangentes parallèles aux points \(c\) trouvés numériquement, graphe de \(f'\) et encadrement
  \(m(b - a) \le f(b) - f(a) \le M(b - a)\) ; contre-exemple \(|x|\) ; \(\sqrt x\) (dérivée non bornée).
- **Dérivabilité en un point** (s'ouvre sur \(|x|\) en 0, §6) : loupe orthonormée de largeur \(4h\), cordes
  vers \(a \pm h\), taux et dérivée en fonction de \(t\) ; \(\sqrt x\), \(x\sin(1/x)\), \(x^2\sin(1/x)\),
  \(x|x|\), raccord \(\mathcal C^1\) en 1 (§10), \(e^{-1/x}\) (Concours PT, valeurs trop petites pour un
  flottant données par leur logarithme).
Notations du cours (\(\gamma\), \(p\), \(m\), \(M\), \(\tau_a\)), couleurs du thème, libellés ≥ 12 px ;
captures regardées à l'ordinateur et au téléphone, en clair (suite `site` : clair et sombre).

## Fiche

`fiches/src/contderiv.html`, `data-annee="1"`, 2 pages (bandeau : tableau des théorèmes et de leurs
hypothèses ; §1 à §12, méthodes, rédaction type, pièges). Composée en essai seulement (pas de `--site`).

## Contrôles

`node tools/chapitres.js` ; `validate.py` (seuls les messages du registre des fiches) ; `check_js.py` →
0 bloc en erreur ; `node --check chapitres/interactif/contderiv.js` ; `apercu-chapitre.js contderiv` et
`--telephone` → ✓ aucun problème ; fiche → ✓ (2 pages) ; migration des cartes : 41 → 49, états
conservés 41/41 ; suites `site` et `mobile` (`--chapitres=contderiv`) → TOUT EST OK.

## Points d'attention

- Ligne `#cd-canvas{ --h:560px; }` ajoutée après `#ed2-canvas` dans la région SIMU : conflit de fusion
  possible avec les autres rédacteurs du lot MA-1 (ligne voisine).
- Newton présenté comme exemple non exigible (le programme dit « on pourra présenter ») ; les cartes de
  convexité, continuité uniforme et Heine restent, préfixées « Hors programme (pour aller plus loin) ».
