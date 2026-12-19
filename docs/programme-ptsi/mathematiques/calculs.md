### Inventaire du programme : « Calculs algébriques et arithmétique » (calculs)

Source : programme de mathématiques PTSI 2021 (`/home/user/pdf-pt/prog/ptsi_maths.txt`), section
« Compléments de calcul algébrique et de trigonométrie », parties a) « Sommes et produits » et
c) « Inégalités » ; section « Raisonnement et vocabulaire ensembliste », partie c) « Ensembles de nombres
usuels » (avec la phrase d'en-tête : « toute étude systématique […] de l'arithmétique est hors programme »,
et celle du préambule du semestre : « Les ensembles de nombres usuels N, Z, Q, R sont supposés connus.
Toute construction est hors programme »).

Parties voisines traitées ailleurs (renvoi, pas de doublon) : b) « Résolution de petits systèmes linéaires
par la méthode du pivot » → « Calcul matriciel » (`matrices`) ; d) « Trigonométrie » → « Fonctions réelles —
généralités » (`fonctions`) ; raisonnement par récurrence et par l'absurde → « Logique, ensembles,
applications » (`logique`) ; combinatoire des coefficients binomiaux → « Dénombrement et combinatoire »
(`denombrmt`).

Inventaire fait le 2026-12-19 sur l'état de départ (commit `17a3943`) : bloc « AU PROGRAMME · PTSI »,
§1 à §10, « Pour aller plus loin », 10 méthodes, 12 exercices dont un « Concours PT », 30 cartes
(`calcCards`), deux figures fixes (somme triangulaire, rectangle d'Euclide), pas de simulateur.

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme
exigible. La colonne « État » donne l'état de départ → l'état livré.

| Capacité exigible (texte du programme, abrégé fidèlement) | § du cours | État | Ce que j'ai fait |
|---|---|---|---|
| **Sommes a)** Somme et produit d'une famille finie de réels ; notations \(\sum_{i\in I}\), \(\sum_{i=1}^n\), \(\prod_{i\in I}\), \(\prod_{i=1}^n\) ; cas où \(I\) est vide | §1 | ✅ → ✅ | Exemples d'ensembles d'indices qui ne sont pas des intervalles (diviseurs de 12, premiers inférieurs à 10) ; formules coupées pour le téléphone |
| **Sommes a)** Sommes et produits télescopiques, changements d'indices, regroupements de termes ; calculs avec points de suspension permis | §2 | 🔶 → ✅ | Paragraphe sur la rédaction avec points de suspension (la « liberté » du programme) ; contrôle par les pairs et les impairs réécrit ; méthodes 1 et 2 |
| **Sommes a)** Expressions de \(\sum k\), \(\sum k^2\), \(\sum x^k\) | §3 | ✅ → ✅ | Somme géométrique de \(m\) à \(n\) réécrite (premier terme × (1 − raison^N)/(1 − raison)) ; cartes « géométrique de m à n », « carré d'une somme » |
| **Sommes a)** Factorisation de \(a^n - b^n\) par \(a - b\) | §3, §8 | ✅ → ✅ | Mise en page ; usage arithmétique (\(a - b\) divise \(a^n - b^n\)) dans la méthode 9 |
| **Sommes a)** Sommes doubles, produit de deux sommes finies, exemples de sommes triangulaires | §4 | ✅ → ✅ | Figure interactive `calc-double` (n, domaine carré / triangle large / strict, terme général, sommation par lignes ou par colonnes avec les deux totaux) ; figure fixe gardée en repli |
| **Sommes a)** Rappels sur la factorielle, les coefficients binomiaux ; convention \(\binom nk = 0\) pour \(k \lt 0\) et \(k \gt n\) | §5 | ✅ → ✅ | Convention écrite dans la définition ; triangle de Pascal (n = 0 à 6) ; démonstration de la relation de Pascal détaillée |
| **Sommes a)** Formule du binôme dans \(\mathbb R\) | §5 | ✅ → ✅ | Démonstration alignée ; carte « Bernoulli » ; renvoi au binôme matriciel (`matrices`) |
| **Inégalités c)** Relation d'ordre sur \(\mathbb R\), compatibilité avec les opérations, intervalles | §6 | 🔶 → ✅ | Démonstration des règles (somme, produit par \(c\), produit de deux inégalités de positifs, inverse, carré et racine) |
| **Inégalités c)** Majoration et minoration de sommes, de produits, de quotients ; factorisations et tableaux de signes ; résolution d'inéquations | §6 | ✅ → ✅ | Méthodes 5 (inéquation) et 6 (majorer / minorer) ; exercice 11 corrigé (voir écarts) |
| **Inégalités c)** Parties majorées, minorées, bornées ; majorant, minorant, maximum, minimum | §6 | ✅ → ✅ | Carte « majorant / maximum » (exemple d'une partie majorée sans maximum) |
| **Inégalités c)** Valeur absolue, inégalité triangulaire ; interprétation de \(\lvert x - a\rvert \le b\) sur la droite réelle | §7 | ✅ → ✅ | Mise en page (formules en deux lignes) ; exemple de la méthode 7 réécrit |
| **Inégalités c)** Partie entière \(\lfloor x \rfloor\) | §7 | 🔶 → ✅ | Encadrement sous ses deux formes ; formule « partie entière d'une somme » avec démonstration (unicité démontrée, existence admise : elle repose sur la construction de \(\mathbb R\), hors programme) ; méthode 8 ; carte |
| **Nombres c)** Entiers naturels, divisibilité dans \(\mathbb N\), diviseurs, multiples | §8 | ✅ → ✅ | Nouvelle méthode 9 « Prouver une divisibilité, tester la primalité » ; exercice 9 |
| **Nombres c)** Théorème de la division euclidienne | §8 | ✅ → ✅ | Carte complétée (`a // b`, `a % b`) |
| **Nombres c)** PGCD de deux entiers naturels dont l'un au moins est non nul, défini comme le plus grand diviseur commun | §9 | 🔶 → ✅ | Encadré « Diviseurs communs » : ce sont exactement les diviseurs du PGCD (exemple 84 et 30) ; cartes « PGCD, premiers entre eux » et « diviseurs communs » |
| **Nombres c)** PPCM | §9, §10 | ✅ → ✅ | Exemple de la carte « PGCD / PPCM par décompositions » complété (360 et 84) |
| **Nombres c)** Algorithme d'Euclide | §9 | 🔶 → ✅ | Figure interactive `calc-euclide` (a, b, avancée division par division, invariant, pire cas de Fibonacci) ; session Python exécutée sous le code (`pgcd(3276, 1078)` → 14…) ; méthode 10 |
| **Nombres c)** Nombre premier ; l'ensemble des nombres premiers est infini | §10 | 🔶 → ✅ | Crible d'Ératosthène écrit en Python et exécuté (25 premiers inférieurs à 100, 168 inférieurs à 1 000) ; carte « 25 premiers < 100 » |
| **Nombres c)** Existence et unicité de la décomposition en produit de nombres premiers (démonstration hors programme) ; application au calcul du PGCD et du PPCM | §10, « Pour aller plus loin » | ✅ → ✅ | Énoncé en formule ; idée de l'existence (récurrence forte) en « Pour aller plus loin » ; carte « nombre de diviseurs » |
| **Nombres c)** Entiers relatifs, nombres décimaux, rationnels, réels, irrationnels (construction hors programme) | §11 (nouveau) | ❌ → ✅ | §11 « Ensembles de nombres usuels » : définitions, inclusions strictes et stabilités ; forme irréductible (existence, unicité) ; critère des fractions décimales (dénominateur \(2^\alpha 5^\beta\), démontré) ; développement périodique de 1/7 ; irrationalité de \(\sqrt n\) hors carrés parfaits (démontrée) ; rationnel + irrationnel ; exemple Python `0.1 + 0.2 == 0.3` ; exercices 4 (Q3, Q5) et 10 (Q5) ; deux cartes |
| Hors programme : identité de Bézout, lemme de Gauss, congruences, division euclidienne dans \(\mathbb Z\), développement décimal d'un rationnel | « Pour aller plus loin · hors programme » | ✅ → ✅ signalé | Carte Bézout préfixée « Hors programme en PTSI (pour aller plus loin) » ; ajout « Développement décimal d'un rationnel » |

20 capacités relevées, plus une ligne hors programme.

**Écarts relevés (état de départ)**

- ❌ *Entiers relatifs, nombres décimaux, rationnels, réels, irrationnels* : la dernière ligne de la
  partie c) n'était traitée nulle part dans le chapitre → nouveau §11. Le chapitre « Logique, ensembles,
  applications » fait démontrer par l'absurde, en exercice, l'irrationalité de \(\sqrt 2\) et de \(\sqrt 3\)
  (et de \(\log_{10} 2\) en méthode) : le §11 y renvoie et traite le cas général de \(\sqrt n\) par la
  décomposition en facteurs premiers.
- 🔶 *PGCD* : la définition du programme (plus grand élément de l'ensemble des diviseurs communs) était
  donnée, mais pas le lien « diviseurs communs = diviseurs du PGCD », qui la rend utilisable.
- 🔶 *Algorithme d'Euclide et crible* : code d'Euclide sans résultat affiché, crible décrit sans code.
- 🔶 *Partie entière* : existence et comportement vis-à-vis de la somme non traités.
- 🔶 *Ordre sur \(\mathbb R\)* : règles de compatibilité énoncées sans justification.
- Erreur de contenu : l'exercice « Encadrer des sommes » affirmait que \(\sum 1/k^2 \to \pi^2/6\) est
  « établi en 2ᵉ année » (faux en PT) → résultat admis, hors programme.
- Hors programme : rien n'était présenté comme exigible (Bézout, Gauss, congruences déjà en fin de
  chapitre) ; la carte Bézout n'était pas signalée → préfixe ajouté.
