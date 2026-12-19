### Inventaire du programme : « Développements limités » (dl)

Source : programme de mathématiques PTSI 2021, section « Analyse asymptotique », b) « Développements
limités », avec le préambule de la section (développements usuels connus, calculs asymptotiques simples
menés rapidement, calculs purement techniques confiés à un logiciel, retour sur la vitesse de
convergence). Les relations de comparaison (a) et c) : domination, négligeabilité, équivalence, cas des
fonctions et des suites) relèvent du chapitre « Analyse asymptotique » (`asympt`), auquel le chapitre
renvoie ; la caractérisation de la dérivabilité par un développement à l'ordre 1 est aussi énoncée dans
« Continuité et dérivabilité » (`contderiv`, §6).

Inventaire fait le 2026-12-19 (lot MA-2, base `c96ad74`) sur le chapitre existant : bloc « AU PROGRAMME ·
PTSI », §1 à §9, « Pour aller plus loin · hors programme », 10 méthodes, 11 exercices dont un « Concours
PT », 59 cartes (`dlCards`), pas de simulateur (onglet préparé, vide). Le programme de PT ne sert qu'à
signaler ce qui est repris en 2ᵉ année (fonctions de plusieurs variables, courbes paramétrées, séries
entières).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé fidèlement) | § du chapitre | État | Ce qui a été fait |
|---|---|---|---|
| Développement limité à l'ordre \(n\) d'une fonction en un point ; on peut se ramener à \(h \mapsto f(a + h)\) en 0 | §2 ; méthode 2 | ✅ | relu ; formule de définition écrite avec \(\underset{x \to 0}{=}\) |
| Unicité des coefficients, troncature | §2 | 🔶 → ✅ | démonstration complétée (troncature) ; carte « troncature » relue |
| Signe de \(f\) au voisinage de \(a\) | §2 (propriété « Signe »), §7 | ✅ | relu |
| Développement limité en 0 d'une fonction paire, impaire | §2 ; exercice 10 | ✅ | relu |
| Caractérisation de la dérivabilité par l'existence d'un développement limité à l'ordre 1 | §2 | 🔶 → ✅ | énoncé précisé (\(f\) définie en \(a\), ordre 0 ⇔ limite finie), démonstration des ordres 0 et 1 ajoutée, renvoi à `contderiv` §6 |
| Opérations : combinaison linéaire, produit, quotient ; factorisation par le terme prépondérant pour prévoir l'ordre | §5 ; méthodes 1, 3, 4 ; exercice 4 | 🔶 → ✅ | démonstration de la troncature du produit ajoutée ; cartes « produit » (terme prépondérant) et « quotient » relues |
| Composée : savoir la déterminer sur des exemples simples, **aucun résultat général exigible** | §6 ; méthode 5 ; exercice 5 | 🔶 → ✅ | « aucun résultat général n'est exigible » dit sur place (cours, méthode 5, carte) ; justification de \(o(u^3) = o(x^3)\) sur l'exemple |
| Primitivation d'un développement limité | §6 ; méthode 6 ; exercice 6 | ✅ | carte précisée (\(f\) continue, constante \(F(0)\)) |
| Formule de Taylor-Young pour \(f\) de classe \(\mathcal C^n\) | §3 | ✅ | relu ; formule coupée pour le téléphone |
| Développements à tout ordre en 0 de \(\exp\), \(\sin\), \(\cos\), \(\operatorname{sh}\), \(\operatorname{ch}\), \(\ln(1 + x)\), \(\frac{1}{1 - x}\), \((1 + x)^\alpha\), \(\arctan\) | §4 ; exercice 1 ; simulateur (cas « Polynôme de Taylor ») | 🔶 → ✅ | **erreur corrigée** dans l'exemple \(\sin(0{,}1)\) (écart réel \(2 \times 10^{-11}\), et non « dix décimales exactes ») ; cas \(\alpha = -1\) et \(\alpha \in \mathbb N\) (binôme) ajoutés ; cartes \(\operatorname{ch}\), \(\operatorname{sh}\) (termes généraux), \(\arctan\) (reste \(o(x^{2n+2})\)), \(\frac{1}{1 - x}\) (somme géométrique) précisées |
| Développement à l'ordre 3 en 0 de \(\tan\) | §4, §5 | ✅ | carte : l'ordre 5 signalé « pour aller plus loin » |
| Étude locale : calculs d'équivalents et de limites | §7 ; méthode 7 ; exercices 3, 9 | ✅ | relu |
| Étude locale : position relative d'une courbe et de sa tangente | §8 ; méthode 8 ; exercice 7 ; simulateur (cas « Tangente et position ») | ✅ | simulateur ajouté (rapport \((f(a + h) - c_0 - c_1h)/h^p \to c_p\)) |
| Étude locale : détermination d'asymptotes | §9 ; méthode 10 ; exercice 8 ; simulateur (cas « Asymptotes ») | ✅ | simulateur ajouté (écart comparé à \(c/x^p\), deux côtés) |
| Condition nécessaire, condition suffisante à l'ordre 2 pour un extremum local en un point intérieur | §8 ; méthode 9 ; simulateur (cas « Extremum ») | 🔶 → ✅ | énoncé réécrit en termes de développement (\(c_0, c_1, c_2\)) puis pour \(f\) de classe \(\mathcal C^2\), cas douteux (premier terme non nul), démonstration ; méthode 9 et carte « extremum » précisées (strict, \(\mathcal C^2\)) |
| **Préambule** Connaître les développements usuels, mener rapidement des calculs asymptotiques simples | §4 ; méthodes ; cartes | ✅ | relu |
| **Préambule** Situations purement techniques traitées à l'aide d'outils logiciels | §10 (nouveau) | ❌ → ✅ | SymPy (présenté comme non exigible), sortie exécutée et vérifiée, lecture de `O(x**8)` |
| **Préambule** Revenir sur la vitesse de convergence | §7 (\((1 + \frac1n)^n\), méthode d'Euler) ; §10 (nouveau) ; simulateur | 🔶 → ✅ | §10 : erreur \(f - T_n \sim a_px^p\), précision de \(x - \frac{x^3}{6}\), perte de chiffres de \(1 - \cos x\) en Python (code exécuté), `math.expm1`, `math.log1p` ; exercice 11 (approximation rationnelle de \(\cos\)) |
| Visualiser (non cité par la section, aide à la lecture géométrique) | figures du §8 et du §9 ; simulateur | ❌ → ✅ | simulateur « Ce que dit un développement limité sur un graphe » (4 cas) |
| Hors programme : \(\tan\) à l'ordre 5, \(\arcsin\), branches paraboliques, développements asymptotiques, convexité, point d'inflexion | « Pour aller plus loin » ; cartes préfixées « Hors programme » | ✅ (pas de ⚠️) | convexité dite « au programme d'aucune des deux années » ; branches infinies et points d'inflexion renvoyés aux courbes paramétrées de 2ᵉ année |

Mise en page : formules longues coupées (`aligned`, ou formule en ligne scindée en deux) et tableau des
développements usuels réparti en trois cadres ; à l'aperçu (`tools/apercu-chapitre.js`), plus aucune
formule ne défile, ni à l'ordinateur ni au téléphone. Fiche de révision : `fiches/src/dl.html` (2 pages).
