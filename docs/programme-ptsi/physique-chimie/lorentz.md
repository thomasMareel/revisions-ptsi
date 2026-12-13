### Inventaire du programme : « Particules chargées — Lorentz » (lorentz)

Programme officiel PTSI 2021 de physique-chimie, thème 2 « Mouvements et interactions », second semestre,
partie 2.4 « Mouvement de particules chargées dans des champs électrique et magnétostatique, uniformes et
stationnaires » (`/home/user/pdf-pt/prog/ptsi.txt`, lignes 1262 à 1298), avec son commentaire : deux situations
de base où l'étudiant doit être **autonome**, et une partie illustrée par des **situations physiques
variées**, qui ne doit pas se réduire à des calculs.

Régénération de la 1ʳᵉ année, lot PC-2, base `25d3560`. État de départ : 8 § plus « Pour aller plus loin »,
10 méthodes, 12 exercices (dont un « Concours PT »), 39 cartes, simulateur `lorDraw` à 6 cas.

Chapitres voisins (renvois, pas de doublon) : `mecpt` (principe fondamental de la dynamique, chute libre),
`energie` (théorème de l'énergie cinétique, énergie potentielle), `estat` (aperçu d'électrostatique :
condensateur plan, \(E=U/d\)), `emag` (champ magnétique des bobines, force de Laplace), `induction`
(conversion électromécanique), `estat2a` (relation \(\vec E=-\overrightarrow{\text{grad}}\,V\), 2ᵉ année).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| **Force de Lorentz** sur une charge ponctuelle ; champs électrique et magnétique | §1 | 🔶 (unités du tesla et homogénéité de \(\vec v\wedge\vec B\) absentes ; aucun mot sur la façon d'obtenir des champs uniformes) | Paragraphe « Unités et homogénéité » (1 T en unités de base, \(vB\) est un champ électrique) ; sous-partie « Des champs uniformes et stationnaires » (condensateur plan, solénoïde long, bobines de Helmholtz, électroaimant ; vol libre hors des champs), avec renvois à `estat` et `emag` ; produit vectoriel en composantes mis en forme ; cartes 40 et 41. |
| **Évaluer les ordres de grandeur** des forces électrique ou magnétique et les **comparer** aux forces gravitationnelles | §2 | ✅ | Tableau des particules compacté (charges, masses, \(m_p\approx1836\,m_e\), unité de masse atomique) ; exemples revérifiés ; champ terrestre et vent solaire précisés ; EXO 02 Q4 restructuré (\(e^2/(4\pi\varepsilon_0)\) et \(Gm_em_p\) calculés séparément, rapport \(\approx2{,}3\times10^{39}\)). |
| **Puissance de la force de Lorentz** : justifier qu'un champ électrique peut modifier l'énergie cinétique et qu'un champ magnétique courbe la trajectoire sans fournir d'énergie | §3 | ✅ | Formule de la puissance mise sur deux lignes ; renvoi à `energie` ; cartes 2 et 19 réécrites en \(\vec v\), \(\mathcal P\) ; carte 25 (doublon de la carte 1) remplacée par la norme \(|q|vB|\sin\alpha|\) de la force magnétique. |
| Champ électrostatique uniforme : **mettre en équation** le mouvement, le caractériser comme un mouvement **à vecteur accélération constant** | §4 | ✅ | Calculs revérifiés (tube cathodique, miroir) ; formules longues coupées ; nouveau cas « Miroir électrostatique » du simulateur (tir oblique contre un champ qui freine, énergies en direct), cité au §4 ; carte 42 (condition de renvoi et point de retour). |
| **Bilan énergétique** : vitesse d'une particule accélérée par une différence de potentiel | §5 | 🔶 (canon à électrons décrit sans figure ni bilan graphique) | Figure du **canon à électrons** (cathode, anode, champ, force) avec diagramme des énergies cinétique, potentielle et mécanique le long du trajet ; cartes 4 et 7 réécrites (\(|q|\), \(U_a\)). |
| Champ magnétostatique uniforme, \(\vec v_0\perp\vec B\) : **déterminer le rayon** de la trajectoire | §6 | ✅ | Calculs revérifiés ; cartes 9, 21 et 24 corrigées (\(|q|\), condition \(\vec v_0\perp\vec B\), fréquence cyclotron). |
| … et le **sens de parcours** | §7 | ✅ | Carte 22 réécrite : réponse directe (sens trigonométrique pour \(\vec B\) entrant, horaire pour \(\vec B\) sortant, inversion pour une charge négative). |
| Situations physiques variées (commentaire du programme) | §4, §5, §7, §8 | 🔶 (oscilloscope, miroir, spectromètre, cyclotron, Wien, aurores ; ni mesure de \(e/m\), ni accélérateur linéaire) | §8 : nouvelles sous-parties « **Tube à faisceau fin** : mesure de \(e/m\) » (exemple chiffré, \(e/m_e\approx1{,}74\times10^{11}\ \text{C·kg}^{-1}\)) et « **Accélérateur linéaire** » (tubes de glissement, \(L_n=L_1\sqrt n\), figure à l'échelle, exemple « injecteur de protons ») ; EXO 10 : nouvelle Q6 (accélérateur linéaire équivalent au cyclotron : ≈ 250 m) ; cartes 43, 44 et 45. |
| Autonomie sur les deux situations de base (commentaire du programme) | §9 (nouveau), Méthodes | 🔶 (pas de vue d'ensemble) | Nouveau **§9 · Synthèse** : tableau champ électrique / champ magnétique (force, accélération, énergie, trajectoire, durée, tri des masses, usages) et démarche en quatre étapes pour un dispositif ; « Pièges classiques » (10 pièges) en fin de Méthodes. |
| Hors programme : hélice, champs croisés, relativité, lien avec la force de Laplace | Pour aller plus loin | ✅ (bien signalé) | Laissé en fin de chapitre ; « Lorentz et Laplace » : \(P_L+e\,i=0\), en précisant que \(e\) y est la f.é.m. (notation de `induction`), pas la charge ; nom du mode du simulateur corrigé (« Hélice »). |
| \(E_p=qV\), \(E=U/d\) (admis en PTSI) ; \(\vec E=-\overrightarrow{\text{grad}}\,V\) (2ᵉ année) | AU PROGRAMME, §1, §5 | ✅ | Précisé dans le bloc « AU PROGRAMME · PTSI », avec renvois à `estat` et `estat2a`. |
