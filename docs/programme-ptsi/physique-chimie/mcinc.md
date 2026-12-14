### Inventaire du programme : « Moment cinétique » (mcinc)

Programme officiel PTSI 2021 de physique-chimie, thème 2 « Mouvements et interactions », second semestre,
partie 2.5 « Moment cinétique » (`/home/user/pdf-pt/prog/ptsi.txt`, lignes 1306 à 1324), avec son commentaire :
donner aux étudiants des **représentations concrètes** des grandeurs vectorielles et scalaires (d'où le
**bras de levier**), et mettre l'accent sur l'**identification des situations où le moment cinétique est
conservé**.

Régénération de la 1ʳᵉ année, lot PC-3, base `d6a8265`. État de départ : 8 § plus « Pour aller plus loin »,
9 méthodes, 11 exercices (dont un « Concours PT »), 40 cartes, simulateur `drawMcin` à 3 cas, schémas
interactifs `mcin-moment`, `mcin-levier`, `mcin-palet`.

Chapitres voisins (renvois, pas de doublon) : `cinept` (coordonnées polaires et cylindriques), `mecpt`
(principe fondamental, pendule simple par projection sur \(\vec e_\theta\), §11), `energie` (travail, énergie
cinétique), `oscill` (petites oscillations du pendule), `chcentral` (mouvement plan, loi des aires,
Kepler : §1-2), `mvtsolide` (moment d'inertie §3, couple §4, système déformable §10).

Légende : ✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté comme exigible.

| Capacité exigible (texte du programme, abrégé) | § du cours | État avant | Ce qui a été fait |
|---|---|---|---|
| Moment cinétique d'un point par rapport à un point : **relier la direction et le sens** du vecteur aux caractéristiques du mouvement | §1 | 🔶 (figure du mouvement rectiligne **fausse** : \(\vec L_O\) dessiné vers le lecteur alors que le point tourne dans le sens horaire ; aucun lien entre \(\vec L_O\) et la forme du mouvement) | Figure refaite (⊗, « vers l'arrière de la page », légende corrigée) ; encadré « En coordonnées cartésiennes » (\(L_z=m\,(x\dot y-y\dot x)\), vérifié sur la figure : \(L_z=-mvd\)) ; encadré « Ce que \(\vec L_O\) dit du mouvement » (\(\vec L_O=\vec 0\) : mouvement radial ; norme et vitesse aréolaire ; direction fixe : mouvement plan) ; cartes 1 et 43. |
| Moment cinétique par rapport à un **axe orienté** ; **caractère algébrique** du moment cinétique scalaire | §2, §3 | ✅ | Formules longues coupées ; exemples revérifiés (rond-point, haltère, palets contrarotatifs) ; simulateur : \(L_z\) signé dans les quatre cas (badge « sens horaire, \(L_z\lt0\) »). |
| Moment cinétique d'un **système discret** de points par rapport à un axe orienté | §3 | ✅ | Somme des moments cinétiques mise sur deux lignes ; cartes 5 à 9 (moments d'inertie) précisées : « en PTSI, le moment d'inertie d'un solide est toujours fourni par l'énoncé ». |
| Moment d'une force par rapport à un point | §4 | ✅ | Exemple du pendule gardé (moment \(-mg\ell\sin\theta\,\vec e_z\)) ; carte 41 (définition, norme \(Fd\), cas où il est nul). |
| Moment par rapport à un axe orienté **avec le bras de levier** (représentations concrètes) | §5 | 🔶 (force supposée toujours perpendiculaire à l'axe ; aucun exemple où deux moments de signes opposés se combinent) | Encadré « Force quelconque » (\(\vec F=\vec F_\parallel+\vec F_\perp\), seule \(\vec F_\perp\) compte) ; exemple « deux brins sur une poulie » (moments \(-5{,}0\) et \(+3{,}0\ \text{N·m}\), signe de chaque moment) ; Méthode 5 : étape « force inclinée sur l'axe » ; nouvelle **Méthode 10** (équilibre autour d'un axe fixe, exemple de la brouette) ; nouvel **EXO 11** « Une bascule » (moments algébriques, équilibre, démarrage, énergie) ; cartes 44 et 45 ; simulateur : bras de levier tracé en vert dans les quatre cas. |
| **Théorème du moment cinétique** en un point fixe dans un référentiel galiléen | §6 | ✅ | Forme en cylindriques ajoutée (\(\frac{\mathrm d}{\mathrm dt}(mr^2\dot\theta)=\sum rF_\theta\), équivalente à la projection du principe fondamental sur \(\vec e_\theta\)) ; démonstrations mises en forme ; carte 42 ; nouveau cas « Pendule simple » du simulateur (\(L_z(t)\) avec sa tangente de pente \(\mathcal M_z\), moment du poids et bras de levier en direct). |
| **Identifier les cas de conservation** du moment cinétique (accent du programme) | §7, §9 (nouveau) | 🔶 (cas listés au §7, mais pas de vue d'ensemble ni de démarche ; carte 3 sans « point fixe, référentiel galiléen » ; carte 22 : énergie présentée comme toujours conservée dans un champ central) | Nouveau **§9 · Synthèse : reconnaître une conservation** : démarche en trois questions, tableau de dix situations du chapitre (conservé : \(\vec L_O\), \(L_z\) seul, \(L_\Delta\) du système, aucun), exemple chiffré « palet freiné par la table » (\(L_z\) décroît linéairement), « Erreur classique » (une conservation ne se déduit pas de l'autre) ; « Pièges classiques » (10 pièges) en fin de Méthodes ; cartes 3 et 22 corrigées. |
| Hors programme : gyroscope, théorème en un point mobile, solide quelconque | Pour aller plus loin | ⚠️ (vitesse de précession \(\Omega_p=\Gamma/L\), **fausse** pour un axe incliné) | Corrigé : \(\Gamma=mga\sin\beta\), \(\Omega_pL\sin\beta=mga\sin\beta\), d'où \(\Omega_p=mga/(J\omega)\), indépendante de l'inclinaison ; carte 18 corrigée de même ; bloc AU PROGRAMME : commentaire du programme cité, renvois aux §. |
