# Rapport — régénération 1A : molecules (Structure des molécules), lot PC-5

Base : `c216f8e`. Inventaire : `docs/programme-ptsi/physique-chimie/molecules.md` (parties 4.2.1 et 4.2.2 du
programme PTSI, et les capacités de formation expérimentale « risque chimique » et « prévention de l'impact
environnemental », traitées à propos des solvants). `CHAPTERS` n'a pas été modifié.

**Ajouts au cours (§1 à §11 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit en trois listes (4.2.1, 4.2.2, formation expérimentale), renvois aux §
  jusqu'au §12, lien vers `changement` ; hors-programme (VSEPR, mésomérie, orbitales) gardé à part.
- §1 : tableau des liaisons en trois colonnes (liaison, longueur, énergie), O–H ajoutée ; I–I 267 pm.
- §3 : exemple « schémas de Lewis des ions monoatomiques » (Cl⁻, O²⁻, S²⁻, N³⁻, Na⁺, Mg²⁺, Al³⁺).
- §5 : exemple « un modèle électrostatique : pourquoi 180°, pourquoi un tétraèdre ? » (formule nommée
  \(E_p(\theta)\), carré \(3{,}83\,E_0\) contre tétraèdre \(3{,}67\,E_0\), renvoi à `estat` §3) ; figure fixe et légende
  corrigées.
- §6 : encadré « Comparer deux électronégativités », tableau des valeurs de Pauling (colonnes 13 à 17, H et
  alcalins à part), exemple « prévoir la polarisation de quelques liaisons » (jusqu'à Na–Cl, ionique, renvoi à
  `cristallin` §10) ; calcul de \(\delta/e\) pour HCl en étapes.
- §7 : tableau « symétrie et polarité » transposé. §8 : exemple « et la température de fusion ? » (isomères
  C₅H₁₂, renvoi à `cristallin` §9). §9 : renvoi à `changement` §7, tableau « ordres de grandeur à connaître ».
- §10 : tableau des solvants en quatre colonnes (\(\mu\), \(\varepsilon_r\), caractère) et paragraphe de repères ; énergie
  d'une paire d'ions en formule nommée, calcul en étapes. §11 : définition de la solubilité alignée sur
  `precipitation` §2.
- **§12 · Choisir un solvant au laboratoire** (nouveau) : critères (efficacité, commodité, sécurité,
  environnement), figure des deux ampoules à décanter, tableau densité / température d'ébullition / dangers de six
  solvants, pictogrammes SGH et mentions H, exemple d'extraction raisonnée, stockage et déchets, encadré d'erreurs.
- Méthodes : méthode 2 (exemple de l'éthène réécrit), méthode 6 (minimisation de l'énergie), méthode 10 (étapes
  densité et sécurité) ; les cinq encadrés « Piège » réunis en « Pièges classiques du chapitre » (huit pièges).
- Exercices : EXO 08 Q2, Concours D1 recalculés en étapes ; EXO 10 (tableau transposé) ; EXO 12 Q3 complétée (les
  dix paires) et nouvelle Q5 (dangers du cyclohexane et du dichlorométhane, précautions, bidons) ; Concours :
  nouvelle question A3 (modèle électrostatique) ; EXO 13 (hors programme) placé avant le Concours PT, désormais
  dernier.
- Téléphone : tableaux recomposés, formules longues coupées ; les tableaux posés directement dans une section sont
  enveloppés d'un `<div>` (sinon toute la section défilait, à cause des figures qui débordent dans la gouttière).
  Restent, comme ailleurs sur le site, les figures fixes larges (schémas de Lewis, graphe des températures
  d'ébullition, ions hydratés), qui défilent pour garder des libellés d'au moins 12 px.

**Erreurs et défauts corrigés**

- Figure fixe du §5 : SO₂ listé avec deux doublets non liants (un seul) ; légende de `mol-dipole` qui décrivait
  l'ancienne figure fixe (HCl, CO₂).
- I–I à 270 pm (267) ; \(\mu_{\mathrm{OH}} = 1{,}5\) D dans `mol-dipole` (moment de l'eau 1,84 D au lieu de 1,85 ; 1,51 D
  désormais) ; énergie de la paire Na⁺Cl⁻ calculée avec des constantes arrondies (495 au lieu de 496 kJ·mol⁻¹).
- Dichlorométhane dit « peu polaire » avec \(\mu = 1{,}60\) D ; exemple de l'éthène inexact (méthode 2) ; correction de
  l'EXO 12 Q3 incomplète.
- Cartes : 3, 12, 14, 17, 18, 21 mal composées (lettres isolées et unités en italique) réécrites ; carte 20 (« eau ≈
  80 » → 78) ; cartes 5, 16, 17 (« van der Waals », géométrie justifiée qualitativement, VSEPR hors programme).

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 11 § + 1 « pour aller plus loin » | 12 § + 1 « pour aller plus loin » | §12 nouveau |
| Schémas | 2 interactifs + 6 fixes | 2 interactifs + 7 fixes | ampoules à décanter (§12) ; les deux interactifs revus |
| Méthodes | 11 (10 + VSEPR hors programme) | 11 | méthodes 2, 6, 10 retouchées ; « Pièges classiques du chapitre » |
| Exercices | 14 (13 + Concours PT) | 14 | EXO 12 Q5, Concours A3 nouvelles ; Concours en dernier |
| Cartes | 37 | 45 | 8 ajoutées en fin de paquet (ordres de grandeur covalents, électronégativités, moments dipolaires, permittivités, paire d'ions, BF₃ / NH₃, tétraèdre / carré, solvant d'extraction) ; 9 retouchées sur place |

Conservation de la progression : `node tools/regen/migration.js base.html index.html mol` donne « mol : 37 → 45 ;
états conservés 37/37 ; question et réponse retouchées : 14←14 17←17 » (chaque carte garde son propre état).

**Simulateur** : aucun, comme à la base (chapitre de structure ; le programme n'appelle aucune simulation
numérique). Les deux schémas interactifs (`chapitres/interactif/molecules.js`) tiennent ce rôle et ont été revus :

- `mol-geometrie` (§5) : angles réels (NH₃ 107°, H₂O 104,5°, lobes des doublets non liants), plus de notation
  AXₙEₘ affichée, bandeau en clair (géométrie, angle, polarité ; directions, liaisons, doublets ou lacune ; moment
  mesuré) ; gabarit étroit pour le téléphone.
- `mol-dipole` (§6) : quatre molécules (H₂O, H₂S, SO₂, CO₂) avec leurs angles et moments réels, curseur d'angle
  jusqu'à 180°, moments de liaison en rouge, résultante en bleu (orientée de − vers +), valeur
  \(\mu = 2\,\mu_1\cos(\theta/2)\) affichée ; gabarit étroit.

**Fiche de révision** : `fiches/src/molecules.html` (`data-annee="1"`), **2 pages** en aperçu
(`node tools/fiches.js molecules --apercu`). `--site` n'a pas été lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : messages des fiches (molecules absente de
`__FICHES` ; onglet « fiche » sans fiche pour atome, molecules, cristallin, acidobase, precipitation, cinetique,
equilchim, oxred, eph) et « drawFn 'drawEq' référencé mais fonction non définie » (equilchim, déjà à la base,
hors de ce chapitre) ; `check_js.py` : 0 bloc en erreur ; `node --check` OK ; suite `site` (`--chapitres=molecules`) : 14
contrôles sur 15 OK, seul échec l'equilchim de la base (voir plus bas) ; suite `mobile` (`--chapitres=molecules`) : OK, 16 contrôles ; `apercu-chapitre.js molecules` ordinateur et
`--telephone` : aucun problème, captures relues.

**Points d'attention**

- Registre des fiches : à composer par le coordinateur avec `node tools/fiches.js --site` ; ajouter `molecules.md`
  à `docs/programme-ptsi/physique-chimie/README.md` (lot PC-5).
- §12 couvre la formation expérimentale (risque chimique, élimination) à propos des solvants ; d'autres chapitres
  de chimie du lot pourront y renvoyer plutôt que de la répéter.
- EXO 12 Q3 : propanone–cyclohexane et éthanol–cyclohexane donnés miscibles « à température ambiante » (couples
  aux interactions dissemblables, dont la miscibilité n'est pas assurée à toute température) : formulation
  volontairement prudente.
- Suite `site` (`--chapitres=molecules`) : un seul échec, « drawFn déclarés et existants : equilchim → drawEq »,
  déjà présent à la base (`CHAPTERS` d'equilchim annonce un simulateur que son fichier interactif ne définit pas
  encore) : à régler au chapitre equilchim, hors de ce chapitre.
