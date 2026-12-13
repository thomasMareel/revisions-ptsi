### Inventaire du programme : « Lois de l'électrocinétique — régime continu » (regimecontinu)

Source : programme de physique-chimie PTSI 2021, partie 1.2 « Signaux électriques dans l'ARQS » (avec ses
commentaires) ; formation expérimentale, § 2.3 « Électricité » et § 3 « Prévention du risque au laboratoire »
(risque électrique) ; annexe 2, « Équations algébriques ».

Inventaire refait le 2026-12-13 sur le chapitre déjà régénéré (commit `25d3560`, lot PC-1) : bloc « AU
PROGRAMME · PTSI », §1 à §11, « Pour aller plus loin · hors programme », 10 méthodes, 12 exercices dont un
« Concours PT », 45 cartes (`rcoCards`), simulateur `chapitres/interactif/regimecontinu.js`. Audit de
couverture : aucun chapitre n'a été modifié.

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.
FE = formation expérimentale.

| Capacité exigible (texte du programme, abrégé fidèlement) | § du chapitre | État |
|---|---|---|
| **1.2** Charge, intensité : justifier que l'utilisation de grandeurs électriques continues est compatible avec la quantification de la charge | §1 (1 µA = 6·10¹² électrons/s) | ✅ |
| **1.2** Exprimer l'intensité du courant électrique en termes de débit de charge | §1 (\(i = \mathrm{d}q/\mathrm{d}t\), vitesse d'ensemble des électrons, charge d'une batterie) | ✅ |
| **1.2** Potentiel, référence de potentiel, tension (notions) | §2 (masse, additivité, changement de référence) | ✅ |
| **1.2** Exprimer la condition d'application de l'ARQS en fonction de la taille du circuit et de la fréquence | §3 (\(L \ll \lambda = c/f\), figure taille–fréquence, trois cas chiffrés) | ✅ |
| **1.2** Relier la loi des nœuds au postulat de la conservation de la charge | §5 (démonstration par une surface fermée) | ✅ |
| **1.2** Utiliser la loi des mailles | §5 (circuit à deux mailles résolu, loi des nœuds en potentiels, nombre d'équations indépendantes) | ✅ |
| **1.2** Algébriser les grandeurs électriques et utiliser les conventions récepteur et générateur (puissance) | §4 (puissance reçue ou fournie, justification de \(P = ui\), batterie en charge) | ✅ |
| **1.2** Citer les ordres de grandeur des intensités et des tensions dans différents domaines d'application | §1, §2 (tableaux, du nA à la foudre, du µV à 100 MV) | ✅ |
| **1.2** Dipôles R, C, L, sources linéaires : utiliser les relations entre l'intensité et la tension | §6 (étude complète de C et L : « Circuit linéaire du premier ordre », §1, §2) | ✅ |
| **1.2** Citer des ordres de grandeur des composants R, L, C | §6 (tableau des résistances ; C et L en régime continu) ; renvoi « Circuit linéaire du premier ordre », §1, §2 | ✅ |
| **1.2** Exprimer la puissance dissipée par effet Joule dans une résistance | §6 (\(P = Ri^2 = u^2/R\), bouilloire et rallonge) | ✅ |
| **1.2** Exprimer l'énergie stockée dans un condensateur ou une bobine | §6 (régime permanent chiffré) ; démonstration : « Circuit linéaire du premier ordre », §1, §2 | ✅ |
| **1.2** Modéliser une source en utilisant la représentation de Thévenin | §7 (point de fonctionnement, résistances internes, deux mesures pour \(E\) et \(r\)) | ✅ |
| **1.2** Remplacer une association série ou parallèle de deux résistances par une résistance équivalente | §8 (démonstrations, réduction pas à pas) | ✅ |
| **1.2** Établir et exploiter les relations des diviseurs de tension ou de courant | §9 (démonstrations, condition de validité, shunt) | ✅ |
| **1.2** Évaluer une résistance d'entrée ou de sortie à l'aide d'une notice ou d'un appareil ; conséquences sur le fonctionnement d'un circuit | §10 (définitions, tableau de notices, méthode de la tension moitié) | ✅ |
| **1.2** (expérimental) Influence des résistances d'entrée ou de sortie sur le signal d'un GBF, sur la mesure d'un oscilloscope ou d'un multimètre | §10 (GBF sur trois charges, voltmètre qui fausse la mesure, résistance d'entrée d'un oscilloscope), §11 | ✅ |
| **FE 2.3** Mesurer une tension (voltmètre numérique, oscilloscope numérique) | §11 (branchements, bornes V et COM) | ✅ |
| **FE 2.3** Mesurer l'intensité d'un courant : ampèremètre ; mesure indirecte à l'oscilloscope aux bornes d'une résistance adaptée | §11 (résistance de visualisation \(r_0\), choix de sa valeur) | ✅ |
| **FE 2.3** Mesurer une résistance ou une impédance : ohmmètre/capacimètre ; mesure indirecte à l'oscilloscope ou au voltmètre sur un diviseur de tension | §11 (ohmmètre, montages amont et aval, diviseur avec étalon) ; impédance sur un diviseur : renvoi « Régime sinusoïdal forcé et filtrage linéaire », §3 ; capacité par une décharge : « Circuit linéaire du premier ordre », §6 | ✅ |
| **FE 2.3** Expliquer le lien entre résolution, calibre, nombre de points de mesure | §11 (\(q = X_{\text{cal}}/N\), pile sur quatre calibres, oscilloscope 8 bits) ; voir aussi « Signaux périodiques et spectres », §11 | ✅ |
| **FE 2.3** Préciser la perturbation induite par l'appareil de mesure sur le montage et ses limites (bande passante, résistance d'entrée) | §10, §11 (« Masses et perturbations ») | ✅ |
| **FE 2.3** Définir la nature de la mesure effectuée (valeur efficace, moyenne, amplitude, crête à crête) | renvoi « Signaux périodiques et spectres », §5 | ✅ |
| **FE 2.3** Gérer, dans un circuit électronique, les contraintes liées à la liaison entre les masses | §2 (erreur classique), §11 (« Liaison des masses ») | ✅ |
| **FE 2.3** Agir sur un signal par des fonctions simples (isolation, amplification, filtrage, sommation, intégration) réalisées par des blocs ; associer ces blocs en gérant les impédances d'entrée et de sortie | §10 (« Associer des blocs » : chaîne capteur → carte, suiveur = isolation) ; filtrage et intégration : renvoi « Régime sinusoïdal forcé et filtrage linéaire », §9, §10 | 🔶 |
| **FE 2.3** Produire au GBF un signal de valeur moyenne, de forme, d'amplitude et de fréquence données | renvoi « Signaux périodiques et spectres », §10 | ✅ |
| **FE 3** Risque électrique : adopter une attitude responsable lors de l'utilisation d'appareils électriques | §11 (encadré « Risque électrique » : résistance du corps, seuils de courant) | ✅ |
| **Annexe 2** Systèmes linéaires : identifier les inconnues ; expression formelle des solutions pour \(n = p = 2\) | §5 (deux mailles, deux inconnues), méthode 3 | ✅ |
| **Annexe 2** Équation non linéaire \(f(x) = g(x)\) : la représenter et interpréter graphiquement ses solutions | §7 (point de fonctionnement d'une lampe, dipôle non linéaire), exercice 09 | ✅ |
| Hors programme : modèle de Norton, théorème de Millman, superposition | « Pour aller plus loin · hors programme » ; cartes Norton préfixées « Hors programme en PTSI » | ✅ signalé |
| Générateur de Thévenin équivalent à un réseau vu d'une charge (extinction des sources) | méthode 8, carte « Générateur de Thévenin équivalent à un réseau » ; même outil dans « Circuit linéaire du premier ordre », §6, §7 | ⚠️ léger |

29 capacités relevées (dont 2 entièrement renvoyées à « Signaux périodiques et spectres »), plus 2 lignes hors programme ou hors de la lettre du programme.

**Écarts relevés**

- 🔶 *Fonctions de base de l'électronique (FE 2.3)* : seule l'isolation (bloc suiveur) est traitée au §10 ;
  l'amplification n'est que citée, la **sommation** n'apparaît dans aucun chapitre de physique de 1ʳᵉ année
  (seulement en 2ᵉ année, sommateur à ALI de « Amplificateur linéaire intégré et rétroaction »), et le bloc
  « AU PROGRAMME » ne reprend pas la liste des cinq fonctions (isolation, amplification, filtrage, sommation,
  intégration). Un court paragraphe au §10 (rôle de chaque bloc, sans structure interne, et règle
  \(R_e \gg R_s\) à chaque liaison) suffirait.
- ⚠️ léger, à trancher : la recherche du générateur de Thévenin équivalent à un réseau par extinction des
  sources (méthode 8, une carte, et \(R_{\text{th}}\) dans « Circuit linéaire du premier ordre ») n'est pas
  écrite dans le programme 2021, qui demande seulement de modéliser une source par Thévenin et d'évaluer une
  résistance de sortie. C'en est l'extension naturelle (et l'usage des sujets) ; le dire en une ligne, ou la
  garder telle quelle.

**Corrigé le 2026-12-13 (intégration du lot PC-1)** : §10 « Associer des blocs » présente les cinq
fonctions de base (isolation, amplification, sommation ; filtrage et intégration par renvoi) et la
composition des blocs ; le bloc « AU PROGRAMME » cite la capacité ; la méthode 8 précise son statut
(raccourci commode, non exigible en tant que tel).
