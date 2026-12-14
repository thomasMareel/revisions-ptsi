# Rapport — régénération 1A : acidobase (Réactions acido-basiques), lot PC-5

Base : `c216f8e`. Inventaire : `docs/programme-ptsi/physique-chimie/acidobase.md` (partie 4.4.1 du programme
PTSI, volet acido-basique, avec la formation expérimentale §7-§8, la prévention du risque et la capacité
numérique de 4.1.1). `CHAPTERS` n'a pas été modifié.

**Ajouts au cours (§1 à §11 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit : notions et capacités officielles abrégées avec renvois aux §1 à §13,
  titrages en TP, aucune formule de pH exigible, tampons hors programme, renvoi à `precipitation` §10.
- §3 : « Ce qu'il faut savoir en dire » sur les huit exemples usuels (forme réelle en solution, ions
  spectateurs, H₂SO₄ diacide, HCO₃⁻ ampholyte). §6 : exemple « l'odeur qui trahit les ions ammonium ».
- §9 : titrage **simultané** (H₂SO₄, un seul saut) ; « Courbe simulée et courbe expérimentale » ; légende du
  titrage successif précisée (premier saut peu marqué, mieux vu sur la dérivée ou par conductimétrie).
- §10 : indicateur introduit en petite quantité (il réagit aussi) ; « Justifier le changement de couleur ».
- §11 (tampons) : encadré « Hors programme en PTSI (pour aller plus loin) » (le mot « tampon » n'est dans
  aucun programme PTSI ni PT ; seul l'étalonnage du pH-mètre en TP s'en sert).
- **§12 · Mise en œuvre d'un titrage : protocole, précision, sécurité** (nouveau) : méthode du protocole
  pH-métrique (étalonnage, prise d'essai, burette, ajouts, exploitation), choix des conditions (\(V_E\) de 10
  à 20 mL), incertitude composée et exemple du vinaigre (\(u(C)/C = 0{,}62\ \%\)), prévention du risque
  (pictogrammes, mentions H, tableau des produits, diluer un acide, Javel + acide, élimination), erreur classique.
- **§13 · Procédés : neutraliser, séparer, recycler** (nouveau) : neutralisation d'un effluent (chaux,
  calcaire, soude ; exemple chiffré), strippage de l'ammoniac (schéma SVG, dimensionnement), captage du CO₂,
  désulfuration ; c'est la capacité « illustrer un procédé de retraitement, de recyclage, de séparation ».
- « Pour aller plus loin · formules de pH » : tableau refait en deux colonnes (il débordait au téléphone).
- Méthodes : anciennes méthodes 5 et 6 fusionnées (« état final : totale ou équilibre ? ») ; ancienne 7
  (programmer) devient la 6 ; **nouvelle méthode 7 « Proposer ou justifier le protocole d'un titrage »** ;
  les quatre notices « Piège » regroupées en « Pièges classiques » en fin d'onglet.
- Exercices : EXO 01 Q5 (acide chlorhydrique commercial à 37 % : danger, dilution, précautions) ; EXO 04 Q5
  (strippage de l'ammoniac).

**Erreurs et défauts corrigés**

- §10 : pentes conductimétriques fausses d'un facteur 10 dans la légende et l'exemple (−3,0 ; +2,5 ; +0,91 au
  lieu de −30 ; +25 ; +9,1 mS·m⁻¹ par mL) ; la figure était juste.
- EXO 05 Q4 : \(x = \sqrt{K_a C'}\) écrit avec \(10^{-6,8}\) au lieu de \(10^{-7,8}\) ; EXO 03 Q2 : arrondi
  (71,5 % / 28,5 %).
- pH du vinaigre : 2,9 incohérent avec 1 mol·L⁻¹ d'acide acétique (2,4) : §2 et carte 35.
- Schéma `acb-titrage` : légende « pH = pKa » à la demi-équivalence, fausse pour un acide dilué ou trop
  dissocié : remplacée par la valeur calculée suivie du \(\text{p}K_a\).
- Simulateur : graduations irrégulières (7, 13, 27… mL), « pH à la demi-équivalence (= pKa) » trompeur,
  aucune limite de burette, nombre de sauts d'un polyacide déduit des seuls écarts de \(\text{p}K_a\).
- Cartes : une quinzaine mal rendues par `flashPretty` (fractions « AH/A⁻ », « fort/fort », « 37 °C »,
  « 25 mL » en italique) : réécrites en `\( … \)` ; OH⁻ → HO⁻, ⇌ → = .
- Toutes les autres données vérifiées par calcul : \(\text{p}K_a\), \(\text{p}K_e(\theta)\), zones de virage,
  conductivités molaires, courbes de titrage du §9, tampon, Concours PT, EXO 03, 06, 07, 08, 11 ; codes Python
  du §8 réexécutés (sorties identiques aux commentaires).

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 11 § + hors programme | 13 § + hors programme | §12 et §13 nouveaux ; compléments aux §3, §6, §9, §10, §11 |
| Schémas | 2 interactifs | 2 interactifs + 1 fixe | schéma du strippage (§13) ; `acb-distribution` vérifié, `acb-titrage` corrigé |
| Méthodes | 10 | 10 | 5 et 6 fusionnées, nouvelle méthode 7 (protocole) ; « Pièges classiques » |
| Exercices | 12 | 12 | + 2 questions (EXO 01 Q5, EXO 04 Q5) ; Concours PT en dernier |
| Cartes | 35 | 45 | 10 ajoutées en fin de paquet ; 19 retouchées sur place |

Conservation de la progression : `node tools/regen/migration.js base.html index.html acb` donne « acb : 35 → 45 ;
états conservés 35/35 ; question et réponse retouchées : 2←2 4←4 7←7 12←12 19←19 » (chacune garde son état).

**Simulateur `drawAcb`** (`chapitres/interactif/acidobase.js`, balisage `acb-simu`)

- **Titrage pH-métrique** : acide par la soude **ou base par l'acide chlorhydrique** (nouveau réglage
  `acb-esp`), six indicateurs (au lieu de trois), repère de la burette de 25 mL, badge de protocole (\(V_E\)
  au-delà de la burette, trop petit, saut trop peu marqué, puis indicateur adapté ou non), graduations
  régulières, pH à la demi-équivalence affiché à côté du \(\text{p}K_a\).
- **Conductimétrie** (nouveau mode) : acide fort ou faible titré par la soude, loi de Kohlrausch avec les
  \(\lambda\) du §10, eau ajoutée (`acb-eau`), case « Corriger la dilution » (`acb-corr`, avec son
  `<label for>`), segments ajustés et intersection, pentes affichées (−30,0 et +24,9 mS·m⁻¹ par mL pour
  l'exemple du cours).
- **Titrage successif** (remplace « Polyacide ») : polyacide à trois \(\text{p}K_a\) réglables, mélange
  HCl + acide acétique (exemple du §9), acide sulfurique ; chaque saut classé net, peu marqué ou absent.
- **Solution tampon** gardée, annoncée « pour aller plus loin ».
- Captures : 20 cas sur ordinateur et au téléphone : tous peints, badge rempli, aucune mesure vide.

**Fiche de révision** : `fiches/src/acidobase.html` (`data-annee="1"`), **2 pages** en aperçu
(`node tools/fiches.js acidobase --apercu`). `--site` n'a pas été lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : messages des fiches (acidobase absente de
`__FICHES` ; onglets « fiche » sans fiche du lot PC-5) et `equilchim : drawFn 'drawEq' … non définie`, déjà
présent à la base (simulateur d'`equilchim` en cours d'écriture dans son propre lot) ; `check_js.py` : 0 bloc
en erreur ; `node --check` OK ; suite `mobile --chapitres=acidobase` : tout est OK ; suite `site
--chapitres=acidobase` : 14 contrôles sur 15, le seul échec étant « drawFn déclarés et existants : equilchim →
drawEq » (même cause que ci-dessus, étrangère à ce chapitre ; simulateur acidobase peint en clair et en sombre,
aucune erreur console) ; `apercu-chapitre.js acidobase` ordinateur et `--telephone` : « ✓ aucun problème »,
captures relues. Au téléphone, une vingtaine de formules affichées et le schéma du strippage défilent dans leur
cadre (comportement prévu du site pour garder des libellés d'au moins 12 px).

**Points d'attention**

- Registre des fiches : à composer par l'intégrateur avec `node tools/fiches.js --site`.
- `docs/programme-ptsi/physique-chimie/README.md` : ajouter `acidobase` à la liste des inventaires (fichier
  hors de mon périmètre).
- Méthodes renumérotées (anciennes 5-6 fusionnées en 5, 7 → 6, nouvelle 7) : aucun renvoi extérieur au
  chapitre trouvé ; les vidéos ne renvoient qu'aux §, inchangés.
- Tampons : présentés comme « pour aller plus loin » (choix argumenté dans l'inventaire).
