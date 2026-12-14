### Inventaire du programme : « Énergie mécanique » (energie)

Programme officiel PTSI 2021 de physique-chimie, thème 2 « Mouvements et interactions », partie 2.3
« Approche énergétique du mouvement d'un point matériel » (`/home/user/pdf-pt/prog/ptsi.txt`, lignes 1019 à
1069), avec son commentaire : une démarche alternative et complémentaire aux lois de Newton, fondée sur la
conservation de l'énergie mécanique, et l'occasion d'illustrer la **capacité prédictive des analyses graphiques
et numériques** (décrire un comportement à partir du graphe de l'énergie potentielle d'un mouvement
conservatif). S'y ajoutent les capacités énergétiques de la partie 1.4 (oscillateurs : « prévoir l'évolution du
système à partir de considérations énergétiques », « réaliser un bilan énergétique »).

Régénération de la 1ʳᵉ année, lot PC-3, base `d6a8265`. État de départ : 11 § plus « Pour aller plus loin »,
10 méthodes et « Pièges classiques », 11 exercices (dont un « Concours PT »), 41 cartes, simulateur `drawEme`
à 3 modes × 4 profils, schémas interactifs `eme-zones`, `eme-transverse`, `eme-phase`.

Chapitres voisins (renvois, pas de doublon) : `mecpt` (lois de Newton, pendule simple, looping), `oscill`
(oscillateur harmonique et amorti, ressort vertical, grandes amplitudes), `chcentral` (énergie potentielle
effective, état lié et de diffusion), `mvtsolide` (pendule pesant, non-isochronisme), `lorentz` (énergie
potentielle électrique \(qV\)), `pynum` (méthode d'Euler, systèmes d'ordre 1), `rlc` (critère de stabilité,
portrait de phase d'un circuit), `estat2a` (gradient et potentiel, 2ᵉ année).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| Puissance et travail d'une force dans un référentiel : **reconnaître le caractère moteur ou résistant** d'une force | §1 | ✅ | Formules longues mises en `aligned` ; exemple du cycliste précisé (\(mg\), \(v\sin\alpha\)) ; méthode 1 inchangée ; carte 42 (travail du poids). |
| Théorèmes de l'énergie cinétique et de la puissance cinétique (référentiel galiléen, point matériel) : **utiliser le théorème approprié** en fonction du contexte | §2, méthode 2 | ✅ | Formules coupées pour le téléphone ; cartes 4 et 5 réécrites en `\( … \)`. |
| Énergie potentielle ; lien force conservative – énergie potentielle ; **gradient** : déterminer une force à partir de \(E_p\), l'expression du gradient étant fournie | §3, méthode 5 | 🔶 (gradient donné en cartésiennes, sans sa propriété ni sa lecture géométrique) | Sous-partie « Le gradient : ce qu'il faut savoir lire » : \(\mathrm{d}E_p=\overrightarrow{\operatorname{grad}}\,E_p\cdot\mathrm{d}\overrightarrow{OM}\), force perpendiculaire aux lignes de niveau, vers les \(E_p\) décroissantes, plus intense où les lignes se serrent ; figure des lignes de niveau ; exemple d'un gradient **fourni en polaires** (\(E_p=-mgr\cos\theta\)) ; carte 43. |
| **Déduire qualitativement**, en un point du graphe de \(E_p\), le **sens et l'intensité** de la force | §3, §12, méthode 6, simulateur | 🔶 (dit en une phrase, jamais pratiqué sur un graphe) | Exemple du §3 réécrit (lecture sans valeur inventée) ; nouvel **EXO 03** « Lire un graphe d'énergie potentielle » (sens et intensité de la force en quatre points, estimation par la tangente) ; nouveau mode du simulateur **« Équilibres et force »** (tangente en \(x_0\), flèche de la force, graphe de \(F=-\mathrm{d}E_p/\mathrm{d}x\)) ; flèche de la force sur la bille dans tous les modes. |
| **Établir et citer** \(E_p\) de pesanteur, gravitationnelle (astre ponctuel), élastique | §4 | ✅ | Tableau ramené à trois colonnes (lisible au téléphone) ; démonstration du ressort coupée ; cartes 7, 8, 9 réécrites. |
| Énergie mécanique, théorème de l'énergie mécanique : **distinguer** force conservative et non conservative ; **reconnaître** les cas de conservation ; **utiliser les conditions initiales** | §5, méthodes 3 et 4 | ✅ | Formules coupées ; cartes 11, 12, 13 réécrites (12 était mal rendue : « P_{non cons} » en clair). |
| Mouvement conservatif à une dimension : **identifier barrière et puits** ; déduire du graphe le **comportement qualitatif** (trajectoire bornée ou non, mouvement périodique, positions de vitesse nulle) | §6, §12, méthode 6 | ✅ (schéma interactif `eme-zones`) mais 🔶 sur la lecture conjointe avec le portrait de phase | Schéma `eme-zones` corrigé (domaine qui commençait sous le mur de gauche : rebroussement de gauche invisible, message faux) et complété (équilibres stables et instables marqués) ; point « vitesse en chaque point » ; **nouveau §12** (graphe de \(E_p\) et portrait de phase sur le même axe, tableau de correspondance, schéma interactif `eme-lecture`, méthode d'esquisse) ; méthode 6 : étape « portrait de phase » ; EXO 03 ; carte 44. |
| Positions d'équilibre, stabilité : **déduire du graphe** l'existence d'équilibres, **analyser qualitativement** leur nature | §7, §12, simulateur | ✅ | Critère en trois lignes ; équilibres marqués dans `eme-zones`, `eme-lecture`, `eme-phase` et le simulateur (pastille pleine : stable ; creuse : instable) ; mode « Équilibres et force » ; EXO 03 Q1 (dont un équilibre indifférent) ; carte 16 réécrite. |
| Petits mouvements au voisinage d'un équilibre stable, puits harmonique : **établir l'équation différentielle** | §8, méthode 8 | ✅ | Exemple « masse suspendue à un ressort vertical » (\(z_e=\ell_0+mg/k\), \(E_p\) exactement parabolique autour de \(z_e\)) ; paragraphe « Et près d'un équilibre instable ? » (écart en \(e^{t/\tau}\), pendule près de la verticale haute) ; cartes 17 et 45. |
| **Capacité numérique** : résoudre une équation du 2ᵉ ordre non linéaire, faire apparaître l'effet des termes non linéaires | §10, méthode 10, Concours D | ✅ | Valeurs revérifiées (périodes 2,754 s et 2,006 s, \(\theta_{\max}\), dérive d'énergie) ; virgules décimales corrigées ; phrase sur Euler corrigée (l'énergie « doublerait » : faux, elle croît de plus d'un tiers sur la durée). |
| Partie 1.4 : prévoir l'évolution à partir de **considérations énergétiques** ; **bilan énergétique** avec dissipation | §11, simulateur (mode « Avec frottement ») | ✅ | Mesure « équilibre final » du simulateur (remplace une mesure souvent vide) ; renvois en liens. |
| Portrait de phase (non cité par le programme de PTSI, outil de lecture graphique) | §9, §12 | ✅ (signalé dans le bloc « Au programme ») | Cols du schéma `eme-phase` en cercle creux (cohérent avec les autres figures) ; séparatrice tracée dans le portrait de phase du simulateur ; piège « deux trajectoires ne se coupent pas ». |
| Hors programme : période par une intégrale, critère d'existence d'une \(E_p\) en 3D, effet tunnel | Pour aller plus loin | ⚠️ (l'énergie potentielle effective, au programme de PTSI, y figurait) | Énergie potentielle effective déplacée au §12 (« Même lecture, autres systèmes », renvoi à `chcentral` §4 et §5) ; la section garde trois prolongements, tous hors programme. |
