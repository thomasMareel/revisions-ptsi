# Rapport — régénération 1A : cinept (Cinématique du point), lot PC-3

Base : `d6a8265`. Inventaire : `docs/programme-ptsi/physique-chimie/cinept.md` (partie 2.1 du programme
PTSI, thème 2, premier semestre). `CHAPTERS`, `CHAP_GROUPS` et la hauteur de toile (`#cpt-canvas{ --h:520px; }`)
n'ont pas été modifiés.

**Ajouts au cours (§1 à §9 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit au plus près du texte officiel : les capacités, chacune avec ses §, le commentaire du programme (projections et dérivations, algébrisation, analyses qualitatives des mouvements rectilignes et circulaires), ce qui n'est pas exigible (vitesse et accélération en sphériques, composition des vitesses) et les renvois aux chapitres voisins (`mecpt`, `energie`, `oscill`, `mcinc`, `chcentral`, `mvtsolide`, SI « Cinématique », « Méthodes numériques »).
- §2 : paragraphe « Projeter un vecteur » (\(v_x=\vec v\cdot\vec e_x\)) ; paragraphe « Déplacement élémentaire » réécrit (une coordonnée à la fois, trièdre fixe) ; **nouvelle figure** des coordonnées cartésiennes et du déplacement élémentaire (projeté \(H\), pavé de côtés \(\mathrm dx\), \(\mathrm dy\), \(\mathrm dz\), diagonale \(\overrightarrow{MM'}\)).
- §6 : figure des tirs **redessinée à l'échelle** (même échelle sur les deux axes, portées 20,4 / 35,3 / 40,8 m marquées) ; équations horaires du tir nommées dans le Formulaire.
- §9 : chronophotographie **redessinée** à partir des données exactes du programme Python (vitesses en \(M_1\), \(M_3\), \(M_5\), \(M_7\), accélérations bruitées en \(M_1\) à \(M_7\), corde en \(M_3\)) ; l'« Erreur classique » renvoie au nouveau mode « Pointage vidéo » du simulateur.
- **§10 · Mouvement rectiligne : lire x(t), v(t) et a(t)** (nouveau) : grandeurs algébriques, pente, aire algébrique, demi-tour, accéléré ou ralenti (signe de \(v_xa_x\)) ; **figure** des graphes d'un métro entre deux stations ; exemples du métro (787,5 m en 65 s), de la balle lancée verticalement et du piston sinusoïdal (\(v_{\max}\approx13{,}5\ \text{m·s}^{-1}\), \(a_{\max}\approx4{,}2\times10^3\ \text{m·s}^{-2}\)) ; erreur classique.
- **§11 · Synthèse** (nouveau) : cartésiennes en un paragraphe, tableau cylindriques / sphériques (paramètres, position, déplacement élémentaire, vitesse, accélération, quand les choisir), tableau des mouvements de référence (mouvement, outil, à retenir) et démarche en quatre étapes.
- Méthodes : **Méthode 10 — Analyser un mouvement rectiligne sur ses graphes** (ascenseur : 24 m, ±1,0 m·s⁻²) et section finale **« Pièges classiques »** (9 pièges).
- Exercice 02 : nouvelle **Q4** (tracer \(v_x(t)\) et \(x(t)\), distance d'arrêt par l'aire : 25 + 41,7 = 66,7 m).
- Mise en page pour le téléphone : une trentaine de formules coupées (`gathered`, `aligned`, phrases scindées), cinq figures recadrées ou redessinées plus étroites, tableaux de synthèse ramenés à la largeur de l'écran (358 px). Il ne reste **aucune formule qui défile** au téléphone (Cours, Méthodes, Exercices à 0).
- Tous les calculs numériques du cours, des méthodes et des exercices ont été refaits (à la main et en Python) ; ils sont justes, à l'exception des points ci-dessous.

**Erreurs et défauts corrigés**

- Méthode 9, exemple : l'écart de \(a_y\) (\(-11{,}9\) au lieu de \(-9{,}81\ \text{m·s}^{-2}\)) était attribué à « une erreur de pointage de 2 mm », sans justification. Le numérateur (\(-0{,}019\) m) est maintenant calculé, et la conclusion est juste : des erreurs de l'ordre du millimètre suffisent.
- Exercice 05, Q3 : l'autre racine était donnée comme \(+1{,}38\) s « pour une bille lancée vers le haut » ; c'est \(-1{,}38\) s, instant antérieur au lancement, écartée.
- Exercice 10 : l'énoncé « rappelait (cours de mathématiques) » la formule \(\rho=(1+f'^2)^{3/2}/|f''|\), alors que la courbure n'est au programme de mathématiques qu'en 2ᵉ année (PT) ; il dit maintenant « On admet que… ».
- Cartes :
  - la carte 8 (flèche) s'affichait faussement (\(v_0^2\sin\frac{^2\alpha}{2g}\)) ;
  - les cartes 3, 6, 16, 18 (\(m/s\) composé comme une fraction en italique), 21, 24 et 39 (\(tr/min\) en fraction) étaient mal composées : réécrites en `\( … \)` ;
  - la carte 12 parlait de « terme de Coriolis » pour \(2\dot r\dot\theta\), abus de langage : question reformulée (réponse inchangée) ;
  - la carte 13 disait \(r\dot\theta^2\) « toujours négative » : réponse réécrite (\(-r\dot\theta^2\) est le terme toujours négatif) ;
  - la carte 25 ne précisait pas l'orientation de l'axe \(Oy\) ; la carte 18 passe en `cat:'val'` (c'est une valeur, pas une formule).

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 9 § + hors programme | 11 § + hors programme | §10 Mouvement rectiligne, §11 Synthèse |
| Figures | 7 | 9 | coordonnées cartésiennes (§2), graphes du métro (§10) ; tirs (§6) et chronophotographie (§9) redessinés |
| Méthodes | 9 | 10 | Méthode 10 + « Pièges classiques » |
| Exercices | 12 | 12 | exercice 02 : + Q4 ; exercices 05, 08, 10, 11 et Concours corrigés ou remis en forme |
| Cartes | 39 | 45 | 6 ajoutées en fin de paquet (cartésiennes, trièdre sphérique, circulaire non uniforme, graphe de \(v_x(t)\), rectiligne sinusoïdal, relatif / absolu), 11 corrigées sur place |

Conservation de la progression : `node tools/regen/migration.js base.html index.html cpt` donne « cpt : 39 → 45 ; états conservés 39/39 ; question et réponse retouchées : 18←18 ». Seule la carte 18 a ses deux champs retouchés (les deux étaient mal composés) ; elle garde son propre état. Toutes les autres retouches portent sur un seul champ.

**Simulateur `drawCpt`** (`chapitres/interactif/cinept.js`, balisage `cpt-simu`)

- Vérification des 4 cas existants : la physique est juste (formules exactes de \(\vec v\), \(\vec a\), \(\rho\), cycloïde).
- Défauts corrigés :
  - mode polaire : échelles fixes en pixels, d'où des flèches démesurées ou invisibles selon les réglages. Elles sont maintenant à l'échelle du mouvement (la plus grande du cycle mesure 0,6 rayon du dessin, plancher de 40 px), avec les projections de \(\vec a\) sur la base, le rayon \(OM\), et des libellés de base décalés pour ne plus chevaucher \(\vec v\) ;
  - mode polaire : badge unique ; il distingue maintenant immobile, rectiligne, circulaire uniforme, circulaire non uniforme, spirale et cas général ; la note employait \(\alpha\) pour \(\ddot\theta\) (conflit avec l'angle de tir) ; le terme \(2\dot r\dot\theta\) est affiché à part ;
  - mode Frenet : la note écrivait \(x=a\cos\omega t\) (conflit avec l'accélération), désormais \(A\), \(B\) ; badge constant, désormais selon le mouvement (accélère, ralentit, sommet, cercle) ; projections de \(\vec a\) sur \(\vec T\) et \(\vec N\) ; mesure « angle entre \(\vec v\) et \(\vec a\) » au lieu de l'excentricité (déjà affichée par son réglage) ;
  - mode tir : composantes \(v_x\) (constante) et \(v_y\) dessinées et affichées ; flèches à l'échelle du dessin au téléphone ; badge : angle complémentaire de même portée ;
  - mode roue : aucune accélération dessinée, roue minuscule (rayon 20 px au téléphone, coupée à gauche au départ), mesures constantes. Maintenant : \(\vec a\) (vers le moyeu, \(V^2/R\)), vitesse du centre \(\vec v_C\), un tour (et quart) de roue à plus grande échelle, angle tourné et distance parcourue par le centre (\(x_C=R\theta\)).
- **Nouveau 5ᵉ cas : « Pointage vidéo »** (bouton `data-cpt-mode="video"`, réglages `cpt-ips` cadence 10 à 60 images/s et `cpt-err` erreur de pointage 0 à 3 mm, avec `<label for>`). Une balle lancée (\(v_x=1{,}5\), \(v_{y0}=3{,}0\ \text{m·s}^{-1}\)) est « filmée » ; les positions pointées portent un bruit gaussien reproductible ; vitesses et accélérations par différences centrées (flèches), \(\vec g\) de référence, apparition des points image par image si l'animation tourne. Mesures : \(\Delta t\) et nombre de positions, étendue des \(a_y\), écart type attendu \(\sqrt6\,\delta/\Delta t^2\), \(g\) par ajustement d'une parabole (moindres carrés), étendue des \(v_x\). Vérifié : erreur nulle → \(a_y=-9{,}81\) exactement (les différences centrées sont exactes sur une parabole) ; 25 images/s, 1 mm : \(a_y\) de \(-13{,}0\) à \(-6{,}5\), \(g\) ajusté 9,80 ; 60 images/s, 1 mm : \(a_y\) de \(-28\) à \(+9\), \(g\) ajusté 9,80. Le §9 du cours y renvoie.
- Badges sans tiret bas (le badge est un `inline-flex` : un indice `<sub>` y devenait un élément séparé par un espace).
- Captures sur ordinateur et au téléphone regardées pour 14 réglages (5 cas) ; aucune erreur JS ; chaque cas peint la toile, badge renseigné, aucune mesure vide.

**Fiche** : `fiches/src/cinept.html`, `data-annee="1"`, **2 pages**.
- Bandeau « Les trois systèmes de coordonnées » : tableau cartésiennes / cylindriques / sphériques (base, position, lien, déplacement élémentaire, vitesse, accélération ; non exigible et hors programme signalés), dérivées de \(\vec e_r\), \(\vec e_\theta\).
- Sections §1, §2, §5 à §11, puis « Pièges classiques ».
- `node tools/fiches.js cinept --apercu` donne ✓ ; les deux pages ont été regardées (seconde page : colonne de droite remplie aux trois quarts).
- `--site` n'a pas été lancé (c'est l'intégrateur qui le fait).

**Contrôles**

- `node tools/chapitres.js` : OK (184 chapitres).
- `validate.py` : seuls restent les messages sur les fiches (registre non régénéré), tolérés.
- `check_js.py` : 0 bloc en erreur. `node --check chapitres/interactif/cinept.js` : OK.
- Suite `site --chapitres=cinept` : TOUT EST OK (15 contrôles).
- Suite `mobile --chapitres=cinept` : TOUT EST OK (16 contrôles).
- `apercu-chapitre.js cinept` sur ordinateur et au téléphone : ✓ aucun problème, aucune information « formule qui défile ». Captures regardées (Cours, Méthodes, Simulateur, Exercices et 45 cartes).

**Points d'attention**

- Le simulateur a maintenant 5 cas ; le paragraphe d'introduction et l'encadré « Formules du cours » de l'onglet le disent.
- `docs/programme-ptsi/physique-chimie/README.md` ne liste que le lot PC-1 : la ligne de `cinept.md` est à ajouter à l'intégration du lot (fichier hors de ma liste).
- La suite `interactions` n'a pas été lancée (consigne) ; la vérification de ses critères pour ce simulateur (≥ 3 cas, toile peinte, badge, mesures) a été rejouée à part, au script.
