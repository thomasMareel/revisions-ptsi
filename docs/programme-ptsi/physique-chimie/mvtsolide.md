### Inventaire du programme : « Mouvement d'un solide » (mvtsolide)

Programme officiel PTSI 2021 de physique-chimie, thème 2 « Mouvements et interactions », second semestre,
partie 2.7 « Mouvement d'un solide » (`/home/user/pdf-pt/prog/ptsi.txt`, lignes 1382 à 1446), avec son
commentaire : des exemples de dynamique du solide (translation, rotation autour d'un axe fixe dans un
référentiel galiléen), sans l'étude générale du mouvement composé translation + rotation ni celle d'un axe
mobile ; la partie se termine par un système déformable, pour le rôle des forces intérieures dans le bilan
énergétique. Capacité expérimentale de la partie « Mécanique » de la formation expérimentale (lignes 391
à 395) : « Repérer la position d'un centre de masse et mesurer un moment d'inertie à partir d'une période ».

Régénération de la 1ʳᵉ année, lot PC-3, base `d6a8265`. État de départ : 10 § plus « Pour aller plus loin »,
10 méthodes, 12 exercices (dont un « Concours PT »), 32 cartes, simulateur `drawMsol` à 4 cas (pendule,
treuil, moteur, tabouret), schémas interactifs `msol-pendule` et `msol-amplitude`.

Chapitres voisins (renvois, pas de doublon) : `mcinc` (moment cinétique d'un point, d'un système, moment
d'une force, bras de levier), `mecpt` (principe fondamental, référentiels), `energie` (théorème de l'énergie
cinétique, énergie potentielle, équilibres et stabilité), `cine` (mouvement circulaire, coordonnées
cylindriques), `incertitudes` (incertitude composée, mesure de \(g\) au pendule), `dynsolide` (SI : principe
fondamental de la dynamique, mesure d'inertie et de centre de masse, §12).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| **Différencier un solide d'un système déformable** | §1, §10 | ✅ | Revu ; carte 15 réécrite (\(\mathcal P_{\text{int}}\), exemples de systèmes déformables). |
| **Reconnaître et décrire une translation rectiligne ou circulaire** ; dynamique d'un solide en translation (commentaire : exemples de dynamique) | §1 | 🔶 (cinématique seule : rien sur la dynamique d'un solide en translation) | Encadré « Dynamique d'un solide en translation » (\(\vec p=m\vec v(G)\), \(m\vec a(G)=\sum\vec F_{\text{ext}}\), \(E_c=\tfrac12mv(G)^2\)) ; exemple « balancelle à bras parallèles » (vitesse en bas, force dans chaque bras) ; EXO 01 : nouvelle Q3 (bielle d'accouplement, force exercée par le maneton, changement de sens au-delà de \(\sqrt{g/r}\)) ; Méthode 1 complétée ; carte 33. |
| **Rotation autour d'un axe fixe** : trajectoire d'un point, vitesse en fonction de la distance à l'axe et de la vitesse angulaire | §2 | ✅ | Démonstration repliable en coordonnées cylindriques ; figure du champ des vitesses d'un disque avec le graphe \(v=r\omega\) ; cartes 2, 43 (accélération \(r\dot\omega\), \(r\omega^2\)) et 44 (tr/min). |
| **Moment cinétique**, vitesse angulaire et **moment d'inertie fourni** | §3 | ✅ | Démonstration repliable de \(L_\Delta=J_\Delta\omega\) (renvoi `mcinc`) ; tableau des moments d'inertie conservé ; carte 1 réécrite. |
| **Relier qualitativement le moment d'inertie à la répartition des masses** | §3 | ✅ | Figure à l'échelle (anneau, disque, cylindre de même masse : rayon de giration et barres de \(J\)) ; additivité des moments d'inertie ; cartes 10 et 41. |
| **Définir un couple** | §4 | ✅ | Revu ; carte 32 (doublon de la carte 6) reformulée côté question : invariance du moment selon l'axe, exemples. |
| **Liaison pivot** : définir, justifier le moment qu'elle peut produire | §4 | ✅ | Revu (pivot parfait : moment nul, résultante non nulle ; pivot réel : couple de frottement). |
| **Théorème scalaire du moment cinétique** (solide, axe fixe, référentiel galiléen) | §5 | 🔶 (ni conséquences générales, ni équilibre, ni exemple à plusieurs corps sur un même axe) | Encadré « Deux conséquences » (rotation uniforme si \(\sum\mathcal M_\Delta=0\), équilibre) ; exemple « balançoire à bascule » (équilibre, puis mise en mouvement, additivité de \(J\)) ; formule mise en forme pour le téléphone ; cartes 4 et 40. |
| **Pendule pesant** : établir l'équation du mouvement | §6 | ✅ | Encadré « Équilibres ; oscillation ou révolution » (\(\theta=0\) stable, \(\theta=\pi\) instable, condition \(\Omega\gt2\omega_0\)) ; exemple de la tige complété ; cartes 11, 22, 37, 38. |
| **Établir une intégrale première du mouvement** | §6, §9 | ✅ | Revu ; carte 18 réécrite (origine de l'énergie potentielle). |
| **Étude énergétique** du pendule pesant, **diminution de l'énergie mécanique** | §9 | ✅ | Calculs refaits (programme Python du cours) : « 21 % après cinq périodes » corrigé en **20 %** ; mode « pendule » du simulateur refait (angle et énergies en fonction du temps, frottement au pivot \(\lambda\), facteur de qualité, énergie restante). |
| **Capacité numérique** : mettre en évidence le **non-isochronisme** | §7, EXO 11 | ✅ | Programme et tableau revérifiés (\(T/T_0\) jusqu'à 170°, formule de Borda) ; tableau transposé (lisible au téléphone) ; schéma interactif `msol-amplitude` conservé ; EXO « mesurer \(g\) » (★★★) placé en EXO 11. |
| **Énergie cinétique** d'un solide en rotation, moment d'inertie fourni | §8 | ✅ | Revu ; travail d'un couple constant \(W=\Gamma(\theta_2-\theta_1)\) ajouté (vérifié sur la meule du §5) ; cartes 8 et 39. |
| **Équivalence** théorème scalaire du moment cinétique / théorème de l'énergie cinétique | §8 | ✅ | Revu ; carte 25 conservée. |
| **Système déformable** : travail des forces intérieures, nullité pour un solide ; **bilan du tabouret d'inertie** | §10, EXO 09, EXO 10 | ✅ | Formule de \(\mathcal P_{\text{int}}\) mise sur deux lignes ; mode « tabouret » du simulateur aligné sur l'EXO 09 (\(J_0=2{,}0\ \text{kg·m}^2\), \(\omega(r)\) et \(E_c(r)\), travail intérieur) ; carte 16 réécrite. |
| **Capacité expérimentale** : repérer un **centre de masse**, mesurer un **moment d'inertie à partir d'une période** | §11 (nouveau), Méthode 6, EXO 03, EXO 07 | ❌ (seule allusion : la période du pendule pesant) | Nouveau **§11** : repérage de \(G\) par suspension ou sur une arête, figure (plaque suspendue, pendule de torsion), \(J=mgdT_0^2/(4\pi^2)\), pendule de torsion \(J=J_e(T/T_e)^2\), exemple chiffré de la raquette avec incertitudes et effet de l'amplitude, « erreur classique » ; Méthode 6 : étape « Réciproquement » ; EXO 03 : Q4 (pendule de torsion) ; EXO 07 : Q4 (mesure de \(J_A\) par la période) ; cartes 34, 35, 36. |
| Autonomie sur les deux mouvements (commentaire du programme) | §12 (nouveau), Méthodes | 🔶 (pas de vue d'ensemble) | Nouveau **§12 · Synthèse** : tableau translation / rotation (grandeurs, lois, énergie, puissance, rappel, frottement), unités, tableau « on cherche… / outil / à savoir », contrôles systématiques ; « Pièges classiques » (10 pièges) en fin de Méthodes ; carte 42. |
| Hors programme : théorème de Huygens, mouvement composé (roulement), axe mobile (gyroscope) | Pour aller plus loin, AU PROGRAMME | ✅ (bien signalé) | Laissé en fin de chapitre ; Huygens relié à la mesure du §11 (\(J_G=J-md^2\)) ; exclusions rappelées dans le bloc « AU PROGRAMME · PTSI ». |
