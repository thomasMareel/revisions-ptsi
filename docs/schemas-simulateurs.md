# Schémas interactifs et simulateurs de physique-chimie

Chantier demandé le 2026-11-29 : des schémas 2D ou 3D clairs et interactifs dans les cours, quand ils
apportent quelque chose, et pour chaque chapitre de physique-chimie à part visuelle un simulateur complet
(plusieurs situations types du cours, toutes les grandeurs réglables). Décisions de l'utilisateur :
chimie comprise ; **2ᵉ année d'abord** ; un **pilote** de deux chapitres de 2ᵉ année, à valider avant
de généraliser.

## État des lieux (2026-11-29)

- 56 chapitres en physique-chimie ; aucun schéma interactif dans les cours (≈ 300 figures SVG fixes).
- 14 simulateurs : complets pour `emag`, `magnetostat` (6 cas en 3D) et `filtres` (5 cas) ; minces
  ailleurs (`optique` 2 cas, `chcentral` et `optiqued` sans cas, `oxred` sans réglage, `ondes`,
  `oscill`, `thermo2`, `machines`, `rlc`, `estat`, `lorentz` : 0 à 3 cas).

## Principes

- **Deux niveaux.** Schéma du cours : une idée, 1 à 3 réglages, à côté du paragraphe (SVG, 2D ou 3D
  qu'on fait tourner). Simulateur (onglet Simulateur) : plusieurs cas de cours, toutes les grandeurs
  réglables, mesures comparées aux formules du cours (toile, comme les simulateurs existants).
- **Chargé à la demande.** Le code d'un chapitre (`chapitres/interactif/<id>.js`, schémas du cours et
  simulateur) n'est lu qu'à l'approche d'un schéma ou à l'ouverture de l'onglet Simulateur ; socle commun
  `chapitres/interactif/commun.js` (moteur 3D, réglages, animation, couleur d'une longueur d'onde). Rien
  de plus dans `index.html` au démarrage, sauf le balisage des onglets Simulateur. Hors ligne : même cache
  que les chapitres (`ptsi-chapitres`, adresses à empreinte du manifeste, `__CHAPITRES.i`).
- **Rien ne casse.** Une figure fixe existante reste dans la page comme version de repli (avant le
  chargement, ou s'il échoue) ; l'impression compose d'abord tous les schémas du panneau ; numérotation
  des § inchangée (les vidéos y renvoient).
- **Règles du site.** Couleurs du thème (la couleur d'une lumière monochromatique est calculée à partir
  de λ : donnée physique, pas un style) ; notations du cours ; nombres par `__nb` ; libellés ≥ 12 px,
  cibles de 44 px au doigt ; animation seulement quand le schéma est à l'écran, jamais lancée d'office si
  l'appareil demande moins d'animations ; physique exacte (formules du cours ou intégration numérique),
  rédaction originale, hors-programme signalé.
- **Tests.** Chaque schéma et chaque simulateur : chargé sans erreur, réagit à ses réglages, dessiné en
  clair et en sombre, au téléphone, aucune requête externe, impression.

## Lots (dans l'ordre de réalisation)

**Pilote (à valider) :** `oemvide` (3D : onde plane E, B, k ; loi de Malus ; profil qui se translate ;
simulateur OPPM, polarisation, Malus, deux ondes opposées) et `dispinterf` (2D : différence de marche
des trous d'Young, franges, anneaux de la lame d'air, coin d'air ; simulateur Young, lumière blanche,
doublet, lame d'air, coin d'air).

**2ᵉ année**

1. Électromagnétisme : `estat2a` (surfaces de Gauss en 3D ; E(r), V(r) des distributions symétriques),
   `oemcond` (effet de peau ; réflexion sur un conducteur, plasma), `magnetostat` (contour d'Ampère en 3D,
   schéma seulement), `maxwell` (schéma seulement).
2. Ondes et signaux : `interf` (cohérence, contraste), `ali` (inverseur, non inverseur, comparateur,
   hystérésis), `oscelec` (pont de Wien, astable), `signum` (échantillonnage, repliement, quantification,
   filtre numérique).
3. Fluides et thermodynamique : `fluidstat` (Archimède, flottaison), `ecoulement` (écoulements types,
   lignes de courant), `ecoulreel` (Poiseuille, Reynolds, pertes de charge), `diffth` (T(x, t), mur
   composite), `thermoouv` (cycle frigorifique en (P, h)), `thermodiff` (schéma seulement).
4. Chimie : `electrochimie` (courbes courant-potentiel, électrolyse, corrosion), `thermochimie`
   (schéma seulement).

**1ʳᵉ année**

5. Mécanique : `cinept`, `mecpt`, `energie`, `oscill` (à compléter), `chcentral` (à compléter).
6. Rotation, Lorentz, induction : `mcinc`, `mvtsolide`, `lorentz` (à compléter), `induction`.
7. Électrocinétique et signaux : `premierordre`, `rlc` (à compléter), `filtres` (à compléter), `signaux`.
8. Optique et ondes : `optgeo`, `optique` (à compléter), `optiqued` (à compléter), `ondes` (à compléter).
9. Thermodynamique : `thermo1`, `thermo2` (à compléter), `changement`, `machines` (à compléter), `thermo3`.
10. Chimie : `molecules`, `cristallin`, `atome` (schéma), `acidobase`, `cinetique`, `oxred` (à
    compléter), `eph`, `precipitation`, `equilchim` (schéma).
11. Référence : `incertitudes` (propagation, régression).

Sans simulateur (peu visuels ou très courts) : `constantes`, `regimecontinu`, `fluides`, `fluiddyn` ; au
plus un schéma interactif. `emag` : schémas seulement (simulateur déjà complet).

## Suivi

- 2026-11-29 : plan ; pilote réalisé, **à valider par l'utilisateur** avant de lancer les lots.
  - Socle : chargement à la demande (`chapitres/interactif/`, manifeste `__CHAPITRES.i`, amorces des
    `drawFn`, montage des schémas à l'approche, impression, repli hors ligne), moteur 3D commun (SVG et
    toile), gabarit étroit des schémas au téléphone, animation économe, couleurs de la lumière.
  - `oemvide` : schémas « profil qui se translate » (§2), « onde plane progressive en 3D » (§3, plan
    d'onde mobile, trièdre (u, E, B), direction de E et sens réglables), « loi de Malus en 3D » (§6) ;
    simulateur 3D à 4 cas (onde plane avec domaine du spectre, polarisation, Malus avec analyseur et
    lumière naturelle, deux ondes opposées : nœuds, enveloppes, flux moyen).
  - `dispinterf` : schémas « trous d'Young » (§2, δ au pied de la perpendiculaire, ordre, franges),
    « anneaux de la lame d'air » (§5, translation animée), « coin d'air » (§6, lumière blanche),
    « doublet » (§7, contraste et anticoïncidences) ; simulateur à 5 cas (Young avec source décalée et
    fente élargie, lumière blanche, doublet, lame d'air, coin d'air).
  - Tests : étape dédiée de la suite `interactions`, suites `site` et `pwa` adaptées.
- 2026-11-29 : pilote validé par l'utilisateur (« continue comme ça sur tous les chapitres », et revoir les
  simulateurs d'électromagnétisme existants). Ordre : électromagnétisme (2ᵉ année et simulateurs de
  1ʳᵉ année revus), puis les autres lots de 2ᵉ année, puis la 1ʳᵉ année.
- Lot EM-1 (électrostatique) :
  - socle : isolignes (carrés marchants, sur toile ou en chemin SVG), lignes de champ (Runge-Kutta 4),
    carte d'une grandeur signée aux couleurs du thème, équation de Laplace par surrelaxation, pas « rond » ;
  - `estat` : simulateur refait dans `chapitres/interactif/estat.js` (ancien code et couleurs en dur
    retirés d'`index.html`) : 5 cas (charge seule, dipôle, deux charges +, trois charges, condensateur
    plan par Laplace avec effets de bord), charges en nC déplaçables, sonde M (E, V, contributions),
    carte, lignes, équipotentielles ; schéma « superposition au point M » (§2) ;
  - `estat2a` : simulateur nouveau, 4 cas (théorème de Gauss avec flux calculé sur la sphère, boule,
    cylindre, plan et condensateur en 3D avec E et V) ; schémas « lignes et équipotentielles » (§4),
    « sphère de Gauss » (§5, 3D), « cylindre de Gauss » (§6, 3D) ;
  - test : l'étape « schémas interactifs » de la suite `interactions` parcourt désormais tous les
    chapitres du manifeste (`__CHAPITRES.i`).
- Lots EM-2 à EM-4 (magnétostatique, ondes dans les conducteurs et Maxwell, Lorentz et induction) :
  - socle : **modules partagés** (nom à trait d'union, ex. `champ-b.js`) déclarés par la ligne
    « dépend : … » de l'en-tête d'un fichier de chapitre, recopiée par `tools/chapitres.js` dans
    `__CHAPITRES.d` et chargée avant lui ; `validate.py` refuse un module dont rien ne dépend ou une
    dépendance introuvable ;
  - `champ-b.js` : le simulateur « Cartes de champ magnétique en 3D » d'`index.html` (emag et
    magnetostat), déplacé tel quel (calculs inchangés), avec des cas propres à un chapitre (`persos`),
    une phrase de badge par cas et les mesures vides masquées ;
  - `emag` : cas « Moment dans un champ » (aiguille aimantée : couple, Eₚ = −𝓜B cos θ, oscillations
    par Runge-Kutta, amortissement, équilibres stable et instable) ; schémas « force de Laplace sur une
    barre » (§8, 3D) et « couple sur un cadre » (§10, 3D, la figure fixe en repli) ;
  - `magnetostat` : cas « Théorème d'Ampère » (trois fils déplaçables, contour réglable et déformable,
    circulation calculée et comparée à μ₀ I_enlacé) ; schémas « contour d'Ampère autour d'un fil » (§4,
    3D) et « solénoïde et contour ABCD » (§6, la figure fixe en repli) ;
  - `oemcond` : simulateur nouveau (effet de peau avec δ(f) pour cinq matériaux et la limite σ ≫ ε₀ω,
    réflexion sur un métal avec énergie et vecteur de Poynting, cavité et spectre des modes, plasma
    hors programme avec coefficients de Fresnel et relation de dispersion) ; schémas « effet de peau »
    (§4), « onde stationnaire » (§6), « modes d'une cavité » (§7), figures fixes en repli ;
  - `maxwell` : schéma « courant de déplacement dans un condensateur » (§10, 3D : disque traversé par le
    fil, « sac » entre les armatures, disque entre les armatures) ;
  - `lorentz` : simulateur refait sur toile, animé (champ B seul avec trois vitesses, déviation entre
    deux plaques et écran, spectromètre de masse, cyclotron, et hors programme champs croisés et hélice
    en 3D), à la place de l'ancien SVG et de son script dans `index.html` ; schéma « F = q v ∧ B » (§1,
    3D) ; le test de physique (rayon ∝ v₀/B, sens selon la charge, déviation, filtre E/B, hélice) lit
    l'état calculé (`lorDraw.etat`) et vérifie en plus le cyclotron de l'exemple du cours ;
  - `induction` : simulateur nouveau (rails de Laplace : freinage, générateur, moteur ; alternateur en
    3D ; loi de Lenz avec un aimant qui va et vient ; auto-induction ; transformateur) ; schémas « loi
    de Lenz » (§3) et « spire tournante » (§9, 3D) ;
  - test : aucun libellé d'un schéma coupé par le bord de sa vue (téléphone) ; les simulateurs du champ
    magnétique (`data-b3-mode`) sont parcourus comme les autres.
- Lot « ondes et signaux » (2ᵉ année) :
  - `interf` : simulateur nouveau (deux ondes et contraste, cohérence temporelle avec spectre,
    interférogramme et franges vues de près à δ = 0, Lc/2, Lc, cohérence spatiale avec fente source
    devant des trous d'Young, N ondes) ; schémas « construction de Fresnel » (§8) et « N ondes » (§9,
    figure fixe en repli) ;
  - `ali` : simulateur nouveau (ALI réel : modèle du premier ordre intégré pas à pas de façon exacte,
    saturation, vitesse de balayage ; non inverseur, inverseur, Bode en boucle fermée, comparateurs simple
    et à hystérésis avec un signal bruité, intégrateur et dérive due à la tension de décalage) ; schéma
    « comparateurs à hystérésis » (§9, inverseur et non inverseur, figure fixe en repli) ;
  - `oscelec` : simulateur nouveau (pont de Wien : démarrage sur le bruit, saturation, portrait de phase,
    harmoniques ; multivibrateur astable ; générateur triangle et créneau, avec leurs spectres) ; schéma
    « démarrage ou extinction selon le signe de σ » (§2) ;
  - `signum` : simulateur nouveau (échantillonnage et fréquence apparente, spectre répété, quantification
    et rapport signal sur bruit, moyenne glissante) ; schéma « repliement » (§5) ;
  - badges : jamais d'indice ni d'exposant écrit avec « _ » ou « ^ » (le badge est une ligne flexible,
    un indice y deviendrait un bloc séparé) ; dans les dessins sur toile, indices en texte simple.
- Lot « fluides et thermodynamique » (2ᵉ année) :
  - `diffth` : simulateur nouveau (échelon de température et fonction erreur, onde thermique d'un jour
    ou d'un an, paroi composite et résistances, schéma numérique explicite comparé à la solution exacte,
    instable pour r > 1/2) ; schémas « échelon de température » (§5) et « paroi composite » (§8), figures
    fixes en repli ;
  - `ecoulreel` : simulateur nouveau (Poiseuille, laminaire ou turbulent selon Re, ligne de charge d'une
    installation de pompage avec diagramme de Moody, Venturi) ; schéma « profil de vitesse selon Re » (§3) ;
  - `fluidstat` : simulateur nouveau (flottaison d'un cube et oscillations, atmosphère isotherme, barrage) ;
    schéma « flottaison » (§6) ;
  - `ecoulement` : simulateur nouveau (sept écoulements plans, lignes de courant exactes, particules,
    divergence et rotationnel en une sonde déplaçable) ; schéma « lignes de courant et trajectoires en
    régime instationnaire » (§3) ;
  - `thermoouv` : simulateur nouveau, pour l'air gaz parfait (compresseur et rendement isentropique,
    compression étagée, turbine à gaz), diagramme (T, s) ; schéma « compression adiabatique » (§7) ;
  - `thermodiff` : schéma « titre et règle des moments » (§6) dans le diagramme (T, s) de l'eau, données
    des tables de saturation.
