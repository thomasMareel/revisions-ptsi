### Inventaire du programme : « Machines thermiques » (machines)

Programme officiel PTSI 2021 de physique-chimie, thème 3 « L'énergie : conversions et transferts », partie 3.5
« Machines thermiques » (`/home/user/pdf-pt/prog/ptsi.txt`, lignes 1608 à 1625), avec son commentaire : une
partie orientée « vers des applications industrielles réelles et motivantes ». S'y ajoutent, côté
expérimental, la liste de matériel « machines thermiques dithermes » et la capacité de mesure « mesurer une
pression : capteur différentiel ou absolu ».

Régénération de la 1ʳᵉ année, lot PC-4, base `21073f9`. État de départ : 11 § plus « Pour aller plus loin · les
cycles industriels (2ᵉ année) », 10 méthodes (sans « Pièges classiques »), 12 exercices (dont un « Concours PT »),
38 cartes, simulateur `drawCycle` à 5 cas (Carnot, Beau de Rochas, Diesel, Stirling, réfrigérateur et pompe à
chaleur), schémas interactifs `mth-raveau` (§4) et `mth-carnot` (§7).

Chapitres voisins (renvois, pas de doublon) : `thermo1` (travail des forces de pression, capacités thermiques),
`thermo2` (second principe, entropie, loi de Laplace, cycles et deuxième principe au §11), `changement`
(diagramme de Clapeyron d'un corps pur, enthalpie de changement d'état), `thermoouv` (cycles industriels organe
par organe, 2ᵉ année).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| Application du premier et du deuxième principe aux machines thermiques cycliques dithermes : **donner le sens des échanges énergétiques** pour un moteur ou un récepteur thermique ditherme | §2, §4, §6, schéma `mth-raveau` | ✅ | Formules coupées pour le téléphone ; texte du schéma de Raveau corrigé (« \(T_F\,(Q_C/T_C+Q_F/T_F)\) en kJ, ≤ 0 imposé » au lieu d'une unité « kJ/TF »)  ; carte 23 retouchée ; nouvelle carte 41 (diagramme de Raveau). |
| **Analyser un dispositif concret et le modéliser** par une machine cyclique ditherme | §1, §10, méthode 1 | 🔶 (fait pour les machines à changement d'état au §10, pas de vue d'ensemble) | §1 : sous-partie « Modéliser un dispositif réel » (quatre questions : fluide, sources, travail, énergie utile), tableau de six dispositifs (voiture, centrale, réfrigérateur, climatiseur, pompe à chaleur, Stirling solaire) et limites du modèle ditherme ; nouvelle carte 39. |
| Rendement d'un moteur, efficacité d'un récepteur : **définir** et **relier aux énergies échangées** au cours d'un cycle | §4, §6 | ✅ | Formule « efficacités de Carnot » scindée en deux formules nommées (réfrigérateur, pompe à chaleur)  ; cartes 6 et 20 retouchées. |
| Théorème de Carnot : **justifier et utiliser** | §5, §6, §7, schéma `mth-carnot`, simulateur | ✅ | Formules coupées ; nouvelle carte 40 (pourquoi pas de moteur de Carnot) ; le simulateur s'ouvre sur l'exemple du §7 (0,1 mol, 1 L, 600 K/300 K : 346 J, −173 J, 0,500) et affiche \(Q_C/T_C+Q_F/T_F\). |
| **Citer quelques ordres de grandeur** des rendements des machines thermiques réelles actuelles | §5, §8, §9, §11 (tableau) | ✅ | Incohérence corrigée au §8 (Diesel « 40 à 45 % pour les gros moteurs » contre 0,40-0,50 dans le tableau : désormais 40-45 % voiture et camion, 50 % gros moteurs de navire) ; §9 : petits moteurs de démonstration 1 à 5 % ; carte 30 alignée sur le tableau du §11. |
| **Expliquer le principe de la cogénération** | §11, méthode 4, Concours PT | ✅ | Nouvelle carte 45 (prix de la cogénération : la source froide plus chaude abaisse \(\eta_C\)). |
| **Mettre en œuvre une machine thermique cyclique ditherme** (capacité expérimentale ; matériel « machines thermiques dithermes » ; « mesurer une pression : capteur différentiel ou absolu ») | §6 (pompe à chaleur à deux réservoirs), §9, §12, méthode 10 | 🔶 (banc de Stirling décrit en une phrase, rien sur la mesure du cycle ni des rendements) | **§12 nouveau** « En travaux pratiques : mettre en œuvre une machine » : banc de Stirling instrumenté (\(\mathcal P_e=UI\), \(\mathcal P_{\text{eau}}=D_m c\,\Delta\theta\), thermocouples, capteurs de pression et de position, frein), figure d'un cycle enregistré, rendements indiqué et effectif (\(\eta_e\lt\eta_i\lt\eta_C\)), aire par la méthode des trapèzes, capteur de pression relatif (\(\oint\mathrm dV=0\)), code Python exécuté, exemple chiffré d'exploitation d'un essai, erreur classique ; méthode 10 : étape « Cycle enregistré » ; nouvelles cartes 43 et 44. |

**Hors programme signalé** : les cycles industriels organe par organe (enthalpie massique, diagrammes \((\ln P, h)\))
restent dans « Pour aller plus loin · les cycles industriels (2ᵉ année) ». Beau de Rochas, Diesel et Stirling sont
des exemples à analyser à partir d'un énoncé (dit dans le bloc « AU PROGRAMME »).

**Bilan après régénération** : toutes les capacités ✅.
