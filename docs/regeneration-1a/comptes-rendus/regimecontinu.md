# Rapport — régénération 1A : regimecontinu (Lois de l'électrocinétique — régime continu), lot PC-1

Base `ac82ea7`, livraison `f54f24e`. Compte rendu reconstitué après coup (l'original, rangé hors du dépôt,
a été perdu au changement de conteneur du 2026-12-13) à partir du rapport du rédacteur et de l'historique
git. Inventaire : `docs/programme-ptsi/physique-chimie/regimecontinu.md`.

## Ajouts et corrections

- **Programme** (partie 1.2 « Signaux électriques dans l'ARQS ») : bloc « AU PROGRAMME · PTSI » revu ;
  modèles de Norton, théorème de Millman et superposition signalés **non exigibles** sur place (outils
  commodes, jamais demandés seuls).
- **Cours** : §1 à §10 gardés (titres inchangés) ; §6 complété (condensateur et bobine en régime continu :
  circuit ouvert, fil) ; nouveau **§11 « Mesures électriques en travaux pratiques »** (calibre, nombre de
  points et résolution, intensité mesurée à l'oscilloscope, mesure d'une résistance, résistance d'entrée,
  masses et perturbations).
- **Méthodes** 10 (méthode 9 réécrite : « Mesurer avec un appareil réel et évaluer sa perturbation ») ;
  **exercices** 12 dont un Concours PT (« Pont diviseur, puis condensateur et bobine en régime permanent » ;
  « Générateur réel — modèle de Thévenin », Norton retiré de l'énoncé).
- **Cartes** 29 → 45 (16 ajoutées en fin de paquet) ; réponses retouchées sur place (même rang, question
  inchangée) : 6, 7, 8, 10, 11, 12, 18, 19, 23. Migration contrôlée : 29/29 états conservés.

## Simulateur

Nouveau `drawRco` (`chapitres/interactif/regimecontinu.js`, `#rco-canvas{ --h:560px; }`) : 3 cas
(`data-rco-mode`) « Deux sources : lois de Kirchhoff », « Pont diviseur chargé », « Mesurer une
résistance » ; schéma du circuit en haut, puissances ou graphe en bas ; badge et mesures renseignés.

## Fiche

`fiches/src/regimecontinu.html`, `data-annee="1"`, 2 pages.

## Contrôles

`chapitres.js`, `validate.py`, `check_js.py`, `node --check`, `apercu-chapitre.js` (ordinateur et
téléphone), suites `site` et `mobile` sur le chapitre : sans anomalie au moment de la livraison.
