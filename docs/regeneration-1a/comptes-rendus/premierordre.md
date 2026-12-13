# Rapport — régénération 1A : premierordre (Circuit linéaire du premier ordre), lot PC-1

Base `ac82ea7`, livraison `2a6acb4`. Compte rendu reconstitué après coup (l'original, rangé hors du dépôt,
a été perdu au changement de conteneur du 2026-12-13) à partir du rapport du rédacteur et de l'historique
git. Inventaire : `docs/programme-ptsi/physique-chimie/premierordre.md`.

## Ajouts et corrections

- **Programme** (partie 1.3 « Circuit linéaire du premier ordre ») : bloc « AU PROGRAMME · PTSI » revu,
  capacités expérimentales et numériques (méthode d'Euler) rattachées aux §.
- **Cours** : §1 à §9 gardés ; **erreur corrigée au §4** (durée calculée : τ ln 6 = 18,5 s) ; nouveau
  **§10 « Réponse à un signal créneau »** (période longue ou courte devant τ, lien avec le filtrage).
- **Méthodes** 10, **exercices** 12 dont un Concours PT : relus, complétés sur place.
- **Cartes** 25 → 42 (17 ajoutées en fin de paquet) ; réponses 2 et 7 retouchées sur place. Migration
  contrôlée : 25/25 états conservés.

## Simulateur

`chapitres/interactif/premierordre.js` revu (`#po-canvas{ --h:520px; }`) : 4 → **5 cas** (`data-po-mode`)
« Circuit RC », « Bobine : établissement et rupture », « Réponse à un créneau », « Deux mailles »,
« Méthode d'Euler » (nouveau) ; erreur du cas de la bobine corrigée.

## Fiche

`fiches/src/premierordre.html`, `data-annee="1"`, 2 pages.

## Contrôles

`chapitres.js`, `validate.py`, `check_js.py`, `node --check`, `apercu-chapitre.js` (ordinateur et
téléphone), suites `site` et `mobile` sur le chapitre : sans anomalie au moment de la livraison.
