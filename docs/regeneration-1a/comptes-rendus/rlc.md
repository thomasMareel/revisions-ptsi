# Rapport — régénération 1A : rlc (Circuit RLC série), lot PC-1

Base `ac82ea7`, livraison `9bc6644`. Compte rendu reconstitué après coup (l'original, rangé hors du dépôt,
a été perdu au changement de conteneur du 2026-12-13) à partir du rapport du rédacteur et de l'historique
git. Inventaire : `docs/programme-ptsi/physique-chimie/rlc.md`.

## Ajouts et corrections

- **Programme** (partie 1.4 « Oscillateurs libres et forcés ») : bloc « AU PROGRAMME · PTSI » revu.
- **Cours** : §1 à §10 gardés ; nouveaux **§11 « Portrait de phase »** (non cité par le programme de
  physique-chimie, présenté comme outil de lecture des régimes) et **§12 « Autres circuits du deuxième
  ordre »** (circuits à deux mailles, mise en équation).
- **Méthodes** 10, **exercices** 12 dont un Concours PT : relus, complétés sur place.
- **Cartes** 41 → 45 (4 ajoutées en fin de paquet) ; question 8 et réponses 3, 4, 16, 21, 25, 26, 30
  retouchées sur place. Migration contrôlée : 41/41 états conservés.

## Simulateur

Simulateur refait dans `chapitres/interactif/rlc.js` (`#rlc-canvas{ --h:600px; }`), 4 cas
(`data-rlc-mode`) : « Régime libre », « Réponse à un échelon », « Portrait de phase », « Régime forcé ».
L'ancien code d'`index.html` (`drawSim`, `getParams`, `drawLibre`, `drawEchelon`, `drawForced`) a été
retiré : plus aucune référence. Le test clavier de la suite `interactions` (flèche → sur les onglets de
`rlc`) attendait l'onglet Méthodes juste après Cours : il calcule désormais l'onglet suivant (l'onglet
Fiche s'est intercalé), sans rien affaiblir.

## Fiche

`fiches/src/rlc.html`, `data-annee="1"`, 2 pages.

## Contrôles

`chapitres.js`, `validate.py`, `check_js.py`, `node --check`, `apercu-chapitre.js` (ordinateur et
téléphone), suites `site` et `mobile` sur le chapitre : sans anomalie au moment de la livraison.
