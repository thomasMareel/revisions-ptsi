### Inventaire du programme : « Séries numériques » (series)

Source : programme de mathématiques PTSI 2021, section « Séries numériques » (second semestre), paragraphes
a) à c) (contenus et colonne « capacités et commentaires »), avec son bandeau (« prolonger l'étude des suites et
permettre d'appliquer les techniques d'analyse asymptotique pour étudier les séries numériques » ; la notion de
suite sommable, marquée d'une étoile, « n'appelle aucun développement théorique »). Le programme de PT reprend
la section (« Séries numériques et familles sommables ») : comparaison série-intégrale avec des intégrales
généralisées, règle de d'Alembert, séries alternées, produit de Cauchy ; c'est le chapitre de 2ᵉ année
« Séries numériques (approfondissements) », `series2a`, auquel on renvoie sans doublon. Chapitres voisins :
« Suites numériques » (limite monotone, suites adjacentes), « Analyse asymptotique » (§8 : \(o\), \(O\), \(\sim\)
pour les suites), « Développements limités », « Intégrales » (méthode des rectangles, inégalité de
Taylor-Lagrange, \(\ln 2 = \sum \frac{(-1)^{k-1}}{k}\) au §10).

Inventaire fait le 2026-12-19 sur le chapitre du commit `c96ad74` (bloc « AU PROGRAMME · PTSI », §1 à §10,
« Pour aller plus loin · 2ᵉ année et hors programme », 10 méthodes, 12 exercices dont un « Concours PT »,
39 cartes, simulateur `drawSer` dans `index.html`), puis complété après la régénération (lot MA-2).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme
exigible (ou l'inverse). Quand l'état a changé, la colonne « État » donne « avant → après ».

| Capacité exigible (texte du programme, abrégé fidèlement) | § du cours | État | Ce que j'ai fait |
|---|---|---|---|
| **Bandeau** Prolonger l'étude des suites : une suite étudiée par la série de ses différences | §11 (nouveau) ; méthode 3 (étape 5) ; exercices 08 (Q5), 11 | ❌ → ✅ | §11 « Étudier une suite à l'aide d'une série » : propriété \(\lim a_n = a_0 + \sum(a_{n+1} - a_n)\), méthode en trois étapes, constante d'Euler (\(H_n = \ln n + \gamma + o(1)\)), \(\sum_{k \le n} \frac{1}{\sqrt k} = 2\sqrt n + C + o(1)\) ; exercice 08 Q5 : \(n! \sim C\sqrt n\,(n/\mathrm e)^n\) (\(C = \sqrt{2\pi}\) signalé hors programme) |
| **Bandeau** Appliquer les techniques d'analyse asymptotique (équivalents, développements limités) | §10, §11 ; méthodes 5, 6 ; exercices 04, 05, 08, 11 | ✅ | §10 : tableau des séries de référence (nature, somme) ajouté avant « l'ordre des questions » |
| **a)** Sommes partielles d'une série numérique ; convergence, divergence, somme ; notations \(\sum u_n\), \(\sum_{n=0}^{+\infty} u_n\) | §1 | ✅ | — |
| **a)** Linéarité de la somme | §1 | 🔶 → ✅ | justification (passage à la limite dans les sommes partielles) et preuve de « convergente + divergente = divergente » ajoutées ; formule nommée |
| **a)** Le terme général d'une série convergente tend vers 0 ; divergence grossière | §2 ; méthode 1 ; exercice 01 | ✅ | — |
| **a)** Reste d'une série convergente | §2, §12 ; méthode 8 ; exercice 03 (Q3) ; Concours | 🔶 → ✅ | reste exploité : §12 (majorants usuels), exercice 03 Q3 (reste exact d'une série télescopique comparé à celui de \(\sum\frac{1}{n^3}\)) |
| **a)** Lien suite-série : \((u_n)\) et \(\sum(u_{n+1} - u_n)\) de même nature | §3, §11 ; méthode 3 ; exercice 03 | 🔶 → ✅ | n'était utilisé que pour calculer des sommes : renvoi au §11 et étape 5 de la méthode 3 (sens « étudier une suite ») |
| **a)** Séries géométriques : condition nécessaire et suffisante de convergence, somme | §4 ; méthode 2 ; exercices 01, 02, 07 | ✅ | formules longues coupées ; carte : raison complexe, divergence grossière si \(\lvert q\rvert \ge 1\) |
| **a)** Relation \(\mathrm e^z = \sum_{n=0}^{+\infty} \frac{z^n}{n!}\) pour \(z \in \mathbb C\) | §5 ; méthode 2 ; exercice 02 | ✅ | convergence absolue signalée, \(0 \le \mathrm e - S_n \le \frac{3}{(n+1)!}\) (rang 9 pour \(10^{-6}\)) ; carte « \(\mathrm e^x\) » étendue à \(z\) complexe |
| **b)** Une série à termes positifs converge ssi ses sommes partielles sont majorées | §6 | ✅ | — |
| **b)** \(0 \le u_n \le v_n\) : la convergence de \(\sum v_n\) implique celle de \(\sum u_n\) | §6 ; méthode 4 | ✅ | piège « comparer dans le mauvais sens » regroupé dans les pièges classiques |
| **b)** \((u_n)\), \((v_n)\) positives, \(u_n \sim v_n\) : même nature | §6 ; méthode 5 ; exercices 04, 05 | 🔶 → ✅ | « même nature, pas même somme » (\(\frac{1}{n(n+1)}\) : 1, \(\frac{1}{n^2}\) : \(\frac{\pi^2}{6}\)) dans le cours, les pièges et une carte ; contre-exemple de signe variable gardé |
| **b)** \(f\) monotone : encadrement des sommes partielles de \(\sum f(n)\) par la méthode des rectangles ; application à l'étude de sommes partielles | §7, §12 ; méthode 7 ; exercices 04, 08, 11, Concours ; simulateur (vue « Rectangles ») | 🔶 → ✅ | indices de sommation précisés (inégalité de gauche dès \(n_0\), de droite dès \(n_0 + 1\)), positivité inutile à l'encadrement, lien avec le chapitre « Intégrales » ; « un millier de termes pour trois décimales » remplacé par « \(10^{-3}\) près » |
| **b)** Séries de Riemann | §8 ; méthode 6 ; exercice 01, Concours | ✅ | renvois d'exercices mis à jour ; carte « démonstration du critère » ajoutée |
| **c)★** Séries absolument convergentes, à termes réels ou complexes ; une série absolument convergente converge | §9 ; méthode 9 ; exercices 07, 09, 10 | ✅ | — |
| **c)★** Suite sommable ; notation \(\sum_{n=0}^{+\infty}\lvert u_n\rvert \lt +\infty\) ; somme d'une suite sommable ; aucun développement théorique | §9 | 🔶 → ✅ | paragraphe de vocabulaire (sommable = absolument convergente, somme de la suite), sans théorie |
| **c)★** \((u_n)\) complexe, \((v_n)\) positive, \(u_n = O(v_n)\), \(\sum v_n\) convergente : \(\sum u_n\) absolument convergente | §9 ; méthode 9 | ✅ | cas \(o\) et \(\lvert u_n\rvert \le v_n\) rattachés |
| Application à l'étude de sommes partielles : valeur approchée d'une somme à une précision donnée | §12 (nouveau) ; méthode 8 ; Concours (B) ; simulateur (vue « Précision ») | 🔶 → ✅ | §12 « Valeur approchée d'une somme » : majorants usuels du reste, tableau des rangs pour \(10^{-6}\) (20, 9, 708, \(10^6\), 707), somme corrigée \(M_n\) (erreur \(\le \frac{1}{2n(n+1)}\)), code Python exécuté, « garanti ou constaté » |
| \(\sum\frac{(-1)^{k-1}}{k} = \ln 2\) (inégalité de Taylor-Lagrange, section « Intégration ») | §9 ; carte 25 | ⚠️ → ✅ | la carte présentait ce résultat comme hors programme : réécrite (\(\lvert \ln 2 - S_n\rvert \le \frac{1}{n+1}\)) |
| Hors programme : critère de Cauchy, semi-convergence ; formule de Stirling | « Pour aller plus loin » | ✅ signalé | Stirling ajouté (l'exercice 08 n'en démontre que la forme) |
| Au programme de PT seulement : règle de d'Alembert, séries alternées, produit de Cauchy, comparaison série-intégrale généralisée | « Pour aller plus loin » ; exercices 06, 09 | ✅ signalé | comparaison série-intégrale (PT) ajoutée ; renvois d'exercices mis à jour ; carte « semi-convergente » : preuve PTSI par suites adjacentes (exercice 9) |

20 capacités relevées (dont 2 issues du bandeau), plus 2 lignes hors programme ou de 2ᵉ année.

**Écarts relevés et corrigés (lot MA-2)**

- ❌ *But de la section* : la série comme outil d'étude d'une suite (constante d'Euler, forme de Stirling) n'était
  pas traitée ; nouveau §11, méthode 3 complétée, exercice 08 Q5.
- 🔶 *Aspect quantitatif* : l'« application à l'étude de sommes partielles » n'allait pas jusqu'au nombre de termes
  à sommer pour une précision donnée ; nouveau §12 et question de reste à l'exercice 03.
- ⚠️ *Carte 25* : \(\ln 2 = \sum\frac{(-1)^{k-1}}{k}\) marqué hors programme alors que le résultat est exigible
  (Taylor-Lagrange) ; seule la notion de semi-convergence est hors programme.
- 🔶 Justifications et précisions : linéarité, indices de l'encadrement du §7, « même nature, pas même somme »,
  vocabulaire des suites sommables, sens du rang pour \(\mathrm e\) (\(n = 9\), dix termes).
- Aucun autre hors-programme présenté comme exigible.
