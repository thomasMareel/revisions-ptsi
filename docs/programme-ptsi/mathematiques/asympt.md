### Inventaire du programme : « Analyse asymptotique » (asympt)

Source : programme de mathématiques PTSI 2021, section « Analyse asymptotique » : bandeau (fonctions et
suites à valeurs réelles ou complexes, priorité aux exercices, calculs lourds confiés au logiciel, retour
sur la vitesse de convergence), a) « Relations de comparaison : cas des fonctions » et c) « Relations de
comparaison : cas des suites ». La partie b) « Développements limités » relève du chapitre
« Développements limités » (`dl`), auquel le chapitre renvoie pour les sommes qui se compensent.

Inventaire fait le 2026-12-19 (lot MA-2, base `c96ad74`) sur le chapitre existant : bloc « AU PROGRAMME ·
PTSI », §1 à §8, « Pour aller plus loin · hors programme » (Stirling, développements asymptotiques,
sommation des relations de comparaison), 9 méthodes et « Pièges classiques », 11 exercices dont un
« Concours PT », 38 cartes (`asyCards`), pas de simulateur. Le programme de PT ne contient pas de partie
sur les relations de comparaison ; il emploie les développements asymptotiques (branches infinies des
courbes paramétrées), et le chapitre « Suites numériques (approfondissements) » (`suites2a`) en fait le
rappel.

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé fidèlement) | § du chapitre | État | Ce qui a été fait |
|---|---|---|---|
| **Bandeau** Fonctions et suites à valeurs réelles **ou complexes**, le cas réel étant prépondérant | §9 (nouveau) ; méthode 10 ; exercice 10 | ❌ → ✅ | §9 « Valeurs complexes » : définitions par le quotient, ce qui reste vrai (règles, limite, \(\lvert f\rvert \sim \lvert g\rvert\)), ce qui disparaît (signe, encadrement, parties réelles), trois calculs vérifiés ; méthode 10, exercice 10, carte |
| **Bandeau** Priorité à la pratique d'exercices ; calculs relevant de la seule technicité confiés au logiciel | exercices 1 à 11 et Concours PT ; §10 (nouveau) | 🔶 → ✅ | exercices réordonnés par difficulté ; §10 : contrôle numérique en Python (code exécuté, sortie vérifiée) et limites des flottants |
| **Bandeau** Retour sur la vitesse de convergence | §8 (« Vitesse de convergence ») ; méthode 8 ; Concours PT, D1 | ✅ | renvoi au chapitre « Suites numériques » (§11) ; carte « vitesse et erreur » ajoutée |
| **a)** Domination, négligeabilité, équivalence en \(a \in \mathbb R\) ou \(a = \pm\infty\) ; notations \(f(x) \underset{x \to a}{=} O(g(x))\), \(o\), \(\sim\) | §1 ; méthode 1 | 🔶 → ✅ | définitions réécrites avec les notations du programme (point sous le symbole) ; cartes 1 et 2 réécrites de même |
| **a)** \(o\) défini par le quotient, \(g\) ne s'annulant pas localement | §1 | ✅ | précisé : annulation éventuelle en \(a\) seulement, avec \(f(a) = 0\) |
| **a)** Lien entre ces relations | §1 | 🔶 → ✅ | réciproques fausses (\(2x = O(x)\), sans \(2x \sim x\)) et démonstration ; carte ajoutée |
| **a)** Les deux formes de l'équivalence, intérêt de \(f = g + o(g)\) dans les calculs | §1, §3 | ✅ | formule coupée en deux lignes ; écart relatif ; schéma interactif « rapport f/g » (5 exemples : \(\sim\), \(o\), \(O\), écart sans limite) |
| **a)** Étude locale en \(a \ne 0\) par \(f(a + h)\), \(h \to 0\) | §1 ; méthodes 1, 9 ; exercice 2 | ✅ | relu |
| **a)** Croissances comparées de \(\ln^\beta x\), \(x^\alpha\), \(e^{\gamma x}\) en \(+\infty\), de \(\ln^\beta x\), \(x^\alpha\) en 0, traduites par \(o\) | §2 ; méthode 2 ; exercice 3 | 🔶 → ✅ | formule réécrite avec \(o\) et le point sous le symbole ; schéma interactif « duel » (\((\ln x)^p\) contre \(x\), \(x^p\) contre \(e^x\), croisements calculés) |
| **a)** Règles usuelles de manipulation des équivalents et des symboles \(o\) et \(O\) | §3, §4, §5 ; méthodes 3 à 6 ; exercices 4 à 9 | 🔶 → ✅ | §3 : règles \(o\cdot O\), \(O\cdot O\), transitivité et démonstration ; §4 : inverse, module, composition à droite ; §5 : ce qui marche pour une somme (terme prépondérant, termes de même signe, démonstration) ; §10 : tableau permis / interdit ; cartes ajoutées (somme, changement de variable, \(o(x) - o(x)\), équivalents usuels) |
| **a)** Équivalent par encadrement (fonctions réelles) | §6 ; méthode 7 ; exercices 7, 11 | ✅ | relu |
| **a)** Propriétés conservées par équivalence : signe, limite | §6 | ✅ | relu ; §9 : le signe n'a plus de sens en complexe |
| **c)** Adaptation rapide aux suites ; notations \(u_n = O(v_n)\), \(o\), \(\sim\) | §8 ; méthode 8 ; exercices 8, 11, Concours PT | ✅ | formule des croissances comparées des suites coupée en deux lignes ; carte 18 réécrite avec \(o\) |
| Synthèse et contrôle (non cité par le programme, aide à la rédaction) | §10 (nouveau) | ✅ | tableau des opérations avec condition ou contre-exemple, rédaction modèle, contrôle en Python |
| Application physique (approximation des petits angles) | §4 | ✅ | exemple ajouté, écarts relatifs calculés à 5°, 10°, 20°, 30° |
| Hors programme : formule de Stirling, développements asymptotiques, sommation des relations de comparaison | « Pour aller plus loin » ; carte 19 | ✅ (pas de ⚠️) | chaque encadré marqué « Hors programme en PTSI » ; développements asymptotiques « vus en 2ᵉ année » (renvois `courbes`, `suites2a`) ; Stirling et sommation : ni PTSI ni PT |
