### Inventaire du programme : « Champ magnétique et actions de Laplace » (emag)

Programme officiel de physique-chimie PTSI (2021), thème 1 « Ondes et signaux (2) », partie 1.7
« Induction et forces de Laplace » : texte introductif de 1.7, sous-parties **1.7.1 « Champ magnétique »**
et **1.7.2 « Actions d'un champ magnétique »**, avec leurs commentaires. Les sous-parties 1.7.3 à 1.7.5
(flux, Faraday, Lenz, auto-induction, mutuelle, transformateur, rails de Laplace avec induction, spire
tournante, courants de Foucault, moteur à courant continu à entrefer plan) sont traitées dans
`induction` ; le calcul des champs (théorème d'Ampère, flux conservatif) en 2ᵉ année dans `magnetostat` ;
la force de Lorentz dans `lorentz` ; la machine à courant continu côté SI dans `mcc`. On y renvoie.

Base : commit `25d3560` (chapitre revu le 2026-11-19 : 12 § + « Pour aller plus loin », 11 figures dont
2 schémas interactifs, 10 méthodes, 12 exercices dont un « Concours PT », 40 cartes, simulateur 3D à
7 cas `drawEmagB`).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| **Intro 1.7** Applications (boussole, moteur, haut-parleur…), démarche expérimentale « authentique » ; cadre rectangulaire → dipôle magnétique, analogie avec l'aiguille d'une boussole | §7, §9 à §12 | 🔶 (manipulations décrites en passant, haut-parleur sans figure) | Encadrés « En pratique » aux §11 et §12 ; deux figures du haut-parleur au §9 (coupe, entrefer vu de face) ; bloc programme qui annonce la démarche expérimentale. |
| **1.7.1** Exploiter une représentation graphique d'un champ vectoriel : zones de champ uniforme, de champ faible, emplacement des sources | §2 | ✅ | Calculs de l'exemple (fil dans un champ uniforme, point de champ nul) revérifiés. |
| **1.7.1** Tracer l'allure des cartes de champ d'un aimant droit, d'une spire circulaire, d'une bobine longue | §4, §5 | ✅ | — (cartes calculées vérifiées : sens, faces nord et sud). |
| **1.7.1** Décrire un dispositif permettant de réaliser un champ quasi uniforme | §6 | ✅ | Valeurs Helmholtz revérifiées (zone à 1 % : \(\lvert z\rvert \lt 0{,}31R\) ; creux d'un tiers à \(d = 2R\)). |
| **1.7.1** Citer des ordres de grandeur : aimants, IRM, champ terrestre | §1, §5 | ✅ | Carte « ordres de grandeur » ajoutée (fil de 1 A à 1 cm, bobine de TP). |
| **1.7.1** Symétries et invariances des distributions de courant : prévoir des propriétés du champ | §3 | ✅ | Carte « fil : symétries et invariances » ajoutée. |
| **1.7.1** Évaluer l'ordre de grandeur d'un champ à partir d'expressions fournies | §4, §5, §6 | ✅ | Cartes du fil, de la spire et de la bobine longue précisées (« fournie », « admis », \(N\) spires). |
| **1.7.1** Définir le moment magnétique d'une boucle de courant plane | §7 | ✅ | — |
| **1.7.1** Associer à un aimant un moment magnétique par analogie avec une boucle de courant | §7 | ✅ | Carte « moment d'un aimant : sens et analogie » ajoutée. |
| **1.7.1** Citer un ordre de grandeur du moment magnétique d'un aimant usuel | §7 | ✅ | — |
| **1.7.2** Densité linéique de la force de Laplace ; différencier le champ extérieur subi du champ propre | §8 | 🔶 (énoncé « se compensent deux à deux », discutable pour des éléments de courant ; aucun chiffre) | Énoncé corrigé (résultante nulle des actions internes d'un circuit) ; exemple chiffré nouveau : champ propre cent fois plus intense que \(B_h\), sans effet sur la force. |
| **1.7.2** Établir et citer la résultante des forces de Laplace sur une barre dans un champ extérieur uniforme et stationnaire | §8 | ✅ | Carte « force de Laplace » réécrite (\(\mathrm d\vec F\), champ extérieur, \(F = ILB\)). |
| **1.7.2** Exprimer la puissance des forces de Laplace | §9 | ✅ | Figures du haut-parleur ; carte « haut-parleur » (\(F = 2\pi aNBi\)). |
| **1.7.2** Spire rectangulaire en rotation autour d'un axe de symétrie, champ uniforme orthogonal : établir et exploiter le moment du couple en fonction de \(\vec B\) et de \(\vec{\mathcal M}\) | §10 | ✅ | Schéma interactif `emag-couple` vérifié (sens des forces, \(\Gamma_\Delta = -\mathcal MB\sin\theta\)). |
| **1.7.2** Exprimer la puissance des actions mécaniques de Laplace (spire en rotation) | §10 | ✅ | — |
| **1.7.2** Action d'un champ uniforme sur un aimant ; équilibres et stabilité : mettre en œuvre un dispositif expérimental (boussole) | §11 | 🔶 (théorie complète, protocole absent du cours) | Encadré « En pratique — étudier une boussole dans un champ uniforme » : montage, précautions, boussole des tangentes, retournement, droite \(1/T_0^2\) en fonction de \(I\) (\(B_h/\kappa\) sans \(\mathcal M\) ni \(J\)) ; étape « Mesure d'un champ » dans la méthode 9 ; carte « mesurer \(B_h\) » ; figure \(E_p\), \(\Gamma_\Delta\) : graduations dégagées. |
| **1.7.2** Effet moteur d'un champ tournant : le créer avec deux ou trois bobines, mettre en rotation une aiguille aimantée | §12 | 🔶 (théorie complète, manipulation non décrite) | Encadré « En pratique — mettre en rotation une aiguille aimantée » : GBF à deux voies en quadrature, observation à basse fréquence, montée progressive, inversion du sens, triphasé. |
| Hors programme : Biot et Savart, Ampère et flux conservatif (2ᵉ année), \(\vec H\), réluctance | Pour aller plus loin | ✅ (signalé) | Cartes correspondantes déjà préfixées « Hors programme » ; rien de présenté comme exigible. |

Bilan : aucune capacité absente ; trois capacités approfondies (champ propre, boussole, champ tournant)
du côté expérimental demandé par le programme. Méthodes 10 → 10 (méthode 9 complétée, « Pièges
classiques » ajoutés), exercices 12 → 12 (un ordre de grandeur corrigé), cartes 40 → 45.
