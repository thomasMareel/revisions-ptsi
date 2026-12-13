# Rapport — régénération 1A : optiqued (Optique ondulatoire), lot PC-2

Base : `25d3560`. Inventaire : `docs/programme-ptsi/physique-chimie/optiqued.md`.

## Ajouts et corrections

- **Cours** (`chapitres/optiqued.html`, § 1 à 8 gardés avec leurs titres) :
  - bloc « Au programme » réécrit d'après le programme 2021 (partie 1.6, capacités expérimentales, risque optique), avec les renvois vers `optgeo` (sources, spectromètre), `ondes` (interférences acoustiques) et `optique` (collimateur, lunette autocollimatrice) ; liste de ce qui est vu en 2ᵉ année ;
  - §1 : la lumière est rattachée au champ électromagnétique ; le modèle scalaire, le lien éclairement ↔ moyenne de \(s^2\) et les temps de réponse sont signalés « vus en 2ᵉ année » (encadré) ;
  - §3 : le « contraste » du schéma interactif est signalé comme notion de 2ᵉ année ;
  - §8 : vérification \(i = f(D)\) par une droite passant par l'origine et régression ; puce « Sécurité (risque optique) » ; nouvelle sous-partie « Mesurer sur une image numérique » (étalon, pointés au pixel, incertitude composée, exemple complet 633 ± 15 nm) ; la lumière blanche devient un complément signalé « hors programme en PTSI (vu en 2ᵉ année) » ;
  - **nouveau §9 « Mesurer une longueur d'onde au goniomètre à réseau »** (capacité expérimentale absente de la base) : réseau, pas et traits/mm, relation des réseaux fournie (établie en 2ᵉ année), d'où elle vient (encadré dépliable), schéma SVG du goniomètre vu de dessus, réglages, mesure entre les ordres ±1 et pourquoi, incertitude \(u(\theta)/\tan\theta\), exemple de la raie verte du mercure, étalonnage, erreurs classiques, renvoi au simulateur ;
  - liste « ce que l'on verra en 2ᵉ année » mise à jour (réseau : relation établie en 2ᵉ année) ;
  - téléphone : toutes les formules qui défilaient (24 dans la base) sont coupées (`aligned`, formule en ligne scindée au signe =, calculs écrits avec leurs unités, tableau de données transposé) ; il n'en reste aucune dans Cours, Méthodes et Exercices.
- **Méthodes** (10 → 10, plus « Pièges classiques ») : méthode 5 complétée (régression, incertitude) ; **nouvelle méthode 8** « Mesurer une longueur d'onde au goniomètre à réseau » ; l'ancienne méthode 8 (lumière blanche) devient la 9, titrée « hors programme en PTSI, vu en 2ᵉ année » ; les anciennes méthodes 9 (diffraction) et 10 (lames minces), hors des deux programmes, sont fusionnées en une méthode 10 « pour aller plus loin ».
- **Exercices** (12 → 12, dont 1 Concours PT) :
  - les deux exercices de lame sur un trajet sont fusionnés en un exercice 5 complet (décalage, sens, comptage des franges, mesure d'une épaisseur avec incertitude) ;
  - **nouvel exercice 6** « Mesurer une longueur d'onde avec des fentes d'Young : régression et incertitude » (programme Python `np.polyfit` + Monte-Carlo, exécuté ; écart normalisé ; terme dominant) ;
  - l'exercice « Réseau de diffraction — spectromètre », titré à tort « hors programme en PTSI », devient l'exercice 7 « Goniomètre à réseau » (lectures, incertitude, ordre maximal, doublet du sodium dans les ordres 1 et 2) ;
  - exercice 8 (lumière blanche) titré « hors programme en PTSI, vu en 2ᵉ année » ; scories corrigées (un `<p>.</p>` isolé, une virgule en tête de paragraphe) ; tous les calculs refaits.
- **Cartes** (37 → 45) : réponses corrigées sur place (interfrange, lame, Fresnel en \(\mathcal E\), relation des réseaux fournie en 1ʳᵉ année, Rayleigh, réflexion, visible 400–750 nm, diffraction, détecteur et lumière blanche avec préfixe « vu en 2ᵉ année », réseau et ordre 0 sans faux préfixe « hors programme ») ; cartes à formules mêlées réécrites en `\( \)` ; carte « Phénomène de Gibbs » supprimée (hors sujet, en double avec la carte de `sig`) ; 9 cartes ajoutées en fin de paquet (intensité des trous d'Young, \(\delta = n\,a\sin\theta\), lame et ordre 0, goniomètre, ordres ±1, deux incertitudes, photo et étalon, laser).

## Comptes (avant → après)

| | Avant | Après |
|---|---|---|
| Sections du cours | §1 à §8 | §1 à §9 |
| Méthodes | 10 | 10 |
| Exercices | 12 | 12, dont 1 Concours PT |
| Cartes | 37 | 45 (14 `form`, 1 `val`) |

## Simulateur

`drawYoung` (`chapitres/interactif/optiqued.js`), vérifié et enrichi ; 5 cas au lieu de 4 :

- **corrections** : graduations verticales fausses (5 graduations étiquetées « 0, 2, 5 » sur une échelle de 4,6 ; « 0,0 ; 0,6 ; 1,1 » ; « 2,3 ; 4,5 ; 6,8 ; 9,1 ») remplacées par des échelles rondes ; axe « ℰ/ℰ₀ » comme le cours ; courbe des fentes d'Young à l'encre du chapitre (le vert-jaune de la raie était illisible sur la feuille) ; repères de l'ordre 0 sans lame et avec lame placés chacun contre sa bande ; libellé « épaisseur décelable » clarifié ; au téléphone, le spectre cannelé n'était plus coupé ;
- **Mesurer λ** : sur ordinateur, tableau des six mesures simulées et calcul de la pente sous la bande ;
- **nouveau cas « Goniomètre à réseau »** (§9) : goniomètre vu de dessus aux angles réels (collimateur, réseau, ordres, lunette sur +p et −p, angle 2θ), lectures à la minute d'arc, λ₀ par le demi-écart des ordres ±p et par l'angle compté depuis l'ordre 0, incertitude ; réglages : traits/mm, raie (Hg, Na, He-Ne, H), défaut d'orientation du réseau, ordres pointés ; graphe de l'erreur sur λ₀ en fonction du défaut d'orientation pour les deux méthodes (premier ordre contre second ordre). Couleur des raies par `__interactif.rgbLambda`.
- Panneau `od-simu` d'`index.html` : bouton et quatre réglages du nouveau cas, texte d'introduction et encadré mis à jour. Hauteur de toile inchangée (540 px).

Captures regardées : ordinateur, téléphone, thème sombre, cas d'un ordre inexistant (badge d'alerte, aucune mesure vide).

## Fiche

`fiches/src/optiqued.html` (`data-annee="1"`) : **2 pages**, composée avec `--apercu` (✓), pages regardées : colonnes équilibrées, rien de coupé. Registre non régénéré (pas de `--site`).

## Contrôles

- `node tools/chapitres.js` : OK.
- `python3 tools/validate.py` : seules restent les erreurs sur les fiches (registre non régénéré, tolérées).
- `python3 tools/check_js.py` : `blocs en erreur: 0` ; `node --check chapitres/interactif/optiqued.js` : OK.
- `node tools/regen/migration.js` : « od : 37 → 45 ; états conservés 36/37 ; PERDUS : 18 » ; la seule carte perdue est la carte « Phénomène de Gibbs », supprimée volontairement (voir Points d'attention). Cartes 2, 5 et 8 : question et réponse retouchées, états conservés (2←2, 5←5, 8←8) ; les autres retouches de texte (dont la carte 43) gardent leur état.
- Suites `--chapitres=optiqued` : `site` TOUT EST OK (15 contrôles), `mobile` TOUT EST OK, `interactions` TOUT EST OK (48 contrôles). Un premier passage d'`interactions` avait échoué : 10 contrôles « Target crashed » (Chromium tué faute de mémoire, conteneur partagé) et un contrôle de défilement sur `coniques`, hors de ce chapitre ; relancée seule, la suite est passée entièrement.
- `apercu-chapitre.js optiqued` (ordinateur) et `--telephone` : ✓ aucun problème, aucune information ; plus aucune formule qui défile (la dernière, celle de la carte 43, est écrite en somme de carrés) ; captures regardées (cours, méthodes, exercices, simulateur, 45 cartes).

## Points d'attention

- **Carte supprimée** : « Phénomène de Gibbs » n'avait rien à faire dans l'optique ondulatoire et double la carte « À quoi correspond le phénomène de Gibbs ? » du paquet `sig` ; sa progression est perdue (seule perte signalée par `migration.js`). La garder aurait porté le paquet à 46 cartes.
- Le réseau était présenté comme hors programme alors que la mesure au goniomètre à réseau est une capacité expérimentale exigible de PTSI : corrigé (§9, méthode 8, exercice 7, cartes).
- Exemple numérique du §9 : avec des lectures arrondies à la minute, le simulateur donne 546,3 nm pour la raie à 546,1 nm, écart compatible avec l'incertitude affichée (0,2 nm).
- Le contrôle « formules composées au fil du défilement » de la suite `interactions` a échoué une fois sur `coniques` (« la dernière section est à -79 px »), puis est passé à la relance : peut-être un contrôle instable sous charge, à surveiller (hors de ce chapitre).
