### Inventaire du programme : « Intégrales » (integrales)

Source : programme de mathématiques PTSI 2021, section « Intégration » (second semestre : a) fonctions
en escalier, b) intégrale d'une fonction continue sur un segment, c) sommes de Riemann, d) lien entre
intégrale et primitive, e) inégalité de Taylor-Lagrange, f) brève extension aux fonctions à valeurs
complexes) avec son bandeau (comparer les méthodes des rectangles et des trapèzes), et, pour les
techniques de calcul reprises au §8 et au §9, la section « Primitives et équations différentielles
linéaires » du premier semestre (« Intégration par parties, changement de variable : pour les
applications pratiques, on ne demande pas de rappeler les hypothèses de régularité »). Le calcul des
primitives usuelles relève du chapitre « Primitives » (`primitives`), la comparaison série-intégrale du
chapitre « Séries numériques » (`series`), la formule de Taylor-Young du chapitre « Développements
limités » (`dl`), auxquels le chapitre renvoie.

Inventaire fait le 2026-12-19 (lot MA-2, base `c96ad74`) sur le chapitre existant : bloc « AU PROGRAMME ·
PTSI », §1 à §11, « Pour aller plus loin · hors programme », 10 méthodes, 12 exercices dont un « Concours
PT », 39 cartes (`intCards`), simulateur `drawInt` dans le grand script d'`index.html` (aire sous la
courbe, rectangles, trapèzes). Le programme de PT (« Intégration (approfondissements) », intégrales
généralisées et à paramètre) ne sert qu'à signaler ce qui est repris en 2ᵉ année.

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé fidèlement) | § du chapitre | État | Ce qui a été fait |
|---|---|---|---|
| **a** Subdivision d'un segment, pas d'une subdivision ; fonction en escalier (à valeurs dans \(\mathbb R\)) | §1 ; exercice 7 ; simulateur (cas « Escaliers et aire ») | ✅ | relu ; simulateur ajouté |
| **b** Intégrale d'une fonction continue sur un segment, à valeurs réelles ; interprétation géométrique | §2 ; simulateur (cas « Escaliers et aire ») | ✅ | aire algébrique visible au simulateur (parties au-dessus et au-dessous de l'axe, aire géométrique comparée) |
| **b** Notations \(\int_{[a,b]} f\), \(\int_a^b f\), \(\int_a^b f(t)\,\mathrm{d}t\) | §2 | ✅ | relu |
| **b** Linéarité, positivité, croissance ; inégalité triangulaire intégrale | §3 ; méthode 6 ; exercice 8 | ✅ | relu ; carte « linéarité » réécrite (hypothèses) |
| **b** Relation de Chasles ; extension de la notation au cas \(b \le a\) et propriétés correspondantes | §2, §3 | 🔶 → ✅ | encadré « Bornes dans l'ordre décroissant » ajouté au §3 (linéarité et Chasles inchangés, inégalités renversées, inégalité triangulaire avec \(\lvert b - a\rvert\)) ; carte ajoutée |
| **b** \(f\) continue, positive, d'intégrale nulle : \(f = 0\) | §3 ; exercice 8 | ✅ | contre-exemples au §12 |
| **b** Fonction paire ou impaire sur un segment centré en 0 ; fonction périodique sur un intervalle de période | §4 ; méthode 5 | ✅ | relu |
| **b** Valeur moyenne d'une fonction continue sur un segment | §4 | ✅ | carte précisée (fonction réelle ; \(\mathrm{e}^{it}\) en contre-exemple) |
| **c** Sommes de Riemann pour \(f\) continue sur \([a, b]\) ; interprétation géométrique ; démonstration proposée pour \(f\) de classe \(\mathcal C^1\) | §5 (démonstration \(\mathcal C^1\)) ; méthode 7 ; exercice 4 | ✅ | exercice 4 réécrit (trois sommes, contrôle numérique) ; cartes 15 et 16 précisées (hypothèse, interprétation) |
| **Bandeau** Calcul approché : rectangles et trapèzes, comparer leurs performances | §6 ; méthode 8 ; exercice 10 ; simulateur (cas « Rectangles et trapèzes ») | 🔶 → ✅ | programmes Python `rectangles` et `trapezes` ajoutés au §6, exécutés, sortie commentée (\(n \times\) erreur et \(n^2 \times\) erreur) ; encadrement d'une fonction monotone sans dérivée ; simulateur : erreurs et majorations en échelles logarithmiques ; carte « sens de l'erreur » |
| **d** Dérivation de \(x \mapsto \int_a^x f(t)\,\mathrm{d}t\) pour \(f\) continue ; existence de primitives | §7 ; méthode 9 ; exercice 6 ; simulateur (cas « Intégrale et primitive ») | ✅ | carte du théorème fondamental précisée (\(\mathcal C^1\), \(F(a) = 0\), existence des primitives) ; carte « bornes variables » ajoutée ; exercice 6 enrichi (Q4 : limite finie en \(+\infty\)) |
| **1ᵉʳ semestre** Intégration par parties, changement de variable ; pas de rappel des hypothèses de régularité dans les calculs pratiques | §8, §9 ; méthodes 2, 3, 4 ; exercices 2, 3, 5 | ✅ | §9 complété (bijectivité inutile, hypothèses non rappelées dans un calcul courant, contre-exemple au §12) ; cartes 13 et 14 précisées |
| **e** Inégalité de Taylor-Lagrange ; différence de nature avec Taylor-Young (locale / globale) | §10 ; méthode 10 ; exercice 11 ; Concours PT ; simulateur (cas « Taylor-Lagrange ») | ✅ | simulateur ajouté (bande de Taylor-Lagrange, majorant qui diverge pour \(\ln(1 + x)\), \(x \gt 1\)) |
| **e** Formule de Taylor avec reste intégral : non exigible | §10 (encadré « non exigible en PTSI ») ; carte 39 | ✅ | relu (signalée sur place) |
| **e** Égalité de Taylor-Lagrange : hors programme | « Pour aller plus loin » ; carte 43 | ✅ (pas de ⚠️) | carte ajoutée, préfixée « Hors programme en PTSI (pour aller plus loin) » |
| **f** Fonctions à valeurs complexes : définition par les parties réelle et imaginaire ; linéarité, majoration du module ; inégalité de Taylor-Lagrange | §11 ; méthode 3 ; exercice 5 | ✅ | exercice 5 réécrit (deux méthodes : intégrations par parties et exponentielle complexe) |
| Synthèse des résultats et de leurs hypothèses (non citée par le programme, aide à la rédaction) | §12 (nouveau) | ✅ | tableau résultat / conclusion / contre-exemple (12 lignes), rédaction modèle (Taylor-Lagrange) |
| Hors programme : fonctions continues par morceaux, égalité de Taylor-Lagrange, méthode de Simpson, sommes de Riemann sans hypothèse \(\mathcal C^1\) (Heine) | « Pour aller plus loin » | ✅ (pas de ⚠️) | relu ; valeurs numériques revérifiées (Simpson : \(4 \times 10^{-8}\)) |
