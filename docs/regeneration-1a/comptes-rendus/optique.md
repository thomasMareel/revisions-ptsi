# Rapport — régénération 1A : optique (Optique géométrique — Lentilles minces, œil et appareil photographique), lot PC-2

Base `25d3560`. Inventaire : `docs/programme-ptsi/physique-chimie/optique.md`. Répartition avec
`optgeo` respectée : stigmatisme, miroir plan, conditions de Gauss et détecteur, fibre y sont
renvoyés, pas refaits.

**Ajouts au cours (§1 à §10 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit d'après le programme réel : capacités de la partie 1.1
  (avec le renvoi à `optgeo` §5 à §8) et capacités expérimentales « Former une image »,
  « Créer ou repérer une direction de référence », mesures de longueurs (viseur, image numérique).
- §1 : encadré « Rappel : les conditions de l'approximation de Gauss » (renvoi `optgeo` §7, lien
  avec le grain du détecteur).
- §3 : sous-partie « Objets virtuels » (construction, cas convergent et divergent) ; schéma
  interactif `opt-construction` étendu aux objets virtuels.
- §9 : sous-partie « Mesurer une longueur sur une image numérique » (étalon dans le même plan de
  front, exemple chiffré, incertitude, piège de la perspective).
- **§11 nouveau « Lunette autocollimatrice, collimateur, viseur »** : lunette de visée, réticule,
  axe de visée ; lunette autocollimatrice et figure exacte (miroir incliné, décalage
  \(2f'_1\theta\)) ; réglage en trois étapes ; formule \(d=f'_1\tan2\theta\approx2f'_1\theta\) ;
  collimateur ; viseur à frontale fixe ; exemple (focale d'une divergente par pointés, petit
  angle) ; erreur classique (accommoder, parallaxe, tirage).
- Mise en forme : espaces insécables entre nombres et unités (141) ; 25 formules qui défilaient au
  téléphone coupées ou resserrées (formules en ligne scindées, `aligned` pour 4 formules centrées) ; notation
  \(d_{\text{PP}}\), \(d_{\text{PR}}\) harmonisée avec les cartes.

**Corrections**

- Aucune erreur de calcul trouvée : tous les résultats du cours, des méthodes et des exercices ont
  été refaits (profondeur de champ 2,73 à 3,33 m et 2,16 à 4,91 m recalculées exactement).
- §2 : « une loupe de distance focale 50 cm » devient « une lentille convergente » ; la symétrie de
  \(F\) et \(F'\) est donnée comme propriété admise des lentilles minces dans l'air.
- Cartes : réponses des cartes 1, 7, 8, 11, 15, 17, 28, 32 et question de la carte 23 retouchées
  en place (Descartes sans barres de mesure algébrique, unités en italique, virgules lues comme des
  formules…).

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Méthodes | 10 | 10 | Méthode 6 complétée (instruments, non exigibles) ; Méthode 10 « Régler une lunette autocollimatrice, un collimateur, pointer au viseur » remplace l'ancienne méthode « instruments » ; liste « Pièges classiques » (8 points) en fin de panneau |
| Exercices | 12 | 12 | EXO 07 Q5 (focale d'une divergente au viseur), EXO 10 Q4-Q5 (réglage de la lunette autocollimatrice, petit angle) ; un « Concours PT » |
| Cartes | 33 | 43 | 10 ajoutées en fin de paquet ; `migration.js` : états conservés 33/33 |

**Simulateur `drawOpt`** (`chapitres/interactif/optique.js`, panneau `opt-simu`) : réécrit et
enrichi, 4 → 5 cas.

- Défauts relevés à la base : au téléphone, libellé de l'œil coupé ; deux rayons de couleurs
  voisines ; pas d'étiquettes \(A\), \(A'\), \(O\) ; flèche image bornée à ±6,5 et ne rejoignant
  plus les rayons ; image finale hors du cadre.
- Une lentille et deux lentilles : rayons de trois couleurs, étiquettes \(O\), \(F\), \(F'\),
  \(A\), \(A'\), \(A_1B_1\) placées sans chevauchement (sur un liseré du fond), cadrage qui suit
  l'image, objet virtuel signalé pour \(L_2\).
- L'œil : lisible au téléphone, image \(A'\) marquée quand elle n'est pas sur la rétine.
- **Nouveau cas « Appareil photo »** : diamètre de la tache en fonction de la distance de l'objet
  (échelle logarithmique), zone nette, seuil \(\varepsilon\) ; réglages focale, \(N\), mise au point,
  \(\varepsilon\) ; mesures : tirage, profondeur de champ, diamètre du diaphragme, hyperfocale,
  durée d'exposition. Valeurs identiques à celles du cours.
- Lunette : point \(B_1\), angles \(\alpha\) et \(\alpha'\).
- Badge renseigné et au plus une mesure vide dans chaque cas ; vérifié clair, sombre, téléphone.
- Ligne `#opt-canvas{ --h:480px; }` inchangée.

**Fiche** : `fiches/src/optique.html`, `data-annee="1"`, 2 pages pleines ; `node tools/fiches.js
optique --apercu` donne ✓ et les pages ont été regardées. Le registre n'a pas été régénéré.

**Contrôles**

- `node tools/chapitres.js` : OK.
- `validate.py` : seuls restent les messages sur les fiches (registre non régénéré).
- `check_js.py` : 0 bloc en erreur. `node --check chapitres/interactif/optique.js` : OK.
- Suite `site --chapitres=optique` : TOUT EST OK (15 contrôles).
- Suite `mobile --chapitres=optique` : TOUT EST OK (16 contrôles).
- `apercu-chapitre.js optique` (ordinateur, téléphone, sombre) : ✓, captures regardées.
  Au téléphone, seules défilent les figures SVG fixes (dont celle du §11), comme les autres
  figures du chapitre.

**Points d'attention**

- Au commit de base, le manifeste `__CHAPITRES` ne déclarait pas le simulateur `drawSim` de `rlc`.
  Le gestionnaire global de redimensionnement d'`index.html` appelle `drawSim()` sans garde. Avant
  `node tools/chapitres.js`, l'aperçu relevait donc 85 erreurs « drawSim is not defined ». Ce point
  est hors de mon périmètre : l'intégrateur régénère le manifeste.
- La distance hyperfocale \(H=f'+f'^2/(N\varepsilon)\), affichée par le simulateur, n'est établie
  que dans l'exercice « Concours PT » (D2), pas dans le cours.
- Schéma `opt-construction` : avec un objet virtuel loin de la lentille, les rayons sont coupés au
  bord du cadre, ce qui est voulu.
- Dans le cas extrême « deux lentilles très proches », les étiquettes s'empilent sous l'axe sur
  plusieurs rangées. Elles restent lisibles.
