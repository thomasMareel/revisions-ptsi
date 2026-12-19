### Inventaire du programme : « Suites numériques » (suites)

Source : programme de mathématiques PTSI 2021, section « Nombres réels et suites numériques », paragraphes
a) à g) (contenus et colonne « capacités et commentaires »), avec son bandeau (aspects qualitatifs et
quantitatifs) ; bandeau de la section « Fonctions d'une variable réelle » (vitesse de convergence, méthode de
Newton) et paragraphe B-c) (inégalité des accroissements finis appliquée aux suites récurrentes). Le
programme de PT ne reprend pas ces notions comme telles (le chapitre de 2ᵉ année « Suites numériques
(approfondissements) », `suites2a`, les prolonge). Chapitres voisins auxquels on renvoie sans doublon :
« Calculs algébriques et arithmétique » (sommes, partie entière), « Continuité et dérivabilité » (§1 image
d'une suite, §9 accroissements finis), « Analyse asymptotique » (§8 : \(o\), \(O\), \(\sim\) pour les suites,
second semestre), « Méthodes numériques en Python » (`pynum`, §3 : Newton et dichotomie programmés).

Inventaire fait le 2026-12-15 sur le chapitre du commit `17a3943` (bloc « AU PROGRAMME · PTSI », §1 à §11,
« Pour aller plus loin · hors programme », 10 méthodes, 12 exercices dont un « Concours PT », 59 cartes,
simulateur en toile d'araignée dans `index.html`), puis complété après la régénération (lot MA-1).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme
exigible. Quand l'état a changé, la colonne « État » donne « avant → après ».

| Capacité exigible (texte du programme, abrégé fidèlement) | § du cours | État | Ce que j'ai fait |
|---|---|---|---|
| **a)** Borne supérieure, inférieure ; notations \(\sup X\), \(\inf X\) ; convention \(\sup X = +\infty\) si \(X\) non majorée | §1 | ✅ | relu ; carte « caractérisation par ε » retouchée |
| **a)** Toute partie non vide et majorée de \(\mathbb R\) admet une borne supérieure | §1 (fausse dans \(\mathbb Q\)) ; méthode 1 ; exercice 02 | ✅ | exercice « Bornes supérieures » remonté au rang 02 (★) |
| **a)** \(X\) est un intervalle ssi \(\forall a \le b\) dans \(X\), \([a, b] \subset X\) | §1 | ✅ | — |
| **b)** Suite majorée, minorée, bornée ; \((u_n)\) bornée ssi \((\lvert u_n\rvert)\) majorée | §2 | 🔶 → ✅ | l'équivalence était énoncée sans justification : preuve en deux lignes, exemple \(\lvert\cos n/(1+n^2)\rvert \le 1\) |
| **b)** Suite stationnaire, monotone, strictement monotone | §2 ; méthode 2 | 🔶 → ✅ | exemple de suite stationnaire \(\max(5 - n, 0)\) ajouté |
| **b)** Mode de définition : explicite, implicite, par récurrence | §2 | ✅ | — |
| **c)** Limite finie ou infinie, définitions avec des inégalités larges ; notations \(u_n \to \ell\), \(\lim u_n\) | §3 ; méthode 4 | ✅ | — |
| **c)** Unicité de la limite ; suite convergente, divergente ; toute suite convergente est bornée | §3 | ✅ | — |
| **c)** Opérations sur les limites : combinaison linéaire, produit, quotient | §4 ; méthode 5 | 🔶 → ✅ | tableau des opérations avec limites infinies (formes indéterminées marquées), règle des quotients ; démonstration du produit ajoutée (\(\lvert u_nv_n - \ell\ell'\rvert \le \lvert u_n\rvert\lvert v_n - \ell'\rvert + \lvert\ell'\rvert\lvert u_n - \ell\rvert\)) |
| **c)** Produit d'une suite bornée et d'une suite de limite nulle | §4 | ✅ | — |
| **c)** Passage à la limite d'une inégalité large | §4 | ✅ | — |
| **c)** Si \(u_n \to \ell \gt 0\), alors \(u_n \gt 0\) à partir d'un certain rang | §3 | ✅ | — |
| **c)** Existence d'une limite par encadrement, minoration, majoration ; majoration \(\lvert u_n - \ell\rvert \le v_n\), \(v_n \to 0\) | §5 ; méthode 3 ; exercices 01, 04, 08 | ✅ | méthode 3 étendue aux suites complexes ; erreur classique gardée |
| **d)** Théorème de la limite monotone | §6 ; méthode 6 | ✅ | — |
| **d)** Théorème des suites adjacentes | §6 ; méthode 7 ; exercices 10, 11 | ✅ | exercice « \(e\) par deux suites adjacentes » réécrit (calculs alignés, rang \(n = 9\) pour \(10^{-6}\)) |
| **d)** Valeurs décimales approchées à \(10^{-n}\) par défaut et par excès ; tout réel est limite d'une suite de rationnels | §6 | 🔶 → ✅ | la monotonie de \((d_n)\) et \((e_n)\) était affirmée : démonstration ajoutée (\(p_n = \lfloor 10^n x\rfloor\), \(10p_n \le p_{n+1} \le 10p_n + 9\)) |
| **e)** Suite extraite ; même limite que la suite ; utilisation pour montrer une divergence ; \((u_{2n})\) et \((u_{2n+1})\) de même limite | §7 ; méthode 8 ; exercice 05 | ✅ | — |
| **e)** Développement théorique sur les suites extraites, Bolzano-Weierstrass : hors programme | « Pour aller plus loin » | ✅ signalé | — |
| **f)** Suites complexes : brève extension ; caractérisation par parties réelle et imaginaire | §7 ; exercice 05 | ✅ | — |
| **g)** Suites arithmétiques, géométriques, arithmético-géométriques ; \(u_{n+1} = au_n + b\), \(a \in \mathbb C \setminus \{1\}\) : solution constante, détermination des solutions | §8 ; méthode 9 ; exercice 03 | 🔶 → ✅ | cas \(a\) réel \(\gt 1\) (limite \(\pm\infty\) selon le signe de \(u_0 - \ell\)) et \(a \le -1\) (pas de limite) ajoutés ; exercice 03 réécrit avec une question quantitative (rang 13 pour \(10^{-3}\)) |
| **g)** Suites récurrentes linéaires homogènes d'ordre 2 à coefficients constants | §9 ; méthode 9 ; exercices 06, 07 | 🔶 → ✅ | exercice Fibonacci réécrit : notations \(\lambda\), \(\mu\) du cours (au lieu de \(A\), \(B\)), sans le symbole \(\sim\) (vu au second semestre), question \(F_n\) = entier le plus proche de \(\varphi^n/\sqrt5\) |
| **g)** \(u_{n+1} = f(u_n)\) sur quelques exemples : intervalle stable, représentation géométrique | §10 ; méthode 10 ; exercices 08, 09 ; simulateur | ✅ | simulateur refait : escalier ou escargot, zones \(f(x) \gt x\) / \(f(x) \lt x\), intervalle stable affiché |
| **g)** Si \((u_n)\) converge vers \(\ell\) en lequel \(f\) est continue, \(f(\ell) = \ell\) | §10 (renvoi « Continuité et dérivabilité », §1) | ✅ | renvoi précisé |
| **g)** Monotonie : signe de \(f(x) - x\), croissance éventuelle de \(f\) | §10 ; méthode 10 | ✅ | — |
| **Bandeau « Fonctions »** Vitesse de convergence : lente, géométrique, quadratique ; nombre d'itérations pour une précision donnée | §11 ; exercices 08, 09 ; simulateur (vue « Vitesse ») | ⚠️ → ✅ | l'exemple \(u_{n+1} = \cos u_n\) annonçait « 81 itérations » sans dire pourquoi \(\lvert u_0 - \ell\rvert \le 1\) : intervalle stable \([0, 1]\), borne \((\sin 1)^n\), calcul \(n \ge 80{,}04\) ; questions quantitatives ajoutées aux exercices 08 (rang 12 par la quantité conjuguée, 14 par les accroissements finis, 11 en réalité) et 09 (Héron : \(e_{n+1} = e_n^2/(2u_n)\)) |
| **Bandeau « Fonctions »** On pourra présenter la méthode de Newton | §11 | 🔶 → ✅ | présentation : formule, interprétation par la tangente, Héron = Newton pour \(x^2 - 2\), \(f'(\alpha) = 0\) explique la convergence quadratique ; renvois `pynum` §3 et `suites2a` §6 |
| **B-c)** Inégalité des accroissements finis appliquée à \(u_{n+1} = f(u_n)\) | §11 ; renvoi « Continuité et dérivabilité », §9 | ✅ | — |
| **Bandeau « Suites »** Distinguer les aspects qualitatifs (monotonie, convergence, divergence) et quantitatifs (majoration, encadrement, vitesse de convergence **ou de divergence**) | §12 (nouveau) ; introduction des méthodes | 🔶 → ✅ | §12 : tableau question → outil, exemple complet \(u_{n+1} = (u_n + 3)/(u_n + 1)\) traité qualitativement puis quantitativement (erreur \(\le (\sqrt3 - 1)k^n\), rang 14), vitesse de divergence (\(\sum 1/\sqrt k \ge \sqrt n\), \(H_n \ge \ln(n + 1)\)) |
| Calcul de termes et recherche d'un seuil en Python | §11 ; méthode 10 | ✅ | — |
| Hors programme : Cesàro, Bolzano-Weierstrass | « Pour aller plus loin · hors programme » | ✅ signalé | — |

28 capacités relevées (dont 3 issues des bandeaux), plus 2 lignes hors programme.

**Écarts relevés et corrigés (lot MA-1)**

- ⚠️ *Erreur de justification* (§11) : le nombre d'itérations de \(u_{n+1} = \cos u_n\) reposait sur une
  majoration \(\lvert u_0 - \ell\rvert \le 1\) non établie ; corrigé (intervalle stable \([0, 1]\)).
- 🔶 *Aspect quantitatif* : le bandeau du programme n'était repris que dans l'introduction ; nouveau §12 et
  questions de rang dans les exercices 03, 06, 08, 09, 10 ; la vitesse de **divergence** manquait.
- 🔶 *Méthode de Newton* : seulement citée à propos de Héron ; présentée au §11.
- 🔶 Justifications absentes (bornée ⇔ \(\lvert u_n\rvert\) majorée, produit de limites, monotonie des
  approximations décimales) et cas de \(u_{n+1} = au_n + b\) pour \(\lvert a\rvert \ge 1\) : ajoutés.
- Aucun hors-programme présenté comme exigible.
