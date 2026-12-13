# Rapport — régénération 1A : constantes (Grandeurs & constantes usuelles), lot PC-1

Base `ac82ea7`, livraison `a93c223`. Compte rendu reconstitué après coup (l'original, rangé hors du dépôt,
a été perdu au changement de conteneur du 2026-12-13) à partir du rapport du rédacteur et de l'historique
git. Inventaire : `docs/programme-ptsi/physique-chimie/constantes.md`.

## Ajouts et corrections

- **Nature** : aide-mémoire visible les deux années (onglets Cours, Fiche, Cartes ; ni méthodes ni
  exercices). Bloc « AU PROGRAMME · PTSI ET PT » : valeurs et ordres de grandeur que les programmes
  demandent de connaître.
- **Cours** : 2 → 10 sections. §1 constantes fondamentales (exactes depuis 2019, mesurées, où elles
  servent ; μ₀ n'est **plus exacte** depuis 2019) ; §2 grandeurs usuelles ; §3 unités du SI (unités de base, dérivées, préfixes, unités hors
  SI) ; §4 mécanique et gravitation ; §5 électricité et magnétisme ; §6 ondes et optique (célérité du son
  343 m/s à 20 °C) ; §7 thermodynamique ; §8 chimie ; §9 le quotidien et l'industrie ; §10 estimer un
  ordre de grandeur. 35 tableaux, avec renvois vers 48 chapitres.
- **Cartes** 23 → 45 (22 ajoutées en fin de paquet) ; 16 réponses retouchées sur place (valeurs
  précisées), questions inchangées. Migration contrôlée : 23/23 états conservés.

## Simulateur

Aucun (aide-mémoire).

## Fiche

`fiches/src/constantes.html`, `data-annee="1"`, 2 pages.

## Contrôles

`chapitres.js`, `validate.py`, `check_js.py`, `apercu-chapitre.js` (ordinateur et téléphone), suites
`site` et `mobile` sur le chapitre : sans anomalie au moment de la livraison.
