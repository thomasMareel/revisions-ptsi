### Inventaire du programme : « Fonctions réelles — généralités » (fonctions)

Programme officiel PTSI 2021 de mathématiques (`/home/user/pdf-pt/prog/ptsi_maths.txt`) :

- section « Techniques fondamentales de calcul différentiel et intégral », partie A « Fonctions d'une variable réelle
  à valeurs réelles ou complexes », a) à d) (lignes 541 à 625), avec ses objectifs : « l'introduction de fonctions pour
  établir des inégalités et résoudre des problèmes d'optimisation » et « la manipulation des fonctions classiques » ;
- section « Compléments de calcul algébrique et de trigonométrie », d) « Trigonométrie » (lignes 427 à 445).

Point de vue du programme : **pratique** (« la mise en place rigoureuse des notions abordées fait l'objet de sections
ultérieures ») ; règles de dérivation, caractérisation de la monotonie par la dérivée et dérivée d'une réciproque
sont **admises à ce stade**, démontrées dans `contderiv`.

Régénération de la 1ʳᵉ année, lot MA-1, base `17a3943`. État de départ : bloc « AU PROGRAMME », 12 § plus « Pour
aller plus loin · hors programme », 10 méthodes, 12 exercices (EXO 01 à 11 et « Concours PT »), 40 cartes, 8 figures
SVG, onglet Simulateur préparé (`drawFonc` vide, panneau `fn-simu` vide).

Chapitres voisins (renvois, pas de doublon) : `contderiv` (démonstrations des règles de dérivation, de la
caractérisation de la monotonie, des bornes atteintes, de la dérivée d'une réciproque), `complexes` (exponentielle
complexe, argument, Euler et Moivre, linéarisation par les complexes), `calculs` (inégalités, valeur absolue, parties
majorées), `primitives` (primitives usuelles), `fpv` (2ᵉ année : fonctions de plusieurs variables).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ erreur ou hors programme présenté comme
exigible (ou l'inverse).

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| **Ensemble de définition** ; **représentation graphique** ; déduire le graphe de \(x \mapsto f(x+a)\), \(f(ax)\)… | §1, méthode 7, EXO 01, simulateur | ✅ | Simulateur, cas « Transformations » (\(g(x) = \lambda f(s\,a(x+c)) + b\), six fonctions de base, point suivi, effets horizontal et vertical, exemple du §1 par défaut). |
| **Somme, produit, composée** | §1 | 🔶 (cité dans le bloc « AU PROGRAMME », jamais défini) | Définition « Somme, produit, composée » (domaines, \(g \circ f\) défini pour \(f(x) \in D_g\)) ; exemple \(\sqrt x\) et \(1 - x^2\) : \(g \circ f\) et \(f \circ g\) n'ont pas le même domaine. |
| **Parité, imparité, périodicité** ; interprétation géométrique ; réduction du domaine d'étude | §2, méthode 1, EXO 01 | ✅ | Paragraphe « Autres symétries » : axe \(x = a\) (\(f(2a - x) = f(x)\)), centre \((a, b)\) (\(f(2a - x) = 2b - f(x)\)), exemples \(\sin(\pi - x)\) et \(x^3 - 3x^2\) (centre \((1, -2)\)). |
| **Monotonie (large et stricte)** | §3, §4 | ✅ | Produit de deux fonctions croissantes **positives** (démontré dans le « Composée, produit et bornes »), contre-exemple \(x \times x\). |
| **Fonctions majorées, minorées, bornées** ; traduction géométrique ; \(f\) bornée \(\iff |f|\) majorée | §3, carte 27 | 🔶 (traduction géométrique à peine esquissée) | Paragraphe « Lecture sur le graphe » (bande horizontale, bande symétrique \(-M \le y \le M\)) et figure SVG de \(1/(1+x^2)\) (maximum atteint, minorant 0 non atteint). |
| **Dérivée** ; notations \(f'(x)\), \(\frac{\mathrm d}{\mathrm dx}(f(x))\) ; définition et **équation de la tangente** rappelées | §4, carte 42 | 🔶 (équation de la tangente jamais écrite) | Taux d'accroissement \(\tau_a(h)\) ; formule nommée « Équation de la tangente » ; carte 42 nouvelle. |
| **Dérivée d'une combinaison linéaire, d'un produit, d'un quotient, d'une composée** (non démontrées) | §4, carte 43 | ✅ | Règles en `aligned`, tableau des dérivées usuelles à deux colonnes ; « admises, démontrées dans `contderiv` » écrit sur place ; carte 43 nouvelle. |
| **Exemples simples de dérivées partielles** | §4, EXO 11 | ✅ | Renvoi précisé : second semestre, puis 2ᵉ année (`fpv`). |
| **Caractérisation des fonctions constantes, (dé)croissantes, strictement (dé)croissantes** parmi les dérivables sur un intervalle (admise) | §4, carte 41 | 🔶 (cas strict réduit à « \(f' > 0\) sauf en un nombre fini de points ») | Encadré de propriété : constante, croissante, **strictement croissante \(\iff f' \ge 0\) et \(f'\) identiquement nulle sur aucun intervalle non réduit à un point** ; exemple \(x^3\) (la réciproque de « \(f' > 0 \Rightarrow\) strictement croissante » est fausse) ; renvoi à `contderiv` §8 et §9 ; carte 41 nouvelle. |
| **Tableau de variations, étude pratique, tracé du graphe** ; application : **extremums, démonstration d'inégalités** | §4, **§13**, méthodes 1 et 6, EXO 04, EXO 09 | 🔶 (plan d'étude dans la méthode 1 seulement ; aucun exemple complet dans le cours) | **§13 nouveau** « Étude complète d'une fonction, optimisation » : plan en 4 étapes, étude de \(x^2\mathrm e^{-x}\) (\(f' = x(2-x)\mathrm e^{-x}\), tableau de variations et graphe en SVG, nombre de solutions de \(f(x) = m\), inégalité \(x^2 \le 4\mathrm e^{x-2}\) sur \([0, +\infty[\)), erreur classique (\(x^3\), bornes). |
| **Problèmes d'optimisation** (objectif de formation de la section) | §13, méthode 6, EXO 04 | ❌ | §13 : canette de 330 cm³ la plus économe (\(r^* \approx 3{,}74\) cm, \(h = 2r^*\), \(S \approx 264{,}4\) cm² ; canette réelle de rayon 3,3 cm : +1,5 %) ; méthode 6 devenue « Démontrer une inégalité ou optimiser » (rectangle de périmètre 20) ; EXO 04 Q4 nouvelle (rectangle d'aire maximale sous \(\mathrm e^{-x}\) : aire \(1/\mathrm e\)). |
| **Représentation graphique et dérivée d'une réciproque** (formule admise, interprétation géométrique) | §5, méthode 5, EXO 03, EXO 10, simulateur | ✅ | Simulateur, cas « Réciproque » (symétrie par rapport à \(y = x\), pentes \(p\) et \(1/p\), tangente verticale quand \(f' = 0\), réciproque de \(x\mathrm e^x\) sans formule explicite). |
| **Fonction de classe \(\mathcal C^1\), dérivées d'ordre supérieur** | §4 | ✅ | Rien à ajouter. |
| **Exponentielle, logarithme népérien, puissances** (dérivée, variations, graphe ; puissances sur \(\mathbb R_+^*\), prolongées en 0 ; logarithmes décimal et en base 2) | §6, EXO 07, cartes 29, 30, 45 | ✅ | Règles du logarithme en `aligned` (« pour \(a, b > 0\) et \(n \in \mathbb Z\) ») et limites ; carte 45 nouvelle. |
| **Relations** \((xy)^\alpha = x^\alpha y^\alpha\), \(x^{\alpha+\beta} = x^\alpha x^\beta\), \((x^\alpha)^\beta = x^{\alpha\beta}\) | §6 | 🔶 (énoncées sans justification) | Démonstration à partir de \(x^\alpha = \mathrm e^{\alpha \ln x}\) (repli « Démonstration »). |
| **Croissances comparées** | §7, EXO 07, carte 31, simulateur | ⚠️ (changement de variable inversé dans la démonstration : \(x = y^{\alpha/\beta}\)) | Démonstration corrigée (\(y = x^{\alpha/\beta}\), formule \(((\beta/\alpha)(\ln y / y))^\beta \to 0\), passages \(x \to \mathrm e^t\) et \(x \to 1/t\)) ; simulateur, cas « Croissances comparées » (logarithmes des deux fonctions, croisements, rapport). |
| **Inégalités** \(\exp(x) \ge 1 + x\), \(\ln(1+x) \le x\) | §7, EXO 09, carte 32 | ✅ | Rien à ajouter. |
| **Cercle trigonométrique**, paramétrisation, **congruence modulo \(2\pi\)** | §8 | ✅ | Simulateur, cas « Cercle et réciproques ». |
| **cos et sin de \(\pi \pm x\), \(\frac\pi2 \pm x\)** ; angles usuels | §8, méthode 2, cartes 11 à 13, 34 | ✅ | Tableau des angles transposé (4 colonnes : \(x\), sin, cos, tan) pour le téléphone ; carte 34 étendue à \(\pi \pm x\) et \(\frac\pi2 \pm x\). |
| **Équations et inéquations trigonométriques simples** à l'aide du cercle | §8, méthode 3, EXO 02, EXO 06, carte 44 | 🔶 (inéquations : un exemple) | EXO 02 Q4 nouvelle (\(2\sin x \le \sqrt3\) sur \([0, 2\pi]\)) ; carte 44 nouvelle (\(\cos x = \cos a\), \(\tan x = \tan a\)). |
| **Formules d'addition, de duplication** ; justification géométrique de l'une d'elles ; retrouver \(\cos a\cos b\), \(\cos a\sin b\), \(\sin a\sin b\) | §8, EXO 02, cartes 5 à 10, 23 | ✅ | Formules en `aligned` (3 lignes) ; linéarisation nommée, exemple \(\cos\frac\pi8\). |
| **Justifier les dérivées de sinus et cosinus** | §8 | ⚠️ (\(\frac{\sin h}h \to 1\) utilisé sans justification) | Encadrement par les aires \(\sin h \le h \le \tan h\) (formule nommée et figure SVG nouvelle : triangle \(OAM\), secteur, triangle \(OAT\)) ; repli « Justification des dérivées » : limites de \(\frac{\sin h}h\) et \(\frac{\cos h - 1}h\), puis \(\sin' = \cos\), \(\cos' = -\sin\) ; remarque sur les radians. |
| **Inégalité \(|\sin x| \le |x|\)** | §8, carte 33 | ⚠️ (démontrée à partir de \(\sin' = \cos\), elle-même obtenue grâce à elle : raisonnement circulaire) | Démonstration par le cercle (aires), puis par une étude de fonction une fois les dérivées justifiées ; carte 33 réécrite. |
| **Fonction tangente** (dérivée, variations, graphe) ; **tangente de \(\pi \pm x\)**, angles usuels, interprétation sur le cercle ; **formule d'addition \(\tan(a \pm b)\)** | §9, méthode 8, EXO 08, cartes 35 à 37 | 🔶 (\(\tan(\pi \pm x)\) sans interprétation sur le cercle) | Paragraphe « Sur le cercle » : \(\tan(\pi + x)\), \(\tan(\pi - x)\), \(\tan x = \tan a \iff x \equiv a\ [\pi]\) ; formules en `aligned`. |
| **Arcsin, Arccos, Arctan** (dérivée, variations, graphe) | §10, EXO 03, EXO 10, cartes 14 à 17, 38 | ✅ | Simulateur, cas « Cercle et réciproques » (angle lu sur le cercle et point du graphe, tangente) ; cartes 14 et 15 retouchées (bornes, limites de arctan). |
| **sh, ch** (dérivée, variations, graphe) ; seule formule exigible \(\operatorname{ch}^2 - \operatorname{sh}^2 = 1\) | §11, méthode 9, EXO 05, cartes 18 à 20, 39 | ✅ | EXO 05 Q2 (formule d'addition de ch) marquée « non exigible » ; démonstration de \(\operatorname{ch}^2 - \operatorname{sh}^2 = 1\) par \((u+v)^2 - (u-v)^2 = 4uv\). |
| **Dérivée d'une fonction à valeurs complexes** (parties réelle et imaginaire), combinaison linéaire, produit, quotient ; **dérivée de \(\exp(\varphi)\)** | §12, méthode 10, EXO 11, carte 40 | ✅ | Méthode 10 réécrite sur \(\lambda = -1 + 3\mathrm i\) ; renvoi à `contderiv`. |

**Hors programme signalé** : tangente hyperbolique et fonctions hyperboliques réciproques (section finale « Pour aller
plus loin · hors programme », carte 20 préfixée « Hors programme en PTSI ») ; formule d'addition de ch (EXO 05 Q2,
« non exigible »). Fonctions de deux variables (gradient, règle de la chaîne) : seconde moitié de l'année, et chapitre
`fpv` en 2ᵉ année ; aucun chapitre de 1ʳᵉ année ne les couvre pour l'instant (signalé dans le compte rendu).

**Notation harmonisée** : \(a\cos x + b\sin x = A\cos(x - \varphi)\) (amplitude \(A\), et non plus \(R\)), comme dans
`complexes`, où \(\varphi\) est un argument de \(a + \mathrm ib\) (méthode 4, EXO 06, carte 24).
