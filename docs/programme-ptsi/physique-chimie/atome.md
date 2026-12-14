### Inventaire du programme : « Architecture de la matière » (atome)

Programme officiel PTSI 2021 de physique-chimie. Le programme n'a pas de partie « atome » : il fait du tableau
périodique « l'outil essentiel du chimiste » et demande d'en tirer des prévisions. Les capacités du chapitre sont
dispersées dans trois parties (`/home/user/pdf-pt/prog/ptsi.txt`) :

- 4.2.1 « Structure des entités chimiques » (lignes 1183 à 1222) : son introduction fixe l'objectif, « prévoir
  [...] le nombre de liaisons d'un atome et la nature (polaire, ionique) des liaisons chimiques » ;
- 4.3 « Structure et propriétés physiques des solides », ligne 1851 : « positionner dans le tableau périodique et
  reconnaître les métaux et non métaux » ;
- 4.4.2 « Réactions d'oxydo-réduction », lignes 1965 à 1972 : position et caractère oxydant ou réducteur du corps
  simple, nombres d'oxydation extrêmes, oxydants et réducteurs minéraux usuels.

S'y ajoutent la partie 3 de la formation expérimentale (« Prévention du risque au laboratoire » : pictogrammes,
mentions de danger) et les acquis du lycée (noyau, isotopes, masse molaire, configuration électronique de
seconde), rappelés sans être des capacités de PTSI.

Régénération de la 1ʳᵉ année, lot PC-5, base `c216f8e`. État de départ : 10 § plus « Pour aller plus loin »,
10 méthodes et « Pièges classiques », 14 exercices (dont un « Concours PT » placé avant les deux derniers),
30 cartes, aucun simulateur, schéma interactif `atm-ionisation` (énergies de première ionisation, hors programme).

Chapitres voisins (renvois, pas de doublon) : `molecules` (schéma de Lewis complet, écarts à l'octet, moment
dipolaire, interactions intermoléculaires ; il renvoie aux §5 à §8 de ce chapitre), `cristallin` (liaison
métallique, solides ionique et covalent), `oxred` (calcul du n.o., couples, potentiels standard, dismutation),
`constantes` (constantes fondamentales, renvois aux §1 et §7).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| (Acquis du lycée) Noyau, nucléons, isotopes, masse molaire, entités et espèces | §1 à §3, méthode 1 | ✅ | Hypothèse de l'énergie de liaison des nucléons précisée (§1) ; méthodes 1 et 2 fusionnées (composition et masse molaire) ; anciens EXO 01 et 02 fusionnés en un EXO 01 à deux parties ; carte « Z et A » inchangée. |
| 4.2.1 (introduction) : se servir du tableau périodique pour **prévoir le nombre de liaisons d'un atome** | §6, §7, §11, méthode 5 | ✅ | Tableau de synthèse par colonne au §11 (électrons de valence, ion, liaisons, n.o.) ; schéma interactif `atm-case` ; renvoi par lien à la méthode de `molecules`. |
| **Déterminer**, pour les éléments des blocs s et p, **le nombre d'électrons de valence** d'un atome à partir de la position de l'élément | §4, §5, méthodes 2 et 3 | ✅ (configuration électronique du lycée présentée comme un moyen de contrôle sans mention de son statut) | Méthode 2 : périodes 6 et 7 (rang − 14), exemple du plomb ; méthode 3 : électrons de cœur \(Z-v\), représentation de Lewis de l'atome ; paragraphe de configuration du §5 mis en encadré « Hors programme en PTSI (rappel du lycée) » ; nouvel EXO 03 « Enquête : identifier trois éléments » ; cartes 31 (situer d'après \(Z\)), 32 (familles), 38 (électrons de cœur). |
| **Citer les ordres de grandeur** de longueurs et d'énergies de liaisons covalentes | §7, méthode 10 | ✅ (longueurs d'onde de rupture fausses : 274 nm pour H–H, 492 nm pour Cl–Cl, 401 nm pour H–I) | Valeurs recalculées : 275, 493, 402 nm (cours, EXO 10, Concours) ; carte 40 (série H–X). |
| Établir un schéma de Lewis ; identifier les écarts à la règle de l'octet | §5, §7 (atome seul), renvoi | ✅ (renvoi à `molecules`) | Lewis de l'atome dessiné dans `atm-case` pour les 34 éléments ; BF₃ (EXO 06) ; le schéma de molécule reste dans `molecules`. |
| **Comparer les électronégativités** de deux atomes à partir de données ou de leurs positions | §8, méthode 6 | ✅ | §8 : valeurs de C, H, Na ajoutées, paragraphe « Pourquoi ces deux tendances ? » (charge du noyau, couche) ; origine de l'échelle de Pauling en « Pour aller plus loin » (exemple HCl, hors programme) ; cartes 33 (pourquoi), 43 (classement). |
| **Prévoir la polarisation** d'une liaison à partir des électronégativités comparées | §8, méthode 6 | ✅ | Méthode 6 étendue à la nature de la liaison (exemple K–F) ; EXO 07 complété (Q5). |
| 4.2.1 (introduction) : prévoir **la nature (polaire, ionique) des liaisons** | §8, §11, méthode 6 | 🔶 (une phrase au §8) | Nouveau §11 « Synthèse : ce que dit la position d'un élément », sous-partie « Nature de la liaison entre deux éléments » : covalente, ionique, métallique, tableau Cl₂, HCl, SiO₂, AlCl₃, NaCl, AlF₃ (Δχ et propriétés observées), le seuil « Δχ de l'ordre de 2 » présenté comme repère ; EXO 07 Q5 (AlF₃ et AlCl₃) ; carte 34. |
| 4.3 : **Positionner** dans le tableau périodique et **reconnaître les métaux et non-métaux** | §9, méthode 7 | ✅ | `atm-case` colore métaux, semi-métaux, non-métaux et gaz nobles ; EXO 08 inchangé sur ce point. |
| 4.4.2 : **Relier la position** d'un élément **et le caractère oxydant ou réducteur** du corps simple | §9, méthode 7 | 🔶 (tendances seules, sans données ni nuance) | §9 : non-métaux du milieu (H, C, P, S réducteurs face à O₂, S oxydant face au fer) ; sous-partie « Ce que confirment les potentiels standard » (tableau de 15 couples, métaux nobles de la colonne 11, nuance du lithium) ; exemple complété (test au cyclohexane, Mg et Cu dans l'acide) ; EXO 08 Q3 (cyclohexane) et Q5 (Mg, Zn, Cu dans HCl) ; cartes 35 et 44. |
| 4.4.2 : **Prévoir les nombres d'oxydation extrêmes** d'un élément à partir de sa position | §10, méthode 8 | ✅ (figure fausse : SiH₄ donné à −IV pour Si, alors que H est plus électronégatif que Si ; PH₃ ambigu, \(\chi_{\mathrm P}\approx\chi_{\mathrm H}\)) | Figure corrigée (Mg₂Si, Ca₃P₂) ; sous-partie « Ce que le n.o. dit du rôle d'une espèce » ; bloc d (colonnes 3 à 7 : n.o. maximal = colonne) ; hydrogène à −I face aux métaux et au silicium ; EXO 09 Q4 (MnO₄⁻, Cr₂O₇²⁻, H₂O₂) ; cartes 36, 37, 41. |
| 4.4.2 : oxydants et réducteurs minéraux usuels : **nom, nature et formule** des ions thiosulfate, permanganate, hypochlorite, du peroxyde d'hydrogène | §10 | ❌ (thiosulfate et hypochlorite seulement cités dans un exercice) | Tableau des quatre espèces (formule, n.o., bornes, rôle possible) au §10 ; EXO 09 ; carte 37. L'étude des couples reste dans `oxred`. |
| Formation expérimentale, partie 3 : **prévention du risque** (pictogrammes, mentions H) | §9, EXO 04 | ❌ | Encadré « Prévention du risque au laboratoire » au §9 (sodium H260 et H314, dichlore H331, dibrome H330 et H314, cyclohexane) ; EXO 04 B3 ; carte 42. |
| Hors programme : configuration électronique, nombres quantiques, Klechkowski, Pauli, Hund, énergie d'ionisation, rayon atomique, échelles d'électronégativité | « Pour aller plus loin », `atm-ionisation` | ⚠️ (rappel de configuration du §5 et carte « configuration de valence » sans mention ; anciens EXO 12 et 13 séparés) | Encadré « Hors programme en PTSI (rappel du lycée) » au §5 ; carte 13 préfixée ; EXO 04 A2 et EXO 03 Q5 signalés « hors programme en PTSI » ; anciens EXO 12 et 13 fusionnés en un EXO 11 « (hors programme, pour aller plus loin) » ; `atm-ionisation` passé en kJ·mol⁻¹ (valeurs vérifiées sur la base NIST). |

Données vérifiées : masses molaires et abondances isotopiques (Cl, Cu, Li, B), électronégativités de Pauling,
longueurs et énergies de liaison, rayons ioniques, énergies d'ionisation (successives du magnésium et premières
énergies de `atm-ionisation`), potentiels standard (cohérents avec `oxred`), mentions de danger (règlement CLP).
