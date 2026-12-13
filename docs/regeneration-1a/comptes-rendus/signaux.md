# Rapport — régénération 1A : signaux (Signaux périodiques et spectres), lot PC-1

Base `ac82ea7`, livraison `ebc75fe`. Compte rendu reconstitué après coup (l'original, rangé hors du dépôt,
a été perdu au changement de conteneur du 2026-12-13) à partir du rapport du rédacteur et de l'historique
git. Inventaire : `docs/programme-ptsi/physique-chimie/signaux.md`.

## Ajouts et corrections

- **Programme** (signal périodique, spectre, capacités expérimentales et numériques) : bloc « AU
  PROGRAMME · PTSI » revu.
- **Cours** : §1 à §9 gardés ; nouveaux **§10 « Produire un signal et mesurer sa fréquence »** (régler un
  GBF, mesurer une fréquence ou une période) et **§11 « Numériser : calibre, résolution, nombre de
  points »** (fréquence d'échantillonnage, analyse spectrale numérique, fenêtres de pondération) ; spectres
  du signal carré et du signal triangle redessinés **à la même échelle** (comparaison juste).
- **Méthodes** 10 (méthode 8 élargie : « Produire un signal, choisir et interpréter une mesure
  électrique ») ; **exercices** 12 dont un Concours PT.
- **Cartes** 40 → 45 (5 ajoutées en fin de paquet) ; 19 réponses retouchées sur place (rendu des
  formules, précisions), questions inchangées. Migration contrôlée : 40/40 états conservés.

## Simulateur

`chapitres/interactif/signaux.js` revu (`#sig-canvas{ --h:500px; }`) : 3 → **4 cas** (`data-sig-mode`)
« Synthèse de Fourier », « Moyenne et valeur efficace », « Système non linéaire », « Analyse spectrale »
(nouveau) ; libellé erroné corrigé.

## Fiche

`fiches/src/signaux.html`, `data-annee="1"`, 2 pages.

## Contrôles

`chapitres.js`, `validate.py`, `check_js.py`, `node --check`, `apercu-chapitre.js` (ordinateur et
téléphone), suites `site` et `mobile` sur le chapitre : sans anomalie au moment de la livraison.
