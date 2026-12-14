# Rapport — régénération 1A : cristallin (Solides cristallins), lot PC-5

Base : `c216f8e`. Inventaire : `docs/programme-ptsi/physique-chimie/cristallin.md` (partie 4.3 du programme
PTSI, « Structure et propriétés physiques des solides », capacités et introduction lues ligne à ligne).
`CHAPTERS` n'a pas été modifié.

**Ajouts au cours (§1 à §11 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit : capacités exigibles dans les termes du programme avec leurs §, CFC seule structure à connaître, toutes les autres fournies (cubique centrée, hexagonale compacte, diamant, NaCl, CsCl, blende…), notion de modèle, liens vers « Architecture de la matière » (`atome`) et « Structure des molécules » (`molecules`), hors-programme signalé.
- §1 : verres métalliques, évaporation lente ou rapide ; exemple chiffré du polyéthylène semi-cristallin (\(\rho=x\rho_c+(1-x)\rho_a\)).
- §7 : semi-métaux, lien vers le tableau périodique d'`atome` (§9), énergies de cohésion chiffrées (Hg 65 à W 859 kJ·mol⁻¹) ; §9 : van der Waals « de l'ordre de 1 à 10 kJ·mol⁻¹ » (comme dans `molecules`).
- **§12 · Quatre familles de solides** (nouveau) : prévoir la famille d'un solide par la place de ses éléments et la différence d'électronégativité, tableau de synthèse (entités, cohésion, énergie et direction, propriétés), solubilisation des solides ioniques et moléculaires (renvoi à `molecules` §10 et §11), exemple « prévoir sans mesurer », erreur classique.
- **§13 · Modèles cristallins, logiciel et positions réduites** (nouveau) : positions réduites et distance \(d=a\sqrt{(\Delta x)^2+(\Delta y)^2+(\Delta z)^2}\), modèles éclaté et compact, démarche avec un logiciel de visualisation, programme Python (exécuté et vérifié : sortie recopiée telle quelle) qui retrouve coordinence, compacité, masse volumique et habitabilités du cuivre, puis NaCl et le diamant.
- Méthodes : méthode 4 (étape en coordonnées réduites), méthode 9 (énergies harmonisées) ; encadré **« Pièges classiques du chapitre »** ajouté après la méthode 10.
- Exercices : EXO 02 gagne une Q4 (fluorine décrite par ses positions réduites : Ca–F 236,6 pm, F–F 273,2 pm, \(\rho=3{,}18\) g·cm⁻³) ; chaque énoncé qui utilise une structure autre que la CFC en donne la constitution (complété dans les EXO 05, 08 et 11).
- Téléphone : formules longues coupées (§4, §6 en `gathered`, deux formules des méthodes, EXO 05, EXO 11), tableau des métaux du §4 resserré. Restent : ce tableau (25 px de défilement) et les figures fixes larges (§7, §8, §10, défilement prévu).

**Erreurs et défauts corrigés** (toutes les données numériques recalculées en Python)

- Cuivre : \(\rho\) calculée 8,94 g·cm⁻³ (8,935) et non 8,93 (§4, tableau, méthode 10). EXO 04 Q3 : \(1{,}225\times10^7\) et non \(1{,}224\times10^7\) pm³.
- EXO 06 Q5 : « le plus grand site du fer α ne peut accueillir qu'une sphère de 19 pm » est faux (19 pm : sites octaédriques ; tétraédriques : 36 pm) ; énoncé et correction rectifiés.
- §7 : énergie de cohésion métallique « 100 à 900 kJ·mol⁻¹ » contredite par le mercure (65) : corrigée.
- Simulateur : paramètres arrondis (Cu 361, Fe 287 pm) et rayons ioniques tabulés (Na⁺ 102, Cs⁺ 167 pm, valeur de coordinence 6) incohérents avec le contact dans la maille affichée.
- Cartes mal rendues par `flashPretty` (« 12; », « (0, 74) », sigles CC/C en italique, « et/ou » et « 6/6 » pris pour des fractions) : 18 réponses réécrites en `\( … \)`, questions inchangées.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 11 § + hors programme | 13 § + hors programme | §12 et §13 nouveaux ; compléments aux §1, §4, §7, §9 |
| Schémas interactifs | 2 | 2 | `cri-cfc`, `cri-sites` vérifiés (contact, compacité affichée, habitabilités), inchangés |
| Méthodes | 10 | 10 | + « Pièges classiques du chapitre » ; méthodes 4 et 9 complétées |
| Exercices | 12 | 12 | EXO 02 Q4 nouvelle ; EXO 04 et EXO 06 corrigés ; Concours PT en dernier |
| Cartes | 36 | 45 | 9 ajoutées en fin de paquet (habitabilité, identifier par \(\rho\), métaux dans le tableau, prévoir la famille, diamant et graphite, rapports de rayons, \(\rho\) mesurée plus faible, sites d'un empilement compact, positions réduites) ; 18 réponses retouchées sur place ; `cat:'form'` sur 4, 5, 7, 8 |

Conservation de la progression : `node tools/regen/migration.js base.html index.html cri` donne
« cri : 36 → 45 ; états conservés 36/36 ».

**Simulateur `drawCri`** (`chapitres/interactif/cristallin.js`, balisage `cri-simu` d'`index.html`)

- Données revues et mises en accord avec le cours : cuivre 361,5 pm, fer α 286,65 pm, diamant 356,7 pm, NaCl 564,0 pm, CsCl 412,3 pm ; rayons des cations déduits du contact (\(r_+=d-r_-\) avec Cl⁻ 181 pm).
- **Six cas** (boutons `data-cri-mode`) : Cuivre (CFC), Fer α (CC), Diamant, NaCl, CsCl et **Sites (CFC)** (nouveau : fer γ à 912 °C, sites octaédriques et tétraédriques à leur habitabilité, octaèdre et tétraèdre de coordination, confrontation au carbone de l'acier).
- Six mesures par cas, toutes remplies : contact et rayon déduit, population, coordinence (avec \(r_+/r_-\) et son seuil pour les ions), compacité (et part du volume au rayon affiché), masse volumique calculée, **confrontation au réel** (valeur mesurée et écart : 0,3 % pour le cuivre, moins de 0,1 % ailleurs).
- Cadrage calculé pour que les sphères au contact restent dans la toile (ordinateur et téléphone), légende coupée à la largeur de la toile ; ligne de hauteur `#cri-canvas` inchangée.
- Vérifié par un script de captures (6 cas × 2 rayons, ordinateur et téléphone) : toile peinte, badge rempli, aucune mesure vide, aucune erreur ; thèmes clair et sombre par la suite `site`.

**Fiche de révision** : `fiches/src/cristallin.html` (`data-annee="1"`), **2 pages** en aperçu
(`node tools/fiches.js cristallin --apercu`), pages relues. `--site` n'a pas été lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : messages des fiches (cristallin absente de
`__FICHES` ; onglets « fiche » sans fiche du lot PC-5, déjà présents à la base) et une erreur **préexistante à la
base, hors de mon périmètre** : `equilchim` → `drawEq` non défini ; `check_js.py` : 0 bloc en erreur ;
`node --check chapitres/interactif/cristallin.js` OK ; suite `mobile --chapitres=cristallin` : OK ; suite
`site --chapitres=cristallin` : tout est OK pour cristallin, seul échec le même `equilchim` → `drawEq` ;
`apercu-chapitre.js cristallin` ordinateur et `--telephone` : aucun problème, captures relues.

**Points d'attention**

- `equilchim` (`drawEq` absent de `chapitres/interactif/equilchim.js`) fait échouer `validate.py` et la suite `site` dès la base `c216f8e` : à régler par le rédacteur de ce chapitre.
- Registre des fiches : à composer par le coordinateur avec `node tools/fiches.js --site`.
- Le §12 recoupe volontairement les §7 à §10 (synthèse demandée par l'introduction du programme) ; les données d'électronégativité et d'interactions renvoient à `atome` et `molecules` sans les redéfinir.
