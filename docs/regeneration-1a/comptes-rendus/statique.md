# Rapport — régénération 1A : `statique` (lot SI-3, base `9101262`)

## Ajouté
- **§13 « Mécanisme à plusieurs solides : choisir les isolements »** : justifier un isolement (A2), ordre des isolements, contrôle par le dénombrement. Figure et exemple de la presse à genouillère, S = F/(2 sin α).
- §10 : encadré « Résolution graphique avec le cône » et exemple de la caisse tirée sur une pente.
- Bloc AU PROGRAMME réécrit (A2/B2/C2, §13, renvois à « Liaisons » §6, §9 pour les liaisons équivalentes, §10-§12).
- Nouvel exercice 08 « Bride de serrage », avec isolements successifs et résolutions graphique et analytique (deux figures).

## Corrigé
- Figure de l'arc-boutement (§11) : point K mal placé, et la zone commune des cônes est maintenant dessinée.
- Cartes :
  - carte 29 : l'échelle n'est plus donnée comme exemple d'arc-boutement ;
  - carte 36 : notation `\;` du couple réparée ;
  - cartes 1, 5, 15, 16, 26, 27 précisées (f₀, φ₀, hypothèse puis vérification) ;
  - carte 6 : question reformulée.
- Exercices remis par difficulté croissante ; les anciens 01 et 06 (poutre encastrée et couple) sont fusionnés.
- Formules qui défilaient (bureau et téléphone) : découpées avec `aligned`, ou passées en tableaux HTML pour les liaisons et les coefficients de frottement. Il ne reste aucune formule qui défile.
- Étiquettes de figures qui chevauchaient leurs flèches : treillis (exercice 09) et presse.

## Effectifs (avant → après)
- § : 12 → 13.
- Méthodes : 10 → 10, dont 1, 5 et 8 complétées.
- Exercices : 12 → 12, dont un Concours PT.
- Cartes : 45 → 46. La migration de l'état a été testée : aucune carte remise à zéro.

## Simulateur
- Réécrit dans `chapitres/interactif/statique.js` (`window.drawStat`). L'ancienne IIFE a été retirée d'`index.html`, et le panneau `stat-simu` a été remplacé.
- Trois cas (`data-stat-mode`) :
  - échelle contre un mur ;
  - caisse sur un plan incliné (adhérence, glissement vers le haut ou vers le bas, décollement) ;
  - coulisseau et arc-boutement (graphe F/Q en fonction de d).
- Affichages : cône de frottement, triangle ou polygone des forces.
- Région SIMU : `#stat-canvas` retiré de la ligne commune `#cc-canvas, #cpx-canvas, #cine-canvas{ --h:480px; }` (autres sélecteurs inchangés) et doté de sa propre ligne `#stat-canvas{ --h:560px; }`.

## Fiche
- `fiches/src/statique.html`, `data-annee="1"`, deux pages bien remplies. Composition ✓.

## Contrôles
- `chapitres.js` : OK.
- `check_js` : 0 bloc en erreur. `node --check` : OK.
- `apercu-chapitre` (bureau et téléphone) : ✓.
- Suites :
  - `mobile --chapitres=statique` : OK ;
  - `site --chapitres=statique` : seul échec `drawLia`/`drawEnsi`, voir ci-dessous ;
  - `interactions --chapitres=statique` : la suite a dépassé son délai de 14 min dans le test des schémas interactifs, qui parcourt tous les chapitres interactifs (lenteur du conteneur). Sa vérification f), rejouée seule pour `stat` : 3 cas (`echelle`, `plan`, `arc`), toile peinte, badge renseigné, aucune mesure vide, aucune erreur JS.
- `validate.py` : messages sur les fiches (registre non régénéré, toléré), plus `drawLia` (liaisons) et `drawEnsi` (energsi) « non définie ». Ces deux erreurs viennent de la base `9101262`, hors de mon périmètre.
- Livraison : commit `cdb684b` (4 fichiers : `chapitres/statique.html`, `chapitres/interactif/statique.js`, `index.html`, `fiches/src/statique.html`).
