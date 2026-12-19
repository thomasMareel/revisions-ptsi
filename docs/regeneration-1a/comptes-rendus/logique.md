# Rapport — régénération 1A : logique (Logique, ensembles, applications), lot MA-1

Base : `17a3943`. Inventaire : `docs/programme-ptsi/mathematiques/logique.md` (section « Raisonnement et
vocabulaire ensembliste » du programme de mathématiques PTSI, sous-parties a, b, d ; la c, « Ensembles de
nombres usuels », est dans `calculs`). `CHAPTERS` n'a pas été modifié ; aucun simulateur.

**Ajouts au cours (§1 à §11 gardés, numéros et titres gardés)**

- Bloc « AU PROGRAMME · PTSI » réécrit : texte du programme sous-partie par sous-partie (a, b, d), avec ses commentaires (« l'emploi de quantificateurs en guise d'abréviation est exclu », CN/CS et analyse-synthèse, axiomatique de ℕ hors programme, notations \(\mathcal F(E, F)\), \(F^E\), \(f_{\mid A}\), compatibilité des deux \(f^{-1}\)) et les § correspondants ; renvois aux chapitres `calculs` (sous-partie c) et `denombrmt` (cardinaux).
- §3 : définition étendue (plusieurs variables, cas de l'ensemble vide) ; formule « Ordre des quantificateurs » (\(\exists y\,\forall x \Rightarrow \forall x\,\exists y\), seule implication toujours vraie).
- §6 : exemple de **récurrence forte** (écriture en base 2, \(13 = 2^3 + 2^2 + 2^0\), lien avec la fonction `binaire` de « Spécification, correction et complexité », §4) ; démonstration repliable : récurrences double et forte ramenées à une récurrence simple.
- §8 : **réunion et intersection d'une famille de parties** (définition, lois de De Morgan), exemple de familles d'intervalles (\(\bigcap\,]-\frac1n, \frac1n[ = \{0\}\), \(\bigcup [\frac1n, 1] = ]0, 1]\), \(\bigcap\,]0, \frac1n[ = \varnothing\)), renvoi aux réunions dénombrables de 2ᵉ année.
- §9 : caractérisation d'un graphe (\(\forall x\ \exists!\, y\)), le cercle n'est pas un graphe, le demi-cercle l'est.
- §10 et §11 : les deux figures fixes deviennent des **schémas interactifs** (`chapitres/interactif/logique.js`, « dépend : trace-maths » ; figures fixes gardées en repli) :
  - `log-images` (§10) : \(x^2\), \(x^3 - 3x\) ou \(e^x\), bornes de \(A\) et de \(B\) réglables ; \(f(A)\) comparé à l'intervalle des images des bornes (extremum intérieur), \(f^{-1}(B)\) en un, deux ou trois morceaux, \(f(\mathbb R)\) et \(f(f^{-1}(B)) = B \cap f(\mathbb R)\) ; gabarit étroit pour le téléphone (deux repères l'un sous l'autre) ;
  - `log-sagittal` (§11) : diagramme sagittal \(E = \{a, b, c\} \to F\), cardinal de \(F\) (2, 3, 4) et images au choix ; flèches qui se rejoignent en bleu, points non atteints en rouge, verdicts injective / surjective / bijective (avec \(f^{-1}\)), remarque sur les cardinaux.
- §11 : stricte monotonie ⟹ injectivité, théorème de la bijection (renvois à « Continuité et dérivabilité », §5, et « Fonctions réelles », §5) ; ensembles dénombrables signalés « vus en 2ᵉ année ».
- **§12 · Rédiger une démonstration** (nouveau) : tableau « forme de l'énoncé → plan de la rédaction » (∀, ∃, réfuter un ∀, ⟹, ⟺, ⊂, =, ∃!, injective, surjective, absurde, récurrence) ; usage des hypothèses ∀ (appliquer) et ∃ (nommer) ; formule « Existence et unicité » ; exemple rédigé (\(x^3 + x = 2\) a pour unique solution 1, d'où l'injectivité de \(x \mapsto x^3 + x\)) ; mots de liaison ; erreurs classiques.
- « Pour aller plus loin » : **théorème de Cantor** (aucune surjection \(E \to \mathcal P(E)\)), marqué non exigible (cardinaux infinis hors programme des deux années).
- Téléphone : une vingtaine de formules en bloc mises en `aligned` (cours, méthodes, exercices), plusieurs formules en ligne coupées ; tableau du §12 sur deux colonnes.
- Méthodes : méthode 1 renommée « Traduire et nier une proposition quantifiée » ; méthode 2 complétée (traduire « nécessaire », « suffisant » en implication) ; méthode 9 détaillée ; encadré final **« Pièges classiques »** (huit pièges).
- Exercices : **remis par difficulté croissante** (★ : 01, 02 ; ★★ : 03 à 08 ; ★★★ : 09 à 11 ; Concours PT en fin). Correspondance ancien → nouveau : 01→01, 07→02, 05→03, 02→04, 03→05, 04→06, 08→07, 09→08, 06→09, 10→10, 11→11 (aucun renvoi ailleurs). Questions nouvelles : 01 Q4 (condition nécessaire ou suffisante : « 4 divise \(n\) » / « 4 divise \(n^2\) », CNS « \(n\) pair ») ; 03 Q6 (réunion et intersection de familles d'intervalles : \(]0, 2[\) et \([0, 1]\)) ; 05 Q4 (récurrence forte : tout \(n \ge 8\) s'écrit \(3a + 5b\), pas 7) ; 06 Q4 (bijection \(x \mapsto \frac{x}{1 + |x|}\) de ℝ sur \(]-1, 1[\), réciproque \(\frac{y}{1 - |y|}\)) ; 09 Q4 (récurrence forte : tout entier \(n \ge 1\) est somme de termes de Fibonacci d'indices distincts, \(100 = F_{11} + F_6 + F_4\)).
- Calculs vérifiés en Python (sympy) : involution \(f_a\) et ses points fixes, \(I_1, \ldots, I_{10}\) (code `involutions` **exécuté** : 9 496, comparé à un dénombrement direct jusqu'à \(n = 7\)), \(I_n \ge \sqrt{n!}\), entiers non représentables \(3a + 5b\) (1, 2, 4, 7), décomposition de 100, Cassini, \(F_n \le \varphi^n\), réciproque de \(u\), analyse-synthèse (01, 02, 03), images directes et réciproques (exercice 08, méthode 9), différences symétriques, factorisation de \(x^3 + x - 2\), Bernoulli et récurrence double du §6.

**Erreurs et défauts corrigés**

- Exercice 01, Q3 : \(\ell\) n'était pas introduit et la définition de la limite était écrite avec des inégalités strictes, contrairement au chapitre « Continuité et dérivabilité » : réécrite avec \(\le \eta\), \(\le \varepsilon\) (négation : \(\gt \varepsilon\)).
- Ancien exercice 06 (Fibonacci, désormais 09) : deux commentaires de rédaction restés dans la solution (« dans l'énoncé d'origine, l'initialisation affirmait à tort… », « le PGCD, autrefois demandé ici… ») retirés ; titre « récurrences double et forte » sans question de récurrence forte : Q4 ajoutée.
- Cartes : carte 19 fausse (« inverse à gauche », confusion entre réciproque et image réciproque) ; carte 25 fausse (cas d'une disjonction dits « disjoints ») ; carte 21 (négation de la continuité : \(x\) non quantifié dans \(I\), inégalités strictes, « a » en romain) ; cartes 2, 4, 26, 27 (¬, P et Q en romain) ; carte 13 (« F a » lu comme une formule « Fa ») ; carte 20 (\(\mathrm{id}_E\) en italique) ; carte 40 (préfixe hors programme incomplet).

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 11 § + hors programme | 12 § + hors programme | §12 nouveau ; compléments aux §3, §6, §8, §9, §10, §11 ; Cantor |
| Schémas | 4 figures fixes | 2 fixes + 2 interactifs | `log-images` (§10), `log-sagittal` (§11), figures fixes gardées en repli |
| Méthodes | 10 | 10 | méthodes 1, 2, 9, 10 retouchées ; « Pièges classiques » final |
| Exercices | 12 (dont Concours PT) | 12 (dont Concours PT) | ordre de difficulté croissante ; 5 questions nouvelles |
| Cartes | 40 | 45 | 5 ajoutées en fin (produit cartésien ; \(\mathcal F(E, F)\), graphe, famille ; \(A \subset B\), \(A = B\) ; \(f(f^{-1}(B))\), \(f^{-1}(f(A))\) et compatibilité des notations ; familles de parties) ; 24 retouchées sur place sans déplacement (réponses 1 à 4, 6 à 14, 18 à 27, 40 ; question 21) ; `cat` ajouté aux cartes 16, 17, 18, 23 |

Conservation de la progression : `node tools/regen/migration.js base.html index.html log` donne « log : 40 → 45 ;
états conservés 40/40 ; question et réponse retouchées : 21←21 ».

**Simulateur** : aucun, et aucun n'est proposé : le chapitre est un chapitre de vocabulaire et de rédaction ;
les deux schémas interactifs (images directe et réciproque, diagramme sagittal) couvrent ce qu'un dessin
animé peut apporter. L'onglet « simu » n'existe pas pour ce chapitre.

**Fiche de révision** : `fiches/src/logique.html` (`data-annee="1"`, domaine « Algèbre »), **2 pages** en aperçu
(`node tools/fiches.js logique --apercu`), pages relues (bandeau : négations et plans de rédaction ; §2, §4,
§5, §6, §7-8, §9, §10, §11, §12, pièges). `--site` n'a pas été lancé (consigne).

**Contrôles**

- `node tools/chapitres.js` : données dérivées régénérées puis `--verifier` → « [OK] données dérivées à jour ».
- `python3 tools/validate.py` : seuls restent les 9 messages de fiche attendus (fiche `logique` absente de
  `window.__FICHES` ; onglet « fiche » sans fiche pour logique, calculs, complexes, fonctions, suites, polynomes,
  matrices, contderiv : état de base du lot, le registre est écrit par `node tools/fiches.js --site` à l'intégration).
- `python3 tools/check_js.py` → 20 blocs, `blocs en erreur: 0` ; `node --check chapitres/interactif/logique.js` → OK.
- `node tools/apercu-chapitre.js logique` (tous les onglets) : ordinateur « ✓ aucun problème », sans aucun
  avertissement de formule qui défile ; téléphone (`--telephone`) « ✓ aucun problème » (restent quelques
  informations de formules larges qui défilent dans leur cadre) ; captures regardées.
- Balayage des deux schémas interactifs (ordinateur et téléphone, toutes les fonctions et tous les réglages,
  99 combinaisons du diagramme sagittal) : libellés ≥ 12 px, aucun coupé ni chevauché, verdicts justes.
- Calculs vérifiés en Python/sympy (Concours PT A3 et C3, suite \(I_n\) avec le code exécuté et un comptage
  exhaustif jusqu'à \(n = 7\), entiers non représentables par \(3a + 5b\), décomposition de Zeckendorf de 100,
  Cassini, réciproque de \(u\), analyse-synthèse, images directes et réciproques, \(x^3 + x - 2\)).
- `node tools/regen/migration.js` : 40 → 45, états conservés 40/40.
- `node tests/run.js --suite=site --chapitres=logique` → TOUT EST OK (15 contrôles).
- `node tests/run.js --suite=mobile --chapitres=logique` → TOUT EST OK (16 contrôles) au second passage ; au
  premier, un seul échec de chronométrage sans lien avec le chapitre (« page Chapitres : ouverture ≤ 250 ms au
  téléphone, chapitre oscelec affiché » : 268 ms, machine chargée).
- Fiche : `node tools/fiches.js logique --apercu` → ✓ 2 pages.

**Points d'attention pour l'intégration**

- Les exercices ont été renumérotés (ordre de difficulté croissante) : ancien → nouveau 01→01, 07→02, 05→03,
  02→04, 03→05, 04→06, 08→07, 09→08, 06→09, 10→10, 11→11, Concours PT en dernier.
- La question de la carte 21 a été reformulée (réponse aussi) : la migration la reconnaît par son rang (21←21).
- Registre des fiches : lancer `node tools/fiches.js --site` à l'intégration (non lancé ici, consigne).
- Le test de chronométrage de la suite `mobile` peut échouer sur une machine chargée (vu une fois, sans lien).
