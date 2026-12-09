# Régénération 1A : `mcc` (Machine à courant continu)

Commit livré : `0e83c43` « régénération 1A : mcc » (base `2a4c891`), 4 fichiers : `chapitres/mcc.html`, `chapitres/interactif/mcc.js` (nouveau), `fiches/src/mcc.html` (nouveau), `index.html` (cartes, balisage du simulateur, `--h` de la toile). Inventaire détaillé : `inventaire.md`.

## Cours
- Bloc « AU PROGRAMME · PTSI » honnête : S1/S2 (chaîne de puissance, conversion, puissances et rendement, quadrants, schéma-blocs, réponse temporelle, identification) + physique 1.7.5 (moteur à entrefer plan) ; « vu en avance » S3 (actionneurs, pôles dominants, ondulations) et S4 (modèle électromécanique, commande en couple et en vitesse, saturation, couple thermique).
- Nouveau §11 « Asservir la vitesse » : boucle de vitesse (dynamo tachymétrique, correcteur P, hacheur, perturbation \(C_r\)), \(K_{BO}\), constante de temps en BF, écarts statiques de consigne et de perturbation, saturation, boucle de courant (commande en couple).
- Ajouts : §1 figure de la chaîne de puissance ; §2 tableau rails de Laplace ↔ MCC ; §4 tableau des trois freinages ; §10 la MCC parmi les actionneurs + couple thermique équivalent.
- Erreur corrigée : exercice de freinage par contre-courant (vitesse initiale incompatible avec la tension inversée). Toutes les valeurs numériques recalculées (RK4 pour les figures des §6 et §8, script d'Euler exécuté).

## Méthodes, exercices, cartes
- Méthodes : 10 → 10 (méthode 9 complétée : boucle de vitesse).
- Exercices : 12 → 12 (11 + concours ; exercices réordonnés par difficulté ; concours augmenté d'une partie E sur l'asservissement de vitesse).
- Cartes : 46 → 45 (3 doublons retirés, 1 question reformulée, 2 ajoutées en fin : rails ↔ MCC, boucle de vitesse ; 13 réponses harmonisées). Migration vérifiée avec le vrai `flashLoadState` : 43 cartes gardent leur progression, seules les 2 nouvelles partent de zéro.

## Simulateur
- Réécrit dans `chapitres/interactif/mcc.js` (drawFn `drawMcc` gardé), 4 modes : quadrants, rendement, démarrage (ordre 1/2), boucle de vitesse (§11). Couleurs du thème, libellés ≥ 12 px, gabarit téléphone.

## Affichage
- Formules en bloc longues coupées (`aligned`) pour 360-390 px, formules en ligne longues passées en bloc, 265 espaces insécables, libellés de quatre figures déplacés.
- Aperçu ordinateur et téléphone : « ✓ aucun problème », captures regardées (`apercu-final/`). Restent des tableaux et figures qui défilent dans leur cadre (information, voulu).

## Fiche
- `fiches/src/mcc.html` (`data-annee="1"`), 2 pages, composée avec `--apercu` (`fiche/mcc.pdf`, `fiche/mcc-1.png`, `fiche/mcc-2.png`).

## Vérifications
- `node tools/chapitres.js` : à jour ; `check_js.py` : 0 bloc en erreur ; `node --check chapitres/interactif/mcc.js` : OK.
- `validate.py` : seuls restent les messages de fiches (registre, à régénérer par l'intégrateur) et les drawFn `drawCvs`, `drawCap`, `drawRes` absents, déjà présents dans la base 2a4c891 (autres chapitres du lot).
- Suite `site --chapitres=mcc` : 14/15, seul échec = ces mêmes drawFn de la base. Suite `mobile --chapitres=mcc` : 16/16 OK.

## Points d'attention
- À la fusion : `node tools/fiches.js --site` pour le registre et le PDF de la fiche, puis `node tools/chapitres.js`.
- La notation \(\Omega_{c0}\) (amplitude de l'échelon de consigne) est définie au §11 ; à ne pas confondre avec \(\omega_{c0}\) (coupure à 0 dB), absente de ce chapitre.
