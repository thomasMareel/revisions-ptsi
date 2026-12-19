# Rapport — régénération 1A : edo (Équations différentielles), lot MA-2

Base `c96ad74`. Inventaire : `docs/programme-ptsi/mathematiques/edo.md` (toutes les capacités des
parties b) et c) « Équations différentielles linéaires » du programme de PTSI sont couvertes ; méthode
d'Euler et critère de stabilité signalés non exigibles en mathématiques ; second membre \(P(t)\,e^{\lambda t}\),
ordre 2 à coefficients variables, variation des constantes, variables séparables signalés hors programme).

## Ajouts et corrections

- **Programme** : bloc « AU PROGRAMME · PTSI » gardé et précisé : l'introduction présente le simulateur ;
  l'item « Exemples issus des autres disciplines » renvoie aux §7 et §10 et dit que la stabilité est une
  capacité des outils mathématiques de physique-chimie ; nouvel item « Méthode d'Euler (§11) : non
  exigible en mathématiques » ; paragraphe hors programme corrigé (voir plus bas).
- **Cours** : §1 à §11 gardés (numéros et titres), aucune section nouvelle (rien ne manquait).
  - §1 : une solution d'ordre 2 est « deux fois dérivable ».
  - §5 : paragraphe « Champ de directions » (pente \(b(t) - a(t)\,y\), lien avec le simulateur).
  - §7 : paragraphe sur le simulateur (racines dans le plan complexe, parabole \(b = \frac{a^2}{4}\)).
  - §9 : **affirmation fausse corrigée** (la démonstration du théorème de Cauchy à l'ordre 2 n'est pas
    faite en 2ᵉ année : le théorème y est étendu aux coefficients variables, toujours admis) ; encadré
    « Pour comprendre (non exigible) » : unicité des constantes par un déterminant
    (\((r_2 - r_1)\,e^{(r_1 + r_2)t_0}\) ou \(e^{2r_0t_0}\)), solution réelle par conjugaison, la partie
    admise étant l'existence d'une solution particulière ; méthode écrite avec \(h_1\), \(h_2\) (le nom
    \(y_1\) servait déjà à \(y'(t_0)\)).
  - §10 et §11 : statut dit en tête (non exigibles en mathématiques ; capacités de physique-chimie),
    renvois à « Méthodes numériques » (§6) et « Circuit linéaire du premier ordre » (§9).
  - « Pour aller plus loin » et bloc programme : **statut 2ᵉ année corrigé** (l'ordre 2 à coefficients
    variables est au programme de PT, mais la variation des constantes et le wronskien n'y sont employés
    que guidés par l'énoncé).
  - Affichage : formules des §3, §4 et §8 resserrées ou mises en `aligned` (trois défilaient sur
    ordinateur) ; au téléphone, une trentaine de formules défilaient (cours et exercices) : longues formules
    en ligne coupées en deux formules voisines (`\(…\) \({}= …\)`), formules centrées mises sur
    plusieurs lignes (`aligned`, lignes de suite en `{}+` pour garder l'espacement) ; tableau du §1 en deux
    colonnes (situation et chapitre de physique, équation) dans un `div.table-wrap` (il faisait défiler
    toute la section). Exposants des légendes de figures en vrais exposants (`e<sup>−t</sup>` au lieu de
    `e^(−t)`, cinq légendes et un texte SVG). Plus aucune formule ne défile, ni sur ordinateur ni au
    téléphone (cours, méthodes, exercices, cartes).
- **Méthodes** : 10 → 10. Les encadrés « Piège » intermédiaires et le récapitulatif final sont regroupés en
  un encadré final « Pièges classiques » (7 pièges) ; introduction : « exemple éclair vérifié ».
- **Exercices** : 12 → 12 (deux questions ajoutées). Exercice 03 Q4 : coefficients complexes,
  \(y'' + (1 - i)\,y' - i\,y = 0\) (\(\Delta = 2i = (1 + i)^2\), racines \(i\) et \(-1\)). Exercice 07 Q4
  (difficulté ★★★) : solutions de \(t\,y' + y = \cos t\) sur \(\mathbb R\) tout entier (\(t\,y = \sin t\),
  unicité, \(y(0) = 1\), dérivabilité en 0 de \(\frac{\sin t}{t}\) prolongée par l'inégalité
  \(1 - \cos s \le \frac{s^2}{2}\)), avec un bilan sur le recollement (repris en 2ᵉ année).
- Tous les calculs du cours, des méthodes, des exercices, des cartes et du simulateur vérifiés (sympy et
  numérique, scripts gardés dans le dossier de sortie) : aucune erreur de calcul trouvée ; les erreurs
  relevées sont les trois affirmations sur la 2ᵉ année ci-dessus.

## Cartes

53 → 53 (aucune notion du programme ne manquait). Retouchées sur place : 1 à 25, 27 à 40, 49, 50, 53.
Les cartes 1 à 40 étaient écrites avec la variable \(x\), la forme \(ay'' + by' + cy\) et des réels
seulement : elles suivent maintenant les notations du cours (\(t\), \(y' + a(t)\,y = b(t)\),
\(y'' + a\,y' + b\,y = f(t)\), \(K \in \mathbb K\)), en `\( … \)`. Corrections de fond : carte 2
(\(a\), \(b\) réels ou complexes), carte 9 (« Problème de Cauchy » au lieu de « Cauchy-Lipschitz »),
carte 13 (forme amplitude-phase écrite en formule séparée : la carte débordait au téléphone), carte 16 (cas
\(a = b = 0\)), carte 20 (résonance \(a = 0\), \(b = \omega^2\)), carte 35 (primitives de
\(\frac1t\) sur chaque intervalle, et non « globalement sur \(\mathbb R^*\) »), carte 50 préfixée « Non
exigible en mathématiques », carte 53 (statut 2ᵉ année). `tools/regen/migration.js` : « états conservés
53/53 » (questions et réponses retouchées toutes deux : 1 à 3, 5 à 23, 27 à 32, 34 à 40, appariées à
elles-mêmes).

## Simulateur

Créé dans `chapitres/interactif/edo.js` (en-tête « dépend : trace-maths », `window.drawEdo`), panneau
`edo-simu` d'`index.html` rempli (chaque réglage a son `<label for>`), région SIMU : ligne
`#edo-canvas{ --h:560px; }`. Quatre cas (`data-edo-mode`) :
- **Ordre 1 : problème de Cauchy** : six équations (dont \(y' + y = t\), l'exemple du §5,
  \((1 + t^2)\,y' + 2t\,y = 1\), \(y' + 2t\,y = 1\) sans primitive usuelle, résolue numériquement) ; champ de
  directions, famille des solutions, solution particulière, solution qui passe par \((t_0, y_0)\) réglable
  ou choisi d'un clic sur la toile, tangente ; mesures : solutions, constante \(K\), pente.
- **Ordre 2 : trois régimes** : \(a\), \(b\), \(y(0)\), \(y'(0)\) ; solution et enveloppe, racines dans le
  plan complexe (demi-plan \(\operatorname{Re} r \lt 0\)), carte des régimes (parabole \(b = \frac{a^2}{4}\),
  stabilité) ; mesures : \(\Delta\), racines, pseudo-période, \(\lambda\), \(\mu\), limite en \(+\infty\).
- **Ordre 2 : second membre** : constante, rampe, exponentielle, cosinus, sinus ; \(y_p\) exacte dans tous
  les cas (racine simple, double, \(b = 0\), résonance), solution complète et \(y_p\), amplitude en fonction
  de \(\omega\) ou second membre ; dépassement pour l'échelon (21 % pour l'exemple du §9).
- **Méthode d'Euler** : trois problèmes (dont celui du §11) ; solution exacte et approchée, erreur maximale
  en fonction du pas (échelle logarithmique, pente 1) ; instabilité pour \(y' = -y\) si \(h \gt 2\).
Vérifié sur ordinateur (20 réglages), téléphone et thème sombre : toile peinte, badge renseigné, 5 mesures
remplies, aucune erreur JavaScript ; valeurs recoupées avec le cours (0,6260 contre 0,5381 en \(t = 1\)
pour Euler, pseudo-période 6,41, amplitude \(\sqrt5/2 \approx 1{,}118\), \(y_p = \frac{t\sin(2t)}{4}\) à la
résonance).

## Fiche

`fiches/src/edo.html`, `data-annee="1"`, domaine « Analyse », 2 pages : bandeau (structure
\(y = y_p + y_h\), \(K\,e^{-A(t)}\), tableau des trois régimes), puis §1 à §11, « Lire une équation de
physique » et pièges classiques. Composée en aperçu seulement (`--apercu`) : le registre `__FICHES` reste à
régénérer.

## Contrôles

`node tools/chapitres.js` ; `validate.py` (seuls messages : fiches, registre non régénéré) ;
`check_js.py` (20 blocs, 0 en erreur) ; `node --check chapitres/interactif/edo.js` ;
`apercu-chapitre.js edo` et `--telephone` : ✓ aucun problème (ni avertissement), toutes les captures
regardées ; suites `site` (15 contrôles) et `mobile` (16 contrôles, aucun débordement) avec
`--chapitres=edo` : tout est OK ; migration des cartes : 53/53 ; fiche composée en aperçu : 2 pages.

## Points d'attention (hors de mes fichiers)

- `docs/interface.md` › liste des hauteurs de toiles des simulateurs à la demande : y ajouter
  `#edo-canvas`.
- `docs/programme-ptsi/mathematiques/README.md` : ajouter `edo.md` à la liste (lot MA-2).
- La règle `touch-action:none` des toiles déplaçables (région SIMU) ne cite pas `#edo-canvas` : au
  téléphone, un toucher choisit le point \((t_0, y_0)\) (clic), mais le glisser fait défiler la page ;
  l'ajouter si l'on veut le glisser au doigt.
- `fiches/src/edo2a.html` (§1 « Rappels de première année ») présente le second membre \(P(t)\,e^{mt}\)
  comme un rappel, alors qu'il est hors programme en PTSI.
- Suite `interactions` non lancée (consigne de charge) : le contrat des simulateurs (≥ 3 boutons
  `data-edo-mode`, toile peinte, badge, au plus une mesure vide) a été vérifié par un script à part.
