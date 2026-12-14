### Inventaire du programme : « Principes de la dynamique : lois de Newton » (mecpt)

Programme officiel PTSI 2021 de physique-chimie, thème 2 « Mouvements et interactions », premier semestre,
partie 2.2 « Lois de Newton » (`/home/user/pdf-pt/prog/ptsi.txt`, lignes 968 à 1018), avec son commentaire :
renforcer la **mise en équations** (bilan des forces, projection de la deuxième loi), l'**analyse qualitative
d'une équation différentielle** (stabilité, positions d'équilibre, type d'évolution, durée ou période typique),
en lien avec la résolution numérique, et confronter les étudiants aux **limites de validité des modèles de
forces**. Annexe numérique : méthode d'Euler explicite, système d'ordre 1, `odeint`, régression `polyfit`.

Régénération de la 1ʳᵉ année, lot PC-3, base `d6a8265`. État de départ : bloc « AU PROGRAMME », 11 § plus
« Pour aller plus loin », 10 méthodes, 12 exercices (dont un « Concours PT »), 29 cartes, simulateur `drawMp`
à 4 cas (chute, tir, Euler, pendule), schémas interactifs `mp-plan` (§6) et `mp-vlim` (§9).

Chapitres voisins (renvois, pas de doublon) : `cinept` (mouvement à accélération constante, portée et flèche,
repère de Frenet), `energie` (intégrale première, stabilité par l'énergie potentielle), `oscill` (oscillateur
harmonique), `rlc` (critère de stabilité d'une équation d'ordre 2), `pynum` (Euler, `odeint`), `incertitudes`
(régression linéaire, écarts normalisés), `lorentz` (force de Lorentz), `statique` (frottement solide, SI).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| **Masse d'un système, conservation** pour un système fermé : l'exploiter | §1 | ✅ | Démonstrations et exemples revérifiés (wagons, Terre-Lune) ; formules coupées pour le téléphone. |
| **Quantité de mouvement** d'un point, d'un système de points ; établir \(\vec p=m\,\vec v(G)\) pour deux points | §1 | ✅ | Démonstration réécrite avec \(m=m_1+m_2\) explicite ; carte 16 inchangée. |
| **Principe d'inertie, référentiels galiléens** : décrire le mouvement relatif de deux référentiels galiléens | §2 | ✅ | Cartes 1 et 2 réécrites (« au repos ou en mouvement rectiligne uniforme », formules en \(\vec F\), \(\vec v\)). |
| **Notion de force, troisième loi** : bilan des forces sur un ou plusieurs systèmes en interaction, schéma | §3, §6 | ✅ | Figure du §3 (deux blocs poussés, puis chaque bloc isolé) coupée en deux schémas qui passent sur téléphone ; carte 4 réécrite en vecteurs. |
| **Deuxième loi** : équations du mouvement d'un point ou du centre de masse d'un système fermé | §4, §6, §7 | ✅ | §7 : sous-partie « Le centre de masse d'un objet lancé » (parabole de \(G\) quelle que soit la rotation) et exemple « viser une cible qui tombe » ; cartes 3, 34, 35, 43 ; tableau des situations-types dans la fiche. |
| **Protocole expérimental : étudier une loi de force**, par exemple avec un microcontrôleur | §13 (nouveau) | 🔶 (une phrase au §8, sans protocole ni exploitation) | Nouveau **§13** : capteur de force étalonné relu par un microcontrôleur, variante dynamique (capteur à ultrasons et dérivée seconde) ; exemple chiffré du ressort (régression `np.polyfit`, \(k=24{,}8\ \text{N·m}^{-1}\), \(\ell_0=9{,}93\ \text{cm}\), incertitudes par Monte-Carlo, écarts normalisés entre −1,4 et +1,5), code Python ; carte 41. |
| **Force de gravitation, champ de pesanteur uniforme** ; mouvement dans ce champ sans frottement | §5, §7 | ✅ (validité du modèle seulement esquissée) | Encadré « **Domaine de validité du modèle** » au §7 : champ uniforme et traînée/poids \(=(v/v_{\text{lim}})^2\) ; carte 30. |
| **Frottement fluide, résistance de l'air** : exploiter une équation sans la résoudre (ordres de grandeur, vitesse limite, résultats de simulation) | §8, §9, §10 | ✅ | Valeurs revérifiées (parachutiste, balle de tennis, volant) ; figure de la balle de tennis refaite à l'échelle du téléphone ; §10 : limite de stabilité \(h=\tau\) du schéma d'Euler en quadratique, rattachée au §12 ; codes raccourcis ; cartes 7, 8, 31, 42 ; simulateur : vitesse initiale réglable (\(-v_{\text{lim}}\) à \(2v_{\text{lim}}\)) dans le cas « Chute », angle de portée maximale calculé dans le cas « Tir ». |
| **Écrire une équation adimensionnée** | §9, Méthode 8 | ✅ | Méthode 8 étendue (« … et l'exploiter sans la résoudre » : équilibres, stabilité, durée typique). |
| **Protocole expérimental : mesure de frottements fluides** | §8, §13 | 🔶 (une phrase : bille dans un liquide visqueux, capteur de force) | §13 : **filtres à café empilés** (\(v_{\text{lim}}\propto n\) ou \(\sqrt n\), droite en échelles logarithmiques, pente \(0{,}498\pm0{,}02\), \(C_x\approx1{,}3\), Reynolds, hauteur de chute nécessaire), figure log-log ; Méthode 7 : étape « Test expérimental » ; EXO 06 Q2 précisé (régression affine) ; nouveau cas « Filtres à café » du simulateur (mesure entre deux repères, sous-estimation si la vitesse limite est atteinte trop bas) ; carte 40. |
| **Tension d'un fil, pendule simple** : établir l'équation ; analogie avec l'oscillateur harmonique (approximation linéaire) | §6, §11 | ✅ | Exemple du pendule de 80 cm revérifié ; figure recadrée ; EXO 08 : nouvelle Q4 (équilibre \(\theta=\pi\), tige rigide) ; cartes 36 et 37 ; simulateur : au-delà de 90°, tige rigide et compression signalées (un fil se détendrait). |
| **Analyse qualitative d'une équation différentielle** : équilibres, stabilité, type d'évolution, durée ou période typique (commentaire) | §12 (nouveau) | ❌ (seule l'analyse en ordres de grandeur du §9) | Nouveau **§12** : définition d'un équilibre ; ordre 1 (signe de \(F\), monotonie, linéarisation, \(\tau_e=1/|F'(v_e)|\)), figure \(F(v)\) des deux modèles ; exemple de la vitesse limite (durée \(\tau/2\) en quadratique, qui explique \(1{,}8\,\tau\) contre \(3{,}0\,\tau\)) ; ordre 2 (oscillation ou divergence, renvois `rlc` et `energie`) ; exemple des deux équilibres du pendule ; tableau des types d'évolution ; cartes 38 et 39. |
| **Limites de validité des modèles de forces**, modélisation et validation (commentaire) | §7, §14 (nouveau) | 🔶 (dispersé dans les « Erreurs classiques ») | Nouveau **§14 · Synthèse** : tableau des neuf modèles (domaine de validité, signe qu'il cesse de l'être) et démarche « modéliser, mettre en équation, exploiter, valider ». |
| Annexe numérique : Euler explicite, système d'ordre 1, `odeint`, `polyfit` | §10, §13 | ✅ (`polyfit` absent) | `np.polyfit` utilisé au §13 et dans la fiche ; `odeint` cité comme contrôle ; `solve_ivp` (hors annexe) absent. |
| Hors programme : frottement solide (SI), systèmes ouverts, référentiels non galiléens ; Archimède (2ᵉ année) | Pour aller plus loin | ✅ | Ajouts « Pendule aux grandes amplitudes » (\(T\approx T_0(1+\theta_0^2/16)\)) et « Masse inerte et masse grave » ; carte 9 (Coulomb) réécrite, préfixe « Hors programme en physique-chimie (vu en SI de 1ʳᵉ année) » conservé. |
