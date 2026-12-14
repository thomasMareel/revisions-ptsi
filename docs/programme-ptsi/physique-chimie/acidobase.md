### Inventaire du programme : « Réactions acido-basiques » (acidobase)

Programme officiel PTSI 2021 de physique-chimie, thème 4 « Transformations de la matière », partie 4.4.1
« Réactions acide-base et de précipitation », volet acido-basique (`/home/user/pdf-pt/prog/ptsi.txt`, lignes
1904 à 1937), avec son commentaire (lignes 1876 à 1899) : les titrages sont étudiés **exclusivement en
travaux pratiques**, on évite tout calcul inutile de concentration en privilégiant les diagrammes, et
**aucune formule de calcul de pH n'est exigible**. S'y ajoutent les capacités de la formation expérimentale
(§7 « Mesures de grandeurs en chimie » et §8 « Analyses qualitatives et quantitatives », lignes 422 à 471 :
titrages directs, indirects, simples, successifs, simultanés ; pH-métrie, conductimétrie, indicateurs ;
protocole ; courbe simulée ; étalonnage d'une chaîne de mesure), la prévention du risque chimique (lignes
481 à 520) et la capacité numérique de 4.1.1 (état final d'un système, en Python).

Régénération de la 1ʳᵉ année, lot PC-5, base `c216f8e`. État de départ : 11 § plus « Pour aller plus loin
· formules de pH », 10 méthodes, 12 exercices (dont un « Concours PT »), 35 cartes, simulateur `drawAcb`
à 3 modes (titrage, polyacide, tampon), schémas interactifs `acb-distribution` et `acb-titrage`.

Chapitres voisins (renvois, pas de doublon) : `equilchim` (avancement, \(Q_r\), \(K^\circ\), état final),
`precipitation` (même partie 4.4.1 : solubilité ; procédés de retraitement par précipitation, son §10),
`incertitudes` (incertitudes-types composées, §5), `constantes` (\(K_e\)), `oxred` (eau de Javel et dichlore).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| Notions : constante d'acidité ; diagrammes de prédominance et de distribution | §3, §4, méthode 2 | ✅ | Schéma `acb-distribution` vérifié (fractions justes, 1 ou 3 acidités) ; cartes 4, 6, 7, 16 réécrites en `\( … \)`. |
| **Exemples usuels** : nom, formule, nature (faible ou forte) des acides sulfurique, nitrique, chlorhydrique, phosphorique, acétique, de la soude, de l'ion hydrogénocarbonate, de l'ammoniac | §3 (tableau), EXO 01 | 🔶 (tableau complet, mais rien sur ce qu'il faut en dire) | Paragraphe « Ce qu'il faut savoir en dire » (forme réelle en solution, ions spectateurs, première acidité forte de H₂SO₄, HCO₃⁻ ampholyte) ; \(\text{p}K_a\) vérifiés ; cartes 18 et 19 réécrites (soude, HCO₃⁻ ampholyte, \(\text{p}K_a\)) ; fiche : tableau des huit exemples. |
| **Identifier** le caractère acido-basique d'une réaction en solution aqueuse | §1, méthode 1 | ✅ | Inchangé (carte 1 réécrite). |
| **Écrire l'équation** d'une transformation en tenant compte du milieu (espèces, pH…) et des **observations expérimentales** | §6, méthode 4 | ✅ | Nouvel exemple « l'odeur qui trahit les ions ammonium » (NH₄⁺ + HO⁻, \(K^\circ=10^{4,8}\), test qualitatif sous la hotte, lien avec le §13). |
| **Constante d'équilibre** d'une équation combinaison linéaire d'équations de constantes connues | §5, méthode 3 | ✅ | Carte 37 ajoutée (\(K^\circ=K_a/K_e\) pour un acide sur HO⁻) ; carte 22 (question) réécrite. |
| **Composition dans l'état final**, en distinguant équilibre et transformation totale (réaction unique) | §7, méthode 5, §8 | ✅ | Méthodes 5 et 6 anciennes fusionnées en une méthode « totale ou équilibre ? » (6 étapes, 2 exemples) ; codes Python du §8 réexécutés (sorties identiques aux commentaires). |
| **Diagrammes de prédominance** pour prévoir les espèces incompatibles ou majoritaires | §4, §6, méthode 4 | ✅ | Inchangé. |
| Commentaire : **aucune formule de pH exigible** | §7, « Pour aller plus loin » | ✅ | Formules regroupées hors programme (tableau refait en deux colonnes, lisible au téléphone) ; cartes 8, 9, 10 préfixées « Hors programme en PTSI » ; méthode et pièges le rappellent. |
| **Mettre en œuvre une réaction acide-base pour une analyse quantitative** (titrages en TP) | §9, §10, §12, méthodes 7 à 10, EXO 09 à 12 | 🔶 (titrages présentés comme des calculs, sans protocole ni précision) | Nouveau **§12 « Mise en œuvre d'un titrage »** : méthode « protocole d'un titrage pH-métrique direct » (étalonnage, prise d'essai, burette, ajouts, exploitation), choix des conditions (\(V_E\) entre 10 et 20 mL), précision (incertitude composée, exemple du vinaigre : \(u(C)/C=0{,}62\ \%\)) ; nouvelle méthode 7 « Proposer ou justifier le protocole d'un titrage » ; simulateur : burette de 25 mL. |
| Formation expérimentale : titrages **directs, indirects ; simples, successifs, simultanés** ; équivalence | §9, EXO 11 (indirect), EXO 12 | 🔶 (simultané absent) | Titrage **simultané** (H₂SO₄, un seul saut, \(C_bV_E=2n\)) au §9 ; légende du titrage successif précisée (premier saut peu marqué) ; simulateur « Titrage successif » (polyacide, mélange HCl + acide acétique, acide sulfurique ; sauts nets, peu marqués ou absents) ; cartes 36 et 39. |
| Suivi par **pH-métrie, conductimétrie, indicateurs colorés** ; justifier l'allure de la courbe ou le **changement de couleur** ; **choisir un indicateur** ; distinguer équivalence et virage | §9, §10, méthodes 8 à 10 | 🔶 (pentes conductimétriques fausses d'un facteur 10 ; changement de couleur non justifié) | Pentes corrigées (−30, +25, +9,1 mS·m⁻¹ par mL) ; paragraphe « Justifier le changement de couleur » ; indicateur introduit en petite quantité (il réagit aussi) ; simulateur : six indicateurs, mode « Conductimétrie » (Kohlrausch, eau ajoutée, correction de la dilution, segments et intersection) ; cartes 38 et 44. |
| **Proposer ou justifier un protocole** de titrage à l'aide de données | §12, méthode 7 | ❌ | Méthode 7 (exemple : solution d'ammoniac titrée par l'acide chlorhydrique) ; prop-box « Choisir les conditions » ; carte 40. |
| **Courbe simulée** confrontée à la courbe expérimentale ; courbes de distribution par un logiciel | §9, simulateur | 🔶 | Paragraphe « Courbe simulée et courbe expérimentale » au §9 ; simulateur (pH exacts par électroneutralité, distribution des formes). |
| Mesures : **étalonner une chaîne de mesure**, utiliser un pH-mètre ou un conductimètre avec sa notice | §12 | ❌ | Étape « étalonner le pH-mètre » (deux tampons) dans la méthode du §12 ; c'est le seul usage des solutions tampons attendu (voir ci-dessous). |
| **Prévention du risque chimique** : pictogrammes, mentions H et P, fiches de sécurité ; élimination adaptée | §12, EXO 01 | ❌ | Prop-box « Prévenir le risque chimique », tableau des produits (HCl 37 %, H₂SO₄, soude, ammoniaque, solutions diluées), diluer un acide (l'acide dans l'eau), Javel + acide → Cl₂, élimination ; EXO 01 Q5 (acide chlorhydrique commercial) ; cartes 42 et 43. |
| **Illustrer un procédé** de retraitement, de recyclage, de séparation en solution aqueuse | §13, EXO 04 | ❌ | Nouveau **§13 « Procédés : neutraliser, séparer, recycler »** : neutralisation d'un effluent (chaux, calcaire, soude ; 20 m³ à pH 1,5), strippage de l'ammoniac (schéma, dimensionnement : 67 kg de chaux, 86 kg d'acide sulfurique, 116 kg de sulfate d'ammonium par jour), captage du CO₂, désulfuration ; renvoi à `precipitation` §10 ; EXO 04 Q5 ; carte 45. |
| Capacité numérique (4.1.1) : état final par un programme | §8, méthode 6, EXO 08 | ✅ | Inchangé (codes réexécutés). |
| Solutions tampons | §11 | ⚠️ (présentées comme une partie du cours, la mention « hors programme » noyée dans l'introduction) | « Tampon » n'apparaît dans aucun programme PTSI ni PT : §11 gardé (numéro inchangé) mais signalé par un encadré « Hors programme en PTSI (pour aller plus loin) », usage en TP limité à l'étalonnage ; carte 14 préfixée ; mode du simulateur annoncé « pour aller plus loin ». |

Erreurs corrigées en chemin : pentes conductimétriques du §10 (facteur 10) ; EXO 05 Q4 (\(\sqrt{10^{-7,8}}\) et non
\(10^{-6,8}\)) ; EXO 03 Q2 (71,5 % / 28,5 %) ; pH du vinaigre (2,4 pour 1 mol·L⁻¹, au §2 et carte 35) ; légende
« pH = pKa » à la demi-équivalence du schéma `acb-titrage` (faux pour un acide dilué ou trop dissocié).
