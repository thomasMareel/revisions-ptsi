### Inventaire du programme : « Réactions de dissolution et de précipitation » (precipitation)

Programme officiel PTSI 2021 de physique-chimie, partie 4.4 « Transformations chimiques en solution aqueuse »,
moitié « précipitation » de la sous-partie 4.4.1 « Réactions acide-base et de précipitation »
(`/home/user/pdf-pt/prog/ptsi.txt`, introduction lignes 1871 à 1900, tableau lignes 1908 à 1939), avec son
commentaire : état final d'un système modélisé par **une seule réaction**, sans calcul inutile de
concentration, diagrammes privilégiés pour valider la réaction, **aucune formule de pH exigible**, et « les
dosages par titrage sont étudiés exclusivement en travaux pratiques ». S'y ajoutent la formation
expérimentale (« Analyses qualitatives et quantitatives » : tests qualitatifs, titrages directs, indirects,
simples, successifs, simultanés, lignes 442 à 468 ; verrerie In et Ex, ligne 425) et la « Prévention du
risque au laboratoire » (pictogrammes, mentions H et P, fiches de sécurité, élimination des espèces, lignes
481 à 516).

Régénération de la 1ʳᵉ année, lot PC-5, base `c216f8e`. État de départ : 10 § plus « Pour aller plus loin ·
complexation et activités », 10 méthodes (sans « Pièges classiques » final), 12 exercices (dont un
« Concours PT »), 30 cartes, simulateur `drawPre` à 3 cas (critère, titrage de Mohr, précipitations
compétitives), schémas interactifs `pre-solubilite` (§6) et `pre-ph` (§7).

Chapitres voisins (renvois, pas de doublon) : `equilchim` (quotient de réaction, critère d'évolution,
rupture d'équilibre en général, §7 à §10), `acidobase` (constantes d'acidité, diagrammes de prédominance,
titrages pH-métriques), `oxred` (formule de Nernst, électrode d'argent), `eph` (diagrammes E-pH),
`incertitudes` (incertitude-type d'un titrage), `molecules` (solvant polaire).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| Constante de l'équation de dissolution, **produit de solubilité \(K_s\)** | §1 | ✅ | Formules séparées (\(K_s\), p\(K_s\)), activité et réaction inverse (\(1/K_s\)) ; tableau des p\(K_s\) refait en colonnes avec la solubilité recalculée de chaque solide et sa couleur ; cartes 1 à 4 réécrites en `\( … \)`. |
| **Solubilité et condition de précipitation** | §2, §3 | ✅ | Solubilité massique \(s_m=M\,s\) ; cas de Cu(OH)₂ ajouté à la remarque sur Fe(OH)₃ ; « un seul critère » (dissoudre ou précipiter) et exemple du CaCO₃ de l'eau de mer ; cartes 5 (fausse hors stœchiométrie égale) et 6, 7, 10 corrigées. |
| **Prévoir l'état de saturation ou de non-saturation** d'une solution | §3, §4, méthode 2, simulateur | ✅ | Exemples coupés pour le téléphone ; simulateur « critère » refait (axe log Q gradué, Q initial et Q final, devenir de l'argent et du chlorure en % et en mol/L). |
| **Déterminer la composition dans l'état final**, en distinguant **équilibre et transformation totale** (une seule réaction) ; capacité numérique de la partie 4.1.1 | §4, méthode 3, EXO 05, programme Python | 🔶 (rupture d'équilibre peu illustrée, aucune figure, pas d'exemple de réaction quasi totale) | Encadré « équilibre ou transformation totale » (\(\xi_{\text{éq}}\) comparé à \(\xi_{\max}\)) ; **figure** de l'état final de AgCl dans 1 L en fonction de la masse introduite ; exemples 1,0 mg (rupture, \(Q_f=4{,}9\cdot10^{-11}\)) et 5,0 mg (3,1 mg restants) ; programme Python à trois cas (sortie exécutée recopiée) ; méthode 3 : second exemple (CaCO₃ dans HCl, transformation totale) ; EXO 05 : rupture d'équilibre nommée et vérifiée (\(Q_f=1{,}5\cdot10^{-6}\lt K_s\)). |
| **Déterminer une constante d'équilibre** par combinaison linéaire d'équations | §4, §11, méthode 4, EXO 06 | ✅ | Méthode 4 étendue (choix des espèces) ; constantes du calcaire selon le milieu (\(10^{8{,}2}\), \(10^{-4{,}6}\), \(10^{-3{,}2}\)) au §11. |
| **Domaine d'existence** ; **diagrammes de prédominance ou d'existence pour prévoir les espèces incompatibles ou majoritaires** | §5, §8, §11, méthode 5 | 🔶 (espèces incompatibles non traitées, axe pX absent) | Encadré « espèces incompatibles, espèces majoritaires » (Fe³⁺ et HO⁻, Mg²⁺ selon le pH) et axe pAg au §5 ; usage des diagrammes pour écrire la réaction au §11 ; cartes 41 et 44. |
| **Facteurs influençant la solubilité** ; **exploiter des courbes d'évolution de la solubilité** en fonction d'une variable | §6 (`pre-solubilite`), §7 (`pre-ph`), §10, méthodes 6 et 7 | ✅ | Schémas interactifs vérifiés (formules, minimum de Al(OH)₃ à pH 5,9, pente de Cu(OH)₂) ; formules coupées ; nouveau mode du simulateur « Séparation par le pH » (part précipitée de Fe³⁺, Al³⁺, Cu²⁺, Mg²⁺) ; cartes 15 (précisée) et 42. |
| **Écrire l'équation de la réaction** en tenant compte du milieu (espèces, pH) et des **observations expérimentales** | §11 (nouveau), méthode 4, EXO 01 | 🔶 (dispersé, sans méthode ni exemple dédié) | **§11 nouveau** : démarche en quatre points, trois attaques du calcaire (acide fort, eau chargée de CO₂ avec calcul de \(s\) et contrôle du pH, soude), soude sur Zn²⁺ goutte à goutte puis en excès ; cartes 34 et 35. |
| Formation expérimentale : **tests qualitatifs** préalables à un protocole | §11, EXO 01 | ❌ | Tableau des tests (halogénures, sulfate, Ca²⁺, Cu²⁺, Fe²⁺, Fe³⁺, Zn²⁺/Al³⁺, carbonate) et rôle de l'acidification ; **EXO 01 nouveau** « trois flacons sans étiquette » (l'ancien EXO 01, solubilité de AgCl, est repris par l'EXO 03) ; cartes 31 à 33. |
| **Mettre en œuvre une réaction de précipitation pour une analyse quantitative** ; titrages directs, indirects, simples, successifs, simultanés ; équivalence ; suivi conductimétrique, indicateur de fin de titrage ; **distinguer équivalence et virage** ; logiciel de simulation | §9, §12 (nouveau), méthode 9, EXO 09 à 11, Concours PT, simulateur | 🔶 (Mohr, conductimétrie et Volhard présents ; rien sur le protocole, les titrages successifs, le virage) | §9 : définition du titrage, formule d'équivalence \(C_0V_0=CV_E\), virage et essai à blanc ; **§12 nouveau** « En travaux pratiques » : vocabulaire (direct, indirect, successif, simultané), protocole de Mohr (verrerie In/Ex, pH, indicateur, titrage rapide puis précis, blanc, incertitude), **titrage successif I⁻ puis Cl⁻** (figure calculée, électrode d'argent, conductimétrie impuissante), titrage simultané Cl⁻ + Br⁻ ; méthode 9 : titrage indirect (exemple de Volhard) ; EXO 10 : partie C (titrage successif) ; mode « Titrage successif » du simulateur cité comme logiciel de simulation ; cartes 36 à 39. Les titrages sont présentés comme mise en œuvre expérimentale (bloc « AU PROGRAMME »). |
| **Illustrer un procédé de retraitement, de recyclage, de séparation** en solution aqueuse | §8, §10, §12, Concours PT | ✅ (liste de procédés) | **Figure** du procédé d'extraction du magnésium de l'eau de mer (§10) ; recyclage de l'argent des déchets de TP chiffré (§12) ; carte 43. |
| Prévention du risque chimique et de l'impact environnemental : pictogrammes, mentions H et P, fiches de sécurité, mode d'élimination adapté | §12, EXO 09 (Q5) | ❌ | Sécurité du nitrate d'argent et du chromate de potassium (pictogrammes, mentions, précautions), bidons de récupération, choix du mode opératoire le moins polluant ; question Q5 de l'EXO 09 ; carte 40. |

**Hors programme signalé** : complexation et activités, regroupées dans « Pour aller plus loin » (la
redissolution des hydroxydes amphotères et l'ion zincate restent qualitatifs ; le calcul d'un pH n'est jamais
exigé, le pH d'une solution saturée se déduit d'un bilan).

**Erreur corrigée** : EXO 04 Q3 affirmait que SO₄²⁻ reste majoritaire « même à pH 2 », alors que le
p\(K_a\) de HSO₄⁻ vaut 2,0 : la solubilité de BaSO₄ y est multipliée par 1,4 (énoncé et correction refaits).

**Bilan après régénération** : toutes les capacités ✅.
