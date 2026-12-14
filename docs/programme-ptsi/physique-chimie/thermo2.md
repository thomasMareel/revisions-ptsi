### Inventaire du programme : « Premier principe : bilans d'énergie » (thermo2)

Programme officiel PTSI 2021 de physique-chimie, thème 3 « L'énergie : conversions et transferts », parties 3.2
« Énergie échangée par un système au cours d'une transformation » et 3.3 « Premier principe. Bilans d'énergie »
(`/home/user/pdf-pt/prog/ptsi.txt`, lignes 1524 à 1581), avec le commentaire qui les sépare : si le système ne
relève ni du modèle du gaz parfait ni de celui de la phase condensée incompressible et indilatable, les
expressions de \(U_m(T,V_m)\) et de \(H_m(T,P)\) sont **données**.

Régénération de la 1ʳᵉ année, lot PC-4, base `21073f9`. État de départ : 9 § plus « Pour aller plus loin »,
10 méthodes et « Pièges classiques », 12 exercices (dont un « Concours PT »), 46 cartes, simulateur `drawTh2`
à 4 modes (transformation, cycle, calorimétrie, chauffage et pertes), schémas interactifs `th2-travail` et
`th2-chemins`.

Chapitres voisins (renvois, pas de doublon) : `thermo1` (variables d'état, gaz parfait, phases condensées,
énergie interne, \(C_V\)), `changement` (corps pur diphasé, enthalpie de changement d'état \(\Delta h_{12}\) :
chapitre de référence), `thermo3` (deuxième principe, loi de Laplace au programme de 3.4), `machines` (cycles),
`energie` (théorème de l'énergie cinétique), `thermoouv` (systèmes ouverts, 2ᵉ année).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| 3.2 · Transformation subie par un système : **définir un système** adapté à une problématique donnée | §1, méthode 1 | ✅ | Méthode 1 : nouvelle étape « Repérer les transferts thermiques » ; EXO 01 complété (Q5 et Q6). |
| Évolutions isochore, isotherme, isobare, monobare, monotherme : **exploiter les conditions imposées par le milieu extérieur** pour déterminer l'état final | §1, §6, méthode 4 | ✅ | EXO 03 (piston lesté) passé à ★★ avec une Q5 « piston retenu par un ressort » (état final par l'équilibre mécanique et l'équation d'état) ; simulateur : nouveau type « brutale, calorifugée » (état final par le premier principe, cas impossible signalé). |
| Travail des forces de pression : **évaluer un travail par découpage** en travaux élémentaires et sommation sur un chemin donné (une seule variable) | §3, méthode 2 | 🔶 (découpage énoncé, ni figure ni exemple) | Paragraphe « Pourquoi découper ? » et figure du découpage en tranches (§3) ; étape « Découper » de la méthode 2 réécrite ; réglage « nombre de tranches » du simulateur (rectangles, somme approchée comparée à la valeur exacte) ; carte 49. |
| **Interpréter géométriquement** le travail dans un diagramme de Clapeyron | §3, §7, méthode 3, schémas `th2-travail` et `th2-chemins` | ✅ | `th2-travail` : quantité de gaz recalculée (l'état final affiché, 301 K et \(\Delta U\) = 1,2 J, était incohérent) et isochore de référence (\(W=0\)) ; simulateur : axes à graduations rondes, aire des transformations brutales sous \(P_{\text{ext}}\) ; cartes 11 et 13 réécrites en `\( … \)` (isotherme ; adiabatique, réversible ou brutale) ; carte 48 (1 bar·L = 100 J). |
| Transferts thermiques, transformation adiabatique : **distinguer qualitativement** conduction, convection, rayonnement | §2 | 🔶 (description succincte) | Sous-partie « Trois modes de transfert thermique » : figure de la casserole (les trois modes), tableau (support, mécanisme, exemples), ordres de grandeur, sens de « adiabatique » ; EXO 01 Q6 ; cartes 2 et 7 retouchées. |
| Thermostat, transformations monotherme et isotherme : **identifier** les systèmes modélisables par un thermostat | §1 | ✅ | EXO 01 Q5 (canette dans un bain, clou dans une forge, barre de fer dans l'air). |
| 3.3 · Premier principe : **définir un système fermé** et établir un bilan faisant intervenir travail et transfert thermique | §2, méthodes 1 et 5 | ✅ | Formules coupées pour le téléphone ; carte 8 retouchée. |
| Utiliser le premier principe **entre deux états voisins** | §2, §5, §9 | ✅ | Formules du §2 et du §9 coupées pour le téléphone. |
| Exploiter l'**extensivité** de l'énergie interne | §2, §8 | ✅ | Carte 47. |
| Distinguer le **statut de \(\Delta U\)** de celui des termes d'échange | §2, §7 | ✅ | Carte 32 retouchée (cycle : \(\Delta U=\Delta H=0\), \(W+Q=0\)). |
| **Calculer le transfert thermique** sur un chemin donné connaissant \(W\) et \(\Delta U\) | §7, méthode 5, EXO 06 | ✅ | Formules scindées (téléphone) ; méthodes 1, 2 et 9 aérées ; renvoi du §6 vers l'exercice 11 corrigé. |
| Enthalpie : premier principe en **bilan d'enthalpie**, transformation monobare avec équilibre mécanique au début et à la fin | §4, méthode 6 | ✅ | Démonstration écrite \(U_f+P_fV_f=U_i+P_iV_i+Q\) ; carte 17 retouchée. |
| Exprimer **\(H_m(T)\) du gaz parfait** à partir de l'énergie interne | §4, §5 | ✅ | Relation de Mayer sur deux lignes ; tableau monoatomique / diatomique en HTML (lisible au téléphone) ; notations \(c_v\), \(c_p\) (au lieu de \(c_V\), \(c_P\)) ; carte 46. |
| Justifier que **\(H_m\) d'une phase condensée** ne dépend que de \(T\) | §4 | ✅ | Inchangé. |
| Citer l'ordre de grandeur de **\(c\) de l'eau liquide** | §5 | ✅ | Tableau des capacités massiques raccourci (téléphone). |
| Enthalpie de transition de phase : **extensivité de l'enthalpie**, bilans avec **transitions de phase** | §4 (renvoi à `changement` §7, §8) | 🔶 (renvoi seul) | Sous-partie « Bilans avec changement d'état : un terme de plus » (formule nommée, exemple de la glace, renvoi) ; EXO 07 Q5 (glaçon fondu dans le calorimètre) ; carte 50. |
| Expérience : **protocole de mesure** d'une grandeur énergétique, technique de **calorimétrie** | §8, méthode 9, simulateur (mode « Calorimétrie ») | ✅ | Simulateur : axe des températures à pas ronds, badge rappelant \(\Delta H=0\) (calorifugé et monobare) ; carte 31 retouchée. |
| Commentaire : \(U_m(T,V_m)\), \(H_m(T,P)\) **donnés** hors des deux modèles | §6, EXO 10 | ✅ | EXO 10 (Joule-Gay-Lussac, gaz réel) : \(\Delta T\) défini dans l'énoncé, formules coupées. |
| Premier principe en puissance (chauffage avec pertes, loi \(G\,(T-T_a)\) fournie) | §9, méthode 10, simulateur (mode « Chauffage et pertes ») | ✅ | Formule nommée « Chauffage avec pertes » ; simulateur : réglages « Conductance des pertes \(G\) » et « Température ambiante \(T_a\) », mesures \(T_a+\mathcal P/G\) et \(\tau=mc/G\). |
| Loi de Laplace (partie 3.4, démontrée ici par le premier principe) | §5, §6, méthode 8 | ✅ (signalé dans le bloc « Au programme ») | Carte 26 retouchée (adiabatique **et** réversible, trois relations) ; simulateur : comparaison de la compression brutale calorifugée avec Laplace. |
| Hors programme : premier principe industriel (Joule-Thomson, détendeur, compresseur), polytropiques | Pour aller plus loin | ✅ | Inchangé (renvoi à `thermoouv`, 2ᵉ année). |
