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
- Lot « chimie » (2ᵉ année) :
  - `electrochimie` : simulateur nouveau (un couple rapide ou lent, Butler-Volmer avec paliers de
    diffusion ; vagues successives et domaine d'inertie de l'eau ; électrolyse et point de fonctionnement ;
    corrosion et potentiel mixte) ; schéma « système rapide, système lent » (§2), figure fixe en repli ;
  - `thermochimie` : schéma « G(ξ), minimum à l'équilibre, pente ΔrG » (§7).
- Lot « mécanique » (1ʳᵉ année), v143 :
  - `cinept` : simulateur nouveau (coordonnées polaires et base mobile, accélération constante, repère de
    Frenet et cercle osculateur, roue qui roule) ; schémas « base polaire » (§3) et « Frenet » (§8) ;
  - `mecpt` : simulateur nouveau (chute avec frottement linéaire ou quadratique, tir dans l'air, méthode
    d'Euler et stabilité, pendule de grande amplitude et tension du fil) ; schémas « plan incliné » (§6)
    et « vitesse limite » (§9, en unités réelles) ;
  - `energie` : simulateur nouveau (bille sur quatre profils d'énergie potentielle avec portrait de phase,
    frottement, approximation harmonique) ; schémas « zones accessibles » (§6), « ressort transverse »
    (§7), « portrait de phase du pendule » (§9) ;
  - `oscill` : simulateur refait à la demande (régime libre, échelon et temps de réponse, régime forcé,
    courbes de résonance), ancien code d'`index.html` retiré ; schémas « trois régimes » (§6) et
    « résonance en élongation » (§10) ;
  - `chcentral` : simulateur refait à la demande (lancement et nature de la conique, énergie potentielle
    effective synchronisée, transfert entre orbites et autres lois de force pour aller plus loin), ancien
    module d'`index.html` retiré ; schémas « loi des aires » (§2) et « énergie potentielle effective »
    (§4-5).
- Lot « rotation » (1ʳᵉ année), v143 :
  - `mcinc` : simulateur nouveau (mouvement rectiligne et loi des aires, palet tiré par un fil, fil qui
    s'enroule autour d'un poteau : L diminue, Ec se conserve) ; schémas « L = OM ∧ mv » en 3D (§1),
    « bras de levier » (§5), « palet » (§7) ;
  - `mvtsolide` : simulateur nouveau (pendule pesant et énergies, treuil, démarrage d'un moteur, tabouret
    d'inertie) ; schémas « pendule pesant, période selon l'axe » (§6) et « non-isochronisme » (§7).
- Régénération de la 1ʳᵉ année, lot PC-3 (v159) : cas ajoutés « Pointage vidéo » (`cinept`), « Filtres à café »
  (`mecpt`, simulateur réécrit), « Équilibres et force » (`energie`, avec le schéma `eme-lecture` du §12),
  « Énergie » (`oscill`), « Pendule simple » (`mcinc`, simulateur réécrit), « Satellites terrestres » (`chcentral`) ;
  `mvtsolide` refait (scène et deux graphes). Détail : `docs/historique-contenu.md` › « Lot PC-3 ».
- Régénération de la 1ʳᵉ année, lot PC-4 (v160) : cas ajoutés « Échelle mésoscopique » (`thermo1`, équation d'état
  du diazote ajustée sur les données de référence pour l'écart au gaz parfait), transformation « brutale, calorifugée »
  et découpage en tranches (`thermo2`), « isotherme brutale » et bilans d'entropie en barres (`thermo3`), cas ouverts
  sur les exemples du cours (`machines`), table de saturation jusqu'au point critique, pression réglable et glaçon
  à température réglable (`changement`) ; schémas `flu-flottaison` (`fluides`) et `fd-vidange` (`fluiddyn`, lecture
  de la vidange) refaits. Détail : `docs/historique-contenu.md` › « Lot PC-4 ».
- Régénération de la 1ʳᵉ année, lot PC-5 (v161) : simulateur nouveau `drawEq` (`equilchim`, quatre cas résolus par
  dichotomie sur ξ : gaz à l'eau, N₂O₄ et gaz inerte à pression fixée ou en récipient rigide, rupture d'équilibre du
  calcaire, dichotomie pas à pas) ; cas ajoutés « Sites (CFC) » (`cristallin`, rayons déduits du contact),
  « Conductimétrie » (`acidobase`), « Séparation par le pH » (`precipitation`, mode « critère » refait), modes
  « eau », « fer et dioxygène », « dichlore » (`eph`, simulateur réécrit) ; « Méthode intégrale » refaite (`cinetique`,
  mesures bruitées, écarts normalisés) ; `drawOxred` revu (chevauchements au téléphone). Schémas : `atm-case`
  nouveau (`atome`, 34 éléments) ; `mol-geometrie`, `mol-dipole`, `eph-fer`, `eph-eau` refaits. Détail :
  `docs/historique-contenu.md` › « Lot PC-5 ».
- Régénération de la 1ʳᵉ année, lot MA-1 (v162) : simulateurs nouveaux `drawFonc` (`fonctions`, quatre cas :
  transformations du graphe, réciproque, croissances comparées, Arcsin/Arccos/Arctan sur le cercle) et `drawCd`
  (`contderiv`, trois cas : valeurs intermédiaires et dichotomie, Rolle et accroissements finis, dérivabilité en un
  point avec taux d'accroissement et loupe) ; `drawCplx` (`complexes`, cinq cas : opérations, racines,
  transformations, quotient, sommes) et `drawSuite` (`suites`, quatre vues : escalier et escargot, limite et rang,
  suites adjacentes, vitesse de convergence ; suite logistique hors programme retirée) réécrits dans
  `chapitres/interactif/` et retirés d'`index.html`. Schémas nouveaux : `log-images`, `log-sagittal` (`logique`),
  `calc-double`, `calc-euclide` (`calculs`), `pol-division`, `pol-multiplicite` (`polynomes`), `mat-pivot`,
  `mat-droites`, `mat-plans` (`matrices`). Détail : `docs/historique-contenu.md` › « Lot MA-1 ».
- Régénération de la 1ʳᵉ année, lot MA-2 (v163) : simulateurs nouveaux `drawDl` (`dl`, quatre cas : polynômes
  de Taylor, tangente et position, extremum, asymptote), `drawEdo` (`edo`, quatre cas : ordre 1 et problème de Cauchy,
  trois régimes, second membre, méthode d'Euler) et `drawFdv` (`fdv`, chapitre nouveau, trois cas : coupes en 3D et
  dérivées partielles, plan tangent et erreur relative, dérivée selon un vecteur) ; `drawInt` (`integrales`, quatre
  cas : escaliers et aire, rectangles et trapèzes, intégrale et primitive, Taylor-Lagrange) et `drawSer` (`series`,
  quatre vues : sommes partielles, rectangles, comparaison, précision) refaits dans `chapitres/interactif/` et
  retirés d'`index.html`. Schémas nouveaux : `asy-rapport`, `asy-echelles` (`asympt`), `prim-aire` (`primitives`),
  `fdv-surface`, `fdv-coupes`, `fdv-direction`, `fdv-critiques` (`fdv`). Détail : `docs/historique-contenu.md` ›
  « Lot MA-2 ».
- Lot « électrocinétique et signaux » (1ʳᵉ année), v143 :
  - `premierordre` : simulateur nouveau (RC, bobine et surtension, créneau, deux mailles) ; schémas
    « charge, tangente, 5τ » (§3) et « bilan d'énergie de la charge » (§8) ;
  - `signaux` : simulateur nouveau (synthèse de Fourier, moyenne et valeur efficace, système non
    linéaire) ; schémas « déphasage » et « mode XY » (§2) ;
  - `rlc`, `filtres` : schémas seulement (résonance en intensité, énergie en régime libre ; Fresnel,
    carré filtré), simulateurs d'`index.html` gardés (le cours cite leurs réglages).
- Lot « optique et ondes » (1ʳᵉ année), v143 :
  - `optgeo` : simulateur nouveau (dioptre plan, profondeur apparente, miroir plan, fibre) ; schémas
    « Snell-Descartes » (§3) et « fibre » (§8) ;
  - `optique` : simulateur refait à la demande (une lentille, deux lentilles, œil, lunette), ancien code
    d'`index.html` retiré ; schémas « construction de l'image » (§3) et « D ≥ 4f′, Bessel » (§5) ;
  - `optiqued`, `ondes` : schémas seulement (Fresnel, lame ; onde progressive animée, interférences de
    deux sources), simulateurs d'`index.html` gardés.
- Lot « thermodynamique » (1ʳᵉ année), v143 :
  - `thermo1` : simulateur nouveau (pression cinétique d'un gaz de particules, Amagat, compressibilité) ;
    schémas « loi des vitesses » (§4, nouveau) et « isothermes du CO₂ » (§8, Van der Waals et aires égales) ;
  - `changement` : simulateur nouveau (courbe d'échauffement, palier (P, v), tube scellé, glaçon) ;
    schémas « diagramme (P, T) de l'eau » (§2, équations IAPWS) et « règle des moments » (§5) ;
  - `thermo3` : simulateur nouveau (Joule-Gay-Lussac moléculaire, contact avec un thermostat,
    compressions, mélange) ; schémas « distribution en 1/√N » (§3) et « chauffage par étapes » (§7) ;
  - `thermo2`, `machines` : schémas seulement (travail et chemins ; Raveau et Carnot).
- Correctif v143 : `prechargerChapitres` retire toujours les versions périmées, même pendant un passage
  déjà en cours (condition de course révélée par la suite `pwa`).
- Lot « chimie » (1ʳᵉ année) et incertitudes, v144 :
  - `acidobase` : simulateur nouveau (titrage pH-métrique avec dérivée et indicateur, polyacide, tampon ;
    pH exacts par électroneutralité) ; schémas « distribution » (§4) et « titrage » (§9) ;
  - `cinetique` : simulateur nouveau (lois de vitesse, méthode intégrale sur mesures bruitées,
    dégénérescence de l'ordre, température) ; schémas « ordres 0, 1, 2 » (§7) et « Arrhenius » (§11) ;
  - `precipitation` : simulateur nouveau (critère, titrage de Mohr, précipitations compétitives ; état
    final par dichotomie sur pAg) ; schémas « ion commun » (§6) et « solubilité et pH » (§7) ;
  - `eph` : simulateur nouveau (fer et eau superposés : immunité, corrosion, passivation ; stabilité de
    l'eau ; fer dans l'eau aérée) ; schémas « diagramme du fer » (§7) et « diagramme de l'eau » (§5) ;
  - `cristallin` : simulateur nouveau en 3D (CFC, CC, diamant, NaCl, CsCl ; population, coordinence,
    compacité, masse volumique) ; schémas 3D « maille CFC » (§4) et « sites interstitiels » (§6) ;
  - `incertitudes` : simulateur nouveau (type A, Monte-Carlo, régression et résidus, écart normalisé) ;
    schémas « moyennes de séries » (§2) et « loi normale » (§4) ;
  - schémas seulement : `equilchim` (sens d'évolution, taux d'avancement final), `oxred` (pile Daniell,
    titrage potentiométrique ; simulateur d'`index.html` gardé), `molecules` (géométrie et moment
    dipolaire en 3D, molécule coudée), `atome` (énergie de première ionisation, données NIST).
  - schémas des trois derniers chapitres sans simulateur : `regimecontinu` (source réelle, point de
    fonctionnement et puissance, §7), `fluides` (flottaison), `fluiddyn` (vidange de Torricelli).
- Tests, v144 : délai des clics du sélecteur de thème porté à 15 s (`choisirTheme`, `tests/lib/outils.js`) ;
  en fin de suite `site`, la page garde les 778 onglets rendus et le choix du thème y prenait 5,5 à 6 s
  (mesuré), d'où des échecs intermittents avec 5 s. Rien de changé côté site.
- Lot « simulateurs à compléter » (1ʳᵉ année), v145 : les simulateurs minces gardés dans `index.html` par les
  lots précédents sont refaits à la demande (anciens codes retirés, noms des `drawFn` conservés) :
  - `oxred` (« Visualiseur » devenu « Simulateur ») : règle du γ (équation équilibrée, K°), formule de Nernst
    (concentrations, pH, diagramme de prédominance ou d'existence), pile qui débite (U(Q), capacité, énergie),
    état final (Qr = K° résolu sur le résidu du réactif limitant ; réaction partielle Fe³⁺/Ag, dismutation de Cu⁺) ;
  - `optiqued` : fentes d'Young (milieu d'indice n), lumière blanche (teintes et spectre cannelé au point M), lame
    ou cuve de gaz sur un trajet (franges qui défilent), mesure de λ par la droite i = f(D) ;
  - `ondes` : onde progressive et déphasage entre deux points (réglages c et λ, cités par le cours), battements,
    paquet d'ondes dans un milieu dispersif (enveloppe calculée), onde stationnaire, effet Doppler ;
  - `thermo2` : transformations d'un gaz parfait (dont brutale au contact d'un thermostat), cycle rectangle
    moteur ou récepteur, calorimétrie (valeur en eau), chauffage avec pertes (premier principe en puissance) ;
  - `machines` : Carnot, Beau de Rochas, Diesel, Stirling (avec ou sans régénérateur) dans les diagrammes de
    Clapeyron (échelles linéaires : l'aire est le travail, ou logarithmiques) et entropique ; réfrigérateur et
    pompe à chaleur (efficacités réelle et de Carnot).
  - `rlc` (3 cas) et `filtres` (5 filtres) gardent leurs simulateurs d'`index.html`, déjà complets (le cours cite
    leurs réglages).

## Sciences de l'ingénieur (demande du 2026-12-01)

Même travail pour les chapitres de SI de 2ᵉ année, en commençant par la cotation GPS, avec les notions et la
présentation des sujets de concours (banque PT).

- Cotation GPS (`cotation`, SI commune aux deux années), v146 :
  - cours §12 : **tableau d'analyse d'une spécification par zone de tolérance** dans la présentation des sujets
    (symbole et type ; éléments non idéaux : élément tolérancé, éléments de référence ; éléments idéaux :
    références spécifiées, zone de tolérance et contraintes ; condition de conformité), modèle vierge et exemple
    rempli ; méthode 9 et correction C1 de l'exercice de synthèse dans la même présentation ;
  - schémas interactifs : opérations (§3, extraction et association minimax ou moindres carrés), ajustements
    (§6, écarts de l'ISO 286 pour 8, 25, 40, 100 mm), exigence de l'enveloppe (§7), zones de forme,
    d'orientation et de position du même profil (§9), battement radial au comparateur (§10) ; les figures fixes
    restent en repli ;
  - simulateur nouveau (`drawCota`) : lire une spécification (douze spécifications sur un support, un arbre et
    une plaque percée : dessin, interprétation exagérée, tableau d'analyse rempli, conformité), contrôler une
    pièce à la machine à mesurer (référence tangente minimax, défauts de forme, d'orientation, de position),
    groupe de trous et zone composée (recalage minimax si le groupe n'est repéré que par A).
- Mécanique (2ᵉ année), v147 :
  - `chaines` : simulateur nouveau (bielle-manivelle : position, vitesse, accélération du piston, exactes et
    approchées ; quadrilatère articulé : loi entrée-sortie, Grashof ; hyperstatisme d'un mécanisme dont on
    choisit les liaisons : rang des équations de fermeture cinématique calculé sur les torseurs des liaisons,
    modèles spatial et plan) ; schémas « boucle de la bielle-manivelle » (§2) et « mobilité et hyperstatisme »
    (§5, même moteur de calcul : `I.chaines.analyse`) ;
  - `dyn2a` : simulateur nouveau (matrices d'inertie des solides usuels en G et en O par Huygens généralisé,
    vue 3D ; équilibrage d'un rotor : balourds, efforts tournants dans les paliers, corrections dans deux plans ;
    couple gyroscopique, précession libre d'une toupie) ; schémas « Huygens » (§4) et « disque calé de
    travers » (§9) ;
  - `energ2a` : simulateur nouveau (démarrage d'un moteur à courant continu et bilan d'énergie, rendements et
    réversibilité d'une chaîne vis-écrou, dimensionnement sur un cycle et rapport optimal) ; schémas « modèle
    équivalent de l'ascenseur » (§7) et « cycle trapézoïdal, couple thermique » (§9), données du cours.
- Automatique (2ᵉ année), v148 :
  - `correcteurs` : simulateur nouveau (`drawCorr`, onglet ajouté) : trois processus (moteur de classe 1,
    deux pôles de classe 0, axe à trois pôles), correcteurs P, PI, avance de phase, PI + avance ; Bode de la
    FTBO corrigée avec ωc0, Mφ, ωπ, MG ; réponse indicielle et commande (perturbation en échelon en option),
    dépassement, temps de réponse, écart statique ; « réglage guidé » qui applique les démarches du cours
    (§3 : ωφ puis Kp ; §4 : Ti = 10/ωc puis Kp ; §5 : φm → a → T → Kp) et écrit les valeurs dans les curseurs.
    Stabilité par le critère de Routh, réponse exacte du modèle linéaire (exponentielle de matrice) ;
  - schémas : pôles dominants (§1, troisième pôle réglable, valeurs du cours retrouvées : 12,3 % et 1,47 s
    pour le modèle réduit, 11,9 % et 1,54 s avec le pôle en −15, 6,7 % et 1,62 s avec le pôle en −4),
    correcteur P sur l'exemple du §3 (nouveau), PI normalisé (retard en fonction de Ti ωc), avance de phase
    normalisée (φm, cassures, gain haute fréquence).
  - Correctif transversal : les classes `.sk-muted` et `.sk-grid`, employées par une vingtaine de schémas
    déjà publiés (filtres, atome, énergie, chcentral, thermo…), n'étaient stylées nulle part : ces traits
    étaient invisibles. Styles ajoutés (page et gabarit d'impression).
- Dix derniers chapitres de SI de 2ᵉ année, v149 (onglet Simulateur ajouté à neuf d'entre eux) :
  - électrotechnique : `triphase` (`drawTph` : récepteur triphasé équilibré, puissance instantanée constante,
    compensation ; pont PD2 ou PD3 sur charge R-L-E, conduction continue ou discontinue ; onduleur monophasé en
    pleine onde, commande décalée ou MLI, spectres ; schémas : vecteurs de Fresnel tournants, plaque à bornes
    et couplages, ponts de diodes, onduleur) et `machalt` (`drawMca` : MAS en régime permanent et bilan des
    puissances, démarrages direct, étoile-triangle et rampe V/f, machine synchrone sur le réseau et décrochage,
    moteur autopiloté ; schémas : champ tournant (nouveau), caractéristique mécanique, V/f, Fresnel de la MS) ;
  - numérique : `sysnum` (`drawSnx` : échantillonnage et quantification, filtres numériques, discrétisation,
    commande échantillonnée ; schémas : repliement et quantification (nouveaux), bloqueur, filtres), `resnum`
    (`drawRnum` : dichotomie et Newton sur l'essuie-glace, Euler sur la barrière levante et sur un moteur raide,
    balayage et réglage par dichotomie ; schémas : méthodes pas à pas, loi entrée-sortie, Euler), `ia` (`drawIa` :
    régression, k plus proches voisins et matrice de confusion, réseau de neurones entraîné dans la page ;
    schémas : complexité, descente de gradient et k-NN (nouveaux), activations), `multiphy` (`drawMph` :
    convoyeur, transmission élastique, non-linéarités ; schémas : analogie force-tension et raideur d'un vérin
    (nouveaux), deux inerties, non-linéarités) ;
  - conception : `conception` (`drawCpl` : arc-boutement, palier à deux roulements, clavette et frettage ;
    schémas : montages en X et O, arc-boutement, durée de vie (nouveau)), `chfonc` (`drawChf` : matrice de
    décision, vis-écrou, chaîne de mesure ; schémas : matrice de décision (nouveau), rendements d'une vis,
    justesse et fidélité), `ppm` (`drawPpm` : indices de performance, puissance de coupe, taille de série ;
    schémas : Wöhler, Ashby) ;
  - `rdm` : schémas seulement (`chapitres/interactif/rdm.js` sans `window.drawX` : le simulateur `drawRdm`
    d'`index.html` reste en place) : diagrammes T et Mf des cas de référence, contraintes de flexion.
  - Valeurs du cours retrouvées par le calcul (essuie-glace 81,390°, plateau tournant 326 N·m/rad,
    233 et 466 rad/s, vérin 11,8 et 16,5 N/mm, matrice de l'éjecteur 64/58 puis 66/68…). Contrôle
    automatique des textes de schémas sortant du cadre (ordinateur et téléphone) : aucun.
  - Tests : le délai maximal de la suite `interactions` (garde-fou contre un blocage, pas une vérification) passe
    de 8 à 14 min : elle durait déjà 7 min 30 s en v148 et son test des schémas parcourt les 148 figures
    interactives. Le premier curseur d'un schéma doit agir dans le cas affiché par défaut (le test le déplace) :
    d'où la coupure en x de `rdm-diagrammes` et l'onduleur ouvert sur la commande décalée.

## Mathématiques de 2ᵉ année (demande du 2026-12-01)

Même travail pour les 27 chapitres de mathématiques de 2ᵉ année, en quatre lots (analyse ; géométrie et analyse
à plusieurs variables ; algèbre ; probabilités).

- Module partagé **`chapitres/interactif/trace-maths.js`** (`I.maths`, ligne « dépend : trace-maths » en tête de
  chaque fichier de maths) : repère à axes passant par l'origine (schéma SVG `M.repere` ou toile
  `M.repereToile`, titre de graphe replié sur deux lignes s'il ne tient pas), courbe coupée au bord du cadre et
  aux sauts (`M.trace`, `M.courbe` : asymptotes de tan, domaines de ln et √), aire sous une courbe, légendes,
  exposants et indices Unicode (`M.exp`, `M.ind`), fonction Γ (Lanczos), méthode de Simpson, et la mécanique
  commune des simulateurs (`M.simulateur(pre, { mode, modes, fmt, dessiner })` : cas, réglages visibles par cas,
  valeurs affichées, mesures, badge ; renvoie la fonction rangée dans `window.drawX`).
- Lot analyse, v150 (onglet Simulateur ajouté aux six chapitres) :
  - `serient` (`drawSen` : sommes partielles dans le plan complexe selon la position de z par rapport au disque
    de convergence ; développements usuels et erreur en échelle logarithmique ; développement par une équation
    différentielle, dont x²y' − y = −x de rayon nul) ; schémas : lemme d'Abel et termes |aₙzⁿ|, règle de
    d'Alembert sur les exemples du cours (nouveau), sommes partielles des développements usuels ;
  - `intgene` (`drawIg` : nature des intégrales du cours en échelles logarithmiques, où une puissance est une
    droite, et intégrale partielle quand on repousse les bornes ; ∫ sin t/tᵅ, convergence sans convergence
    absolue ; fonction Γ) ; schémas : intégrales de Riemann en +∞ et en 0⁺, intégration terme à terme,
    intégrande de Γ ;
  - `intparam` (`drawIpa` : F(x) = ∫ e⁻ˣᵗ/(1 + t²) dt dérivée deux fois sous l'intégrale, F'' + F = 1/x ;
    preuve de l'intégrale de Gauss par u + v = π/4 ; transformée de Laplace) ; schémas : x e⁻ˣᵗ sans
    domination, domination globale et locale, fonction Γ et sa tangente ;
  - `series2a` (`drawSr2` : séries de Riemann encadrées par des intégrales, ζ(α) par Euler-Maclaurin ; règle
    de d'Alembert sur les exemples du cours, y compris ℓ = 1 ; produit de Cauchy et contre-exemple sans
    convergence absolue) ; schémas : comparaison série-intégrale, constante d'Euler, séries alternées ;
  - `suites2a` (`drawS2a` : uₙ₊₁ = f(uₙ) avec points fixes attractifs ou répulsifs et suite logistique ;
    récurrences linéaires d'ordre 2 et racines caractéristiques ; comparaison somme-intégrale) ; schémas :
    solutions de tan x = x, escalier et spirale, vitesse de convergence ;
  - `integ2a` (`drawI2a` : rectangles, point milieu et trapèzes avec l'ordre de l'erreur ; Taylor-Lagrange ;
    Cauchy-Schwarz par le trinôme ∫ (f + λg)²) ; schémas : sommes de Riemann, F(x) = ∫ de x à 2x de
    exp(−t²), polynômes de Taylor de cos, intégrales de Wallis.
  - Légendes des figures enveloppées réécrites pour décrire la version interactive. Valeurs du cours
    retrouvées par le calcul (F(1) ≈ 0,6214 et F''(1) + F(1) = 1, ∫ ln(1 + t)/t^(3/2) = 2π, Γ(1/2)² = π…).
- Lot géométrie et plusieurs variables, v151 (onglet Simulateur ajouté à six chapitres ; les anciens simulateurs
  de `coniques` et `courbes`, à un seul cas, sont remplacés par des simulateurs à trois cas dans
  `chapitres/interactif/` : leur code est retiré d'`index.html`, `drawConiques` et `drawCourbesParam` gardent
  leur nom) :
  - `fxvect` (`drawFv` : vitesse, accélération tangentielle et normale ; Taylor-Young ; fonctions de norme
    constante, en 3D) ; schémas : cycloïde (animable), hélice et mouvement circulaire accéléré ;
  - `fpv` (`drawFpv` : lignes de niveau, champ de gradient et dérivée directionnelle ; points critiques par la
    méthode de Newton et leur nature, surface en 3D ; règle de la chaîne) ; schémas : ouverts et boules,
    gradient, lignes de niveau autour des points critiques, hessienne en 3D, extremums sur le disque fermé ;
  - `edo2a` (`drawEd2` : problème de Cauchy et plan de phase ; wronskien et formule de Liouville ; variation
    des constantes, Runge-Kutta comparé à la formule intégrale) ; schémas : solutions de y'' + ty = 0,
    recollement, série entière solution ;
  - `conred` (`drawCrd` : réduction complète de ax² + 2bxy + cy² + dx + ey + f = 0 ; classification ;
    théorème spectral comparé à une matrice non symétrique) ; schémas : repère réduit, théorème spectral (nouveau) ;
  - `geoplane` (`drawGpl` : repère de Frenet et courbure ; développée ; enveloppes) ; six schémas (longueur,
    Frenet, cercle osculateur, développée de l'ellipse, enveloppes, normales de la parabole) ;
  - `courbes` (`drawCourbesParam` : tracé, vitesse et points stationnaires ; étude locale avec p et q calculés
    par différences finies ; asymptotes des branches infinies) ; sept schémas (podaire, tangente limite des
    sécantes, symétries, allure locale, branches infinies, cardioïde, asymptote et rebroussement) ;
  - `coniques` (`drawConiques` : foyer et directrice ; définition bifocale ; tangentes et réflexion) ; cinq
    schémas (lignes de niveau, excentricité, parabole, ellipse, hyperbole) ;
  - `surfaces` (`drawSrf` : nappes usuelles et plan tangent, surfaces réglées, sections planes, en 3D) ;
    schémas : nappe et plan tangent (3D), surface de révolution (3D), lignes de niveau de x² − y².
  - `trace-maths.js` : chaque repère SVG porte une découpe (`clipPath`) à son cadre, appliquée aux courbes, aux
    aires et, par `M.coupe(R)`, aux droites tracées directement : tangentes et asymptotes ne débordent plus
    sur les textes voisins. Contrôles numériques : entiers p et q des sept points stationnaires du simulateur,
    asymptotes y = x/2 + 1/4, y = x − 1, x + y + 1 = 0, F(1) et F''(1) + F(1) = 1, etc.
- Lots algèbre et probabilités, v152 (onglet Simulateur ajouté aux treize chapitres ; aucun n'en avait) :
  - `projsym` (`drawPsy` : projecteur, projecteur associé et symétrie dans le plan, trace = rang ; projection
    orthogonale sur un plan de l'espace, matrice I₃ − nnᵀ ; reconnaître un projecteur ou une symétrie à sa
    matrice) ; schémas : projection sur un plan parallèlement à une droite (3D), symétrie oblique, projection et
    symétrie orthogonales ;
  - `elempropres` (`drawElp` : droites propres et image du cercle unité ; multiplicité et dimension des
    sous-espaces propres sur les matrices 3 × 3 du cours ; puissance itérée) ; schémas : droites stables,
    polynôme caractéristique et racine double ;
  - `reduction` (`drawRed` : A = PDP⁻¹ et quadrillage de la base propre ; suites Xₖ₊₁ = AXₖ ; valeur propre
    double, limite non diagonalisable) ; schémas : lecture dans la base propre, suite de populations ;
  - `prehilb` (`drawPhb` : Gram-Schmidt en 3D ; approximation polynomiale par les polynômes de Legendre ;
    moindres carrés) ; schémas : Gram-Schmidt, projection sur un plan (3D), approximation de t², droite des
    moindres carrés ;
  - `isometries` (`drawIso` : composée de deux réflexions ; rotation de l'espace d'axe et d'angle donnés,
    Rodrigues ; reconnaître une matrice orthogonale 3 × 3) ; schémas : symétrie par rapport à un plan (3D),
    isométries du plan, rotation de l'espace (3D) ;
  - `ev2a` (`drawEv2` : formule de Grassmann pour deux sous-espaces de ℝ³ ; somme non directe de trois droites,
    une infinité de décompositions ; systèmes 3 × 3 vus comme trois plans, rang et compatibilité) ; schémas :
    trois droites, plan et droite supplémentaires (3D), deux hyperplans de ℝ³ (3D) ;
  - `applin2a` (`drawAl2` : noyau et image selon le rang ; forme linéaire et hyperplans de niveau ; application
    définie par les images d'une base) ; schémas : stabilité lue sur la matrice par blocs (3D), droites stables
    et det(x, u(x)) = cos 2θ ;
  - `matrices2a` (`drawMx2` : A′ = P⁻¹AP, trace et déterminant invariants ; polynôme annulateur en taille 2,
    Aⁿ = αₙA + βₙI₂ et inverse ; produit et déterminant par blocs) ; deux schémas nouveaux (le chapitre n'en avait
    pas) : coordonnées dans deux bases, rang = dimension de l'espace des colonnes (3D) ;
  - `det2a` (`drawDt2` : aire orientée ; volume orienté en 3D ; pivot de Gauss pas à pas) ; schémas : aire
    orientée et invariance par ajout d'un multiple, image du carré unité ;
  - `tribus` (`drawTrb` : énumérations de ℕ², ℤ et ℚ₊* ; tribu engendrée par une partition finie ; événements
    du pile ou face infini décidés, ou non, au vu des premiers lancers) ; schémas : diagonales de ℕ², arbre de
    quatre lancers et cylindres ;
  - `espproba` (`drawEpb` : Bayes sur 1 000 personnes ; indépendance lue sur le carré unité ; continuité
    monotone) ; schémas : suites monotones d'événements, probabilités totales, arbre du dépistage ;
  - `vadisc1` (`drawVd1` : lois usuelles et fréquences d'un échantillon ; loi d'une somme indépendante
    (convolution) ; minimum et maximum) ; schémas : lois géométrique et de Poisson, approximation binomiale,
    loi conjointe des deux premiers succès ;
  - `vadisc2` (`drawVd2` : fonction génératrice et tangente en 1 ; covariance et variance d'une somme ;
    Bienaymé-Tchebychev comparé à la probabilité exacte) ; schémas : E(X) = Σ P(X ≥ n), inégalités de Markov
    et de Bienaymé-Tchebychev, loi faible des grands nombres.
  - `trace-maths.js` : algèbre 2 × 2 (`M.L2`), droite et vecteur dans un repère (`M.droite`, `M.vecteur`, flèche
    découpée au cadre), image d'un quadrillage (`M.grilleLin`), étiquette de point ramenée dans le cadre quand le
    point en sort (`M.etiquette` : la suite `interactions` pousse le premier réglage de chaque schéma à son
    extrême, puis vérifie au téléphone qu'aucun libellé ne sort du dessin). Valeurs contrôlées : déterminants des matrices du pivot (−20, −5, 0,
    2), P(M | +) ≈ 0,324, écart binomiale-Poisson < 0,013 pour n = 30, P(X ≥ 8) ≈ 0,051 et
    P(|X − 4| ≥ 4) ≈ 0,069 pour 𝒫(4), axes et angles des rotations, etc.

