### Inventaire du programme : « Mesures et incertitudes » (incertitudes)

Source : programme de physique-chimie PTSI 2021, formation expérimentale, § 1 « Mesures et incertitudes »
(avec son texte d'introduction : écart normalisé, régression linéaire sans usage non raisonné de \(R^2\),
simulation) ; annexe 3, § 5 « Probabilité – statistiques ». Le programme de PT 2021 reprend **mot pour mot**
la même liste (formation expérimentale, § 1) et en attend la pleine maîtrise en fin de 2ᵉ année : le
chapitre est visible les deux années.

Inventaire refait le 2026-12-13 sur le chapitre déjà régénéré (commit `25d3560`, lot PC-1) : bloc « AU
PROGRAMME · PTSI », §1 à §11, « Pour aller plus loin · hors programme », 10 méthodes, 12 exercices dont un
« Concours PT », 40 cartes (`incCards`), simulateur `chapitres/interactif/incertitudes.js`. Audit de
couverture : aucun chapitre n'a été modifié.

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé fidèlement) | § du chapitre | État |
|---|---|---|
| **Variabilité, incertitude, incertitude-type** : identifier les incertitudes liées à l'opérateur, à l'environnement, aux instruments ou à la méthode de mesure | §1 (mesurande, erreurs aléatoire et systématique, quatre familles de sources), §11 ; méthode 1 | ✅ |
| Procéder à l'évaluation d'une incertitude-type par une approche statistique (type A) | §2 (\(s_x\) avec \(N - 1\), \(u(\bar x) = s_x/\sqrt N\) démontrée, `ddof=1`) ; méthode 2 | ✅ |
| Procéder à l'évaluation d'une incertitude-type par une autre approche que statistique (type B) | §3 (loi uniforme \(a/\sqrt3\) démontrée ; graduation, affichage numérique et quantification, notice « ± (p % + n digits) », verrerie jaugée, plage de netteté) ; méthode 3 | ✅ |
| Associer un intervalle de confiance à l'écart-type dans l'hypothèse d'une distribution suivant la loi normale | §4 (68 %, 95 %, 99,7 %) ; méthode 4 | ✅ |
| **Incertitudes-types composées** : évaluer l'incertitude-type d'une grandeur s'exprimant par une somme, une différence, un produit ou un quotient | §5 (sommes quadratiques absolues et relatives, deux exemples chiffrés) ; méthode 5 | ✅ |
| Comparer entre elles les différentes contributions lors de l'évaluation d'une incertitude-type composée | §5 (« Comparer les contributions », figure en triangle rectangle, contribution négligeable) | ✅ |
| Capacité numérique : simuler (langage de programmation ou tableur) un processus aléatoire caractérisant la variabilité d'une grandeur composée | §6 (Monte-Carlo, focométrie, tirages corrélés) ; méthode 6 ; exercice « Méthode de Bessel et simulation de Monte-Carlo » | ✅ |
| **Écriture du résultat** : écrire, avec un nombre adapté de chiffres significatifs, le résultat d'une mesure | §7 ; méthode 7 ; exercice « Écrire correctement un résultat » | ✅ |
| **Écart normalisé** : comparer deux valeurs dont les incertitudes-types sont connues | §8 (définition, critère \(E_N \le 2\), sens du seuil) ; méthode 8 | ✅ |
| Analyser les causes d'une éventuelle incompatibilité entre le résultat d'une mesure et le résultat attendu par une modélisation | §8 (« Analyser une incompatibilité ») ; exercice « Une valeur de g trop faible : chercher la cause » | ✅ |
| **Régression linéaire** : utiliser un logiciel de régression linéaire pour obtenir les paramètres du modèle | §9 (se ramener à une droite, `np.polyfit`) | ✅ |
| Analyser les résultats par une procédure de validation : analyse graphique avec barres d'incertitude ou analyse des écarts normalisés (et non par le seul \(R^2\)) | §9 (résidus, écarts normalisés \(z_i\), piège du \(R^2\) chiffré) ; méthode 9 ; exercice « Loi de Beer-Lambert » | ✅ |
| Capacité numérique : simulation de Monte-Carlo de la variation des valeurs expérimentales pour évaluer l'incertitude sur les paramètres du modèle | §10 ; méthode 10 ; exercice « Caractéristique d'une pile : régression et Monte-Carlo » | ✅ |
| **Annexe 3** Tirages d'une variable aléatoire avec `random` ou `numpy` (spécifications fournies) | §6, §10 (`np.random.normal`, `np.random.uniform`) | ✅ |
| **Annexe 3** Représenter un ensemble de tirages avec `hist` de `matplotlib.pyplot` | §6 (`plt.hist`) | ✅ |
| **Annexe 3** Déterminer la moyenne et l'écart-type d'un ensemble de tirages | §2, §6 (`np.mean`, `np.std(…, ddof=1)`) | ✅ |
| **Annexe 3** Exploiter des données avec `polyfit` de `numpy` | §9, §10 | ✅ |
| **Annexe 3** Simuler un processus aléatoire avec `random.normal` de `numpy` | §6, §10 | ✅ |
| Incertitude relative d'une puissance \(x^n\) | §5 (« Et pour une puissance ? »), signalée hors de la liste du programme (« l'énoncé fournit alors la règle, ou l'on simule ») ; carte 13 idem | ✅ signalé |
| Hors programme : propagation générale par les dérivées partielles et corrélations, facteur de Student, formules des moindres carrés, régression pondérée | « Pour aller plus loin · hors programme » ; cartes 28 et 39 préfixées « Hors programme en PTSI » | ✅ signalé |

18 capacités relevées (13 de la formation expérimentale, 5 de l'annexe 3), plus 2 lignes hors programme.
Les exercices couvrent plusieurs domaines (mécanique, électricité, optique, acoustique, chimie : titrage,
loi de Beer-Lambert), comme le veut une partie transversale.

**Écarts relevés**

- Aucun : toutes les capacités de « Mesures et incertitudes » (PTSI et PT) et les outils statistiques de
  l'annexe 3 sont couverts au niveau attendu ; le hors-programme est regroupé et signalé.
