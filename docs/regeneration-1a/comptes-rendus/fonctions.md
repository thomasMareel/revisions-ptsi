# Rapport — régénération 1A : fonctions (Fonctions réelles — généralités), lot MA-1

Base : `17a3943`. Inventaire : `docs/programme-ptsi/mathematiques/fonctions.md` (partie A « Fonctions d'une variable
réelle à valeurs réelles ou complexes » de la section « Techniques fondamentales de calcul différentiel et
intégral », et partie d) « Trigonométrie » des « Compléments de calcul algébrique et de trigonométrie » du programme
PTSI 2021). `CHAPTERS` n'a pas été modifié (onglet Simulateur et `drawFn:'drawFonc'` déjà préparés).

**Ajouts au cours (§1 à §12 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » réécrit ligne à ligne sur le programme (point de vue pratique ; règles de dérivation,
  caractérisation de la monotonie et dérivée d'une réciproque **admises à ce stade, démontrées dans `contderiv`** ;
  fonctions de deux variables : second semestre puis `fpv`) ; mention de l'onglet Simulateur.
- §1 : définition « Somme, produit, composée » (domaines ; \(\sqrt x\) et \(1 - x^2\) : \(g \circ f\) et
  \(f \circ g\) n'ont pas le même domaine).
- §2 : « Autres symétries » (axe \(x = a\), centre \((a, b)\) ; \(\sin(\pi - x)\), \(x^3 - 3x^2\) de centre \((1, -2)\)).
- §3 : « Lecture sur le graphe » (bandes horizontales) et figure SVG de \(1/(1+x^2)\) ; produit de deux croissantes
  **positives**, démontré dans le repli « Composée, produit et bornes ».
- §4 : taux d'accroissement \(\tau_a(h)\), formule nommée « Équation de la tangente », règles en `aligned`, tableau
  des dérivées à deux colonnes ; encadré **caractérisation de la monotonie** (cas strict : \(f' \ge 0\) et \(f'\)
  identiquement nulle sur aucun intervalle non réduit à un point ; contre-exemple \(x^3\)), renvoi à `contderiv`
  §8-§9.
- §6 : règles du logarithme (« \(a, b > 0\), \(n \in \mathbb Z\) ») ; **démonstration** des règles des puissances à
  partir de \(x^\alpha = \mathrm e^{\alpha \ln x}\).
- §8 : formule nommée « Encadrement \(\sin h \le h \le \tan h\) » par les aires, avec une **figure SVG nouvelle**
  (triangle \(OAM\), secteur, triangle \(OAT\)) ; repli « Justification des dérivées » (limites de \(\frac{\sin h}h\)
  et de \(\frac{\cos h - 1}h\), puis \(\sin' = \cos\), \(\cos' = -\sin\), remarque sur les radians) ; repli
  « \(|\sin x| \le |x|\) : le cercle, puis une étude de fonction » ; linéarisation nommée et exemple \(\cos\frac\pi8\) ;
  tableau des angles transposé (4 colonnes) pour le téléphone.
- §9 : « Sur le cercle » : \(\tan(\pi \pm x)\), \(\tan x = \tan a \iff x \equiv a\ [\pi]\).
- **§13 · Étude complète d'une fonction, optimisation** (nouveau) : plan en 4 étapes (encadré de méthode), étude de
  \(f(x) = x^2\mathrm e^{-x}\) (\(f' = x(2-x)\mathrm e^{-x}\), tableau de variations et graphe en SVG, maximum local
  \(4\mathrm e^{-2} \approx 0{,}541\)), nombre de solutions de \(f(x) = m\) (\(m = 0{,}3\) : −0,44 ; 0,83 ; 3,95),
  inégalité \(x^2 \le 4\mathrm e^{x-2}\) sur \([0, +\infty[\) ; « Problèmes d'optimisation » : canette de 330 cm³
  la plus économe (\(r^* = (V/2\pi)^{1/3} \approx 3{,}74\) cm, \(h = 2r^* \approx 7{,}49\) cm,
  \(S \approx 264{,}4\) cm² ; canette réelle de rayon 3,3 cm : 268,4 cm², +1,5 %) ; erreur classique (\(x^3\), bornes).
- Téléphone : une quarantaine de formules du cours, des méthodes et des exercices passées en `aligned` ou scindées.
  Plus aucune formule ne défile, ni sur ordinateur ni au téléphone (seule reste la figure du cercle du §8, voir les
  points d'attention).
- Méthodes (toujours 10, plus « Pièges classiques » complété : \(x^3\), bornes) : méthode 1 renvoie au §13 ;
  méthode 4 en \(A\cos(x - \varphi)\) (\(\varphi\) argument de \(a + \mathrm ib\), renvoi à `complexes`) ;
  méthode 6 devenue « Démontrer une inégalité ou optimiser » (rectangle de périmètre 20) ; méthode 9 en `aligned` ;
  méthode 10 réécrite sur \(\lambda = -1 + 3\mathrm i\).
- Exercices (toujours 12) : EXO 02 Q4 nouvelle (\(2\sin x \le \sqrt3\) sur \([0, 2\pi]\) :
  \([0, \frac\pi3] \cup [\frac{2\pi}3, 2\pi]\)) ; EXO 04 Q4 nouvelle (rectangle d'aire maximale sous
  \(\mathrm e^{-x}\) : \(x = 1\), aire \(1/\mathrm e \approx 0{,}368\)) ; EXO 05 Q2 (addition de ch) marquée « non
  exigible », \(\operatorname{ch}^2 - \operatorname{sh}^2 = 1\) par \((u+v)^2 - (u-v)^2 = 4uv\) ; EXO 06 en
  \(A\cos(x - \varphi)\) ; formules des EXO 01, 03, 07, 08 (formule de Machin), 10, 11 et du Concours PT en `aligned`.
  Toutes les valeurs numériques (cours, méthodes, exercices, simulateur) recalculées avec sympy : justes.

**Erreurs et défauts corrigés**

- §7 : dans la démonstration des croissances comparées, le changement de variable était inversé
  (\(x = y^{\alpha/\beta}\) au lieu de \(y = x^{\alpha/\beta}\)) ; réécrite avec la formule
  \(\big((\beta/\alpha)(\ln y / y)\big)^\beta \to 0\) et les passages \(x \to \mathrm e^t\), \(x \to 1/t\).
- §8 : la dérivée de sin reposait sur \(\frac{\sin h}h \to 1\) non justifié, et \(|\sin x| \le |x|\) était démontrée
  par une étude de fonction utilisant \(\sin' = \cos\) : raisonnement **circulaire**. Ordre rétabli : encadrement par
  les aires, puis limites, puis dérivées, puis inégalité (carte 33 réécrite dans ce sens).
- Cartes mal rendues par `flashPretty` ou ambiguës : 3, 7, 11 à 15, 23, 24, 34, 35, 38, 39 réécrites en `\( … \)`
  (intervalles en `\left] … \right[`, arcsin « réciproque de la restriction », limites de arctan) ; carte 34 étendue
  à \(\pi \pm x\) et \(\frac\pi2 \pm x\) (le programme demande les deux) ; carte 24 : \(R\) → \(A\).

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 12 § + hors programme | 13 § + hors programme | §13 nouveau ; compléments aux §1 à §4, §6, §8, §9 |
| Figures SVG | 8 | 12 | §3 (bande de \(1/(1+x^2)\)), §8 (aires), §13 (tableau de variations, graphe) |
| Méthodes | 10 + « Pièges classiques » | 10 + « Pièges classiques » | méthode 6 élargie à l'optimisation ; 4 et 10 réécrites |
| Exercices | 12 (dont Concours PT) | 12 | 2 questions nouvelles (EXO 02 Q4, EXO 04 Q4 d'optimisation) |
| Cartes | 40 | 45 | 5 ajoutées en fin de paquet (41 monotonie, 42 tangente, 43 \(fg\), \(f/g\), \(g \circ f\), 44 \(\cos x = \cos a\) et \(\tan x = \tan a\), 45 règles des puissances) ; 14 retouchées sur place (3, 7, 11 à 15, 23, 24, 33, 34, 35, 38, 39) |
| Simulateur | aucun (gabarit vide) | `drawFonc`, 4 cas | voir ci-dessous |

Conservation de la progression : `node tools/regen/migration.js base.html index.html fn` donne « fn : 40 → 45 ;
états conservés 40/40 ; question et réponse retouchées : 3←3 11←11 12←12 13←13 24←24 34←34 » (cartes retouchées
à leur place, cartes nouvelles en fin de paquet : chaque ancienne carte garde son état).

**Simulateur `drawFonc`** (`chapitres/interactif/fonctions.js`, « dépend : trace-maths » ; balisage `fn-simu` ;
`#fn-canvas{ --h:560px; }`)

- Quatre cas (`data-fn-mode`), chacun ouvert sur un exemple du cours que « Valeurs par défaut » restitue ; valeurs
  exactes écrites quand elles existent (multiples de π, \(\frac{\sqrt3}2\)…), sinon « ≈ » :
  - **Transformations** (§1, méthode 7) : \(g(x) = \lambda f\big(\pm a(x + c)\big) + b\) pour six fonctions de base
    (\(x^2\), sin, exp, \(\sqrt{\ }\), ln, \(1/x\)), case « Changer x en −x » avec son `<label for>` ; courbe de
    \(f\) en tirets, point suivi et sa flèche, asymptotes ; mesures : expression, point suivi, effet horizontal,
    effet vertical, puis période, axe ou asymptotes. Défaut : \(g(x) = 2(x-1)^2 + 3\), sommet \((1 ; 3)\).
  - **Fonction réciproque** (§5) : \(x^2\), exp, tan, sin, \(x + \mathrm e^x\) (réciproque sans formule, résolue
    par dichotomie) ; symétrie par rapport à \(y = x\), tangentes de pentes \(p\) et \(1/p\) ; \(f'(x_0) = 0\) :
    tangente verticale et badge d'alerte. Défaut : \(x_0 = 1{,}5\), pentes 3 et 1/3.
  - **Croissances comparées** (§7) : \(x^\alpha\) contre \(\mathrm e^{\beta x}\), ou \((\ln x)^\beta\) contre
    \(x^\alpha\) ; logarithmes des deux fonctions (croisements), rapport normalisé et son maximum en \(\alpha/\beta\).
    Défaut \(x^3\) et \(\mathrm e^{0{,}5x}\) : croisements 1,227 et 16,999, maximum \((6/\mathrm e)^3 \approx 10{,}754\).
  - **Arcsin, arccos, arctan** (§8, §10) : angle lu sur le cercle (demi-cercle image surligné, point \(T\) pour
    arctan) et point du graphe avec sa tangente ; en \(x = \pm1\), arcsin et arccos non dérivables (badge). Défaut :
    \(\arcsin 0{,}5 = \pi/6\).
- Captures de 19 réglages, sur ordinateur et au téléphone, plus le thème sombre : tous peints, badge rempli, cinq
  mesures remplies, aucune erreur JS.

**Fiche de révision** : `fiches/src/fonctions.html` (`data-annee="1"`) : essentiel (tableau des dérivées
usuelles, valeurs remarquables, formules de \(\pi \pm x\) et \(\frac\pi2 \pm x\)), blocs §1 à §13, pièges classiques ;
**2 pages** en aperçu (`node tools/fiches.js fonctions --apercu`), pages relues (trois encadrés trop larges coupés).
`--site` n'a pas été lancé (consigne).

**Contrôles** : `node tools/chapitres.js` OK ; `validate.py` : seuls les messages des fiches (fonctions absente de
`__FICHES` ; onglet « fiche » sans fiche pour les chapitres du lot MA-1) ; `check_js.py` : 0 bloc en erreur ;
`node --check chapitres/interactif/fonctions.js` OK ; suites `site` (15 contrôles, simulateur peint en clair et en
sombre) et `mobile` (16 contrôles, aucun débordement à 390 px) avec `--chapitres=fonctions` : OK ;
`apercu-chapitre.js fonctions` (cours, méthodes, simulateur, exercices, 45 cartes) : ✓ aucun problème sur
ordinateur (aucun avertissement), en `--sombre` et au `--telephone` (un seul avertissement, la figure du §8) ;
captures relues.

**Points d'attention**

- Registre des fiches : à composer par l'intégrateur avec `node tools/fiches.js --site`.
- Au téléphone, la figure du cercle trigonométrique du §8 (déjà présente à la base) est mise dans un cadre qui défile
  de 16 px (`defile a-defiler`, comportement voulu du module CONTENU) : seul avertissement restant de l'aperçu.
- Fonctions de deux variables (gradient, règle de la chaîne, section du second semestre) : aucun chapitre de
  1ʳᵉ année ne les traite ; le cours renvoie à `fpv` (2ᵉ année). Chapitre à prévoir ?
- Notation \(A\cos(x - \varphi)\) (au lieu de \(R\)) alignée sur `complexes` (méthode 4, EXO 06, carte 24).
- La ligne `#fn-canvas{ --h:560px; }` est placée juste après `#fpv-canvas` dans la région SIMU : conflit possible
  avec les lignes des autres chapitres du lot MA-1 à la fusion.
- `docs/programme-ptsi/mathematiques/` est créé par ce lot ; un `README.md` de liste des inventaires (comme celui de
  `physique-chimie/`) est à écrire par l'intégrateur.
- Le lien externe de l'exercice « Concours PT » (annales officielles de la Banque PT) est gardé tel quel.
