# Rapport — régénération 1A : chcentral (Mouvement dans un champ central), lot PC-3

Base : `d6a8265`. Inventaire : `docs/programme-ptsi/physique-chimie/chcentral.md` (partie 2.6 du programme
PTSI, thème 2, second semestre). `CHAPTERS` n'a pas été modifié.

**Ajouts au cours (§1 à §10 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit : capacités officielles avec leurs renvois (§1 à §10), commentaire du programme (discussion sur le graphe de \(E_{p,\text{eff}}\), étude détaillée limitée au cercle, ellipse affirmée), liens vers `mcinc`, `energie`, `cinept`, `mecpt` ; hors programme détaillé.
- §3 : tableau des énergies potentielles complété (origines, signe de \(f(r)\)).
- §4 : encadré « **Équation du mouvement radial** » (\(m\ddot r=mC^2/r^3+f(r)=-\mathrm dE_{p,\text{eff}}/\mathrm dr\)), second chemin vers la conservation de \(E_m\) ; encadré « **Le mouvement radial, étape par étape** » (description qualitative demandée par le programme).
- §9 : encadré « **Navigation, localisation, météorologie : pourquoi ces orbites** » (quatre signaux GNSS ; Argos et effet Doppler ; Meteosat et Metop) ; altitude géostationnaire rapportée au rayon équatorial (35 786 km), unicité de l'orbite ; ligne « polaire héliosynchrone » du tableau ; vitesse de libération en formule nommée.
- **§11 · Synthèse : démarche et ordres de grandeur** (nouveau, avant « Pour aller plus loin ») : grandeurs conservées et ce qu'on en tire, tableau \(E_m\) → bornes → trajectoire → exemples, démarche en cinq étapes, tableau d'ordres de grandeur (ISS, GPS, géostationnaire, Lune, Terre).
- Figures redessinées (SVG, lisibles au téléphone sans défilement) : §5 (répulsion coulombienne / ressort, \(r_{\min}\) et \(r_{\max}\) sur l'axe), §9 (orbites à l'échelle, barre d'échelle, un satellite par orbite), §10 (trajectoires `odeint`, orbites fermées sur un tour) et rosette.
- Méthodes : section finale « Pièges classiques » (12 pièges).
- Mise en page : une trentaine de formules coupées (`aligned`, phrases scindées en « …, soit … ») ; tableaux de §6 et §11 resserrés ; espaces insécables dans les nombres (« 35 786 km » n'est plus coupé). **Aucune formule qui défile**, ni sur ordinateur ni au téléphone.
- Tous les calculs numériques du cours, des méthodes et des exercices ont été refaits (script Python) ; ils sont justes.

**Erreurs et défauts corrigés**

- §4 : le renvoi au chapitre « Énergie mécanique » visait le §3 ; le mouvement conservatif à une dimension est au **§6**.
- §9 : « l'orbite géostationnaire est à plus de cinq rayons terrestres » devient « à 6,6 rayons terrestres du centre » ; l'altitude est donnée au-dessus de l'équateur.
- Concours PT, C2 : « six fois moins vite en énergie cinétique » corrigé (énergie cinétique 6,4 fois plus faible, vitesse 2,5 fois plus faible, \(\Delta E_p=2\,\Delta E_m\)).
- Cartes :
  - carte 15 : la justification « \(L=mrv\) donc \(v\) maximale quand \(r\) est minimal » est fausse hors des apsides ; elle passe par l'énergie, puis la loi des aires aux apsides ;
  - carte 24 : il manquait le plan équatorial et le sens de rotation ;
  - carte 7 : le cercle n'était pas distingué de l'ellipse ; carte 20 : force sans vecteur ni signe ;
  - cartes 10 et 11 : \(r_P\), \(v_P\) harmonisés en \(r_p\), \(v_p\) (notation du cours) ;
  - cartes 1, 3, 6, 14, 16, 17, 21, 22, 23, 26, 27, 29, 35, 39 à 42 : formules Unicode mal découpées par `flashPretty` (nombres et unités en italique, flèches) ou réponse trop longue au téléphone ; réécrites en `\( … \)`.
- Simulateur : le cas « Autres lois de force » affichait l'angle entre deux périastres modulo 360° (71,5° au lieu de 431,5°) et une « avance » de −288,5° au lieu de +71,5° : l'angle polaire est maintenant déroulé le long de la trace.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 10 § + hors programme | 11 § + hors programme | §11 Synthèse ; encadrés nouveaux aux §4 et §9 |
| Figures | 6 | 6 | 4 figures fixes redessinées ; schémas interactifs `cc-aires`, `cc-epeff` inchangés |
| Méthodes | 10 | 10 | + « Pièges classiques » (12) |
| Exercices | 12 | 12 | revérifiés ; formules longues scindées ; Concours C2 corrigé |
| Cartes | 43 | 45 | 2 ajoutées en fin de paquet (44 lois de Kepler et satellites, 45 orbites selon la mission), 25 corrigées sur place |

Conservation de la progression : `node tools/regen/migration.js base.html index.html cc` donne « 43 → 45 ; états conservés 43/43 ; question et réponse retouchées : 21←21 22←22 26←26 27←27 ». Ces quatre cartes, aux deux champs retouchés, gardent leur propre état (règle de contrepartie).

**Simulateur `drawOrbit`** (`chapitres/interactif/chcentral.js`, balisage `cc-simu`)

- Vérification des 4 cas existants : la physique est juste (conique prévue par \(E_m\) et \(C\), énergie potentielle effective, Hohmann, précession).
- **Nouveau cas « Satellites terrestres »** (bouton `data-cc-mode="satellites"`, curseur logarithmique `cc-h` de 200 à 50 000 km, aimanté sur 420, 817, 20 200, 23 222 et 35 786 km) :
  - vue depuis le pôle Nord **à l'échelle**, avec un point de l'équateur qui tourne avec la Terre (jour sidéral) ; orbite géostationnaire en tirets pour comparer ; horloge ;
  - mesures en vraies valeurs : altitude et rayon, vitesse, période, énergie mécanique massique, mouvement par rapport au sol (immobile à 35 786 km, sinon dérive en degrés par heure) ;
  - badge : orbite basse, moyenne, géostationnaire, au-delà ; valeurs revérifiées (200 km : 88,5 min ; 1 050 km : 106,2 min, 7,33 km/s ; 35 786 km : 23 h 56 min, 3,07 km/s).
- Autres retouches : relance automatique après une collision ou une fuite (lancement, énergie potentielle effective) ; flèche de vitesse légendée ; la constante des aires \(C\) remplace l'excentricité (hors programme) dans les mesures ; transfert : badge « Hohmann » renvoyant à la méthode 8, vitesses, poussées, durée et énergies \(-0{,}5\to-1/(1+r_2)\to-0{,}5/r_2\) ; légende sur deux lignes sur une toile étroite.
- Texte du panneau : chapeau et note revus (le transfert n'est plus présenté comme hors programme ; seule l'équation de la conique et les autres lois de force le sont).
- 5 cas : toile peinte, badge rempli, aucune mesure vide, en clair et en sombre ; `drawOrbit.etat` rempli dans chaque cas ; aucune erreur JS ; chaque case à cocher a son `<label for>`. Hauteur de toile inchangée (540 px).

**Fiche** : `fiches/src/chcentral.html`, `data-annee="1"`, **2 pages**.
- Bandeau « Deux constantes du mouvement, puis le champ newtonien » : constante des aires, \(E_{p,\text{eff}}\), tableau cercle / ellipse (vitesse, période, énergie, apsides), constantes numériques.
- Sections §1 à §10 (avec le transfert de Hohmann au §8 et le tableau des orbites au §9), puis « Pièges classiques ».
- `node tools/fiches.js chcentral --apercu` donne ✓ ; les deux pages ont été regardées. `--site` n'a pas été lancé (c'est l'intégrateur qui le fait).

**Contrôles**

- `node tools/chapitres.js` : OK.
- `validate.py` : seuls restent les messages sur les fiches (registre non régénéré), tolérés.
- `check_js.py` : 0 bloc en erreur. `node --check chapitres/interactif/chcentral.js` : OK.
- Suite `site --chapitres=chcentral` : TOUT EST OK (15 contrôles).
- Suite `mobile --chapitres=chcentral` : TOUT EST OK (16 contrôles).
- Étape « simulateurs » de la suite `interactions` rejouée à part pour `cc` (pas la suite entière) : 5 cas, toile peinte, badge rempli, 0 mesure vide, en clair et en sombre.
- `apercu-chapitre.js chcentral` sur ordinateur et au téléphone : ✓ aucun problème, aucun avertissement ni information. Captures regardées (Cours, Méthodes, Simulateur dans ses 5 cas, Exercices, 45 cartes).

**Points d'attention**

- Les cartes 21, 22, 26 et 27 ont leurs deux champs retouchés ; leur progression est conservée (`migration.js`).
- `docs/schemas-simulateurs.md` (ligne 181) décrit le simulateur de `chcentral` sans le cas « Satellites terrestres » : à compléter par l'intégrateur si on veut la liste à jour.
- Les blocs de code Python gardent des espaces insécables dans leurs commentaires (« 10 000 km ») ; le code lui-même est inchangé.
