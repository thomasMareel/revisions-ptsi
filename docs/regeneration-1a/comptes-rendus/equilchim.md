# Rapport — régénération 1A : equilchim (Équilibres chimiques), lot PC-5

Base : `c216f8e`. Inventaire : `docs/programme-ptsi/physique-chimie/equilchim.md` (partie 4.1.1 du programme
PTSI, « Description d'un système et de son évolution vers un état final », avec son commentaire sur les contextes
d'appui, la capacité numérique et, côté expérimental, « Mesures de grandeurs en chimie »). `CHAPTERS` n'a pas été
modifié (l'onglet Simulateur et `drawFn:'drawEq'` étaient déjà préparés).

**Ajouts au cours (§1 à §11 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » : puce « Formation expérimentale » (pH, conductivité, absorbance, étalonnage : §12),
  paragraphe des contextes d'appui demandés par le commentaire du programme (vie courante : eau gazeuse, air d'une
  salle ; vivant : dioxygène d'un lac ; laboratoire : acide éthanoïque ; industrie : four à chaux, gaz à l'eau,
  ammoniac), mention de l'onglet Simulateur.
- §8 : sous-partie **« Pression totale, volume fixé, gaz inerte »** : \(\Delta\nu_g\), formule nommée « Quotient
  de réaction d'un mélange gazeux » \(Q_r = \prod n_i^{\nu_i}\,(P/(n_{\text{gaz}}P^\circ))^{\Delta\nu_g}\), cas du
  volume fixé et de \(\Delta\nu_g = 0\), compression (facteur \((P'/P)^{\Delta\nu_g}\) : sens qui diminue le nombre
  de molécules de gaz), gaz inerte (aucun effet à volume fixé ; dilution à pression fixée) ; exemple **N₂O₄ dilué
  dans l'argon** (1 bar maintenu : \(4{,}15\alpha^2 + 0{,}15\alpha - 0{,}30 = 0\), \(\alpha\) = 0,251 au lieu de
  0,190 ; flacon rigide : 1,0 → 1,8 bar, \(\alpha\) inchangé) ; exemple **dioxygène dissous dans un lac**
  (\(K^\circ = 1{,}3\times10^{-3}\), 0,21 bar : 8,7 mg·L⁻¹, à comparer aux 6 mg·L⁻¹ d'une truite).
- §11 : renvoi au cas « Dichotomie » du simulateur (largeur \((b_0 - a_0)/2^n\)).
- **§12 · En travaux pratiques : mesurer une constante d'équilibre** (nouveau) : grandeurs mesurables (pression,
  pH, conductivité, absorbance), formule nommée « Lois de Kohlrausch et de Beer-Lambert », méthode en 4 étapes,
  exemple chiffré de l'acide éthanoïque par conductimétrie (cinq solutions de 1 à 20 mmol·L⁻¹, \(\tau\) de 12 % à
  3 %, \(K_a\) constant : \((1{,}58 \pm 0{,}01)\times10^{-5}\), p\(K_a\) = 4,80, incertitude-type de la moyenne),
  programme Python exécuté (sortie recopiée : `1.581e-05 1.1e-07 4.8`), spectrophotométrie, erreurs classiques ;
  liens vers `acidobase`, `cinetique` §9, `incertitudes` §2.
- « Pour aller plus loin » : le paragraphe sur Le Chatelier renvoie au §8 (démarche sûre : comparer \(Q_r\) à
  \(K^\circ\)).
- Téléphone et ordinateur : environ 35 formules coupées ou passées en `aligned` (formule de \(P_i\), équation ⟺,
  avancement, \(Q_r\) de NH₃, combinaison de constantes, Van 't Hoff, formules en ligne des méthodes et des
  exercices 01, 05, 08, 09, exemples des §1, §4 et §6 en fractions) ; tableau d'avancement du §4 resserré (en-têtes
  « C₃H₈, 5 O₂, 3 CO₂, 4 H₂O », lignes « initial, \(\xi\), final », équation au-dessus) ; plus aucune formule ne
  défile, ni sur ordinateur (3 avant) ni au téléphone (une trentaine avant).
- Méthodes : méthode 5, étape « Par une mesure » enrichie (conductivité, plusieurs états initiaux, §12) ;
  méthode 6, nouvelle étape « Après une perturbation » (formule du quotient d'un mélange gazeux) et compression de
  N₂O₄ de 1 à 2 bar dans l'exemple éclair (\(Q_r\) : 0,15 → 0,30, sens indirect) ; nouvel encadré **« Pièges
  classiques du chapitre »** (10 points) à la fin du panneau.
- Exercices : EXO 10 gagne une Q4 de conductimétrie (\(\sigma = 4{,}89\times10^{-2}\ \text{S·m}^{-1}\) →
  \(x = 1{,}25\times10^{-3}\ \text{mol·L}^{-1}\), \(K_a = 1{,}58\times10^{-5}\)) ; les trois exercices hors
  programme (EXO 12 à 14) passent avant le « Concours PT », qui termine désormais la liste. Tous les résultats
  numériques du cours, des méthodes et des exercices recalculés (scripts Python) : justes ; les quatre programmes
  Python existants extraits et exécutés : sorties conformes.

**Erreurs et défauts corrigés**

- Cartes 4 et 5 : Le Chatelier présenté comme « vu en 2ᵉ année » (il n'est au programme d'aucune des deux années,
  comme le dit le cours) et effet de la pression classé hors programme (il relève du critère \(Q_r\)/\(K^\circ\)).
- Carte 18 : \(\tau = \xi/\xi_{\max}\) au lieu de \(\xi_f/\xi_{\max}\) ; carte 13 : doublon de la carte 28,
  réécrite (four à chaux : \(K^\circ = P_{\mathrm{CO_2}}/P^\circ\)) ; carte 25 : question trompeuse (« étapes
  élémentaires ») ; cartes 7, 10, 17, 19, 21, 23, 24, 26 mal rendues par `flashPretty` (r de \(\Delta_r\) en
  italique, « Moles », « Ka », « 400°C », « 1mol·L⁻¹ ») : réécrites en `\( … \)`.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 11 § + hors programme | 12 § + hors programme | §12 nouveau ; compléments au §8 et au bloc « AU PROGRAMME » |
| Schémas interactifs | 2 | 2 | `eq-sens`, `eq-tau` inchangés |
| Méthodes | 11 (dont 1 hors programme) | 11 + « Pièges classiques » | étapes nouvelles aux méthodes 5 et 6 |
| Exercices | 15 (dont Concours PT et 3 hors programme) | 15 | EXO 10 Q4 ajoutée ; Concours PT placé en dernier |
| Cartes | 45 | 45 | aucune ajoutée ni retirée (plafond de 45 déjà atteint) ; 18 retouchées sur place (2, 4, 5, 6, 7, 10, 12, 13, 15, 17, 18, 19, 21, 23, 24, 25, 26, 39), le plus souvent la réponse seule |
| Simulateur | aucun | `drawEq`, 4 cas | voir ci-dessous |

Conservation de la progression : `node tools/regen/migration.js base.html index.html eq` donne « eq : 45 → 45 ;
états conservés 45/45 ; question et réponse retouchées : 10←10 17←17 » (paquet de même longueur et même ordre :
chaque carte garde son propre état).

**Simulateur `drawEq`** (`chapitres/interactif/equilchim.js`, balisage `eq-simu`, `#eq-canvas{ --h:540px; }`)

- Quatre cas (`data-eq-mode`), deux graphes superposés, états finaux résolus exactement par dichotomie sur
  \(\xi\) (\(\ln Q_r - \ln K^\circ\) croissante) ; chaque cas s'ouvre sur l'exemple chiffré du cours, que
  « Valeurs par défaut » restitue :
  - **Gaz à l'eau** CO + H₂O = CO₂ + H₂ (\(\log K^\circ\), trois quantités initiales) : \(\log Q_r(\xi)\) et
    \(\log K^\circ\) sur un même graphe (zones où une quantité serait négative grisées), flèche du sens
    d'évolution, barres des quantités initiales et finales ; défaut \(\tau\) = 54,2 % (3 mol d'eau : 79,5 % ;
    2 mol de CO₂ et de H₂ : sens indirect).
  - **Pression et gaz inerte** N₂O₄ = 2 NO₂ (pression, argon, case « Récipient rigide » avec son `<label for>`) :
    \(Q_r\) juste après l'ajout, \(\xi_f\) avec et sans argon, \(\xi_f\) en fonction de \(P\) ; défaut 0,190 ;
    1 mol d'argon : 0,251 à 1 bar maintenu, 1,84 bar et 0,190 à volume fixé.
  - **Rupture d'équilibre** CaCO₃(s) = CaO(s) + CO₂(g) (\(n_0\), \(V\)) : \(Q_r\) linéaire en \(\xi\) arrêté à
    \(n_0\), pression finale de CO₂ en fonction de \(n_0\) ; défaut 10,0 mmol : rupture, 0,089 bar ; 50,0 mmol :
    équilibre, \(\xi_{\text{éq}}\) = 22,4 mmol, 2,76 g restants.
  - **Dichotomie** du §11 pas à pas (étapes, pression) : intervalle \([a ; b]\) sur \(f(\xi)\), milieux successifs,
    \(\log(b - a)\) en fonction de l'étape et seuil \(10^{-9}\) (30 étapes) ; valeur exacte
    \(\sqrt{K^\circ/(K^\circ + 4P/P^\circ)}\).
- Captures des 10 réglages ci-dessus sur ordinateur et au téléphone : tous peints, badge rempli, aucune mesure
  vide, aucune erreur JS.

**Fiche de révision** : `fiches/src/equilchim.html` (`data-annee="1"`), **2 pages** en aperçu
(`node tools/fiches.js equilchim --apercu`), pages relues. `--site` n'a pas été lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : seuls les messages des fiches (equilchim absente de
`__FICHES` ; onglet « fiche » sans fiche pour les chapitres du lot en cours) ; `check_js.py` : 0 bloc en erreur ;
`node --check chapitres/interactif/equilchim.js` OK ; suites `site` (15 contrôles, simulateur peint en clair et en
sombre) et `mobile` (16 contrôles, aucun débordement à 390 px) avec `--chapitres=equilchim` : OK ;
`apercu-chapitre.js equilchim` (cours, méthodes, simulateur, exercices, 45 cartes) sur ordinateur et
`--telephone` : ✓ aucun problème ni avertissement, captures relues ; migration des cartes : 45/45.

**Points d'attention**

- Registre des fiches : à composer par l'intégrateur avec `node tools/fiches.js --site`.
- Le brief cite \(p^\circ\) ; le cours, comme les chapitres voisins, écrit \(P^\circ\) : gardé.
- 15 exercices (au-delà des 12 des consignes) : les trois exercices hors programme existaient à la base ; gardés,
  titrés comme tels, avant le Concours PT.
- Au téléphone, les légendes des deux schémas interactifs (`eq-sens`, `eq-tau`, inchangés) sont dans un cadre de
  figure qui défile de 155 px (`figure.schema.interactif.a-defiler`, 545 px pour 390) : comportement du socle des
  figures, déjà présent à la base, non signalé par `apercu-chapitre.js`.
- `docs/programme-ptsi/physique-chimie/README.md` (liste des inventaires) n'est pas dans mes fichiers modifiables :
  à compléter par l'intégrateur pour le lot PC-5.
