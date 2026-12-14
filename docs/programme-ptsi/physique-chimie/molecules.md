### Inventaire du programme : « Structure des molécules » (molecules)

Programme officiel PTSI 2021 de physique-chimie, thème 4 « Constitution et transformations de la matière »
(`/home/user/pdf-pt/prog/ptsi.txt`) : partie 4.2.1 « Structure des entités chimiques », lignes 1200 à 1228
(liaison covalente, schéma de Lewis, écarts à l'octet, géométrie et minimisation de l'énergie, électronégativité,
moment dipolaire) ; partie 4.2.2 « Relations structure des entités – propriétés physiques macroscopiques »,
lignes 1234 à 1257 (van der Waals, liaison hydrogène, températures de changement d'état, solvants moléculaires,
miscibilité, solubilité). S'y ajoutent, de la formation expérimentale, « Prévention des risques au laboratoire
– risque chimique » (lignes 501 à 508 : pictogrammes, mentions H et conseils P, fiches de sécurité, risque lié au
prélèvement, au mélange et au stockage) et « Prévention de l'impact environnemental » (lignes 516 à 521 : adapter
le mode d'élimination d'une espèce ou d'un mélange), traitées ici à propos des solvants.

Régénération de la 1ʳᵉ année, lot PC-5, base `c216f8e`. État de départ : bloc « Au programme », 11 § plus une
section « Pour aller plus loin » (VSEPR, mésomérie), 11 méthodes (dont la VSEPR, hors programme), 14 exercices
(13 plus un « Concours PT », l'EXO 13 hors programme placé après lui), 37 cartes, pas de simulateur, schémas
interactifs `mol-geometrie` (§5) et `mol-dipole` (§6).

Chapitres voisins (renvois, pas de doublon) : `atome` (configuration électronique, électrons de valence §5,
octet et ions monoatomiques §6, liaison covalente §7, électronégativité §8), `cristallin` (cristaux moléculaires
§9, ioniques §10), `changement` (enthalpie de changement d'état §7), `estat` (énergie potentielle
électrostatique, §3), `precipitation` (solubilité et \(K_s\), §2).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| **Citer les ordres de grandeur** de longueurs et d'énergies de liaisons covalentes | §1, §9 (tableau récapitulatif), carte 38 | ✅ | I–I corrigé (267 pm, et non 270) ; tableau des liaisons remis en trois colonnes (lisible au téléphone) et complété par O–H (96 pm, 463 kJ·mol⁻¹) ; tableau « ordres de grandeur à connaître » au §9 (covalente, liaison hydrogène, van der Waals, \(RT\)) ; carte 38. |
| **Déterminer le nombre d'électrons de valence** (blocs s et p) d'après la position dans le tableau périodique | §1 (rappels), §2, méthode 1 | ✅ | Inchangé (règle « numéro de colonne, numéro − 10 », renvoi à `atome`). |
| **Établir un schéma de Lewis pertinent** pour une molécule, un ion monoatomique ou polyatomique | §2, §3, méthodes 2 à 4, EXO 01 à 04 | 🔶 (ions monoatomiques non traités) | Exemple « schémas de Lewis des ions monoatomiques » au §3 (Cl⁻, O²⁻, S²⁻, N³⁻, Na⁺, Mg²⁺, Al³⁺) ; exemple de l'éthène de la méthode 2 réécrit (il était inexact) ; cartes 3 et 14 réécrites en `\( … \)`. |
| **Identifier les écarts à la règle de l'octet** | §4, méthode 5, EXO 05, 06 | ✅ | Inchangé sur le fond ; pièges regroupés en fin de méthodes. |
| **Associer qualitativement la géométrie** d'une entité **à une minimisation de son énergie** | §5, méthode 6, schéma `mol-geometrie`, EXO 02, 05, concours A2-A3, carte 44 | ✅ | Exemple « un modèle électrostatique » (doublets assimilés à des charges : 180° pour deux, tétraèdre \(3{,}67\,E_0\) contre carré \(3{,}83\,E_0\) pour quatre, renvoi à `estat`) ; question A3 du sujet de concours sur ce modèle ; schéma 3D revu (angles réels 107° et 104,5°, plus de notation VSEPR affichée, bandeau en clair) ; figure fixe corrigée (SO₂ n'a qu'un doublet non liant) ; carte 5 retouchée. |
| **Comparer les électronégativités** de deux atomes à partir de données ou de leurs positions | §6, méthode 7, carte 39 | 🔶 (simple renvoi à `atome`) | Encadré « Comparer deux électronégativités » (évolution dans la classification, cas « en diagonale ») et tableau des valeurs de Pauling des colonnes 13 à 17 ; carte 39. |
| **Prévoir la polarisation d'une liaison** à partir des électronégativités comparées | §6, méthode 7, EXO 02, 08 | ✅ | Exemple « prévoir la polarisation de quelques liaisons » (O–H, C–Cl, C–H, C–S, Na–Cl ionique) ; calcul de \(\delta/e\) pour HCl remis en étapes (téléphone). |
| **Relier l'existence d'un moment dipolaire permanent** à la géométrie donnée d'une molécule | §7, méthode 8, EXO 02, 05, 07, 09, schéma `mol-dipole`, cartes 13, 14, 43 | ✅ | Schéma `mol-dipole` enrichi : H₂O, H₂S, SO₂, CO₂ avec leurs angles réels, curseur jusqu'à 180° (CO₂ apolaire) ; \(\mu_{\mathrm{OH}} = 1{,}51\) D (et non 1,5, qui donnait 1,84 D) ; légende réécrite (elle décrivait l'ancienne figure fixe) ; tableau « symétrie et polarité » transposé ; carte 43. |
| **Déterminer direction et sens du vecteur moment dipolaire** d'une liaison ou d'une molécule de géométrie donnée | §6, §7, méthodes 7 et 8, EXO 08 (Q3), 09, concours B1, carte 40 | ✅ | Convention « de − vers + » rappelée dans les pièges ; carte 40 (valeurs de \(\mu\)). |
| **Citer les ordres de grandeur énergétiques** des interactions de van der Waals et des liaisons hydrogène | §8, §9 (tableau récapitulatif), cartes 17, 18 | ✅ | Tableau récapitulatif ; cartes 16 à 18 retouchées (« van der Waals », unités droites). |
| **Interpréter l'évolution de températures de changement d'état** de corps purs moléculaires | §8, §9, méthode 9, EXO 10, 11, concours C | ✅ | Exemple « et la température de fusion ? » (isomères C₅H₁₂, empilement, renvoi à `cristallin` §9) ; renvoi à `changement` §7 pour l'enthalpie de vaporisation ; tableau de l'EXO 10 transposé (téléphone). |
| **Associer une propriété d'un solvant moléculaire** à une ou des grandeurs caractéristiques (moment dipolaire, permittivité relative, caractère protogène) | §10, méthode 10, EXO 12, concours D, cartes 20, 21, 34, 41, 42 | ✅ | Tableau des solvants en quatre colonnes (\(\mu\), \(\varepsilon_r\), caractère), dichlorométhane « polaire » (et non « peu polaire » avec \(\mu = 1{,}60\) D), repères de dissociation ; énergie d'une paire d'ions en formule nommée, 496 kJ·mol⁻¹ recalculé avec des constantes non arrondies ; cartes 20 (eau : 78), 21, 41, 42. |
| **Interpréter la miscibilité** ou la non-miscibilité de deux solvants | §11, méthode 10, EXO 12, concours D3 | ✅ | EXO 12 Q3 : les dix paires examinées (la correction en oubliait). |
| **Interpréter la solubilité** d'une espèce chimique moléculaire ou ionique | §11, EXO 12, concours D1-D2 | ✅ | Définition de la solubilité alignée sur `precipitation` (par litre de solution, solution saturée, renvoi au §2). |
| Formation expérimentale : **relever les indications sur le risque** (pictogrammes, mentions H, conseils P, fiches de sécurité) ; **adapter le mode d'élimination** d'une espèce ou d'un mélange | §12 (nouveau), méthode 10, EXO 12 (Q5), carte 45 | ❌ | **Nouveau §12 « Choisir un solvant au laboratoire »** : critères (efficacité, commodité, sécurité, environnement), figure des deux ampoules à décanter (cyclohexane et dichlorométhane), tableau densité, température d'ébullition et dangers de six solvants, pictogrammes SGH et mentions H, exemple d'extraction raisonnée, stockage et déchets (halogénés à part), encadré d'erreurs ; méthode 10 : étapes densité et sécurité ; EXO 12 Q5 ; carte 45. |
| Hors programme : méthode VSEPR (AXₙEₘ), mésomérie, ion nitrate | « Pour aller plus loin », méthode 11, EXO 13, cartes 4, 6 à 8, 10 | ✅ (signalé) | Gardés et signalés ; EXO 13 (hors programme) placé avant le sujet de concours, qui clôt la liste ; tableau VSEPR transposé. |

**Écarts relevés et corrigés** : figure fixe du §5 donnant deux doublets non liants à SO₂ ; I–I à 270 pm ;
\(\mu_{\mathrm{OH}} = 1{,}5\) D dans le schéma `mol-dipole` (moment de l'eau 1,84 D au lieu de 1,85) et légende de
l'ancienne figure ; notation VSEPR affichée comme titre du schéma `mol-geometrie` ; énergie de la paire Na⁺Cl⁻
calculée avec des constantes arrondies (495 au lieu de 496 kJ·mol⁻¹) ; dichlorométhane dit « peu polaire » ;
exemple de l'éthène de la méthode 2 ; correction incomplète de l'EXO 12 Q3 ; carte 20 (« eau ≈ 80 ») ; cartes 3,
12, 14, 17, 18, 21 mal composées (lettres isolées en italique) ; formation expérimentale (risque chimique,
élimination) absente.
