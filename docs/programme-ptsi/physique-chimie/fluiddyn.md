### Inventaire du programme : « Dynamique des fluides » (fluiddyn)

Programme de physique-chimie de PTSI (2021, `/home/user/pdf-pt/prog/ptsi.txt`) : **pas de partie
« Mécanique des fluides »**. La dynamique des fluides est au programme de PT (partie « Thermodynamique
et mécanique des fluides appliquées aux machines thermiques » : 1.4, chapitre `ecoulement` ; 1.5,
chapitre `ecoulreel` ; bilans sur un système ouvert, `thermoouv`). Ce chapitre reste donc un
**aperçu** : il relie les capacités de PTSI qui touchent aux fluides en mouvement, renvoie aux chapitres
de 1ʳᵉ année qui les traitent en entier, et signale sur place tout ce qui relève de la 2ᵉ année
(« Non exigible en PTSI (vu en 2ᵉ année) » en tête de section, préfixe sur les cartes).

#### Capacités de PTSI qui touchent aux fluides en mouvement

| capacité exigible (abrégé) | § du cours | état | ce que tu as fait |
|---|---|---|---|
| 2.2 Modèles d'une force de frottement fluide ; influence de la résistance de l'air sur une chute : exploiter l'équation sans la résoudre (ordres de grandeur, vitesse limite, simulation) ; équation adimensionnée | §1 (Reynolds, encadré « Exigible dès la PTSI »), §3 (encadré Stokes), §6 (nouveau) ; `mecpt` §8, §9 | ✅ (était ❌) | §6 « Frottement d'un fluide sur un solide » : origine des deux modèles par analyse dimensionnelle (\(\eta vL\) contre \(\rho v^2L^2\), rapport = Re), traînée \(F = \tfrac12\rho C_xSv^2\), tableau de \(C_x\), crise de traînée signalée, exemple du cycliste ; méthode 4 ; EXO 05 (pollen, bruine, ping-pong : vitesses limites, Re, temps caractéristique) ; cartes 7, 27, 28 |
| 2.2 Mettre en œuvre un protocole de mesure de frottements fluides | §6 (« Mesurer un frottement fluide ») ; `mecpt` §13 | ✅ (était ❌) | deux protocoles (bille dans un liquide visqueux → \(\eta\) par Stokes après contrôle de Re ; soufflerie et capteur → \(F \propto v\) ou \(v^2\)) ; similitude signalée aperçu |
| 2.2 Mouvement dans le champ de pesanteur uniforme | §2 (encadré après le schéma), §5 ; `mecpt` §7 | ✅ (était 🔶) | portée d'un jet horizontal \(d = 2\sqrt{hz}\) établie par la chute libre ; schéma interactif `fd-vidange` (portée en direct) ; EXO 03, Concours PT (partie B, optimum \(h = z\)) |
| 2.3 Théorème de l'énergie cinétique, conservation de l'énergie mécanique | §2 (lecture énergétique, démonstration de Bernoulli par le TEC, encadré « Exigible ») ; `energie` §2, §4, §5 | ✅ (était 🔶) | Bernoulli présenté comme bilan d'énergie mécanique ; démonstration (aperçu) par le théorème de l'énergie cinétique sur une portion de tube de courant ; Torricelli = vitesse de chute libre ; carte 3 |
| 1.2 Intensité comme débit de charge ; loi des nœuds ; associations de résistances ; effet Joule | §1 (encadré « Exigible »), §7 (nouveau) ; `regimecontinu` §1, §5, §6, §8 | ✅ (était ❌) | §7 « Analogie hydraulique-électrique » : tableau d'analogie, associations série et parallèle de \(R_h\), exemple chiffré (76 % de la résistance dans le tube fin), limites ; méthode 7 ; EXO 07 (seringue et aiguille en série) ; cartes 12, 26 |
| 3.1 Échelle mésoscopique ; système ouvert, fermé | §1 (définition de la particule de fluide, encadré « Exigible ») ; `thermo1` §1 | ✅ (était ❌) | particule de fluide = volume mésoscopique ; fluide entre deux sections = système ouvert, étudié en suivant un système fermé (démonstration de Bernoulli) ; carte 37 |
| 3.2 Transferts thermiques : conduction, convection, rayonnement | §1 (encadré « Exigible ») ; `thermo2` §2 | ✅ (était ❌) | convection naturelle et forcée définies comme transfert porté par un écoulement ; carte 38 |
| Formation expérimentale : mesurer une pression (capteur différentiel ou absolu) | §2 (Venturi, Pitot, encadré) | ✅ (était 🔶) | Venturi par tubes manométriques ou capteur différentiel ; Pitot mesure \(P_A - P\) ; exemple de l'avion léger ; EXO 04 |
| Outils transversaux : analyse dimensionnelle | §1 (Reynolds), §3 (contrôle de Poiseuille), §6 ; méthode 5 | ✅ (était 🔶) | méthode 5 nouvelle (Torricelli retrouvé à un facteur près, Stokes) ; EXO 02 nouveau ; carte 29 |
| Outils mathématiques : équation différentielle du premier ordre à variables séparables | §5 (nouveau) ; méthode 6 | ✅ (était 🔶) | §5 « Vidange d'un réservoir » : équation \(S\,\mathrm dh/\mathrm dt = -s\sqrt{2gh}\) résolue par séparation des variables, \(t_v = (S/s)\sqrt{2h_0/g}\), comparaison au débit constant et à l'exponentielle d'un circuit RC ; méthode 6 ; EXO 03 (Q4), Concours PT (partie C) ; cartes 20, 30 |

#### Partie du chapitre qui relève de la 2ᵉ année (PT 1.4 et 1.5, chapitres `ecoulement`, `ecoulreel`)

| notion (programme de PT) | § du cours | état | ce que tu as fait |
|---|---|---|---|
| Description eulérienne, lignes et tubes de courant, débits volumique et massique, conservation du débit (1.4) | §1 | ⚠️ → ✅ | encadré « Non exigible en PTSI » ; notations de 2ᵉ année \(D_v\), \(D_m\), \(v_d\) (au lieu de \(Q_v\), \(Q_m\)) ; schéma du tube de courant ; cartes 1, 11, 24 préfixées |
| Nombre de Reynolds, régimes laminaire et turbulent (1.4) | §1 | ⚠️ → ✅ | critère en conduite corrigé (laminaire ≲ 2000, turbulent ≳ 3000 à 4000, au lieu de « ≪ / ≫ 2000 ») ; tableau d'ordres de grandeur vérifié ; carte 7 corrigée |
| Relation de Bernoulli, charge, Venturi, Pitot, Torricelli (1.5) | §2 | ⚠️ → ✅ | hypothèses complètes (homogène, sans machine) ; charge \(H\) ; domaine de validité ; erreur de l'EXO 04 corrigée (pression dynamique 2,1 kPa) ; cartes 2 à 4, 14, 15, 25, 34, 36 préfixées |
| Viscosité, profil de Poiseuille, résistance hydraulique, pertes de charge régulières et singulières, puissance d'une pompe (1.5) | §3 | ⚠️ → ✅ | Bernoulli avec pertes de charge, \(\lambda = 64/\mathrm{Re}\) en laminaire, pompe ; EXO 09 refait (régime turbulent : Blasius au lieu de Poiseuille) ; cartes 5, 6, 8, 9, 12, 13, 19, 21 à 23, 31 à 33, 35 préfixées |
| Vidange d'un réservoir en régime quasi permanent | §5 | ✅ | modèle signalé non exigible, résolution exigible (variables séparables) |
| Tension superficielle, loi de Laplace, loi de Jurin | §4 | ✅ | au programme d'aucune des deux années : encadré « Hors programme en PTSI (pour aller plus loin) » ; \(\gamma\) distingué de \(c_p/c_v\) ; cartes 10, 17, 18 « pour aller plus loin » |
| Portance d'une aile | dernière section | ✅ | explication corrigée (déviation de l'air ; l'argument du temps de parcours égal est faux) ; hors des deux programmes ; EXO 08 et carte 16 « pour aller plus loin » |

Pas de doublon d'`ecoulement` ni d'`ecoulreel` : ni bilan de quantité de mouvement, ni bilan
d'énergie sur un système ouvert en régime permanent, ni abaque de Moody ; les § 1 à 4 sont gardés
(numéros et titres), les § 5 à 7 ajoutés à la suite.
