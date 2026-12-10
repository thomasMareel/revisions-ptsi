# État de la mission `sequentiel` (préfixe `seq`, lot SI-2) — pause du 2026-12-09

Base : `7a4c5a5` (worktree remis dessus par `git reset --hard 7a4c5a5`, conformément au § 0 des consignes).
**Aucun fichier du dépôt modifié** à ce jour (worktree propre). Rien livré.

## Fait (lecture et analyse)

- Consignes (`git show 7a4c5a5:docs/regeneration-1a/consignes.md`), CLAUDE.md, gabarit simulateur,
  `docs/interface.md` › Simulateurs / Schémas interactifs, `docs/schemas-simulateurs.md` › Principes,
  `fiches/README.md`, modèle `chapitres/interactif/premierordre.js` + balisage `#po-simu`, `reseaux` (balisage).
- Programme SI (`/home/user/pdf-pt/prog/si.txt`) : lignes utiles
  - l. 268 A3 S1 liens entre chaînes : systèmes asservis et séquentiels ;
  - l. 300-306 A3 S1 **Analyser un algorithme** (⇆ I) : définition et appel d'une fonction, variables
    (type et portée), structures algorithmiques (boucles et tests) ;
  - l. 343-356 A3 S2 **Interpréter l'évolution temporelle d'un système séquentiel** : diagramme d'états ;
    état, transition, événement, condition de garde, activité et action ; commentaire : syntaxe SysML non
    exigible, structure fournie, à lire ou compléter ; **évolution des états et des variables représentée
    par un chronogramme** ;
  - l. 683-688 B2 S2 **Décrire le comportement d'un système séquentiel** : diagramme d'états
    (« la description graphique permet de s'affranchir d'un langage de programmation ») ;
  - l. 1212-1222 E2 S4 spécifications d'algorithmes ; l. 1312-1316 F2 S4 modification d'un programme
    (système séquentiel, structures algorithmiques).
  - **Logique combinatoire / algèbre de Boole : absente du programme** (le §1 le dit déjà : outil de lecture
    des conditions). Codage de l'information, carte programmable : `capteurs` §5 et §10 (renvoi, pas de
    doublon) ; `ingsys` §9 (liens asservi/séquentiel, robot de tonte) ; info : `pyctrl`, `pyfonc`.
- Chapitre actuel lu en entier : 8 § + « Pour aller plus loin » (bloc AU PROGRAMME présent), 7 méthodes,
  7 exercices (dont 07 concours écluse), 25 cartes ; onglets `fiche` et `simu` préparés (panneau
  `seq-simu` vide à remplir, `drawFn:'drawSeq'`, `CHAPTERS` l. 18328, bloc DOM l. 15051, cartes l. 23382).
- **Vérification des calculs existants : tout est juste** (figure §2, éclairage §3, lave-linge §4 et exo 4,
  portail §6-§7 et sa figure, tests assert, exo 1 tables et suites, exo 2, 3, 5, 6, écluse : T_r = 215 s,
  198 s + 17 s, 431 s, h = 0,63 m). Seule retouche de forme prévue : exo 7 Q6, écrire
  « (0,45 × 4,43)/(2 × 240) × 240 s » (le 240 du numérateur est t, celui du dénominateur A).

## Reste à faire (dans l'ordre)

1. `inventaire.md` dans ce dossier (tableau capacité | § | état | fait), d'après l'analyse ci-dessus :
   A3 liens ✅ §2 ; A3 S2 interpréter ✅ §3, §4, §7 mais 🔶 « variables dans un chronogramme » ;
   B2 décrire ✅ §5 ; A3 S1 analyser un algorithme 🔶 (types et portée effleurés au §6) ; F2/E2 S4 ✅ (intro).
2. Cours (`chapitres/sequentiel.html`), § gardés :
   - §2 : ajouter le front descendant ; §3 : cadre SysML « stm [bloc] nom » (une phrase) ;
   - §7 : complément « variables dans un chronogramme » + figure SVG (crédit c du distributeur en escalier
     sous la bande d'état) ;
   - **nouveau §9 « Analyser un algorithme de commande »** : types (bool, int, float, str), portée
     (locale/globale, piège d'une affectation sans `global`, pourquoi passer l'état en argument), définition
     et appel de fonction (paramètres, retour d'un tuple), boucles (`while True` non bornée / `for` sur un
     scénario), tests `if/elif/else` et ordre, **table de trace** pas à pas, spécification (docstring :
     rôle, entrées, sorties, préconditions) ; exemple : fonction qui compte les fronts d'une liste
     d'échantillons, puis anti-rebond par temporisation ; mettre à jour la liste « Programme officiel ».
3. Méthodes : garder 1-7 (renvois « méthode 4 » internes), ajouter 8 « Analyser un algorithme (table de
   trace, types, portée) », 9 « Écrire et vérifier une condition (table de vérité, De Morgan, gardes
   complémentaires) », 10 éventuelle « Chronogramme avec variables » ; puis encadré « Pièges classiques ».
4. Exercices (7 → 10, difficulté croissante, concours en dernier, renuméroter) : portillon de métro
   (★★, chronogramme avec variable n) ; analyse d'algorithme « compter les fronts » + rebonds + anti-rebond
   (★★, Python exécuté) ; passage à niveau à compteur de trains n, gardes [n = 0]/[n > 0], régions feux
   et barrières (★★★, avant le concours). Exécuter tout code Python.
5. Cartes 25 → ~40, ajoutées **à la fin** : types/portée, table de trace, spécification, chronogramme avec
   variable, front descendant, temporisation de surveillance, mémorisation d'une demande, priorité
   contour/sous-état, when vs garde, OU exclusif… Vérifier dans l'aperçu les cartes sans `\(` (9, 19, 20 :
   « do », « if ou elif », « time.sleep » risquent d'être mathématisés) ; corriger sur place si besoin.
6. Simulateur `drawSeq` (`chapitres/interactif/sequentiel.js`, `window.drawSeq = …`) + balisage du
   panneau `seq-simu` d'`index.html` + ligne `#seq-canvas{ --h:560px; }` (région SIMU, après `#cap-canvas`).
   Conception arrêtée :
   - 4 cas `data-seq-mode` (`.mode-switch` 2 × 2) : `memoire` « Mémoire et fronts » (montages marche-arrêt
     arrêt/marche prioritaire, télérupteur sur niveau/front ; cycles de durée réglable ; table de vérité,
     ligne courante surlignée ; chronogramme par cycles) ; `portail` (cours §5-§7, éventuellement version
     « arrêt intermédiaire » de l'exo 6 ; partie opérative simulée : course, fo/ff, cellule ; événement perdu
     signalé ; chronogramme tel, obs, fo, ff, MO, MF, bande d'état) ; `distributeur` (§5 : pièces, choix,
     annulation, garde évaluée, transitions internes, achèvement ; chronogramme avec crédit c en escalier) ;
     `lavage` (§4 : composite + 2 régions, **déterministe** : curseur « instant t » 0-52 min, eau froide,
     fuite à t ; configuration active, T(t), énergie : permet de vérifier l'exo 4).
   - Boutons d'événement : `<div class="seg seg-block" role="group" aria-label="Événements"
     style="grid-column:1/-1">` dans un `.control` (**pas** `.mode-switch` : la suite `site` exige un seul
     `aria-pressed` par `.mode-switch`) ; appui maintenu (pointerdown/up, clavier keydown/keyup sans
     répétition) avec appui mémorisé au moins un cycle ; style en ligne `user-select:none;
     touch-action:manipulation` ; conditions (obstacle, porte fermée) en cases à cocher.
   - Case `seq-anim` « Le temps s'écoule » (décochée si `I.moinsDAnimations()`), `I.animer({joue, avance})`
     avec pas de cycle fixe 20 ms simulés ; select « Vitesse du temps » ×1/×2/×5/×10.
   - Tests à satisfaire : ≥ 3 cas, toile peinte dans chaque cas, `#seq-badge` non vide, au plus une tuile
     `#seq-l1…l5/#seq-i1…i5` vide, toile non étirée, libellés ≥ 12 px, gabarit étroit (W < 560) soigné.
   - Aides : petit moteur de mise en page (boîtes dimensionnées par `measureText`, ancres de côtés,
     flèches `I.fleche`, étiquettes détourées), chronogramme générique (bit, num, bande d'état).
7. Fiche `fiches/src/sequentiel.html` (`data-annee="1"`, `data-mat="si"`), modèles `ingsys.html`,
   `maxwell.html` ; `node tools/fiches.js sequentiel --apercu --sortie=<ce dossier>/fiche`.
8. Contrôles (§ 7 des consignes, avec `export FONTCONFIG_FILE=/tmp/claude-0/-home-user/6f48d12f-3f0e-5709-96fa-34955b53c076/scratchpad/fonts.conf NODE_PATH=/opt/node22/lib/node_modules`) :
   `node tools/chapitres.js`, `validate.py`, `check_js.py`, `node --check`, aperçu ordinateur + téléphone
   (captures regardées), suites `site` et `mobile` `--chapitres=sequentiel` (l'une après l'autre).
9. Livraison : `bash …/regen/livrer.sh 7a4c5a5 "régénération 1A : sequentiel"`, `rapport.md`, rapport court.
