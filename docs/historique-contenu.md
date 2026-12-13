# Historique des chantiers de contenu

Ce fichier reçoit l'historique détaillé des chantiers de contenu, retiré de `CLAUDE.md` le 2026-11-26 : ce qui a été écrit, corrigé, créé ou renommé, avec les dates et les comptes rendus. Les règles qui en sont issues (format des cours, hors-programme, notations communes) sont dans `CLAUDE.md` › « Rédaction des contenus » : elles y font foi. Les comptes cités (chapitres, cartes, sections) sont ceux de la date indiquée. Un nouveau chantier ajoute ici sa section (dates, chapitres, comptes rendus) ; sa règle, s'il en crée une, va dans `CLAUDE.md`.

Sommaire :
- Cours vidéo
- Chapitres, groupes et tags
- Automatique (SI, 2026-11-12)
- Cours de 2ᵉ année (2026-11-13 → 2026-11-16)
- Électromagnétisme de 1ʳᵉ année (2026-11-19)
- 1ʳᵉ année : audit de novembre 2026 (points 1 à 4, lots 1 à 8)
- Point 7 de l'audit : format de la 2ᵉ année pour la 1ʳᵉ année (lots 9 et 10)
- Informatique (point 5 de l'audit)
- Anglais (point 8 de l'audit)
- Fiches de révision (2ᵉ année, 2026-12-05)
- Comptes rendus et consignes

## Cours vidéo

Depuis novembre 2026, le dépôt porte aussi la fabrication des **cours vidéo « prof au tableau »** (tableau noir Manim, voix de synthèse Camille de Mistral, sous-titres) et les sources LaTeX des cours PDF associés. **Mode d'emploi complet : `video/README.md`** (choix validés par l'utilisateur, étapes, règles d'écriture, contrôles) ; mise en ligne : `video/YOUTUBE.md`. Depuis le chapitre 4 (demande de l'utilisateur du 2026-11-11) : voix plus dynamique (`"expressivite": 3.0`, `"tempo": 1.0` dans `chapitre.json`, texte écrit sur un ton vivant). **Format de toutes les vidéos à venir (demande de l'utilisateur du 2026-11-16, à partir du cours de RdM)** : cours **condensé** (≈ 25-30 %, 3 min environ) puis **une vraie partie de résolution d'exercices** (≈ 70 % : 2 ou 3 exercices inventés de difficulté croissante, énoncé, « À vous » avec pause, étapes justifiées à l'oral, vérification), « Ce qu'il faut retenir » = la méthode ; 10 à 13 min (détail : `video/README.md` › « Format »).

- Indépendant du site : rien dans `video/` n'est chargé par `index.html` ni mis en cache par `sw.js` (pas de bump de `CACHE_VERSION` pour un changement limité à `video/`).
- **Environnement cloud dédié « revisions-ptsi »** (créé le 2026-11-11) : il porte le secret réseau Mistral et les variables YouTube ; une session vidéo doit tourner dessus (« Default » n'a aucun de ces secrets).
- Avant tout travail vidéo : `bash video/installer.sh` (outils + contrôle de l'accès à la voix).

- En ligne : thermochimie complète, chapitres 1 à 8 ; matrices, chapitre 1 (1ʳᵉ année) et chapitres 2 à 4 (2ᵉ année) ; automatique (`video/slci/`, une vidéo par chapitre du groupe Automatique sauf `sysnum`), chapitres 1 à 8 : automatique complète ; résistance des matériaux (`video/rdm/`, 3 vidéos au nouveau format, 2026-11-16) ; électromagnétisme de 2ᵉ année (`video/em/`, une vidéo par chapitre, 2026-11-16) (tableau « Vidéos livrées » de `video/README.md`, onglet « Vidéos » des chapitres `thermochimie`, `matrices`, `matrices2a`, `slci`, `schblocs`, `sys1`, `sys2`, `bode`, `stabilite`, `precision`, `correcteurs`, `rdm`, `estat2a`, `magnetostat`, `maxwell`, `oemvide`, `oemcond`).
- **Intégration au site : onglet « Vidéos »** des chapitres (depuis le 2026-11-11 : `thermochimie` et `matrices` ; le 2026-11-12 : `matrices2a` et les sept chapitres d'automatique de 1ʳᵉ année ; le 2026-11-13 : `correcteurs` ; le 2026-11-16 : `rdm` et les chapitres d'électromagnétisme de 2ᵉ année ; entre Cours et Méthodes).
- Tableau tenu à jour : `video/README.md` › « Vidéos livrées ». Fonctionnement de l'onglet : `docs/interface.md` › « Onglet Vidéos ».

## Chapitres, groupes et tags

Juste après `CHAPTERS`, l'IIFE `reorderChapters` déclare **`CHAP_GROUPS`** (`grep -n 'const CHAP_GROUPS'`) = `[ [subCode, subLabel, [ids…]] , … ]` (30 groupes, dont `['capteurs', 'Chaîne d\'information', ['capteurs','reseaux']]` — groupe renommé le 2026-11-14 à la création de `reseaux` « Réseaux de communication », prefix `rsx`, 1ʳᵉ année — puis `['ia', 'Intelligence artificielle', ['ia']]` en SI) : **source unique** de l'ordre pédagogique, des **sous-domaines** (`c.sub`) et de leurs **libellés** (`c.subLabel`), qu'il réécrit en réordonnant `CHAPTERS` en place. `subCode` à `null` = pas de code de sous-domaine (maths ; le `subLabel` groupe quand même le tiroir). Un `id` absent est rejeté en fin de liste. **Pour changer l'ordre ou le sous-domaine : éditer `CHAP_GROUPS`**. ⚠️ `matiereLabel` (tag) et `domain` (`data-domain`, alias de compatibilité) ne sont **pas** réécrits : les tenir à la main en cohérence (ex. `lorentz` porte encore le tag « Mécanique » dans le groupe Électromagnétisme). Tags ajoutés avec la PT spé : « Électronique » (ali, oscelec, signum, groupe Ondes & signaux), « Thermochimie » (thermochimie, fin du groupe Chimie, 2ᵉ année), « Résistance des matériaux » et « Conception » (SI Mécanique), « Intelligence artificielle » (ia) ; le chapitre SI `ia` a `domain:'info'`. Le code `'meca'` sert en physique ET en SI. Les couleurs ne dépendent plus de `domain` mais de `matiere` (`data-mat`).

Les 26 chapitres de PT spé ajoutés le 2026-10-04 sont listés en fin de `CHAPTERS`, de `__YEAR2A` et des decks (voir `docs/interface.md` › « Années »).

## Automatique (SI, 2026-11-12)

- **Automatique (SI, réorganisée le 2026-11-12)** : groupe `auto` = `slci` (« SLCI : modélisation et transformée de Laplace », chapitre d'entrée), `schblocs`, `sys1`, `sys2`, `bode` (« Réponse fréquentielle et diagrammes de Bode », créé ce jour-là), `stabilite`, `precision` (« Performances : précision et rapidité »), `sequentiel` (« Systèmes séquentiels : diagrammes d'états et programmation », prefix `seq`, 1ʳᵉ année, créé le 2026-11-14), puis en 2ᵉ année `correcteurs`, `sysnum` et `resnum` (résolution numérique, créé le 2026-11-13).
- Cours de 1ʳᵉ année réécrits (figures SVG calculées : réponses, abaque du temps de réponse, Bode, marges) ; notations communes : ξ (amortissement), ω₀, ω_c0 (coupure à 0 dB de la FTBO), Mφ, M_G, écart ε.
- Le deck `slci` reste un deck de synthèse (cartes d'origine conservées, cartes de Laplace ajoutées).

## Cours de 2ᵉ année (2026-11-13 → 2026-11-16)

### Format et inventaires

- **Cours de 2ᵉ année (réécriture commencée le 2026-11-13)** : chaque cours réécrit commence par un bloc « AU PROGRAMME · PT » (sec-num sans §, `.reveal` « Programme officiel » listant les capacités exigibles du programme 2021, renvoyant aux §) ; le hors-programme est regroupé en fin de cours (« POUR ALLER PLUS LOIN · … »).
- Inventaire programme ↔ chapitres et état d'avancement : `docs/programme-pt/physique-chimie.md` (physique-chimie, terminée), `docs/programme-pt/mathematiques.md` (maths, terminée), `docs/programme-pt/sciences-industrielles.md` (SI, terminée), `docs/programme-pt/informatique.md` (informatique commune, terminée le 2026-11-21).

### Physique-chimie (terminée le 2026-11-13)

- Chapitres créés à cette occasion (physique-chimie, réécriture terminée le 2026-11-13) : `magnetostat` (« Magnétostatique : théorème d'Ampère », prefix `mgs`, après `emag`), `fluidstat` (« Statique des fluides : pression et poussée d'Archimède », `fst`, après `fluides`), `thermodiff` (« Thermodynamique différentielle et fluides réels », `tdf`, après `changement` ; diagrammes calculés avec CoolProp), `electrochimie` (« Électrochimie : courbes courant-potentiel, électrolyse, corrosion », `ech`, après `thermochimie`) ; `estat2a` renommé « Électrostatique : champ, potentiel, théorème de Gauss ».
- Les chapitres courts de 1ʳᵉ année d'avant la réforme 2021 sont gardés : `estat` et `fluides` en « aperçu » de la 2ᵉ année ; `emag` (« Champ magnétique et actions de Laplace ») et `changement` (« Corps pur diphasé et changements d'état ») renommés le 2026-11-15, leur encadré disant ce qui est exigible en PTSI.

### Maths (terminée le 2026-11-13)

- **Maths** (réécriture terminée le 2026-11-13) : les 25 cours courts de 2ᵉ année réécrits au même format (rédigés par des sous-agents d'après `p2a/maths/CONSIGNES.md` et `PERIMETRES.md` du scratchpad, non versionnés) ; `matrices2a`, `conred` et `surfaces` complétés ; `coniques` renommé « Courbes du plan et coniques » (courbes d'équation f(x, y) = 0 en tête), `geoplane` renommé « Propriétés métriques des courbes planes » (enveloppes, développée) ; `suites2a` et `integ2a` = outils de 1ʳᵉ année réinvestis (pas de section propre au programme de PT) ; `geo3d` « Géométrie dans l'espace » est passé en **1ʳᵉ année** le 2026-11-21 (partie B du programme de PTSI, après `geometrie` devenu « Géométrie du plan »).
- Méthodes, exercices et cartes des 42 chapitres de maths et de SI de 2ᵉ année relus et harmonisés le 2026-11-14 (6 à 10 méthodes, 7 à 10 exercices dont un « Concours PT », cartes ajoutées, hors-programme signalé : en tête de la réponse d'une carte, « Hors programme en PT (pour aller plus loin) : », question inchangée).

### SI (2026-11-13)

- **SI** (2026-11-13) : les 11 cours de 2ᵉ année complétés (encadré « Au programme », manques comblés, hors-programme en fin de chapitre : `correcteurs` « anticipation et PID », démonstrations de Ferraris et de Park dans `machalt`, compléments d'`ia`) ; trois chapitres créés : `energ2a` « Énergétique des systèmes de solides » (prefix `en2`, après `dyn2a`), `resnum` « Résolution numérique en sciences de l'ingénieur » (`rnum`, groupe Automatique après `sysnum`, tag « Ingénierie numérique »), `chfonc` « Chaînes fonctionnelles : choisir et dimensionner les composants » (`chf`, groupe Analyse système après `multiphy`).
- Figures calculées en Python (scripts dans le scratchpad de la session, non versionnés).

### Électromagnétisme de 2ᵉ année (2026-11-16)

- **Électromagnétisme de 2ᵉ année revu le 2026-11-16** (demande de l'utilisateur : « au top de la qualité ») : `estat2a`, `magnetostat`, `maxwell`, `oemvide`, `oemcond` relus et corrigés, 10 méthodes et 10 à 12 exercices (dont un « Concours PT ») par chapitre, cartes complétées ; modèle de Drude, plasma et polarisation circulaire hors programme (fin de chapitre ou signalés) ; guide d'onde à deux plans : cité par le préambule du programme, sans capacité détaillée ; notations \(I_{\text{enlacé}}\), σ (conductivité), 𝓜 (moment magnétique) ; comptes rendus dans `docs/revue-em-2026-11/`.

## Électromagnétisme de 1ʳᵉ année (2026-11-19)

- **Électromagnétisme de 1ʳᵉ année revu le 2026-11-19**, au même niveau : `emag` (12 sections, 11 figures, champ tournant et boussole, couple sur un cadre ; Biot et Savart, Ampère, H et réluctance en « Pour aller plus loin »), `induction` (11 sections, 8 figures : Faraday en convention générateur, Lenz, L, M, circuits couplés, transformateur, rails, spire tournante, Foucault, moteur à courant continu, haut-parleur), `lorentz` (8 sections, 7 figures : champ E, champ B, miroir électrostatique, cyclotron, filtre de Wien ; hélice hors programme), chacun avec le bloc « AU PROGRAMME · PTSI », 10 méthodes, 12 exercices dont un « Concours PT », 39 à 40 cartes ; `estat` reste un **aperçu** de la 2ᵉ année (encadré « non exigible en PTSI », 5 sections, 6 méthodes, 8 exercices, sans bloc programme).
- Notations alignées sur la 2ᵉ année (\(\vec{\mathcal M}\), \(\vec\Gamma\), \(U_m\) pour l'énergie magnétique).
- Comptes rendus : `docs/revue-em-2026-11/{emag,ind,lor,es}-revue.md`.
- Règle retenue pour les figures (vecteurs en gras dans les SVG) : `CLAUDE.md` › « Rédaction des contenus ».

## 1ʳᵉ année : audit de novembre 2026 (points 1 à 4, lots 1 à 8)

Plan d'action et annexes : `docs/audit-2026-11.md`, `docs/audit-2026-11/` (corrections et notations par matière).

### Points 1 à 3 (2026-11-15)

- **1ʳᵉ année corrigée le 2026-11-15** (points 1-2 de `docs/audit-2026-11.md`) : hors-programme signalé sur place, par un encadré « Hors programme en PTSI (vu en 2ᵉ année) » ou « (pour aller plus loin) », par le titre de la méthode ou de l'exercice, ou par le préfixe de la réponse d'une carte.
- Point 3 : notations communes harmonisées le 2026-11-15 ; liste en vigueur dans `CLAUDE.md` › « Rédaction des contenus ».

### Point 4 : grands manques comblés (lots 1 à 8, 2026-11-21 → 2026-11-22)

- **Grands manques de la 1ʳᵉ année comblés, lot 1 (2026-11-21, point 4 de `docs/audit-2026-11.md`)** : chapitres créés `incertitudes` « Mesures et incertitudes » (physique, prefix `inc`, partie Référence avant `constantes` ; types A et B, composition, Monte-Carlo en Python, écart normalisé, régression) et `liaisons` « Liaisons, graphe et schéma cinématique » (SI, prefix `lia`, Mécanique entre `cine` et `statique` ; 11 liaisons, symboles, torseurs cinématiques et transmissibles 3D, graphe, schéma, liaisons équivalentes, mobilité, hyperstatisme \(h = m - I_c + 6\gamma\) comme `chaines`) ; `geometrie` réécrit en « Géométrie du plan » ; `changement` réécrit (diagramme (P, v) calculé, titre et règle des moments, \(\Delta s_{12} = \Delta h_{12}/T\), sans renvoi à tort en 2ᵉ année) ; `thermo1` complété (gaz réels, Amagat).
- Comptes rendus : `docs/revue-1a-2026-11/`.
- Rédacteurs : consignes `p2a/an1/CONSIGNES-1A.md` du scratchpad (non versionnées).
- **Lot 2 (2026-11-21)** : `cotation` réécrite sur la spécification GPS 2021 (principes, modèles, zones, références, ajustements ; chaîne de cotes et ISO 286 hors programme) ; `applin` et `matrices` complétés (rang, base adaptée, théorème du rang géométrique, équations linéaires, symétries, matrices élémentaires, changement de base \(P_{\mathcal B\to\mathcal B'}\) comme `matrices2a`, matrices semblables ; Cramer hors programme) ; `integrales` (définition par les fonctions en escalier, rectangles et trapèzes, Taylor-Lagrange, valeurs complexes) et `series` (comparaison série-intégrale ; d'Alembert, séries alternées, semi-convergence en « Pour aller plus loin ») ; probabilités restructurées sans recouvrement — `denombrmt` (dénombrement seul), `proba` (univers fini, conditionnement, indépendance mutuelle, coalitions), `va` renommé « Variables aléatoires sur un univers fini » (lois U, B, binomiale, conditionnelles, couples, E(X), V(X), Bienaymé-Tchebychev) ; σ-additivité, lois géométrique, de Poisson et hypergéométrique en « Pour aller plus loin ».
- **Lot 3 (2026-11-21)** : `ingsys` réécrit et renommé « Ingénierie système : besoin, exigences, architecture » (diagrammes SysML uc, req, bdd, ibd, stm dessinés, exigences quantifiées, cycle de vie et ACV, chaînes de puissance et d'information ; vocabulaire APTE hors programme) ; `statique` complétée (modèle local, passage au global, glisseur et couple, torseurs transmissibles 3D, modèle plan, frottement visqueux, roulement, pivotement, arc-boutement ; PFS énoncé sans « si et seulement si » ; travaux virtuels hors programme) et `cine` alignée sur `liaisons` (\(n_c\), pas \(p_h\)) ; `ondes` renommé « Propagation d'un signal et interférences » (partie 1.6 : interférences à deux ondes ; d'Alembert, ondes stationnaires et Doppler en « Pour aller plus loin ») et `optiqued` (Young au programme) ; `contderiv`, `asympt`, `dl` sans recouvrement, dans cet ordre (`dl` renommé « Développements limités » ; limite de la dérivée, \(\mathcal C^k\), Leibniz, Taylor ; convexité, Jensen, Heine en « Pour aller plus loin »).
- **Lot 4 (2026-11-21)** : `calculs` « Calculs algébriques et arithmétique » créé (maths, prefix `calc`, après `logique` dans la partie renommée « Logique et calculs » ; Σ, Π, inégalités, partie entière, arithmétique dans ℕ ; Bézout, Gauss, congruences en « Pour aller plus loin ») ; `fonctions` réécrit (th, Argsh, Argch hors programme) ; `regimecontinu` (ARQS, mesures ; Norton, Millman hors programme), `premierordre` (RC, RL, énergie, Euler) ; `acidobase` (réaction prépondérante, titrages ; formules de pH en « Pour aller plus loin ») et `precipitation` (pS = f(pH), complexation hors programme) ; `cvs` (cellule de commutation, onduleur, redresseur ; redresseur commandé hors programme).
- **Lot 5 (2026-11-22)** : `cinept` et `mecpt` (renommé « Principes de la dynamique : lois de Newton » ; composition des vitesses et Coulomb vues en SI, en « Pour aller plus loin » ; Euler avec la même fonction `euler` que `pynum` et `premierordre`) ; `machines` (une seule convention : énergies reçues par le fluide, \(T_C\), \(T_F\), \(Q_C\), \(Q_F\), \(\eta_C\), \(e_{PAC}\) ; cycles calculés avec CoolProp ; simulateur et deux exercices de `thermo2`/`thermo3` alignés) et `cristallin` (maille primitive ou conventionnelle, sites de la CFC, figures 3D) ; `ev` et `det` (caractérisation du déterminant ; comatrice, Cramer, formes multilinéaires en « Pour aller plus loin » ; partie Algèbre linéaire réordonnée : `matrices`, `ev`, `applin`, `det`) ; `moulage` renommé « Moulage : fonderie, injection plastique et composites » et `addfab` « Fabrication additive » (règles de conception ; frittage hors programme).
- Dans la marge, les noms de formule (`data-nom`) sont coupés à la syllabe (`hyphens:auto`).
- **Lot 6 (2026-11-22)** : `mcinc` (point et systèmes discrets), `mvtsolide` (solide en rotation, seul tableau des moments d'inertie, Huygens-Steiner en « Pour aller plus loin », non-isochronisme du pendule pesant en Python) et `chcentral` (Kepler, satellites, trajectoires calculées avec `odeint`) sans recouvrement ; notations \(\mathcal M\), \(\Gamma\), \(L_z = mC\) ; `energie` (pendule aux grandes amplitudes, portrait de phase) et `oscill`, exposé de référence de l'oscillateur amorti (Q, ω₀, τ = 2Q/ω₀, résonance) ; `atome` recentré sur le tableau périodique (nombres quantiques, Klechkowski en « Pour aller plus loin ») et `equilchim` (état final en Python ; Le Chatelier, Van 't Hoff, K_c/K_p hors programme ; placé avant `cinetique`) ; `logique` (𝒫(E), partitions, applications, analyse-synthèse ; relations d'équivalence et d'ordre en « Pour aller plus loin ») et `polynomes` (Horner, Taylor ; PGCD, Bézout, Lagrange hors programme).
- **Lot 7 (2026-11-22)** : `signaux` renommé « Signaux périodiques et spectres » (calcul des coefficients de Fourier hors programme) et `filtres` « Régime sinusoïdal forcé et filtrage linéaire » (socle des impédances, associations et diviseurs en un seul endroit, §1 à §3 ; simulation d'un filtre en Python ; `rlc` y renvoie) ; `cinetique` (méthodes différentielle et intégrale en Python, Arrhenius ; mécanismes hors programme) et `molecules` (géométrie donnée par l'énoncé, VSEPR et mésomérie en « Pour aller plus loin ») ; `primitives` et `edo` (cadre complexe, stabilité, Euler ; Lagrange, wronskien en « Pour aller plus loin ») ; `deform` renommé « Mise en forme par déformation et découpage » et `assemblage` « Assemblages : soudage, rivetage, collage, vissage » (règles de conception, encadré « Vu en avance (2ᵉ année) »).
- **Lot 8 (2026-11-22)** : `optgeo` et `optique` (renommé « Optique géométrique — Lentilles minces, œil et appareil photographique » ; microscope non afocal ; lunette et microscope = exemples non exigibles ; prisme en « Pour aller plus loin ») ; `rlc` (impédances et notation complexe renvoyées à `filtres` §1-§3, notations de `oscill` : \(\omega_p\), τ = 2Q/ω₀ ; simulation `odeint`/Euler ; ses panneaux restent dépliés) et `thermo3` renommé « Deuxième principe : bilans d'entropie » (expressions de S fournies, identités thermodynamiques en « Pour aller plus loin ») ; `complexes` (similitudes hors programme, trigonométrie renvoyée à `fonctions`) et `suites` (sommes renvoyées à `calculs`, seuil et vitesse de convergence en Python) ; `dynsolide` et `energsi`, introductions « Vues en avance (2ᵉ année) » sans recouvrement, placées avant `dyn2a` et `energ2a`.

## Point 7 de l'audit : format de la 2ᵉ année pour la 1ʳᵉ année (lots 9 et 10)

- **Point 7 de l'audit (format de la 2ᵉ année pour les chapitres de 1ʳᵉ année déjà corrects), lot 9 (2026-11-26)** : `thermo2` renommé « Premier principe : bilans d'énergie » (§1-§6 gardés, bilans sur un chemin, calorimétrie, premier principe en puissance ; Joule-Thomson et polytropiques en « Pour aller plus loin ») ; `sys1`, `sys2`, `bode`, `stabilite`, `precision` (bloc « AU PROGRAMME · PTSI », § existants gardés pour les vidéos, nouvelles sections à la suite ; identification, réponses impulsionnelle et à une rampe, Euler ; facteur de résonance \(Q_r\), \(Q\) restant le facteur de qualité ; temps de réponse \(t_{r5\%}\) ; Routh complet, Nyquist et Black hors programme).
- Consignes des rédacteurs : `p2a/an1/CONSIGNES-POINT7.md` du scratchpad (non versionnées).
- **Lot 10 (2026-11-26, fin du point 7)** : `slci` et `schblocs` (§1-§5 gardés, §6-§8 ajoutés ; linéarisation, transformée inverse, pôle dominant signalés hors programme ; effet de charge, perturbation), `oxred` (électrodes de référence, prédominance, état final, dismutation, titrages ; électrolyse et ΔrG° en fin de chapitre) et `eph` (construction du diagramme du fer, dismutation du chlore, Winkler), `mcc` et `hacheurs` (modèle électromécanique et commande « vus en avance », programme de SI S4 ; ondulation, MLI, association hacheur-moteur ; `hacheurs` garde \(T_1\) à \(T_4\), source \(E\), f.é.m. \(E_m\)).
- Les aperçus `fluides`, `fluiddyn`, `estat` étaient déjà au format (encadré « non exigible en PTSI »).

## Informatique (point 5 de l'audit)

**Contenu (programme d'informatique commune 2021, chantier du 2026-11-19 au 2026-11-21, point 5 de l'audit)** : 17 chapitres (14 de 1ʳᵉ année ; `sql`, `progdyn`, `iajeux` en 2ᵉ année) en cinq parties de `CHAP_GROUPS` — `prog` Programmation (`pybases`, `pyctrl`, `pyfonc`, `pytypes`), `algo` Algorithmique (`pyanalyse` « Spécification, correction et complexité », chapitre de référence de ces notions, `pydicho`, `pyrec`, `pytri`, `pyglouton`, `progdyn`), `numinfo` Nombres et calcul numérique (`pyrepr`, `pynum`, recentré sur le programme d'informatique avec renvois aux capacités numériques de physique, de maths et de SI), `donnees` Données (`pyfichiers`, `pyimages`, `sql`), `graphia` Graphes et IA (`graphes`, `iajeux`) ; chaque cours commence par un bloc « AU PROGRAMME · INFORMATIQUE », tout le code affiché a été exécuté et testé, et l'annexe Python du programme est limitative (ce qui en sort est documenté sur place).

Inventaire et répartition des notions : `docs/programme-pt/informatique.md` ; comptes rendus : `docs/revue-info-2026-11/`.

Rendu des cartes d'informatique (`flashInfoHTML`) : `CLAUDE.md` › « Pilotage data-driven » ; correctif de `flashPretty` du 2026-11-19 : `docs/interface.md` › « Cartes d'anglais et d'informatique ».

## Anglais (point 8 de l'audit)

**Point 8 de l'audit (2026-11-26)** : les 18 paquets étoffés (≈ 270 → 552 cartes, réponses fausses corrigées, comptes rendus `docs/revue-anglais-2026-11/`) ; chapitre `ensynth` « Synthèse de documents : l'épreuve écrite » (prefix `ensy`, partie « Épreuve écrite » de `CHAP_GROUPS`, onglets Cours, Méthodes, Cartes, Exercices : méthode de la synthèse de la Banque PT, deux dossiers inventés avec synthèse modèle de 450 à 500 mots, passages anglais en `lang="en"`) ; `endoc` §4-§5 : l'oral d'anglais de la Banque PT.

Le site de la Banque PT n'est pas joignable depuis le conteneur : les détails incertains de l'épreuve renvoient à sa notice et au dernier rapport du jury.

## Fiches de révision (2ᵉ année, 2026-12-05)

**Demande de l'utilisateur (2026-12-05)** : une fiche par chapitre de 2ᵉ année regroupant l'essentiel (formules, conditions, méthodes, pièges) pour un coup d'œil en cas de trou de mémoire, présentation harmonieuse et lisible ; prototype sur `maxwell`, `serient`, `dyn2a` validé (« C'est parfait »), puis les 62 chapitres de 2ᵉ année, dans un onglet « Fiche » du site, avec un téléchargement du PDF simple et immédiat.

- **62 fiches** (`fiches/src/<id>.html`, gabarit `fiches/fiche.css`, outil `tools/fiches.js` : `fiches/README.md`) : 55 de deux pages A4, 7 de trois pages (`conception`, `correcteurs`, `resnum`, `sysnum`, `thermochimie`, `progdyn`, `iajeux`, dernière page bien remplie). Structure commune : bandeau « l'essentiel » pleine largeur, sections §n reprenant la numérotation du cours sur deux colonnes, encadrés formule / méthode / à retenir / piège, « Pièges classiques » en fin de fiche.
- **Source unique : le cours du site** (onglets Cours et Méthodes de `chapitres/<id>.html`), condensé et réécrit ; formules et notations du cours ; hors programme exclu ou signalé en une ligne, comme dans le cours ; aucune autre source.
- Rédaction répartie entre huit rédacteurs (par domaine), chaque fiche composée sans erreur et relue page par page en image ; choix notables : `fpv` resserrée de trois à deux pages (exemples et pièges redondants retirés), code d'informatique abrégé d'après le cours (mêmes noms, même logique), `estat2a` écrit le théorème de Gauss avec \(\oiint\).
- Gabarit retouché pendant le chantier : mention « PT · fiche de révision · 2ᵉ année » sur la ligne du surtitre (un titre long passait dessous), ligatures du code coupées (`==`, `!=` copiés tels quels depuis le PDF).
- Site : onglet « Fiche » (Télécharger le PDF, Imprimer, Ouvrir, pages en images), hors ligne à la consultation : `docs/interface.md` › « Onglet Fiche ».

## Régénération de la 1ʳᵉ année (depuis le 2026-12-08)

**Demande de l'utilisateur (2026-12-08)** : régénérer les chapitres de 1ʳᵉ année comme ceux de 2ᵉ année (SI, puis physique-chimie, puis maths ; informatique à la fin) : tout le programme officiel retranscrit, affichage parfait des formules, un simulateur là où le chapitre s'y prête, une fiche par chapitre. Choix : révision approfondie, publication lot par lot. Plan, lots et suivi : `docs/regeneration-1a.md` ; inventaires : `docs/programme-ptsi/` ; comptes rendus par chapitre : `docs/regeneration-1a/comptes-rendus/`.

### Lot SI-1 : chaîne d'information, chaîne de puissance électrique (v154)

- **`ingsys`** : §11 « Grandeurs d'effort et de flux » et §12 « Exploiter un dossier technique » ; cahier des charges, domaine d'application, coût global sur le cycle de vie, allocation fonctions → constituants ; trois erreurs de calcul corrigées ; méthodes 10, exercices 12, cartes 29 → 44 ; pas de simulateur (rien à simuler d'utile).
- **`capteurs`** : §10 carte programmable, §11 régler une acquisition, §12 erreurs de mesure et de méthode ; schéma interactif du repliement ; méthodes 6 → 10, exercices 10 → 12, cartes 33 → 45 ; **nouveau simulateur** `drawCap` (échantillonnage, quantification, anti-repliement).
- **`reseaux`** : §9 « Architectures matérielle et fonctionnelle » ; caractéristiques d'un canal, multiplexage, trames I²C et Ethernet décodées ; méthodes 8 → 10, exercices 8 → 11, cartes 30 → 43 ; **nouveau simulateur** `drawRes` (décodage de six trames réelles avec bit corrompu, liaison série, débit, multiplexages temporel et fréquentiel).
- **`mcc`** : §11 « Asservir la vitesse » (boucle de vitesse, écarts de consigne et de perturbation, boucle de courant) ; exercice de freinage par contre-courant corrigé ; cartes 46 → 45 (trois doublons retirés) ; simulateur réécrit dans `chapitres/interactif/mcc.js` (quadrants, rendement, démarrage, boucle de vitesse).
- **`cvs`** : §12 « Trois cellules » (PD3, onduleur triphasé) et §13 bilan des convertisseurs ; 23 formules recoupées pour le téléphone ; cartes 40 → 45 ; **nouveau simulateur** `drawCvs` (hacheurs, onduleur pleine onde et MLI, redresseurs ; régime permanent exact, conduction discontinue comprise).
- **`hacheurs`** : §9 « Contraintes et calibres des composants » ; notations harmonisées avec `cvs` et `mcc` (E, u, i, E_m, T1…T4, D1…D4) ; méthodes 9 → 10, exercices 11 → 12, cartes 38 → 45 ; simulateur refait dans `chapitres/interactif/hacheurs.js` (quatre structures, plan (u, i)).
- **Six fiches** `data-annee="1"` (en-tête « PTSI · 1ʳᵉ année ») : 2 pages, 3 pour `capteurs` et `reseaux`.
- Outil `tools/apercu-chapitre.js` (chaque onglet composé en entier, cartes en liste, contrôles et captures) ; il signale aussi, depuis ce lot, les formules en ligne trop larges qui défilent.

### Lot SI-2 : automatique (v155)

Lot mis en pause le 2026-12-09 après la phase d'analyse (demande de l'utilisateur), repris le même jour.

- **`slci`** : signaux périodiques (§2), hypothèses du modèle et tableau des constituants usuels (§6), réponse à une entrée périodique (§7) ; carte 17 corrigée (la stabilité dépend des pôles de la fonction de transfert) ; exercices de décomposition en éléments simples fusionnés (hors programme) ; cartes 52 → 56 ; simulateur refait dans `chapitres/interactif/slci.js` (pôles et réponse indicielle, lecture de S(p), entrées composées, méthode d'Euler ; les anciens modes 1er ordre et Bode, en double avec `sys1`, `sys2`, `bode`, sont retirés).
- **`schblocs`** : §9 « Chaîne de retour non unitaire et capteur lent » ; permutation et fusion de sommateurs, schéma interactif « réduction pas à pas » (`sb-reduction`) ; « boucle ouverte » a deux sens ; cartes 42 → 45 ; pas de simulateur (le schéma interactif en tient lieu).
- **`sys1`** : théorèmes de la valeur initiale et finale, retard et écart de traînage, dérivateur, « reconnaître un modèle sur un diagramme de Bode » ; cartes 44 → 45 ; simulateur refait dans `chapitres/interactif/sys1.js` (six cas, dont boucle fermée avec saturation et identification de relevés bruités).
- **`sys2`** : stabilité d'un 2e ordre (§1), identification sur un relevé fréquentiel (§4) ; exercice en double remplacé, renvoi de la méthode 4 corrigé, cartes mal rendues réécrites en `\( … \)` ; cartes 44 → 45 (un doublon retiré) ; simulateur refait dans `chapitres/interactif/sys2.js` (cinq modes, dont abaque du temps de réponse et identification).
- **`bode`** : §10 « Entrées périodiques », §11 « Temps et fréquence », précision d'un relevé (§9) ; trois valeurs corrigées (§3 ex. 2 : −111,5°, exercices 5 et 8) ; cartes 32 → 42 ; **nouveau simulateur** `drawBode` (fonction de transfert par briques, onze modèles, Bode réel et asymptotique, réponse à une sinusoïde, identification d'un relevé bruité) ; fiche de 3 pages.
- **`stabilite`** : §9 « Calcul numérique et mesure » (marges et pôles en Python, relevé confronté au modèle) ; solutions du Concours réparées (trois formules à la classe cassée, 8 % au lieu de 9 %) ; cartes 2 à 25 réécrites au même rang ; cartes 41 → 45 ; **nouveau simulateur** `drawStab` (sept FTBO, pôles et réponse indicielle, Bode avec marges, marges selon K et gain limite).
- **`precision`** : critères du cahier des charges, gain et son unité, écart de perturbation selon la place des intégrateurs, bande passante ; notations anciennes (K₀, K_v, ε₀) harmonisées, cartes du correcteur PI marquées « vu en 2ᵉ année » ; cartes 40 → 45 ; **nouveau simulateur** `drawPrec` (réponse temporelle et écart comparé au théorème de la valeur finale, compromis selon K, tableau des écarts classes 0-1-2 × échelon-rampe-parabole).
- **`sequentiel`** : front descendant, variables dans un chronogramme, §9 « Analyser un algorithme de commande » (code exécuté) ; méthodes 7 → 9, exercices 7 → 10, cartes 25 → 42 ; **nouveau simulateur** `drawSeq` (portail, distributeur, lave-linge, mémoire et fronts).
- **Huit fiches** `data-annee="1"` (deux pages, trois pour `bode`).

### Lot SI-3 : mécanique (v156)

- **`cine`** : 6 → 10 § (§1 à §6 gardés) : changement de base, dérivation dans une base mobile, BABAR, équiprojectivité et composition des mouvements démontrés ; §7 accélération, §8 loi entrée-sortie géométrique (fermetures, bielle-manivelle), §9 loi cinématique, §10 contact entre solides (glissement, roues de friction, came) ; 13 figures nouvelles et un schéma interactif `cine-bielle` ; exercices 04, 06, 07 corrigés ; méthodes 5 → 10, exercices 7 → 12, cartes 27 → 45 ; simulateur refait dans `chapitres/interactif/cine.js` (bielle-manivelle avec BABAR et CIR, excentrique à galet, coulisse à retour rapide).
- **`liaisons`** : solutions technologiques → modèle (§2), maquette numérique (§7), deux approches des associations (§9) ; exemple « bague longue » corrigé (L/D pile à la frontière) ; cartes 30 → 44 ; **nouveau simulateur** `drawLia` (onze liaisons en 3D avec leurs torseurs, sept associations et leur rang, pompe du cours : m, h, lignes « 0 = 0 ») ; fiche de 3 pages.
- **`statique`** : §13 « Choisir les isolements » (presse à genouillère), résolution graphique avec le cône (§10) ; point K de la figure de l'arc-boutement, cartes 29 et 36 corrigés ; exercice « Bride de serrage » ; cartes 45 → 46 ; simulateur refait dans `chapitres/interactif/statique.js` (échelle, caisse sur plan incliné, coulisseau et arc-boutement, cône et triangle des forces).
- **`transm`** : 9 → 12 § (§10 fonction « transmettre » dans la chaîne de puissance, §11 action d'une dent, §12 satellites doubles, différentiel, couples d'un épicycloïdal) ; entraxe, Willis linéaire, condition de montage, tensions de courroie, rendement inverse ; deux figures corrigées ; méthodes 6 → 10, cartes 38 → 45 ; simulateur refait dans `chapitres/interactif/transm.js` (train simple, épicycloïdal à six montages, poulies-courroie, vis-écrou et réversibilité).
- **`dynsolide`** : exigible PTSI délimité (rotation autour d'un axe fixe, pendule pesant, mesure d'un moment d'inertie), reste marqué « vu en 2ᵉ année » ; §8 complété (pivot réel, premier ordre), §12 « Mesurer les caractéristiques d'inertie » ; exercice « roue de vélo » ; cartes 41 → 45 ; simulateur refait dans `chapitres/interactif/dynsolide.js` (mouvement imposé, pendule composé, rouler ou glisser ; l'ancien pendule, en double avec `mvtsolide`, retiré).
- **`energsi`** : §11 « Démarrage : durée, énergie et rapport de réduction », §12 « Chaîne de puissance : flux et bilan d'énergie » ; quatre réponses de cartes réécrites ; treuil en exercice ★★ ; cartes 39 → 45 ; **nouveau simulateur** `drawEnsi` (inertie et couple ramenés, démarrage avec bilan d'énergie, durée selon le rapport de réduction).
- **Six fiches** `data-annee="1"` (deux pages, trois pour `liaisons`).

### Lot SI-4 : conception et fabrication (v157)

Presque tout le lot relève de la 2ᵉ année (G2, S3) ou de la culture technique : chaque chapitre le dit dans son bloc « AU PROGRAMME · PTSI » (notice « vu en avance »), s'appuie sur les capacités de 1ʳᵉ année qu'il mobilise et renvoie aux chapitres voisins plutôt que de les répéter.

- **`cotation`** : §10, exemple de battement corrigé (minimum −8,5 µm, battement 24,5 µm) ; exercice 08 corrigé (excentration et ovalisation) ; formules larges en `aligned` ; « Transfert de cotes » dans la partie hors programme ; cartes 39 → 45 ; simulateur : quatrième cas « Ajustement et enveloppe » (principe d'indépendance, effet de Ⓔ).
- **`moulage`** : fonderie signalée « 2ᵉ année » partout (seuls l'injection et les composites sont exigibles en PTSI) ; §8 remplissage (rapport L/e, lignes de soudure) avec le schéma interactif `moul-remplissage` ; §13 « Lire le procédé sur la pièce », §14 « Fonctions intégrées » (charnière, clip, surmoulage) ; méthode 3 corrigée (diamètre brut d'un alésage : 74,7 mm) ; cartes 39 → 45 ; neuf tableaux dans leur propre cadre défilant.
- **`deform`** : §1 comportement élastoplastique, §8 pliage repris (K_s, surpliage), §12 « Défauts, causes et remèdes » ; schéma interactif `def-pli` ; retour élastique de l'aluminium corrigé (≈ 2,5 fois celui de l'acier) ; cartes 37 → 45.
- **`usinage`** : bloc programme corrigé (« PT » → « PTSI », chapitre vu en avance) ; §9 l'outil, §10 concevoir une pièce usinable ; débit, puissance, rugosité théorique et durée de vie en « pour aller plus loin » ; méthodes 6 → 9, exercices 7 → 11, cartes 29 → 44 (« m/min » et « Vc » réécrits en `\( \)`) ; **nouveau simulateur** `drawUsi` (tournage, fraisage, perçage, état de surface ; plages usuelles de V_c, limite de la broche, puissance).
- **`assemblage`** : §1 modéliser un assemblage (1ʳᵉ année), §13 précharge et couple de serrage, §14 transmission des efforts dans un assemblage vissé ; exercice du gousset et sept cartes corrigés ; cartes 37 → 45.
- **`addfab`** : bloc programme réécrit capacité par capacité ; modeleur volumique (B2, S2) au §1 ; §12 « Phénomènes physiques, retrait et défauts », §13 « Choisir l'orientation » ; cartes 36 → 45 ; **nouveau simulateur** `drawFad` (face inclinée, profil courbe à couches constantes ou variables, orientation d'un tirant) ; fiche de 3 pages.
- **`trtherm`** : rien d'exigible en 1ʳᵉ année, métallurgie regroupée dans « Pour aller plus loin » ; §7 contrôle par la dureté (Vickers, Rockwell, Brinell) ; schémas interactifs `tth-revenu` et `tth-trc` (`chapitres/interactif/trtherm.js`, sans simulateur) ; méthodes 5 → 9, exercices 7 → 12, cartes 30 → 44.
- **`trsurf`** : chapitre de culture ; §5 à §8 nouveaux (épaisseur et dureté, loi de Faraday signalée 2ᵉ année, rugosité, choix d'un traitement) ; carte 15 corrigée (outil coupant : PVD/CVD) ; méthodes 2 → 7, exercices 4 → 9, cartes 20 → 37.
- **`cnd`** : chapitre de culture ; §5 ultrasons, §6 courants de Foucault, §7 radiographie et thermographie ; Foucault retiré des méthodes « volumiques », figures redessinées à 13 px ; méthodes 3 → 6, exercices 4 → 9, cartes 20 → 37.
- **Neuf fiches** `data-annee="1"` (deux pages, trois pour `addfab`).
- À harmoniser plus tard : seuil de chrome d'un inox (10,5 % dans `eph` et `trsurf`, 12 % dans `electrochimie` §9).

### Lots PC-1 et PC-2 : électrocinétique, signaux, ondes, optique, électromagnétisme (v158)

Publiés ensemble (la préparation du lot PC-2 était déjà sur la branche de travail). Un changement de conteneur, le 2026-12-13, a effacé le travail non livré de `filtres` et du lot PC-2 : rédacteurs relancés, outils de la régénération versionnés dans `tools/regen/`, inventaires et comptes rendus désormais livrés dans le dépôt (ceux des six premiers chapitres de PC-1 reconstitués). Les inventaires ont aussi servi d'audit : leurs écarts ont été corrigés à l'intégration.

- **`regimecontinu`** : Norton, Millman et superposition signalés non exigibles ; §6 condensateur et bobine en régime continu ; §10 les cinq fonctions de base de l'électronique (isolation, amplification, sommation, filtrage, intégration) et l'association de blocs ; nouveau §11 « Mesures électriques en travaux pratiques » ; cartes 29 → 45 ; **nouveau simulateur** `drawRco` (lois de Kirchhoff, pont diviseur chargé, mesure d'une résistance).
- **`premierordre`** : erreur corrigée au §4 (τ ln 6 = 18,5 s) ; nouveau §10 « Réponse à un signal créneau » ; cartes 25 → 42 ; simulateur : cinquième cas « Méthode d'Euler », cas de la bobine corrigé.
- **`rlc`** : critère de stabilité d'une équation du deuxième ordre (§3) ; §11 portrait de phase, §12 autres circuits du deuxième ordre ; cartes 41 → 45 ; simulateur refait dans `chapitres/interactif/rlc.js` (régime libre, échelon, portrait de phase, régime forcé), l'ancien code d'`index.html` retiré.
- **`signaux`** : §10 GBF et mesure d'une fréquence, §11 numérisation (calibre, résolution, échantillonnage, fenêtres) ; spectres du carré et du triangle à la même échelle ; deux cartes « puissance active » reformulées en « puissance moyenne » ; cartes 40 → 45 ; simulateur : cas « Analyse spectrale ».
- **`filtres`** : réciproque de la linéarité (§8), impédances d'entrée et de sortie d'une cellule RC (§10) ; méthode 9 corrigée (un passe-bas d'ordre 2 ne donne que −59 dB une décade et demie après sa coupure) ; hors programme signalé (trois cartes, exercice 07) ; cartes 55 → 56 ; simulateur refait dans `chapitres/interactif/filtres.js` (quatre filtres du programme, Bode et raies d'un signal, spectres et signaux d'entrée et de sortie) ; fiche de 3 pages.
- **`incertitudes`** : convertisseur analogique-numérique (§3), somme quadratique illustrée (§5), « Avec un tableur » (§6) ; cartes 28 → 40 ; simulateur réécrit (type A, Monte-Carlo, régression, écart normalisé).
- **`constantes`** : aide-mémoire porté de 2 à 10 sections (constantes exactes depuis 2019, μ₀ n'est plus exacte ; unités ; mécanique, électricité, ondes, thermodynamique, chimie, quotidien ; estimer un ordre de grandeur), ordres de grandeur de l'ALI et force magnétique comparée au poids ; cartes 23 → 45.
- **`optgeo`** : modèle et domaine de validité, loi de Cauchy, réfractomètre, ouverture numérique d'une fibre ; nouveau §9 « En TP » (spectromètre, goniomètre, réseau, sécurité laser) ; élargissement d'un faisceau corrigé (0,5 mm) ; cartes 26 → 44 ; simulateur réécrit (spectres, dioptre, profondeur apparente, miroir, fibre ; débit de la fibre et indice de gaine corrigés).
- **`optique`** : objets virtuels (§3), mesure sur une image numérique (§9), nouveau §11 « Lunette autocollimatrice, collimateur, viseur » ; cartes 33 → 43 ; simulateur : cinquième cas « Appareil photo » (profondeur de champ, hyperfocale), défauts d'affichage corrigés.
- **`optiqued`** : (à compléter).
- **`ondes`** : (à compléter).
- **`estat`** (aperçu) : bloc programme honnête (ce qui sert en 1ʳᵉ année, renvois), encadré « Hors programme en PTSI (vu en 2ᵉ année) » à chaque section ; méthodes 6 → 7, exercices 8 → 10 (dont un Concours PT « Électrofiltre ») ; préfixe « Hors programme » sur 13 cartes ; cartes 30 → 39 ; simulateur : flèches des lignes de champ lisibles, point neutre marqué.
- **`emag`** : §8 corrigé (résultante nulle des actions internes d'un circuit), deux figures du haut-parleur (§9), encadrés « En pratique » (boussole des tangentes, aiguille aimantée) ; exercice 05 corrigé (environ 40 mg) ; cartes 40 → 45.
- **`induction`** : courant de l'anneau corrigé (−0,26 A, §3) ; mesure de L à l'oscilloscope (§4), schéma équivalent de deux circuits couplés (§6), plaque pleine ou en peigne (§10) ; cartes 39 → 45 ; simulateur : sixième mode « Circuits couplés », graduations corrigées.
- **`lorentz`** : canon à électrons, tube à faisceau fin, accélérateur linéaire ; nouveau §9 « Synthèse » ; erreurs corrigées (distance ℓ du Concours PT, notation de la tension du cyclotron, doublon et réponses fausses dans les cartes) ; cartes 39 → 45 ; simulateur : septième cas « Miroir électrostatique ».
- **Quinze fiches** `data-annee="1"` (deux pages, trois pour `filtres`).
- Notations à harmoniser plus tard : puissance des forces de Laplace (\(P_L\) dans `induction`, \(\mathcal P_{\text{Laplace}}\) dans `emag`) ; le paquet `es` garde cinq cartes de magnétisme (justes, gardées pour ne pas perdre de progression).

## Comptes rendus et consignes

Comptes rendus versionnés (un fichier par chapitre, `<prefix>-revue.md` en général) :
- `docs/revue-em-2026-11/` : électromagnétisme de 2ᵉ année (2026-11-16) et de 1ʳᵉ année (`emag`, `ind`, `lor`, `es`, 2026-11-19) ;
- `docs/revue-1a-2026-11/` : lots 1 à 10 de la 1ʳᵉ année (2026-11-21 → 2026-11-26) ;
- `docs/revue-info-2026-11/` : informatique (2026-11-19 → 2026-11-21) ;
- `docs/revue-anglais-2026-11/` : anglais (point 8, 2026-11-26).
- `docs/regeneration-1a/comptes-rendus/` : régénération de la 1ʳᵉ année (depuis le 2026-12-08), avec les inventaires `docs/programme-ptsi/`.

Inventaires programme ↔ chapitres : `docs/programme-pt/physique-chimie.md`, `mathematiques.md`, `sciences-industrielles.md`, `informatique.md`.

Consignes des rédacteurs (sous-agents), dans le scratchpad des sessions, non versionnées : `p2a/maths/CONSIGNES.md` et `PERIMETRES.md` (maths de 2ᵉ année), `p2a/an1/CONSIGNES-1A.md` (lots 1 à 8), `p2a/an1/CONSIGNES-POINT7.md` (lots 9 et 10). Les scripts Python des figures calculées sont eux aussi restés dans les scratchpads.
