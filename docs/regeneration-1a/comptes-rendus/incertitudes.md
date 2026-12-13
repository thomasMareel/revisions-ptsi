# Rapport — régénération 1A : incertitudes (Mesures et incertitudes), lot PC-1

Base `ac82ea7`, livraison `fd37930`. Compte rendu reconstitué après coup (l'original, rangé hors du dépôt,
a été perdu au changement de conteneur du 2026-12-13) à partir du rapport du rédacteur et de l'historique
git. Inventaire : `docs/programme-ptsi/physique-chimie/incertitudes.md`.

## Ajouts et corrections

- **Programme** (« Mesures et incertitudes » de la formation expérimentale, PTSI et PT : chapitre visible
  les deux années) : bloc « AU PROGRAMME » revu ; le chapitre couvrait déjà l'essentiel (14 sections).
- **Cours** : §1 à §14 gardés ; ajouts sur place : convertisseur analogique-numérique (résolution, §3),
  figure de la somme quadratique des incertitudes (§5), encadré « Avec un tableur » (§6).
- **Méthodes** 10, **exercices** 12 dont un Concours PT : relus.
- **Cartes** 28 → 40 (12 ajoutées en fin de paquet) ; réponse 28 retouchée sur place. Migration
  contrôlée : 28/28 états conservés.

## Simulateur

`chapitres/interactif/incertitudes.js` réécrit (`#inc-canvas{ --h:580px; }`), 4 cas (`data-inc-mode`) :
« Type A », « Monte-Carlo », « Régression linéaire », « Écart normalisé ».

## Fiche

`fiches/src/incertitudes.html`, `data-annee="1"`, 2 pages.

## Contrôles

`chapitres.js`, `validate.py`, `check_js.py`, `node --check`, `apercu-chapitre.js` (ordinateur et
téléphone), suites `site` et `mobile` sur le chapitre : sans anomalie au moment de la livraison.
