# Rapport — régénération 1A : mcinc (Moment cinétique), lot PC-3

Base : `d6a8265`. Inventaire : `docs/programme-ptsi/physique-chimie/mcinc.md` (partie 2.5 du programme PTSI,
thème 2, second semestre). `CHAPTERS` n'a pas été modifié (l'onglet `fiche` y figurait déjà).

**Ajouts au cours (§1 à §8 gardés, numéros et titres inchangés)**

- Bloc « AU PROGRAMME · PTSI » : TMC et conservation renvoient à §7, §8 et au nouveau §9 ; paragraphe « Commentaire du programme » (représentations concrètes, bras de levier aux §1 et §5, identification des conservations au §7 et dans le tableau du §9, simulateur à quatre situations).
- §1 : encadré « En coordonnées cartésiennes » (\(L_z=m\,(x\dot y-y\dot x)\), vérifié sur la figure du mouvement rectiligne) ; encadré « Ce que \(\vec L_O\) dit du mouvement » (\(\vec L_O=\vec 0\) : mouvement radial ; vitesse aréolaire \(\mathrm dA/\mathrm dt=\|\vec L_O\|/(2m)\) ; direction fixe : mouvement plan, renvoi à `chcentral`).
- §5 : encadré « Force quelconque » (\(\vec F=\vec F_\parallel+\vec F_\perp\)) ; exemple « deux brins sur une poulie » (signe de chaque moment, \(-5{,}0+3{,}0=-2{,}0\ \text{N·m}\)).
- §6 : forme du théorème en cylindriques, \(\frac{\mathrm d}{\mathrm dt}(mr^2\dot\theta)=\sum rF_\theta\), et son équivalence avec la projection du principe fondamental sur \(\vec e_\theta\).
- **§9 · Synthèse : reconnaître une conservation** (nouveau, accent du programme) : démarche en trois questions ; tableau de dix situations du chapitre (\(\vec L_O\), \(L_z\) seul, \(L_\Delta\) du système, aucune) ; exemple chiffré « palet freiné par la table » (\(\mathcal M_z=-fr\), arrêt en 2,0 s après 0,64 tour) ; « Erreur classique » : une conservation ne se déduit pas de l'autre.
- Méthodes : étape « force inclinée sur l'axe » dans la Méthode 5 ; nouvelle **Méthode 10** « Écrire l'équilibre d'un objet mobile autour d'un axe fixe » (exemple de la brouette, 200 N) ; section finale « Pièges classiques » (10 pièges).
- Nouvel **EXO 11** ★★☆ « Une bascule : bras de levier et moments algébriques » (moments \(\pm mgr\cos\theta\), équilibre, démarrage \(\ddot\theta\approx-0{,}29\ \text{rad·s}^{-2}\), sac d'équilibrage, vitesse par l'énergie et contrôle par le travail des poids), placé avant le Concours.
- Mise en page pour le téléphone : une trentaine de formules coupées (`aligned`, phrases scindées), deux figures redessinées plus étroites, tableau du §9 passé à deux colonnes. Il ne reste **aucune formule qui défile** au téléphone (Cours, Méthodes, Exercices à 0).
- Tous les calculs numériques du cours, des méthodes et des exercices ont été refaits (dont EXO 10 et Concours : \(E=1{,}3772\) J, \(r_{\min}=0{,}2023\) m, \(r_0=0{,}279\) m) ; ils sont justes.

**Erreurs et défauts corrigés**

- §1, figure du mouvement rectiligne : \(\vec L_O\) était dessiné **vers le lecteur** (⊙) alors que le point, qui passe au-dessus de \(O\) vers la droite, tourne dans le sens horaire : \(L_z=-mvd\), vers l'arrière (⊗). Figure et légende corrigées ; « \(L_O=mvd\) » devient « \(\vec L_O\) de norme \(mvd\) ».
- Hors programme, gyroscope : \(\Omega_p=\Gamma/L\) n'est vrai que pour un axe horizontal. Avec l'axe incliné de \(\beta\) : \(\Gamma=mga\sin\beta\), \(\Omega_pL\sin\beta=mga\sin\beta\), d'où \(\Omega_p=mga/(J\omega)\). Carte 18 corrigée de même.
- Exemple de la brouette (nouvelle méthode, relu) : les mains sont du même côté que la charge, plus loin de l'axe.
- Cartes (13 corrigées sur place, ordre inchangé) :
  - carte 3 : il manquait « \(O\) fixe d'un référentiel galiléen » ; carte 22 : l'énergie n'est conservée dans un champ central que si la force est conservative ;
  - cartes 1 et 4 précisées (point fixe, \(\overrightarrow{OM}\perp\vec L_O\)) ; cartes 5 à 9 : « en PTSI, le moment d'inertie d'un solide est toujours fourni par l'énoncé » ;
  - carte 20 : la question « pendule pesant » devient « Période des petites oscillations d'un pendule pesant » (réponse inchangée) ;
  - carte 31 : \(d\) écrit en formule ; carte 35 : formule coupée (débordait au téléphone).
- Simulateur (ancien) : le mode « mouvement rectiligne » affichait \(\dot\theta=vb/r^2\) **positif** alors que le point tournait dans le sens horaire ; libellé « \(m\,r\,v\) » au lieu de \(m\,r\,v_\theta\) ; énergie cinétique de départ du palet sans la vitesse radiale ; textes qui débordaient au téléphone.

**Nombres avant → après**

| Élément | Avant | Après | Détail |
|---|---|---|---|
| Sections du cours | 8 § + hors programme | 9 § + hors programme | §9 Synthèse ; encadrés nouveaux aux §1, §5, §6 |
| Figures | 5 | 5 | figure du §1 refaite (erreur de sens), figure du poteau (§7) recomposée |
| Formules nommées (`data-nom`) | 7 | 10 | \(L_z\) cartésien, vitesse aréolaire, TMC en cylindriques |
| Méthodes | 9 | 10 | Méthode 10 + « Pièges classiques » |
| Exercices | 11 | 12 | EXO 11 (bascule) ; exercices 03, 06, 07, 10 et Concours remis en forme |
| Cartes | 40 | 45 | 5 ajoutées en fin de paquet (41 à 45), 13 corrigées sur place |

Conservation de la progression : `node tools/regen/migration.js base.html index.html mcin` donne « 40 → 45 ; états conservés 40/40 ». Aucune carte n'a ses deux champs retouchés.

**Simulateur `drawMcin`** (`chapitres/interactif/mcinc.js`, balisage `mcin-simu`)

- Réécrit avec une convention unique, rappelée sur la toile : axe \(Oz\) vers le lecteur, sens + antihoraire, \(L_z=m(x\dot y-y\dot x)\), moments signés ; bras de levier tracé en vert dans tous les cas ; arc fléché du sens de rotation et symbole ⊙/⊗ de \(\vec L_O\).
- Les 3 cas existants, revus : **mouvement rectiligne** (ordonnée \(b\) signée de −1 à 1 m : \(L_z=-mvb\) change de signe avec \(b\) ; graphes \(\mathrm d\theta/\mathrm dt\) variable et \(L_z\) constant ; aires balayées) ; **palet tiré par un fil** (tension tracée, \(T=mC^2/r^3\), travail de la main) ; **fil qui s'enroule** (bras de levier \(OA=R\), moment \(-RT\), \(L_z\) qui décroît, \(E_c\) constante).
- **Nouveau 4ᵉ cas : « Pendule simple »** (bouton `data-mcin-mode="pendule"`, réglages `mcin-th` amplitude 5 à 170°, `mcin-l` longueur 0,3 à 2 m, `label for` posés). Intégration RK4 (période exacte, comparée à \(T_0\)) ; poids, tension, vitesse, bras de levier \(\ell|\sin\theta|\) ; graphes \(L_z(t)\) avec la tangente de pente \(\mathcal M_z\) (théorème en direct) et \(\mathcal M_z(t)\).
- Chaque cas peint la toile, remplit le badge et les 5 mesures, et pose `drawMcin.etat`. Texte du badge dans un `<span>` (sur deux lignes, les indices `<sub>` cassaient le badge `inline-flex`). Captures sur ordinateur, téléphone et thème sombre regardées ; aucune erreur JS. Hauteur de toile inchangée (480 px).

**Fiche** : `fiches/src/mcinc.html`, `data-annee="1"`, **2 pages**.
- Bandeau « Par rapport à un point fixe, par rapport à un axe orienté » : trois formules et tableau point / axe (moment cinétique, moment d'une force, théorème, condition de conservation, bras de levier).
- Sections §1 à §9, puis « Pièges classiques ».
- `node tools/fiches.js mcinc --apercu` donne ✓ ; les deux pages ont été regardées. `--site` n'a pas été lancé.

**Contrôles**

- `node tools/chapitres.js` : OK.
- `validate.py` : seuls restent les messages sur les fiches (registre non régénéré), tolérés.
- `check_js.py` : 0 bloc en erreur. `node --check chapitres/interactif/mcinc.js` : OK.
- Suite `site --chapitres=mcinc` : TOUT EST OK (15 contrôles).
- Suite `mobile --chapitres=mcinc` : TOUT EST OK (16 contrôles).
- `apercu-chapitre.js mcinc` sur ordinateur et au téléphone : ✓ aucun problème, aucune information « formule qui défile ». Captures regardées (Cours, Méthodes, Simulateur, Exercices, cartes).

**Points d'attention**

- `docs/programme-ptsi/physique-chimie/README.md` ne liste pas encore `mcinc.md` (fichier hors de mon périmètre) : à ajouter à l'intégration du lot.
- Le simulateur a maintenant 4 cas ; les libellés de ses mesures écrivent \(\mathrm d\theta/\mathrm dt\) (le point suscrit θ̇ s'affichait décalé sur la toile et dans les tuiles).
- Le défaut du badge sur deux lignes (`inline-flex` + `<sub>`) touche potentiellement d'autres simulateurs à badge long avec indices ; corrigé ici côté `mcinc.js` seulement, une règle de la région SIMU le corrigerait partout.
