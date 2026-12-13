### Inventaire du programme : « Circuit RLC série » (rlc)

Source : programme de physique-chimie PTSI 2021, partie 1.4 « Oscillateurs libres et forcés », versant
électrique (avec le commentaire commun aux parties 1.3 et 1.4 : oscillateurs électriques et mécaniques
présentés ensemble) ; annexe 2, « Équations différentielles » (2ᵉ ordre) ; annexe 3, « Équations
différentielles » (ordre ≥ 2). Le versant mécanique est l'objet du chapitre « Oscillateurs harmoniques »
(`oscill`, lot PC-3), auquel le chapitre renvoie pour ce qui est commun.

Inventaire refait le 2026-12-13 sur le chapitre déjà régénéré (commit `25d3560`, lot PC-1) : bloc « AU
PROGRAMME · PTSI », §1 à §12, « Pour aller plus loin · hors programme », 10 méthodes, 12 exercices dont un
« Concours PT », 45 cartes (`rlcCards`), simulateur `chapitres/interactif/rlc.js` (régimes libre et indiciel,
portrait de phase, résonances). Audit de couverture : aucun chapitre n'a été modifié.

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé fidèlement) | § du chapitre | État |
|---|---|---|
| **1.4** Oscillateur harmonique (circuit LC) : établir et reconnaître l'équation différentielle ; la résoudre compte tenu des conditions initiales | §1 (conditions initiales quelconques \(U_0\), \(I_0\), amplitude et phase) ; oscillateur mécanique : « Oscillateurs harmoniques », §1 à §3 | ✅ |
| **1.4** Caractériser l'évolution par l'amplitude, la phase, la période, la fréquence, la pulsation | §1 (exemple de TP, détermination de la phase sans erreur d'arc tangente) | ✅ |
| **1.4** Oscillateur harmonique : réaliser un bilan énergétique | §1, §7 (échange \(\tfrac12Cu_C^2 \leftrightarrow \tfrac12Li^2\)), §11 | ✅ |
| **1.4** Analyser, sur des relevés expérimentaux, l'évolution de la forme des régimes transitoires en fonction des paramètres caractéristiques | §3 (trois résistances, résistance critique), §9 (relevés au créneau) | ✅ |
| **1.4** Prévoir l'évolution du système à partir de considérations énergétiques | §7 (interprétation énergétique de \(Q\)), §11 (portrait de phase) | ✅ |
| **1.4** Écrire sous forme canonique l'équation différentielle afin d'identifier la pulsation propre et le facteur de qualité | §2 (trois formes de \(Q\), \(\tau = 2Q/\omega_0\)), §12 (circuit à deux mailles) ; méthode 1 | ✅ |
| **1.4** Décrire la nature de la réponse en fonction de la valeur du facteur de qualité | §3 (pseudo-périodique, critique, apériodique ; résistance critique \(R_c = 2\sqrt{L/C}\)) ; méthode 2 | ✅ |
| **1.4** Déterminer la réponse détaillée (régime libre, échelon) en recherchant les racines du polynôme caractéristique | §3 (décharges pseudo-périodique et apériodique en détail), §4 (réponse indicielle, premier dépassement) ; méthodes 3, 4 | ✅ |
| **1.4** Déterminer un ordre de grandeur de la durée du régime transitoire selon la valeur du facteur de qualité | §4 (\(Q \gg 1\), \(Q \ll 1\), régime critique) ; étude complète : « Oscillateurs harmoniques », §7 | ✅ |
| **1.4** Mettre en évidence la similitude des comportements des oscillateurs mécanique et électronique | §8 (tableau d'analogie, « jumeaux numériques ») | ✅ |
| **1.4** (expérimental) Réaliser l'acquisition d'un régime transitoire du deuxième ordre et analyser ses caractéristiques | §9 (créneau au GBF, décrément logarithmique, \(\omega_0\) à partir de \(\omega_p\), résistance « cachée ») ; méthode 8 | ✅ |
| **1.4** Stockage et dissipation d'énergie : réaliser un bilan énergétique (RLC) | §7 (bilan de puissance, pertes par période), §4 (bilan de la charge) ; méthode 5 | ✅ |
| **1.4** Impédances complexes : établir et citer l'impédance d'une résistance, d'un condensateur, d'une bobine | utilisées au §5 ; établies dans « Régime sinusoïdal forcé et filtrage linéaire », §2 (renvoi du bloc « AU PROGRAMME ») | ✅ |
| **1.4** Remplacer une association série ou parallèle de deux impédances par une impédance équivalente | §5 (série : impédance du RLC) ; parallèle : renvoi « Régime sinusoïdal forcé et filtrage linéaire », §3 | ✅ |
| **1.4** Utiliser la représentation complexe pour étudier le régime forcé | §5 (impédance, trois fréquences chiffrées), §6 ; méthode 6 | ✅ |
| **1.4** Résonance : relier l'acuité d'une résonance au facteur de qualité | §6 (\(\Delta\omega = \omega_0/Q\), \(U_C(\omega_0) = QE_m\), condition \(Q \gt 1/\sqrt2\)) ; méthode 7 | ✅ |
| **1.4** Déterminer la pulsation propre et le facteur de qualité à partir de graphes expérimentaux d'amplitude et de phase | §6 (fin), §9 (« Une courbe de résonance mesurée ») ; exercice « Lire une courbe de résonance mesurée » | ✅ |
| **1.4** (expérimental) Mettre en œuvre un dispositif expérimental visant à caractériser un phénomène de résonance | §9 (balayage en fréquence, \(u_R\) image du courant, phase par décalage ou mode XY, \(f_1\), \(f_2\), masses) | ✅ |
| **Annexe 2** ED du 2ᵉ ordre : équation caractéristique, solution générale, second membre constant, conditions initiales, représentation graphique | §3, §4 | ✅ |
| **Annexe 2** Prévoir le caractère borné ou non des solutions (critère de stabilité) | §3 : les racines sont négatives (ou de partie réelle négative) pour \(R \gt 0\), mais le critère n'est pas énoncé ; divergence si \(a \lt 0\) : « Oscillateurs harmoniques », §1 | 🔶 |
| **Annexe 3** Transformer une ED d'ordre 2 en système de 2 équations d'ordre 1 ; utiliser `odeint` (spécification fournie) | §10 (vecteur d'état \((u_C, i)\), `odeint` ou Euler) ; méthode 10 ; exercice « Simuler la réponse à un échelon avec Python » | ✅ |
| **1.4** Oscillateur mécanique amorti par frottement visqueux, régime forcé, résonances en élongation et en vitesse | renvoi « Oscillateurs harmoniques », §5 à §10 (analogies rappelées aux §6 et §8) | ✅ |
| Portrait de phase \((u_C, i)\) | §11, signalé « non cité par le programme, outil de lecture graphique » | ✅ signalé |
| Hors programme : pulsation exacte de la résonance en tension, circuit RLC parallèle (bouchon), puissance moyenne et facteur de puissance | « Pour aller plus loin · hors programme » | ✅ signalé |

22 capacités relevées (dont 3 en partie renvoyées), plus 2 lignes hors programme ou hors de la lettre du programme.

**Écarts relevés**

- 🔶 *Critère de stabilité (annexe 2, outils mathématiques)* : « prévoir le caractère borné ou non des
  solutions » d'une équation \(y'' + ay' + by = f\) n'est énoncé nulle part en 1ʳᵉ année de physique (les
  racines de partie réelle négative sont constatées au §3 sans la règle générale « solutions de l'équation
  homogène qui tendent vers 0 ⇔ \(a \gt 0\) et \(b \gt 0\) ») ; seul le cas d'une raideur négative,
  « Oscillateurs harmoniques », §1 (« si \(a \lt 0\), la solution diverge »), l'approche, et la 2ᵉ année le
  traite (« Amplificateur linéaire intégré et rétroaction », §2). Une phrase au §3 de ce chapitre, ou au §6
  d'« Oscillateurs harmoniques » (lot PC-3), suffirait.
- Aucun autre écart : toute la partie 1.4 (versant électrique) est couverte au niveau attendu.

**Corrigé le 2026-12-13 (intégration du lot PC-1)** : §3, encadré « Stabilité d'un système du deuxième
ordre » (\(a \gt 0\) et \(b \gt 0\), cas limite de l'oscillateur harmonique, divergence sinon) ; capacité
ajoutée au bloc « AU PROGRAMME ».
