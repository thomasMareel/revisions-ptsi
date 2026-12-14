# Rapport — régénération 1A : energie (Énergie mécanique), lot PC-3

Base : `d6a8265`. Inventaire : `docs/programme-ptsi/physique-chimie/energie.md` (partie 2.3 du programme
PTSI, « Approche énergétique du mouvement d'un point matériel », avec les capacités énergétiques de la partie
1.4 sur les oscillateurs). `CHAPTERS` n'a pas été modifié.

**Ajouts au cours (§1 à §11 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit : capacités officielles abrégées fidèlement, renvois aux § (jusqu'au §12), ce qui relève d'autres chapitres et ce qui est hors programme.
- §1 à §8 : formules longues mises en `aligned` (lisibles au téléphone) ; §3 : sous-partie « gradient et lignes de niveau » (\(\vec F=-\overrightarrow{\text{grad}}\,E_p\)), avec une figure et un exemple à deux dimensions ; §4 : tableau des énergies potentielles usuelles en trois colonnes ; §6 : « vitesse en chaque point » lue sur le graphe ; §8 : exemple du ressort vertical (le poids ne fait que déplacer l'équilibre) et paragraphe « Et près d'un équilibre instable ? ».
- **§12 · Du graphe d'énergie potentielle au portrait de phase** (nouveau) : trajectoire de phase \(\dot x=\pm\sqrt{2(E_m-E_p)/m}\), tableau de correspondance point par point, schéma interactif `eme-lecture` (graphe de \(E_p\) et portrait de phase sur le même axe, \(E_m\) réglable, point animé dans chaque zone, séparatrice, centres et col), exemple « esquisser un portrait de phase » en cinq étapes, renvois à `chcentral` et `rlc`, encadré d'erreurs classiques. C'est la « capacité prédictive des analyses graphiques » du commentaire du programme.
- Schéma `eme-zones` (§6) : équilibres stables et instables marqués et nommés.
- Méthodes : la méthode 6 gagne l'étape « portrait de phase » ; « Pièges classiques » gardés.
- Exercices : nouvel **EXO 03 « Lire un graphe d'énergie potentielle »** (★, palet sur rail aimanté, figure : équilibres, force lue sur la pente, état lié, barrière, puits de droite, portraits de phase) ; anciens 03 à 10 renumérotés 04 à 11 ; Concours PT en dernier.
- Tous les renvois en clair à d'autres chapitres sont devenus des liens (`mecpt`, `lorentz`, `estat2a`, `oscill`, `pynum`, `mvtsolide`, `chcentral`).
- Téléphone : une vingtaine de formules coupées (`aligned`, phrases scindées). Restent quelques formules affichées qui défilent dans leur cadre de moins de 30 px (EXO 06, 07, 10, Concours) et les figures fixes larges.

**Erreurs et défauts corrigés**

- §10 : nombres écrits avec un point décimal (2.75 s, 2.01 s) ; la méthode d'Euler « doublerait » l'énergie : faux sur la durée montrée, remplacé par « augmenterait de plus d'un tiers » (calcul refait).
- Ancien EXO 09 (EXO 10), Q3 : 6 670 km au lieu de 6 660 km. Concours, D2 : dernier passage à 0,33 s et non 0,36 s.
- Schéma `eme-zones` : le domaine commençait sous le mur de gauche (portion de courbe hors du graphe).
- « Énergie potentielle effective » rangée dans « Pour aller plus loin » alors qu'elle est au programme du chapitre `chcentral` : retirée (renvoi au §12).
- Cartes : la carte 2 parlait de « fonction d'état » (vocabulaire de thermodynamique) ; la carte 12 (TEM) et une vingtaine d'autres étaient mal rendues (formules Unicode coupées par `flashPretty`) : réécrites en `\( … \)`.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 11 § + hors programme | 12 § + hors programme | §12 nouveau ; compléments aux §3, §4, §6, §8 |
| Schémas interactifs | 3 | 4 | `eme-lecture` (§12) ; figures fixes : + gradient (§3), + graphe de l'EXO 03 |
| Méthodes | 10 | 10 | + étape « portrait de phase » (méthode 6) ; « Pièges classiques » |
| Exercices | 11 | 12 | EXO 03 nouveau ; Concours PT en dernier |
| Cartes | 41 | 45 | 4 ajoutées en fin de paquet (travail du poids, lignes de niveau, graphe et portrait de phase, ressort vertical) ; 29 retouchées sur place |

Conservation de la progression : `node tools/regen/migration.js base.html index.html eme` donne « eme : 41 → 45 ;
états conservés 41/41 ; question et réponse retouchées : 25←25 » (la carte 25 garde son propre état).

**Simulateur `drawEme`** (`chapitres/interactif/energie.js`, balisage `eme-simu`)

- Vérification des 3 modes existants × 4 profils (ressort, pendule, double puits, molécule de Morse) : physique juste.
- **Nouveau mode « Équilibres et force »** (bouton `data-eme-mode="equilibres"`, réglage `eme-x0` : position de lâcher sans vitesse) : équilibres stables et instables marqués, tangente au point de lâcher, flèche de la force \(F=-\mathrm{d}E_p/\mathrm{d}x\), second graphe \(F(x)\).
- Tous les modes : points de rebroussement marqués, pastilles d'équilibre sur les deux graphes, séparatrice en tirets dans le portrait de phase, légendes en ligne au téléphone.
- Badges et mesures : ressort en mode « Petits mouvements » (profil exactement parabolique, au lieu de « grande amplitude »), « Équilibre final (stable) » toujours rempli en mode frottement, double puits au-dessus de la barrière correctement nommé « état lié ». `drawEme.etat` rempli dans tous les modes.
- Captures : 16 cas sur ordinateur, sous-ensemble au téléphone : tous peints, badge rempli, aucune mesure vide.

**Fiche de révision** : `fiches/src/energie.html` (`data-annee="1"`), **2 pages** en aperçu
(`node tools/fiches.js energie --apercu`). `--site` n'a pas été lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : seuls les messages des fiches (energie absente de
`__FICHES` ; onglet « fiche » sans fiche pour oscill, chcentral, mcinc, mvtsolide, cinept, mecpt, energie, déjà
présents à la base) ; `check_js.py` : 0 bloc en erreur ; `node --check` OK ; suites `site` et `mobile`
(`--chapitres=energie`) : OK ; `apercu-chapitre.js energie` ordinateur et `--telephone` : aucun problème,
captures relues.

**Points d'attention**

- Registre des fiches : à composer par le coordinateur avec `node tools/fiches.js --site`.
- Le §12 recoupe volontairement le §9 (portrait de phase) : le §9 garde la théorie, le §12 la lecture couplée
  des deux graphes, que le programme met en avant.
