# Rapport — régénération 1A, chapitre `precision` (préfixe `prec`)

Base `7a4c5a5` · commit livré `bd28dfc` « régénération 1A : precision » (4 fichiers : `index.html`,
`chapitres/precision.html`, `chapitres/interactif/precision.js`, `fiches/src/precision.html`).
Inventaire programme ↔ chapitre : `inventaire.md` (même dossier).

## Ajouts et corrections

- **Cours** (les 8 § gardés avec leurs numéros et leurs titres) :
  - bloc AU PROGRAMME · PTSI réécrit ;
  - §1 : tableau des critères du cahier des charges (C1) ;
  - §2 : définition du gain K = lim p^α H_BO(p) et de son unité ;
  - §3 : écart ε(p) avec consigne et perturbation, et règle générale selon la position des intégrateurs
    (aucun intégrateur, intégrateurs en aval seulement, au moins un en amont) ;
  - §4 : définition de la bande passante à −3 dB de la boucle fermée ;
  - formules longues coupées pour le téléphone.
- **Erreurs trouvées** : aucune erreur de calcul (tous les calculs ont été vérifiés). Restaient des notations
  anciennes (K₀, K_v, ε₀) dans les exercices 01-02 et dans quatre cartes. Les cartes PI n'avaient pas le
  préfixe « Hors programme en PTSI (vu en 2ᵉ année) ».
- **Méthodes 9 → 10** : nouvelle méthode 10 « Confronter le modèle à un essai » (B3).
- **Exercices 12 → 12** :
  - l'ancien exercice 03 (PI) est retiré : il copiait l'exemple du §5 et faisait doublon avec l'exercice 10 ;
  - nouvel exercice 03 « relevé d'essai et modèle » (B3, figure SVG) ;
  - exercices 01-02 réécrits ;
  - renumérotation.
- **Cartes 40 → 45** :
  - réponses retouchées sur place (une seule face par carte) : cartes 1, 2, 3, 4, 6, 7, 9, 14, 17, 18, 21, 22 ;
  - 5 cartes ajoutées à la fin ;
  - aucune progression perdue.

## Simulateur `drawPrec` (fait)

Code dans `chapitres/interactif/precision.js` ; balisage du panneau `prec-simu` ; hauteur de la toile fixée
par `#prec-canvas{ --h:560px; }`.

- **Réglages** : 4 classes de FTBO tirées du cours (classe 0 du convoyeur, classe 1, classe 2 avec zéro,
  classe 2 sans zéro), gain K sur une échelle log, consigne (échelon, rampe, parabole), perturbation
  D₀ = 0,5 placée avant ou après l'intégrateur, constante de temps négligée de 0,02 s (en option).
- **Mode « réponse temporelle »** : e(t) et s(t), puis ε(t) avec la valeur prévue par le TVF ; t5 % et D₁
  sont mesurés sur la courbe ; une loupe montre l'écart permanent.
- **Mode « compromis »** : écart, D₁ et t5 % en fonction de K ; zones où chaque critère est respecté ;
  gains admissibles ; limite de stabilité.
- **Mode « tableau des écarts »** (ajouté à l'intégration, la suite `interactions` exigeant 3 cas) : ε(t)
  pour les classes 0, 1, 2 (lignes) et l'échelon, la rampe, la parabole (colonnes), au même gain K, avec
  l'écart permanent prévu par le TVF dans chaque case (tableau du §2 en courbes).
- **Vérifié contre le cours** :
  - K = 19 : εs = 0,050, D₁ = 26,5 %, t5 = 0,27 s, Mφ = 44° ;
  - K = 7,7 : D₁ = 10 % ;
  - classe 1, K = 10 : εv = 0,1 ;
  - limites de stabilité : 40, 60 et 120.

## Fiche

`fiches/src/precision.html` (`data-annee="1"`) : composée en essai, 2 pages, colonnes équilibrées.

## Contrôles

- `validate.py` :
  - sur ce chapitre, seulement les messages du registre des fiches (attendus) ;
  - erreurs `drawFn` de `bode`, `stabilite` et `sequentiel` : déjà présentes dans la base, autres chapitres.
- `check_js.py` : 0 bloc en erreur ; `node --check` du fichier `precision.js` : OK.
- `chapitres.js --verifier` : OK (avant livraison).
- `apercu-chapitre` : ✓ sur ordinateur et ✓ au téléphone.
- Suite `site --chapitres=precision` :
  - tout est vert pour ce chapitre (simulateur peint en clair et en sombre, aucune erreur JS) ;
  - seul échec : « drawFn déclarés et existants », sur les mêmes trois chapitres.
- Suite `mobile --chapitres=precision` : TOUT EST OK (16 contrôles, 0 débordement).

## Points d'attention

- Le calcul de stabilité (Routh) et l'exponentielle de matrice sont copiés de `correcteurs.js` : du code en
  double, qu'un module partagé pourrait regrouper.
- Défilements restants au téléphone (simples informations) : deux figures du cours et le tableau des
  correcteurs du §5.
- L'intégrateur doit régénérer le manifeste des chapitres, `recherche.json` et le registre des fiches
  (`node tools/chapitres.js`, `node tools/fiches.js --site`).
