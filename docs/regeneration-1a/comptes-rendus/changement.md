# Rapport — régénération 1A : changement (Corps pur diphasé et changements d'état), lot PC-4

Base : `21073f9`. Inventaire : `docs/programme-ptsi/physique-chimie/changement.md` (parties 3.1 à 3.4 du
programme PTSI pour le corps pur diphasé, les enthalpies et l'entropie de changement d'état, et la capacité de
formation expérimentale « risques liés à la pression et à la température »). `CHAPTERS` n'a pas été modifié.

**Ajouts au cours (§1 à §10 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit : huit capacités abrégées fidèlement, renvois aux § (jusqu'au §12), chapitres voisins en liens, hors-programme et « vu en 2ᵉ année » séparés.
- §2 : point « diagramme expérimental » (construit point par point à partir des paliers, point critique repéré à la disparition du ménisque, pression en échelle logarithmique) ; §3 : tableau de \(P_{\text{sat}}\) en quatre lignes ; §5 : règle des moments alignée ; §7 : renvoi au §11 pour \(\Delta u_{\text{vap}}\) ; §8 : formule du chemin fictif en `aligned`, formule de la méthode des mélanges en bloc.
- **§11 · Énergie interne et bilans à volume constant** (nouveau) : \(\Delta u_{12}=\Delta h_{12}-P_{12}(T)\,(v_2-v_1)\) (`data-nom`), \(Q=\Delta U\) dans un récipient rigide, chemin fictif, exemple de l'eau injectée dans une enceinte vide à 100 °C (état final par \(v=V/m\), \(\Delta U\), \(Q\), \(\Delta S\), entropie créée, cas diphasé), figure du chemin dans (P, v), encadré d'erreurs.
- **§12 · Risques liés à la pression et à la température** (nouveau) : tableau situation / origine physique / précautions (récipient fermé chauffé, azote liquide, jet de vapeur, ébullition retardée, basses pressions, corps chauds), exemples chiffrés (flacon d'azote bouché : ≈ 70 bar ; vapeur sur la peau : près de dix fois l'eau bouillante ; ébullition retardée : 2,3 g de vapeur, 3,9 L), manomètre relatif ou absolu, encadré d'erreurs.
- Méthodes : méthode 6 étendue à l'énergie interne (étape « récipient rigide ») ; piège de la méthode 10 complété (sécurité) ; encadré final « Pièges classiques du chapitre » (huit pièges).
- Exercices : nouvel **EXO 03** ★ « Sécurité au laboratoire : autoclave, azote liquide et vide » (manomètre relatif, ouverture d'un autocuiseur, Dewar renversé et anoxie, couvercle de dessiccateur, ébullition sous vide) ; anciens 03 à 07 renumérotés 04 à 08 ; anciens EXO 10 et 11 (tous deux hors programme) réunis dans l'EXO 10 ; nouvel **EXO 11** ★★★ « Vaporisation de l'eau : sous pression constante, puis dans une enceinte vide » (partie A = ancien EXO 08 ; partie B : état final, \(Q=\Delta U\) comparé à \(\Delta H\), bilan d'entropie, masse maximale vaporisée) ; Concours PT en dernier. Toutes les valeurs recalculées.
- Téléphone : une quarantaine de formules coupées (« soit », `aligned`). Restent quelques formules qui défilent de moins de 35 px, les formules affichées longues (§5, §8, §9), le tableau du Concours et les figures fixes larges (signalés en « info » par l'aperçu).

**Erreurs et défauts corrigés**

- §7 et carte 39 : \(\Delta u_{\text{vap}}=2\,257-169\approx2\,087\) au lieu de 2 088 kJ·kg⁻¹.
- §10 : 191,1 J·K⁻¹ annoncé avec une masse fondue arrondie à 0,156 kg (190,8 J·K⁻¹) : masse non arrondie (0,1563 kg) écrite.
- Ancien EXO 08 : \(T=373\) K remplacé par 373,15 K ; sa question sur \(\Delta G\) signalée « vu en 2ᵉ année ».
- Liens « 1er principe », « 2e principe » renommés d'après les chapitres.
- Cartes : une vingtaine mal rendues (formules Unicode coupées par `flashPretty`, indices en italique) réécrites en `\( … \)` ; carte 24 refaite (transfert pour vaporiser 1 kg d'eau prise à 20 °C : 2 591 kJ, 87 % pour la vaporisation) ; carte 25 (liquéfaction ; sens strict de « condensation »).

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 10 § + 2 « pour aller plus loin » | 12 § + 2 « pour aller plus loin » | §11 et §12 nouveaux |
| Schémas | 2 interactifs + 5 fixes | 2 interactifs + 6 fixes | figure du chemin fictif (§11) |
| Méthodes | 10 | 10 | méthode 6 étendue ; « Pièges classiques du chapitre » |
| Exercices | 12 | 12 | EXO 03 et EXO 11 nouveaux, EXO 10 fusionné ; Concours PT en dernier |
| Cartes | 40 | 45 | 5 ajoutées en fin de paquet (azote liquide, brûlure par la vapeur, récipient rigide, enceinte vide, positions des phases) ; 29 retouchées sur place ; `cat` ajouté à 5 cartes |

Conservation de la progression : `node tools/regen/migration.js base.html index.html ce` donne « ce : 40 → 45 ;
états conservés 40/40 ; question et réponse retouchées : 4←4 12←12 21←21 23←23 24←24 25←25 » (chaque carte garde
son propre état).

**Simulateur `drawCe`** (`chapitres/interactif/changement.js`, balisage `ce-simu`)

- Données : table de saturation de l'eau tous les 10 °C jusqu'à 370 °C (\(v_L\), \(v_V\), \(\Delta h_{\text{vap}}\)), raccordée au point critique ; \(P_{\text{sat}}\) de Wagner et Pruss (inchangée).
- « Chauffage » : nouveau réglage `ce-P` (pression de 0,2 à 5 bar) : température d'ébullition et \(\Delta h_{\text{vap}}\) lus dans la table ; axes gradués 1-2-5.
- « Palier » : isotherme de vapeur réelle \(P=rT/(v+b)\) passant par le point V (le gaz parfait passait sous la cloche près du point critique) ; échelles logarithmiques graduées par décades ; mesure « part du volume occupée par la vapeur ».
- « Tube » : température de remplissage ou d'assèchement calculée ; pression aussi hors du mélange (tube plein de liquide : ≈ +10 bar/K ; vapeur sèche) ; badges dynamiques ; dessin du tube.
- « Bilan » : nouveau réglage `ce-Tg` (glaçon de −30 à 0 °C) ; quatre issues (tout fond, fusion partielle, une partie de l'eau gèle, tout gèle) ; entropie créée ; béchers et barres d'énergie empilés sur écran étroit.
- Captures : 18 cas sur ordinateur, au téléphone et en thème sombre : tous peints, badge rempli, cinq mesures remplies, aucune erreur JS.

**Fiche de révision** : `fiches/src/changement.html` (`data-annee="1"`), **2 pages** en aperçu
(`node tools/fiches.js changement --apercu`). `--site` n'a pas été lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : seuls les messages des fiches (changement absente de
`__FICHES` ; onglet « fiche » sans fiche pour fluides, fluiddyn, changement, thermo1, thermo2, thermo3, machines,
déjà présents à la base) ; `check_js.py` : 0 bloc en erreur ; `node --check` OK ; suites `site` et `mobile`
(`--chapitres=changement`) : OK ; `apercu-chapitre.js changement` ordinateur et `--telephone` : aucun problème,
captures relues.

**Points d'attention**

- Registre des fiches : à composer par le coordinateur avec `node tools/fiches.js --site` ; ajouter `changement.md`
  à `docs/programme-ptsi/physique-chimie/README.md` (lot PC-4).
- `chapitres/constantes.html` donne \(\Delta h_{\text{vap}}\approx2{,}5\ \text{MJ·kg}^{-1}\) « vers 0 °C » avec la
  mention « (2ᵉ année) » : valeur juste, cohérente avec la table du §7 ; la mention pourrait être revue au lot de
  ce chapitre.
- §11 traite le bilan \(Q=\Delta U\) d'un corps pur dans un récipient rigide : capacité générale du premier principe
  (partie 3.3), appliquée ici aux changements d'état ; l'exemple de l'enceinte vide utilise l'expression fournie de
  l'entropie d'un gaz parfait (détente isotherme).
