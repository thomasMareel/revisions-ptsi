# Régénération 1A : `ingsys` (Ingénierie système : besoin, exigences, architecture)

Base 2a4c891. Inventaire programme ↔ chapitre : `inventaire.md` (même dossier).

**Ajouté au cours** (§1 à §10 gardés, numéros et titres inchangés)
- §11 « Grandeurs d'effort et de flux » (D1, S2) : tableau effort/flux, appareils de mesure, figure de la chaîne
  de puissance instrumentée du robot (effort, flux, puissance à chaque liaison), rendement mesuré, exemple de banc
  d'essai comparé au modèle du §8.
- §12 « Exploiter un dossier technique » (E1, E2, S2) : types de documents, trois statuts de données, recherche,
  quatre questions de pertinence, tri, synthèse argumentée ; exemple chiffré d'un robot concurrent.
- §4 : définitions du cahier des charges et du domaine d'application ; §5 : « Critères technico-économiques »
  (coût global, exemple robot / tondeuse thermique sur 8 ans) ; §6 : tableau d'allocation fonctions → constituants.
- Bloc « AU PROGRAMME » mis à jour (D1, E1, E2, domaines d'application, renvois aux §).

**Erreurs corrigées** : §7, consommation du pont diviseur ramenée à un hivernage de six mois (1,2 A·h et non
2,4 A·h « sur une année ») ; exercice halage, écart attendu–simulé (+ 2,7 m/min = + 27 %, pas + 26 %) ; exercice
trottinette, parts de la fabrication (84 %, 95 % avec transport et fin de vie) ; cartes 2, 5, 6, 8, 10, 17
(affichage pris pour des formules, réponse incomplète), corrigées sur place, une face chacune.

**Comptes** : méthodes 10 → 10 (2 et 3 fusionnées, coût global et effort/flux ajoutés, nouvelle méthode 10
« dossier technique », « Pièges classiques » final) ; exercices 12 → 12 (remis en ordre de difficulté ; trottinette
+ coût global, treuil + mesures sur banc, drone + choix d'une batterie dans un dossier technique) ; cartes 29 → 44
(15 ajoutées en fin de paquet).

**Simulateur** : aucun (chapitre de lecture de diagrammes SysML ; les figures SVG fixes suffisent).
**Fiche** : `fiches/src/ingsys.html`, `data-annee="1"`, 2 pages, ✓.

**Contrôles** : `chapitres.js` à jour ; `check_js.py` 0 erreur ; `apercu-chapitre.js` ✓ ordinateur et téléphone
(captures regardées) ; suite `site` : tout vert pour ingsys, seul échec « drawFn » de cvs, capteurs, reseaux
(simulateurs des autres chapitres du lot, absents dès la base) ; `validate.py` : mêmes trois drawFn + messages de
fiches (registre non régénéré) ; suite `mobile` : tout est OK.

**Livraison** : commit 32bba27 « régénération 1A : ingsys » (3 fichiers : `chapitres/ingsys.html`, `index.html`
(cartes seulement), `fiches/src/ingsys.html`). `livrer.sh` s'est arrêté sur `git add` (avertissement « tests/sortie
ignoré » sous `set -e`) après avoir remis les données générées à l'état de base ; le commit a été fait à la main.

**Points d'attention** : les grandes figures SVG (dont la nouvelle du §11) défilent horizontalement au téléphone,
comme les autres du chapitre ; dans les cartes, une espace ordinaire précède « : », d'où des retours à la ligne
avant les deux-points (règle commune à tout le site) ; carte 8 : seule la question a été retouchée.
