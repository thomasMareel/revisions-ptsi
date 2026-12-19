### Inventaire du programme : « Primitives » (primitives)

Source : programme de mathématiques PTSI 2021, premier semestre, section « Techniques fondamentales de calcul
différentiel et intégral », partie B a) « Calcul de primitives », avec son bandeau (point de vue pratique : le
calcul de primitives, l'intégration par parties et le changement de variable « sur des exemples simples » ; la
mise en place rigoureuse vient plus tard). S'y ajoutent deux renvois : section « Polynômes » f) (décomposition
en éléments simples, « application au calcul de primitives ») et section « Nombres complexes et trigonométrie »
(linéarisation). Le second semestre (« Intégration », d) « Lien entre intégrale et primitive ») démontre
l'existence de primitives d'une fonction continue : c'est le chapitre « Intégrales » (§7), auquel on renvoie
sans doublon. Programme de PT (2ᵉ année) : intégration par parties et changement de variable sur un intervalle
quelconque (chapitre « Intégrales généralisées », §3).

Chapitre inventorié au commit de base `c96ad74` (lot MA-2 de la régénération) : bloc « AU PROGRAMME · PTSI »,
§1 à §10, « Pour aller plus loin · hors programme », 10 méthodes, 13 exercices dont un « Concours PT »,
39 cartes (`primCards`), aucun simulateur ni schéma interactif. Le contenu était juste (calculs revérifiés
avec sympy et mpmath, aucune erreur de fond trouvée) et couvrait tout le programme. Les défauts étaient
d'affichage : intervalles `]-a, b[` composés avec un moins binaire, `\Big[-` idem, formules trop larges
(54 « formules qui défilent » au téléphone), cartes en texte brut dont la mise en forme automatique
séparait mal texte et formules (18 et 19 surtout).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.
État noté « avant → après » la régénération.

| Capacité exigible (texte du programme, abrégé fidèlement) | § du cours | État | Ce qui a été fait |
|---|---|---|---|
| **a)** Primitives d'une fonction définie sur un intervalle à valeurs complexes ; description de l'ensemble des primitives d'une fonction sur un intervalle connaissant l'une d'entre elles | §1, §5 | ✅ → ✅ | Phrase ajoutée au §1 sur les fonctions à valeurs complexes (renvoi au §5) ; contre-exemple sur \(\mathbb R^*\) réaffiché (intervalles `\left]…\right[`) ; cartes 2, 3, 5 réécrites (carte 5 : \(\ln\lvert x\rvert\) sur chacun des deux intervalles, et non « sur \(\mathbb R^*\) ») ; carte 45 ajoutée (primitive qui vaut \(y_0\) en \(x_0\)). |
| **a)** Lien entre intégrales et primitives : pour \(f\) continue, \(x \mapsto \int_{x_0}^x f(t)\,\mathrm dt\) a pour dérivée \(f\) (rappel sans démonstration) ; notation \(\int^x f(t)\,\mathrm dt\) d'une primitive générique | §2 | ✅ → ✅ | Schéma interactif `prim-aire` (4 fonctions dont \(\mathrm e^{-x^2}\) calculée numériquement ; aire algébrique de 0 à \(x\) en vert et rouge ; primitive \(F\) avec réglage de la constante \(c = F(0)\) ; autres primitives \(F + k\) et tangentes parallèles ; figure fixe de repli) ; formule \(\int_a^b f = G(b) - G(a)\) sur deux lignes. Existence admise, renvoi à « Intégrales » §7 (second semestre). |
| **a)** Calcul des primitives, application au calcul d'intégrales | §2, §3, méthode 10, exercices 01, 06, 12 | ✅ → ✅ | Application du §3 détaillée (valeurs \(F(4)\), \(F(1)\)) ; carte 42 ajoutée (piège \(\int_{-1}^1 \mathrm dx/x^2\) : pas de primitive sur un intervalle contenant 0). |
| **a)** Primitives de \(x \mapsto \mathrm e^{\lambda x}\) pour \(\lambda \in \mathbb C\), application aux primitives de \(\mathrm e^{ax}\cos(bx)\) et \(\mathrm e^{ax}\sin(bx)\) | §5, méthode 3, exercice 07 | ✅ → ✅ | Démonstration du §5 réécrite avec \(C = \cos(bx)\), \(S = \sin(bx)\) (plus lisible, tient sur téléphone) ; formules, contrôle et application en colonnes. |
| **a)** Primitives des fonctions exponentielle, logarithme, puissances, trigonométriques et hyperboliques, de \(x \mapsto \frac{1}{1 + x^2}\) et \(x \mapsto \frac{1}{\sqrt{1 - x^2}}\) | §3 | ✅ → ✅ | Intervalles de validité réaffichés (`\left]…\right[`) ; carte 40 ajoutée (\(x^\alpha\) sur \(]0, +\infty[\), \(1/x^n\) sur chaque demi-droite) ; cartes 6, 10, 23 réécrites (formules écrites en `\( … \)`). |
| **a)** Reconnaître les dérivées de fonctions composées | §4, méthode 2, exercice 02 | ✅ → ✅ | Tableau \(u'\,g(u)\) allégé (condition sur \(u^\alpha\) sortie du tableau, qui débordait) ; carte 41 ajoutée (\(u'/\sqrt{1 - u^2}\), \(u'\cos u\), \(u'\operatorname{ch} u\)) ; cartes 11, 13, 16, 17 réécrites (\(a \neq 0\) et justification pour \(F(ax + b)/a\)). |
| **a)** Savoir calculer les primitives de \(x \mapsto \frac{1}{ax^2 + bx + c}\) | §7, méthodes 5, 6, exercice 09 | ✅ → ✅ | Décomposition de \(1/T(x)\), formule du cas \(\Delta \lt 0\) et exemple \(\frac{px + q}{ax^2 + bx + c}\) mis en colonnes ; carte 30 (cas \(\Delta = 0\)) réaffichée. |
| **a)** Intégration par parties, changement de variable ; pas de rappel des hypothèses de régularité dans les applications pratiques | §9, §10, méthodes 8, 9, exercices 05, 06, 11 | ✅ → ✅ | Formules et exemples (\(\arctan\), \(x\ln x\), \(\tan\), Wallis) en colonnes ; calcul de \(W_{2p+2}\), \(W_{2p+3}\) détaillé d'une ligne ; carte 35 raccourcie ; renvoi aux intégrales généralisées (2ᵉ année) dans le bloc AU PROGRAMME. |
| **Complexes et trigonométrie** Linéarisation, appliquée aux primitives de puissances et produits de fonctions trigonométriques | §6, méthode 4, exercices 03, 08 | ✅ → ✅ | Produits en sommes écrits « \(2\cos a\cos b = …\) » (plus court, sans \(\tfrac12\)) ; \(\cos^4\) par Euler sur trois lignes ; question 4 ajoutée à l'exercice 03 (parité et périodicité des primitives de \(\sin^2\), \(\sin^3\)) ; cartes 18, 19 réécrites, carte 37 précisée (on obtient une somme de formes \(u'u^k\)). |
| **Polynômes f)** Décomposition en éléments simples à pôles simples, forme fournie sinon ; application au calcul de primitives | §8, méthode 7, exercices 04, 10, Concours | ✅ → ✅ | Contrôle de l'exemple du §8 reformulé (calcul du numérateur explicité) ; résultat final en deux temps. |
| **Bandeau** (manipulation des fonctions classiques) ; prépare « Intégrales » §7 et les fonctions définies par une intégrale | §11 (nouveau), exercice 03 | ❌ → ✅ | Nouveau §11 « Lire une primitive » : variations (et encadrement par \(m(b - a)\), \(M(b - a)\)), parité (démonstration), périodicité (\(F(x + T) - F(x) = \int_0^T f\), démonstration), exemples \(\sin^3\), \(\cos^2\) et sinus intégral \(\mathrm{Si}\) (valeurs vérifiées avec mpmath) ; cartes 43-44. Complément sans capacité nouvelle, signalé comme tel dans le bloc AU PROGRAMME. |
| Hors programme signalé comme tel | « Pour aller plus loin » | ✅ → ✅ | Inchangé (changement \(t = \tan\frac x2\), radicaux, pôles multiples, primitives non élémentaires), intervalles réaffichés. |
