### Inventaire du programme : « Statique des fluides (aperçu) » (fluides)

Programme de physique-chimie de PTSI (2021, `/home/user/pdf-pt/prog/ptsi.txt`) : **pas de partie
« Statique des fluides »**, et ni la relation fondamentale ni le théorème d'Archimède n'y figurent. La
statique des fluides ouvre la partie 1.1 « Thermodynamique et mécanique des fluides appliquées aux
machines thermiques » du programme de PT (chapitre `fluidstat`). Ce chapitre reste donc un **aperçu** : il
réunit les capacités de PTSI qui portent sur la pression (thermodynamique, formation expérimentale,
prévention des risques), renvoie aux chapitres de 1ʳᵉ année qui les traitent en entier, et signale sur
place tout ce qui relève de la 2ᵉ année (« Hors programme en PTSI (vu en 2ᵉ année) »). Notations du
chapitre : pression \(p\) (comme en 2ᵉ année ; la thermodynamique de 1ʳᵉ année écrit \(P\)), masse
volumique \(\rho\) (la 2ᵉ année écrit \(\mu\)) ; choix expliqué dans un encadré du §1.

#### Capacités de PTSI qui portent sur la pression

| capacité exigible (abrégé) | § du cours | état | ce que j'ai fait |
|---|---|---|---|
| 3.1 Pression, température, volume ; grandeur extensive, grandeur intensive | §1 ; `thermo1` §2, §4 | ✅ (était 🔶) | §1 réécrit : définition \(\mathrm{d}\vec F = p\,\mathrm{d}S\,\vec n\) (normale orientée du fluide vers la paroi ; l'ancienne carte 1 écrivait la force subie par le fluide, \(-p\,\mathrm{d}S\,\vec n_{\text{sortant}}\) : alignée sur le cours), \(F = pS\), origine microscopique, unités, tableau d'ordres de grandeur, exemples chiffrés ; cartes 1, 2, 17, 21, 38 |
| 3.1 État d'équilibre d'un système soumis aux seules forces de pression : calculer une pression à partir d'une condition d'équilibre mécanique | **§5 (nouveau)** ; méthode 5 ; `thermo1` §7 | ✅ (était ❌) | §5 « La pression d'un gaz fixée par une paroi mobile » : définition, figure piston + bilan des forces, \(p = p_0 + mg/S\), exemple chiffré, configurations (masse nulle, cylindre retourné, deux gaz, butées, ressort, colonne de liquide) ; méthode 5 ; EXO 02, EXO 05 ; cartes 26 à 30 |
| 3.2 Exploiter les conditions imposées par le milieu extérieur pour déterminer l'état d'équilibre final | §5 (« Équilibre mécanique et équilibre thermique ») ; `thermo2` §1 | ✅ (était ❌) | rôle de l'équilibre mécanique (pression) et thermique (température), état final indépendant du déroulement ; EXO 02 Q4, EXO 05 Q2 à Q4 |
| 3.2 Travail des forces de pression | §1, §5 (renvois) ; `thermo2` §3 | ✅ (renvoi) | la force \(pS\) qui travaille est introduite au §1 ; le calcul du travail reste dans `thermo2` |
| Formation expérimentale, 6 : mesurer une pression ; mettre en œuvre un capteur en identifiant son caractère différentiel ou absolu | **§6 (nouveau)** ; méthode 6 ; `capteurs` §7 | ✅ (était ❌) | §6 « Capteurs absolus, relatifs et différentiels » : principe (membrane, jauges), définitions, figure des trois capteurs, mise en œuvre, exemple Boyle-Mariotte avec capteur absolu puis relatif, manomètres mécaniques ; méthode 6 ; EXO 04 ; cartes 31 à 35 |
| Prévention des risques : risques liés à la pression ; attitude responsable lors de manipulations engageant des hautes ou des basses pressions | §6 (« Risques liés à la pression ») | ✅ (était ❌) | récipient fermé chauffé, gaz comprimés, verrerie sous vide (force chiffrée sur un dessiccateur), libérer la pression ; carte 39 |
| Pression absolue et pression relative (utile en TP et en thermodynamique) | §1 ; §6 | ✅ | définition, \(pV = nRT\) sur la pression absolue, exemple du pneu ; cartes 14, 32, 34 |
| 2.2 Bilan des forces en mécanique (la poussée d'Archimède n'est pas au programme de PTSI ; elle apparaît avec son expression fournie) | §3 (encadré) ; méthode 7 ; `mecpt` §9 et exercice 06 | ⚠️ → ✅ | méthode 7 « Écrire l'équilibre ou le mouvement d'un objet plongé » (poussée fournie, poids apparent, vitesse limite) ; carte 40 |

#### Partie du chapitre qui relève de la 2ᵉ année (PT 1.1, chapitre `fluidstat`)

| notion (programme de PT) | § du cours | état | ce que j'ai fait |
|---|---|---|---|
| Relation fondamentale de la statique des fluides, fluide incompressible, isobares, vases communicants | §2 | ⚠️ → ✅ | encadré « Hors programme en PTSI (vu en 2ᵉ année) » ; établissement par une tranche de fluide ; isobares énoncées pour tout fluide au repos (l'ancien texte les limitait aux fluides incompressibles) ; figures des trois récipients et du tube en U à deux liquides ; « Et dans un gaz ? » (uniformité, utile dès la PTSI) ; cartes 3, 4, 5, 13, 22, 23 préfixées |
| Poussée d'Archimède, flottaison | §3 | ⚠️ → ✅ | encadré HP ; figure refaite (flèche combinante U+20D7 retirée, G et C) ; démonstration par le fluide déplacé et par la RFSF sur un cube ; conditions de flottaison (dont l'équilibre indifférent) ; schéma interactif amélioré ; exemples cargo et air ; cartes 6 à 10, 16, 19, 25, 41 à 43 préfixées |
| Atmosphère isotherme | §4 | ⚠️ → ✅ | encadré HP ; \(H \approx 8{,}6\) km à 20 °C (l'ancien texte donnait 8,5 km), moitié de la pression tous les 5,9 km dans le modèle (5,5 km dans l'atmosphère réelle), mont Blanc chiffré ; EXO 09 ; cartes 15, 37 |
| Baromètre, manomètre à liquide, densimètre | §4 | ⚠️ → ✅ | encadré HP ; figure du manomètre ; densimètre corrigé (volume immergé en \(1/\rho\), graduations resserrées en bas de la tige ; l'ancien texte disait l'enfoncement « proportionnel à \(1/\rho\) ») ; cartes 11, 12, 24 |
| Résultante des forces de pression sur une paroi plane | méthode 4 ; EXO 10 | ⚠️ → ✅ | méthode 4 signalée « aperçu de 2ᵉ année », paroi verticale (profondeur \(z\) définie) ; carte 18 |
| Stabilité d'un flotteur (métacentre) | §3 | ✅ | signalée « Hors programme (pour aller plus loin) », hors des deux programmes ; définition du métacentre clarifiée ; carte 20 |

#### Légende

✅ traité et signalé correctement ; 🔶 traité en partie ; ❌ absent ; ⚠️ contenu de 2ᵉ année non signalé.
