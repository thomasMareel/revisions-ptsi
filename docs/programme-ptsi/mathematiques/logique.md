### Inventaire du programme : « Logique, ensembles, applications » (logique)

Source : programme de mathématiques PTSI 2021, premier semestre, section « Raisonnement et vocabulaire
ensembliste », sous-parties a) « Rudiments de logique », b) « Ensembles » et d) « Applications », avec le
commentaire d'introduction (notions « nécessaires […] pour la conception et la rédaction efficace d'une
démonstration mathématique », introduites progressivement, acquises en fin de premier semestre ; « toute
étude systématique de la logique, de la théorie des ensembles ou de l'arithmétique est hors programme »).
La sous-partie c) « Ensembles de nombres usuels » (divisibilité, PGCD, nombres premiers) est traitée dans
« Calculs algébriques et arithmétique » (`calculs`) ; les cardinaux des ensembles finis dans
« Dénombrement et combinatoire » (`denombrmt`) ; les ensembles dénombrables en 2ᵉ année (`tribus`, §1).

Inventaire établi le 2026-12-15 sur le chapitre du commit `17a3943` (bloc « AU PROGRAMME », §1 à §11,
« Pour aller plus loin », 10 méthodes, 12 exercices dont un « Concours PT », 40 cartes `logCards`, pas de
simulateur), puis tenu à jour pendant la régénération (lot MA-1).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.
L'état est celui d'après la régénération ; l'état d'origine est indiqué quand il était différent.

| Capacité exigible (texte du programme, abrégé) | § du cours | État | Ce que j'ai fait |
|---|---|---|---|
| **a)** Quantificateurs ; « l'emploi de quantificateurs en guise d'abréviation est exclu » | §3 ; §12 (mots de liaison) ; méthode 1 ; exercice 02 | ✅ (🔶 à l'origine) | §3 : définition étendue (plusieurs variables, cas de l'ensemble vide), implication « ∃y ∀x ⟹ ∀x ∃y » (seule toujours vraie) en formule nommée ; §12 : quantificateurs réservés aux formules, jamais comme abréviations ; méthode 1 renommée « Traduire et nier une proposition quantifiée » |
| **a)** Implication, contraposition, équivalence | §1, §2 ; méthodes 2, 3 ; exercice 01 | ✅ | Exercice 01, Q4 (nouvelle) : condition nécessaire ou suffisante (« 4 divise \(n\) » et « 4 divise \(n^2\) ») ; cartes 1 à 4, 23, 24, 26, 27 récrites en \( … \) (P et Q étaient en romain) |
| **a)** Savoir formuler la négation d'une proposition | §1 (De Morgan), §2, §3 ; méthode 1 ; exercices 01, 02 | ✅ | Exercice 01, Q3 : négation de « \(f\) a pour limite ℓ en \(a\) » alignée sur la définition du chapitre « Continuité et dérivabilité » (inégalités larges, ℓ introduit) ; carte 21 corrigée de même (\(x \in I\), \(\le \eta\), \(\gt \varepsilon\)) |
| **a)** Modes de raisonnement : disjonction des cas, contraposition, absurde | §4 ; méthodes 2, 4, 5 ; exercices 04, 05 | ✅ | Carte 25 corrigée (les cas d'une disjonction peuvent se recouvrir : ils n'ont pas à être disjoints) ; carte 4 (quand contraposer) précisée |
| **a)** Analyse-synthèse, « occasion de préciser les notions de condition nécessaire et condition suffisante » | §2, §5 ; méthode 6 ; exercice 07 | ✅ | Lien CN/CS rappelé dans la méthode 2 (traduire « nécessaire », « suffisant » en implication) et au §12 (∃! = existence + unicité, analyse-synthèse) |
| **a)** Récurrence simple, double, forte ; « toute construction et toute axiomatique de ℕ sont hors programme » | §6 ; méthode 7 ; exercices 05, 09, Concours PT (C3) | ✅ (🔶 à l'origine : récurrence forte sans exemple propre, exercice « double et forte » sans question de récurrence forte) | §6 : nouvel exemple de récurrence forte (écriture en base 2, renvoi à `binaire` du chapitre « Spécification, correction et complexité ») et démonstration (double et forte se ramènent à la simple) ; exercice 05, Q4 (nouvelle) : tout \(n \ge 8\) s'écrit \(3a + 5b\) ; exercice 09, Q4 (nouvelle) : tout entier \(n \ge 1\) est somme de termes de Fibonacci d'indices distincts ; axiomatique de ℕ signalée hors programme |
| **b)** Ensemble, appartenance, ensemble vide ; inclusion, partie | §7 ; §12 (double inclusion) | ✅ | Carte 43 (nouvelle) : démontrer \(A \subset B\), \(A = B\), ne pas confondre \(\in\) et \(\subset\) |
| **b)** Opérations sur les parties (réunion, intersection, différence, complémentaire ; notations \(A \setminus B\), \(E \setminus A\), \(\overline A\), \(A^c\)) | §8 ; méthode 3 ; exercices 03, 11 | ✅ | §8 : réunion et intersection d'une famille de parties (définition, De Morgan), exemple de familles d'intervalles ; exercice 03, Q6 (nouvelle) ; carte 45 (nouvelle) |
| **b)** Produit cartésien d'un nombre fini d'ensembles | §8 | ✅ | Carte 41 (nouvelle) ; exemple du §8 récrit pour le téléphone |
| **b)** Ensemble des parties, notation \(\mathcal P(E)\) | §7 ; exercice 03 | ✅ | — |
| **b)** Recouvrement disjoint, partition | §8 (figure) ; exercice 03, Concours PT (B) | ✅ | — |
| **d)** Application ; point de vue intuitif ; fonction = application ; notations \(\mathcal F(E, F)\), \(F^E\) ; graphe | §9 | ✅ | §9 : caractérisation d'un graphe (\(\forall x, \exists!\, y\)), exemple du cercle (pas un graphe) et du demi-cercle ; carte 42 (nouvelle) |
| **d)** Famille d'éléments d'un ensemble | §8, §9 | ✅ | Familles de parties ajoutées au §8 |
| **d)** Fonction indicatrice, notation \(\mathbf 1_A\) | §9 ; méthode 10 ; exercice 11 | ✅ | — |
| **d)** Restriction et prolongement, notation \(f_{\mid A}\) | §9 | ✅ | — |
| **d)** Image directe \(f(A)\) | §10 ; méthode 9 ; exercice 08 | ✅ | §10 : la figure fixe devient un schéma interactif (`log-images` : \(x^2\), \(x^3 - 3x\), \(e^x\), bornes de \(A\) et \(B\) réglables ; la figure fixe reste en repli) ; légende corrigée |
| **d)** Image réciproque \(f^{-1}(B)\) (notation pouvant prêter à confusion) | §10 ; méthode 9 ; exercice 08 | ✅ | Même schéma (morceaux de \(f^{-1}(B)\), \(f(f^{-1}(B)) = B \cap f(\mathbb R)\)) ; carte 44 (nouvelle) ; carte 19 corrigée (elle parlait d'« inverse à gauche » et confondait réciproque et image réciproque) |
| **d)** Composition | §9, §11 ; exercice 10 | ✅ | — |
| **d)** Injection, surjection ; composée de deux injections, de deux surjections | §11 ; méthode 8 ; exercices 06, 10 | ✅ | §11 : la figure fixe devient un schéma interactif (`log-sagittal` : images de a, b, c et cardinal de F au choix, verdicts injective / surjective / bijective) ; stricte monotonie ⟹ injectivité, théorème de la bijection (renvois) ; exercice 06, Q4 (nouvelle) : bijection de ℝ sur \(]-1, 1[\) ; cartes 11 à 14 récrites |
| **d)** Bijection, réciproque ; composée de deux bijections, réciproque de la composée | §11 ; méthode 8 ; exercices 06, 10, Concours PT (A1) | ✅ | Carte 20 récrite (\(\mathrm{id}\) en romain) |
| **d)** Notation \(f^{-1}\) : compatibilité avec celle de l'image réciproque | §11 (« À retenir ») | ✅ | Carte 44 (nouvelle) |
| *Rédaction d'une démonstration* (objectif de la section) | §12 (nouveau) | ✅ (🔶 à l'origine : réflexes dispersés) | §12 « Rédiger une démonstration » : tableau « forme de l'énoncé → plan de la rédaction », usage des hypothèses ∀ et ∃, existence et unicité (formule), exemple rédigé (\(x^3 + x = 2\)), mots de liaison, erreurs classiques |
| Hors programme : étude générale des relations (seuls ≤ sur ℝ et la congruence modulo \(2\pi\) sont au programme) | « Pour aller plus loin » | ✅ (signalé) | Intro du bloc complétée ; carte 40 préfixée « Hors programme en PTSI (pour aller plus loin) : » |
| Hors programme : cardinaux infinis (ensembles dénombrables vus en 2ᵉ année) | « Pour aller plus loin » ; §11 | ✅ (signalé) | Théorème de Cantor ajouté (pas de surjection \(E \to \mathcal P(E)\)), marqué non exigible ; renvois à « Tribus & ensembles dénombrables », §1 et §5 |

Aucun point ⚠️ trouvé : le seul hors programme (relations, cardinaux infinis) est regroupé et signalé.
