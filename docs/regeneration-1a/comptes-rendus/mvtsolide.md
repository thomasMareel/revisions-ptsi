# Rapport — régénération 1A : mvtsolide (Mouvement d'un solide), lot PC-3

Base : `d6a8265`. Inventaire : `docs/programme-ptsi/physique-chimie/mvtsolide.md` (partie 2.7 du programme
PTSI, thème 2, second semestre, et capacité expérimentale « Repérer la position d'un centre de masse et
mesurer un moment d'inertie à partir d'une période »). `CHAPTERS` n'a pas été modifié.

**Ajouts au cours (§1 à §10 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » repris ligne à ligne sur le programme officiel, avec ses renvois ; la capacité expérimentale (§11) et les exclusions (mouvement composé, axe mobile) y sont citées.
- §1 : encadré « **Dynamique d'un solide en translation** » (\(\vec p=m\vec v(G)\), \(m\vec a(G)=\sum\vec F_{\text{ext}}\), \(E_c=\tfrac12mv(G)^2\)) ; exemple « balancelle à bras parallèles » (vitesse en bas, force dans chaque bras : 1,15 kN).
- §2 : démonstration repliable de la vitesse en coordonnées cylindriques ; figure du champ des vitesses d'un disque, avec le graphe \(v=r\omega\).
- §3 : démonstration repliable de \(L_\Delta=J_\Delta\omega\) (renvoi à `mcinc`) ; additivité des moments d'inertie ; figure à l'échelle « anneau, disque, cylindre de rayon \(R/2\) » (même masse, rayon de giration, barres de \(J\)).
- §5 : encadré « Deux conséquences » (rotation uniforme, équilibre \(\iff\sum\mathcal M_\Delta=0\)) ; exemple « balançoire à bascule » (position d'équilibre, puis mise en mouvement avec l'additivité de \(J\)).
- §6 : encadré « Équilibres ; oscillation ou révolution » (\(\theta=0\) stable, \(\theta=\pi\) instable, tours complets si \(\Omega\gt2\omega_0\)) ; 4ᵉ point dans l'exemple de la tige.
- §8 : travail d'un couple constant \(W=\Gamma(\theta_2-\theta_1)\), vérifié sur la meule du §5 (−4,9 kJ = \(\tfrac12J\omega^2\)).
- **§11 · Mesurer un moment d'inertie, repérer un centre de masse** (nouveau) : centre de masse par suspension ou sur une arête ; figure (plaque suspendue en deux points, pendule de torsion) ; \(J=mgdT_0^2/(4\pi^2)\) ; pendule de torsion et étalonnage \(J=J_e(T/T_e)^2\) ; exemple chiffré de la raquette (\(J\approx3{,}97\times10^{-2}\ \text{kg·m}^2\), incertitude 1,8 %, effet de l'amplitude) ; « Erreur classique » sur \(d\).
- **§12 · Synthèse** (nouveau) : tableau translation / rotation (grandeurs, lois, énergie, puissance et travail, rappel élastique, frottement fluide), unités, tableau « on cherche… / outil / à savoir », contrôles systématiques.
- Pour aller plus loin : Huygens relié à la mesure du §11 (\(J_G=J-md^2\)).
- Méthodes : méthode 1 complétée (dynamique de la translation) ; méthode 6 : étape « Réciproquement » (mesure de \(J\) par la période) ; section finale « **Pièges classiques** » (10 pièges).
- Exercices : EXO 01 + Q3 (bielle d'accouplement : force du maneton, 139 N en haut, 1,04 kN en bas, changement de sens au-delà de \(\sqrt{g/r}\approx5{,}7\ \text{rad·s}^{-1}\)) ; EXO 03 + Q4 (pendule de torsion, disque étalon) ; EXO 07 + Q4 (mesure de \(J_A\) par 20 oscillations). Exercices remis par difficulté croissante : l'ancien 08 (★★★, « Mesurer \(g\) ») devient le 11, les anciens 09, 10 et 11 deviennent 08, 09 et 10. Aucun renvoi extérieur à ces numéros (recherche dans `chapitres/`, `fiches/`, `docs/`, `video/`) ; le §11 renvoie à « exercice 11 ».
- Mise en page pour le téléphone : une quinzaine de formules coupées (`aligned`, `gathered`, phrases scindées), tableau du §7 transposé (3 colonnes au lieu de 8), tableaux du §12 resserrés.
- Tous les calculs numériques du cours, des méthodes et des exercices ont été refaits (programmes Python du §7 et du §9 rejoués, intégrales elliptiques) ; ils sont justes, sauf celui corrigé ci-dessous.

**Erreurs et défauts corrigés**

- §9 : « l'amplitude ne vaut plus que 21 % après cinq périodes » : la simulation donne **20 %** (20,2 %). Corrigé.
- §5 : la formule du théorème scalaire, « (actions extérieures) » en toutes lettres, débordait au téléphone : elle s'écrit \(\sum\mathcal M_\Delta(\text{ext})\), la phrase suivante dit ce que « ext » désigne.
- Cartes :
  - la carte 12 ne donnait qu'un cas (axe passant par \(G\)) : le poids a aussi un moment nul quand \(G\) est à la verticale de l'axe (\(\theta=0\) ou \(\pi\)) ;
  - la carte 32 doublait la carte 6 (définition d'un couple) : sa question porte maintenant sur l'invariance du moment selon l'axe et les exemples (réponse inchangée) ;
  - les cartes 1, 4, 5, 9, 10, 11, 15, 16, 17, 18, 20, 22 et 23 étaient mal rendues (unités en italique, \(M_\Delta\) au lieu de \(\mathcal M_\Delta\), « P = M·ω », fractions Unicode, lettres hors formule dans un champ en `\( … \)`) : réponses réécrites en `\( … \)`, questions inchangées.
- Simulateur : voir ci-dessous (repère du disque qui tournait trois fois trop vite, tabouret incohérent avec l'exercice, échelle d'énergie mal étiquetée, notation \(f\) au lieu de \(\lambda\)).

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 10 § + hors programme | 12 § + hors programme | §11 Mesures, §12 Synthèse ; ajouts aux §1, §2, §3, §5, §6, §8 |
| Figures | 5 | 8 | champ des vitesses (§2), répartition des masses (§3), mesures (§11) |
| Méthodes | 10 | 10 | + « Pièges classiques » ; méthodes 1 et 6 complétées |
| Exercices | 12 | 12 | EXO 01, 03, 07 : + Q3/Q4 ; ordre par difficulté |
| Cartes | 32 | 44 | 12 ajoutées en fin de paquet, 15 retouchées sur place |

Conservation de la progression : `node tools/regen/migration.js base.html index.html msol` donne « 32 → 44 ; états conservés 32/32 ». Aucune carte n'a ses deux champs retouchés (réponses seules, sauf la question de la carte 32).

Cartes ajoutées (33 à 44) : dynamique de la translation, \(J\) par la période d'un pendule pesant, pendule de torsion et étalonnage, repérage du centre de masse, équilibres du pendule, condition de révolution \(\Omega\gt2\omega_0\), travail d'un couple constant, somme des moments nulle (rotation uniforme, équilibre), additivité de \(J\), correspondance translation / rotation, accélération d'un point, conversion des tr/min.

**Simulateur `drawMsol`** (`chapitres/interactif/mvtsolide.js`, balisage `msol-simu`, toile 500 → 640 px)

- Les 4 cas sont gardés (pendule, treuil, moteur, tabouret) ; physique revérifiée. Nouvelle mise en page : scène en haut, **deux graphes** pleine largeur dessous (toile de moins de 900 px, donc ordinateur à côté des réglages et téléphone), graduations rondes, unité sur la dernière graduation, légendes au-dessus des cadres (elles cachaient les courbes).
- Pendule :
  - le repère peint sur le disque tournait de \(3\theta\) : il est maintenant fixé au solide ;
  - axe en haut si \(\theta_0\le90°\), au centre sinon (le solide sortait de la toile aux grandes amplitudes) ; poids \(\mathbf P\) en \(G\), bras de levier \(d|\sin\theta|\), angle \(\theta\) ;
  - graphe \(\theta(t)\) sur trois périodes, comparé à l'oscillation harmonique de période \(T_0\) ; graphe des énergies (\(E_p\) passe en vert : elle avait la même couleur que \(E_m\)) ;
  - frottement au pivot noté \(\lambda\) comme dans le cours ; badge avec le facteur de qualité ; mesures : \(J\) et \(d\), \(T_0\), \(T(\theta_0)\), angle et vitesse angulaire, énergie mécanique restante.
- Treuil : vitesse de la charge comparée à la chute libre, énergies de translation et de rotation et énergie potentielle perdue (vert, tirets) ; l'exemple du §5 (\(m=5{,}0\) kg, \(J=0{,}040\ \text{kg·m}^2\)) donne bien \(a=5{,}45\ \text{m·s}^{-2}\), \(T=21{,}8\) N.
- Moteur : frottement noté \(\lambda\) ; graphe des puissances (\(\Gamma\omega\), \(\lambda\omega^2\), \(\mathrm dE_c/\mathrm dt\)) ; flèches du couple moteur et du frottement ; **animation accélérée** quand \(\tau\) est long (\(\tau\) pouvait atteindre 100 s : plusieurs minutes d'animation en temps réel), le facteur est affiché. L'exemple du ventilateur des méthodes donne 150 rad/s et 22,5 W.
- Tabouret : \(J_0\) passe de 1,2 à **2,0 kg·m²** (valeurs de l'EXO 09 : 4,22 rad/s, 9,1 J → 19,3 J, +10,1 J retrouvés) ; graphes \(\omega(r)\) et \(E_c(r)\) avec le travail intérieur ; l'ancienne étiquette « Ec (× 0,1 J) » était fausse (la courbe était divisée par 10) : chaque grandeur a maintenant son graphe et ses unités.
- Réglages : libellés « Frottement au pivot λ (couple −λθ̇) », « Frottement fluide λ (couple −λω) » ; la case « Animation » garde son `<label for>` ; note mise à jour (valeurs des exemples du cours, des méthodes et de l'EXO 09).
- Vérifié pour chaque cas (ordinateur, téléphone, thème sombre) : toile peinte, badge renseigné, 5 mesures remplies, aucune erreur JS ; captures regardées.
- Schémas `msol-pendule` et `msol-amplitude` vérifiés, conservés (« centre de gravité » → « centre de masse » dans un libellé).

**Fiche** : `fiches/src/mvtsolide.html`, `data-annee="1"`, **2 pages**.
- Bandeau « Rotation autour d'un axe fixe » (cinématique, théorème scalaire, énergie et puissance, tableau translation / rotation, unités).
- Sections §1 à §12, puis « Pièges classiques ».
- `node tools/fiches.js mvtsolide --apercu` donne ✓ ; les deux pages ont été regardées (la seconde a été complétée par « Choisir l'outil » pour équilibrer les colonnes). `--site` n'a pas été lancé.

**Contrôles**

- `node tools/chapitres.js` : OK.
- `validate.py` : seuls restent les messages sur les fiches (registre non régénéré), tolérés.
- `check_js.py` : 0 bloc en erreur. `node --check chapitres/interactif/mvtsolide.js` : OK.
- Suite `site --chapitres=mvtsolide` : TOUT EST OK (15 contrôles).
- Suite `mobile --chapitres=mvtsolide` : TOUT EST OK (16 contrôles, aucun débordement horizontal à 390 px).
- Suite `interactions` non lancée (consigne) : ses contrôles génériques du simulateur (chaque bouton `data-msol-mode`, toile peinte, badge renseigné, au plus une mesure vide) ont été rejoués à part pour les 4 cas, sans erreur JS.
- `apercu-chapitre.js mvtsolide` : ✓ aucun problème, aucun avertissement. Au téléphone : ✓ aucun problème ; restent trois informations « formule qui défile » qui ne viennent pas de formules : les figures larges défilent (comportement voulu du site, `figure.schema.defile`) et leur marge de −16 px (figures pleine largeur au téléphone) élargit d'autant leur section. Au départ, il y en avait 13. Captures regardées (Cours, Méthodes, Simulateur, Exercices et 44 cartes).

**Points d'attention**

- Numéros d'exercices changés (08 → 11, 09 → 08, 10 → 09, 11 → 10) : aucun renvoi extérieur trouvé, mais une vidéo future devra suivre la nouvelle numérotation.
- Notations : le chapitre SI `dynsolide` écrit \(a\) pour la distance \(OG\) et \(M_\Delta\) pour le moment (ici \(d\) et \(\mathcal M_\Delta\)) ; ses renvois à « Mouvement d'un solide, §5 à §9 » restent justes. Harmoniser relève d'un autre chapitre.
- Le frottement fluide de translation reste noté \(\alpha\) (comme dans `mecpt` et `energie`), celui de rotation \(\lambda\) (§12).
