# Rapport — régénération 1A : induction (Induction électromagnétique), lot PC-2

Base `25d3560`. Fichiers touchés : `chapitres/induction.html`, `chapitres/interactif/induction.js`,
`index.html` (paquet `indCards` et balisage du panneau `ind-simu` seulement ; `#ind-canvas{ --h:580px; }`
inchangé), `fiches/src/induction.html` (nouveau), inventaire `docs/programme-ptsi/physique-chimie/induction.md`
(nouveau), ce compte rendu.

## Cours
- Bloc « AU PROGRAMME · PTSI » réécrit fidèlement au programme 2021 (1.7.3 lois de l'induction, 1.7.4 circuit
  fixe dans un champ variable, 1.7.5 circuit mobile dans un champ stationnaire), avec renvois aux § ; 1.7.1-1.7.2
  renvoyés à `emag` ; hors programme (champ électromoteur, Maxwell-Faraday) renvoyé vers `oemcond`, lien vers `mcc`.
- Les 11 § et « Pour aller plus loin » sont gardés (numéros et titres).
- **Erreur corrigée** (§3, exemple de l'anneau) : \(i \approx -0{,}26\) A, et non −0,27 A.
- §4 : exemple complet de **mesure de \(L\) à l'oscilloscope** en régime sinusoïdal (capacité 🔶 avant) ; bobine
  réelle \(u = ri + L\,\mathrm di/\mathrm dt\) ; \(L = \mu_0N^2S/\ell = \mu_0n^2\ell S\). Les amplitudes de l'exemple
  sont notées \(U_0\), \(U_R\), \(I_0\) pour ne pas heurter \(U_m\) (énergie magnétique).
- §6 : **nouvelle figure** du schéma électrique équivalent de deux circuits couplés (🔶 avant).
- §10 : **nouvelle figure** plaque pleine / plaque en peigne (mise en évidence des courants de Foucault, 🔶 avant).
- §11 : équations du moteur à entrefer plan regroupées.
- Téléphone : une vingtaine de formules longues coupées (`aligned`, ou formule en ligne scindée) dans le cours,
  les méthodes et les exercices. Tous les exemples numériques et toutes les solutions ont été recalculés.

## Méthodes, exercices, cartes
- Méthodes : 10 → 10 (retouches de mise en forme).
- Exercices : 12 → 12 (11 + « Concours PT » haut-parleur électrodynamique) ; solutions vérifiées, formules coupées pour le téléphone.
- Cartes : 39 → 45. Six cartes ajoutées en fin (flux propre / extérieur, anneau et pôle nord, loi des tensions du
  transformateur, couple moyen de la spire tournante, \(\Phi_0\) d'une tige radiale, mise en évidence de Foucault).
  Corrections sur place : coefficient de couplage \(k = |M|/\sqrt{L_1L_2}\) (\(M\) algébrique), bobine longue
  (\(\ell\) au lieu de l), puissance d'une inductance, bilan RL, \(v_{lim}\), signe de la f.é.m. des rails ; cartes
  ambiguës réécrites en `\( … \)`. Migration (`tools/regen/migration.js`) : **39/39 états conservés**
  (cartes 7 et 11 retouchées question et réponse, reconnues à leur rang), aucune perte.

## Simulateur `drawInd` (`chapitres/interactif/induction.js`)
- Six modes, chacun peint, badge renseigné, aucune mesure vide : rails (cas frein, générateur, moteur),
  alternateur, loi de Lenz, circuit RL, **circuits couplés (nouveau)**, transformateur.
- Nouveau mode « Circuits couplés » : phaseurs complexes, avec ou sans condensateurs d'accord, \(M\) et
  fréquence réglables (valeurs de l'exercice 6 : 5,25 Ω, 9,2 W, η ≈ 96 % accordé).
- Corrections : graduations ±1 exactes sur les six graphes (elles étaient tracées à ±1,1 et lues « 1 ») ;
  circuit RL avec inverseur K (établissement puis décharge) ; flèche de la force de traction (cas générateur) ;
  libellé « repoussée » qui sortait de la toile ; aimant de Lenz déjà en mouvement à l'ouverture.
- Schéma `ind-lenz` : le champ de l'aimant a sa pointe et son nom.

## Fiche
- `fiches/src/induction.html` (`data-annee="1"`), **2 pages**, composée avec `--apercu` : ✓ (507 Ko), pages regardées.

## Vérifications
- `node tools/chapitres.js` : à jour. `check_js.py` : 0 bloc en erreur. `node --check chapitres/interactif/induction.js` : OK.
- `validate.py` : 22 messages, **tous de fiches** (registre `__FICHES` et onglets « fiche » d'autres chapitres du lot, à régénérer par l'intégrateur).
- Aperçu ordinateur et téléphone : « ✓ aucun problème » ; restent cinq figures `.schema` qui défilent dans leur cadre au téléphone (voulu). Captures regardées.
- Suite `site --chapitres=induction` : 15/15 OK. Suite `mobile --chapitres=induction` : 16/16 OK.

## Points d'attention
- À la fusion : `node tools/fiches.js --site` (registre et PDF de la fiche), puis `node tools/chapitres.js`.
- Notation : ce chapitre écrit \(P_L\) la puissance des forces de Laplace, `emag` écrit \(\mathcal P_{\text{Laplace}}\) ; laissé tel quel (hors de mon périmètre).
- Outil : la liste des cartes de `tools/apercu-chapitre.js` n'appelle pas `window.__typographier` ; une ponctuation
  peut y paraître seule en début de ligne après une formule, ce qui n'arrive pas dans les vues réelles (onglet Cartes, quiz).
