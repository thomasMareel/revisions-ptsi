# Rapport — régénération 1A : `transm` (Transmission de puissance, préfixe `tr`), lot SI-3

Base `9101262`, livré dans le commit `eb70245` (4 fichiers : `chapitres/transm.html`,
`chapitres/interactif/transm.js`, `fiches/src/transm.html`, `index.html`). Inventaire : `inventaire.md` (même dossier).

## Ajouts et corrections

- **Cours** : 9 § → 12 § (§ 1 à 9 gardés, titres inchangés). Bloc AU PROGRAMME refait (exigible S1/S2,
  vu en avance S3/S4, culture technique, notations). Nouveaux : §10 fonction transmettre dans une chaîne
  de puissance (figure, rapport global \(k\), \(F = \eta C_m/k\)), §11 schéma cinématique et action d'une
  dent (symboles, graphe des liaisons, \(F_t\), \(F_r\), \(\alpha_0\)), §12 satellites doubles,
  différentiel, couples d'un épicycloïdal (vu en avance). Complétés : module et entraxe, sens d'une roue
  et vis, Willis sous forme linéaire et condition de montage, tensions de courroie et tension de pose,
  couple d'un embrayage, rendement inverse \(\eta'\). Figures des poulies et de la ligne d'action
  corrigées ; tableau du §9 à 5 colonnes ; formules longues coupées pour le téléphone ; renvois au
  simulateur (§3, §4, §8).
- **Méthodes** : 6 → 10 (roulement sans glissement, roue et vis, épicycloïdal quelconque, poulies-courroie),
  pièges classiques : 5 → 10.
- **Exercices** : 12 (8 + 4 concours) → 12 (11 + 1 concours). Doublons fusionnés (« réduction et couple »
  dans l'exo 01, moyeu de vélo + tableau de Willis dans l'exo 09), 3 nouveaux (poulies d'un compresseur,
  épicycloïdal à quatre rapports qui remplace l'ancien exo 06, différentiel en virage) ; solutions vérifiées
  et recalculées.
- **Cartes** : 38 → 45 (7 ajoutées en fin de paquet) ; 9 réponses et 1 question retouchées sur place
  (Willis, rapport couronne fixe, sens des contacts, réversibilité d'une roue et vis liée à \(\alpha\),
  embrayage…). Migration vérifiée avec le vrai `flashLoadState` : 38 états gardés, 0 remis à zéro.
- **Simulateur** : refait dans `chapitres/interactif/transm.js` (`window.drawTrain`), ancien code retiré
  d'`index.html`, panneau `tr-simu` réécrit ; 4 cas : train simple à deux étages (roue folle),
  épicycloïdal (6 montages, vue depuis le porte-satellites, satellites irréguliers), poulies-courroie
  (ouverte ou croisée, tensions, patinage), vis-écrou (\(\eta\), \(\eta'\), réversibilité, flux de
  puissance). Dentures en prise exacte. `#tr-canvas{ --h:560px; }` et la ligne de redimensionnement
  inchangés. Regardé sur ordinateur, téléphone et en sombre.
- **Fiche** : `fiches/src/transm.html`, `data-annee="1"`, 2 pages (✓).

## Contrôles

- `node tools/chapitres.js` OK ; `check_js.py` : 0 bloc en erreur ; `node --check` OK.
- `validate.py` : messages sur les fiches (registre à régénérer) et deux erreurs **déjà présentes dans
  la base** (`drawLia`, `drawEnsi` déclarés sans fichier : chapitres `liaisons` et `energsi` du lot).
- Suite `site --chapitres=transm` : seul échec, ces mêmes `drawLia`/`drawEnsi` (base). Suite `mobile` :
  OK (un premier passage avait échoué sur le chronométrage de la page Chapitres, 301 ms au lieu de
  250 ms, sans rapport avec le chapitre ; OK au second).
- Suite `interactions` (non exigée) : arrêtée par son délai de 14 min dans le conteneur chargé, avant
  l'étape des simulateurs ; ses critères (≥ 3 cas, toile peinte, badge, au plus une mesure vide) vérifiés
  par un script dédié sur 12 réglages des 4 cas, ordinateur et téléphone : tous peints, badges remplis,
  0 mesure vide, 0 erreur JS.
- `apercu-chapitre.js transm` et `--telephone` : ✓ aucun problème ; au téléphone, seul le tableau du §9
  défile en largeur (tableau à 5 colonnes, voulu).

## Points d'attention

- Rendement, réversibilité, choix et couples d'un épicycloïdal (2ᵉ année) traités comme « vu en avance »
  (précédent des chapitres SI `mcc`, `hacheurs`) : titres marqués « (vu en avance) », cartes **sans**
  préfixe « Hors programme en PTSI ».
- La formule d'Euler des courroies reste « fournie par l'énoncé » (culture technique).
