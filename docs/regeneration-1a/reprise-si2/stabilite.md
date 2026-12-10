# État — régénération 1A, chapitre `stabilite` (préfixe `stab`), lot SI-2

Base : `7a4c5a5` (worktree remis sur cette base par `git reset --hard 7a4c5a5`). **Aucun fichier du
worktree n'est encore modifié** (`git status` propre) : la pause est tombée pendant la phase d'analyse.

## Fait (lecture et analyse uniquement)

- Lu : `docs/regeneration-1a/consignes.md` (en entier, version de la base), `CLAUDE.md`, programme SI
  (`/home/user/pdf-pt/prog/si.txt`, lignes 355-480, 735-920), chapitre `chapitres/stabilite.html` en entier
  (8 § + « Pour aller plus loin », 9 méthodes, 10 exercices + 1 Concours PT), paquet `stabCards` (41 cartes,
  `index.html` ≈ l. 23293), panneau `stab-simu` (≈ l. 14983, encore vide : « à écrire »), entrée `CHAPTERS`
  (`drawFn:'drawStab'` déjà posé), table `__VIDEOS` (vidéo `video/slci/ch6`, ne cite pas de numéro de §),
  sections voisines (sys2 §5 §7, bode §8, precision §1 §5), simulateurs modèles (`premierordre.js`,
  `correcteurs.js` : bode/marges/Routh/expm réutilisables comme modèle d'écriture), `commun.js`
  (`I.toile`, `I.graphe`, `I.affiche`, `I.animer`), CSS SIMU (hauteurs `--h` ; téléphone : hauteur
  = min(0,72·h, 48vh), toile collante).
- Aperçu de base des cartes : `…/regen/stabilite/base-cartes/` (✓ technique, mais rendu médiocre).

### Programme (exigible S2, 1ʳᵉ année)
C2 « Déterminer les performances d'un système asservi » : stabilité (définition, amortissement, position
des pôles dans le plan complexe, marges de stabilité) ; C1 « Proposer une démarche d'évaluation » : critères
du cahier des charges (marges, amortissement, dépassement relatif) ; B3 (S2) « Vérifier la cohérence du
modèle… critères de performances ». Commentaire : **Routh, Nyquist, Black-Nichols hors programme**.
Réglage des correcteurs : S3/S4 (2ᵉ année). Le chapitre actuel couvre déjà presque tout (✅).

### Vérifications de calcul faites (à la main, tout juste)
§1 à §8, méthodes 1 à 9, exercices 1 à 10 et Concours (B1, B2, C1, C3, D1, D2) : valeurs retrouvées.
Restent à vérifier numériquement (script Python) : §4 ωc0 = 2,49 / Mφ = 31,7° / « dépassement ≈ 40 % » ;
§6 t5% = 1,47 s (pôles −2 ± 3j) et le tableau Mφ ↔ ξ ↔ D1 (30/45/60/70°) ; §8 pôles −8,8 ± 18,9j pour
K = 22 et réglage K ≈ 16 avec retard 10 ms (ωc0 13,3, MG 13 dB) ; méthode 1 pôles 0,36 ± 0,99j ;
exo 8 t5% = 1,06 s ; Concours C2 pôles −4,4 ± 9,5j et −101.

### Erreurs / faiblesses repérées
1. **Concours PT, solutions C1 et D2** : `<div class=\"formula\">` (guillemets échappés dans le HTML) :
   la classe n'est pas « formula » → à corriger en `<div class="formula">` (3 occurrences).
2. **Cartes 1 à 25** mal rendues par `flashPretty` (Mφ, HBO(jωc0), « −gainlu », 20log, Klim, ωπ en
   italique) : réécrire **les réponses** en `\\( … \\)` en gardant la question (appariement direct par la
   question) ; si une question doit changer (ex. « Mφ » → `\\(M_\\varphi\\)`), ne pas toucher sa réponse,
   ou s'assurer que ses voisines gardent leur question. Ne pas toucher la carte 41 (dernière). Carte 4 :
   « MG ≥ 6 dB » → « 6 à 10 dB » (cohérence §4).
3. Exercices 1-6 d'ancien style (« → », « ✓ », `\frac` en ligne) : à reprendre (texte, `\dfrac`).
4. Exos 6 (avance de phase) et 7 (PI) : surtout de 2ᵉ année, déjà signalés dans le titre ; à garder
   signalés (« Hors programme en PTSI (vu en 2ᵉ année) »), éventuellement à alléger.

## Reste à faire (dans l'ordre)

1. Script Python de vérification des valeurs listées ci-dessus ; corriger ce qui est faux.
2. `inventaire.md` dans ce dossier (tableau capacité | § | état | fait).
3. Cours (`chapitres/stabilite.html`), § gardés :
   - §1 : compléments courts — pôle simple en 0 dans la FTBF = limite aussi (échelon → rampe) ; la
     stabilité ne dépend pas de l'entrée (consigne ou perturbation : même dénominateur 1 + FTBO) ;
   - **nouveau §9** « Évaluer la stabilité par le calcul numérique et la mesure » (B3, ⇆ I) : pôles par
     `numpy.roots`, ωc0 et Mφ par dichotomie (code Python exécuté et testé), marges lues sur un relevé
     expérimental et confrontées au modèle (dépassement mesuré vs prévu par Mφ) ;
   - bloc « AU PROGRAMME · PTSI » : ajouter le renvoi B3 → §9 ;
   - corriger le bogue `class=\"formula\"`.
4. Méthodes : 9 → 10 (méthode « calcul numérique / confrontation à la mesure »), retouches.
5. Exercices : 11 → 12 (un exercice §9 : relevé expérimental ou Python), reprise du style des exos 1-6.
6. Cartes : réécriture des cartes 1-25 (règle ci-dessus) + 3 ou 4 cartes en fin (§9, perturbation,
   pôle en 0) → ≤ 45.
7. **Simulateur `drawStab`** (`chapitres/interactif/stabilite.js`, balisage dans `stab-simu`, ligne
   `#stab-canvas{ --h:560px; }` dans la région SIMU près de `#corr-canvas`). Conception arrêtée :
   - réglages : `stab-forme` (select, cas du tableau du §7 : K/(1+τ₁p) ; K/((1+τ₁p)(1+τ₂p)) ;
     K/((1+τ₁p)(1+τ₂p)(1+τ₃p)) ; K/(p(1+τ₁p)) ; K/(p(1+τ₁p)(1+τ₂p)) [défaut] ; K/(p²(1+τ₁p)) ;
     K(1+τₐp)/(p²(1+τ₁p)) [τ₂ relabellisé τₐ]) ; τ₁, τ₂, τ₃ (curseurs log 0,005-5 s ; défaut 0,5 / 0,05 / 1) ;
     retard T (0-0,5 s, défaut 0) ; K (curseur log 0,1-1000, défaut 4 : exemple du §4, Mφ ≈ 32°,
     MG ≈ 15 dB, K_lim = 22) ; case « trajet des pôles quand K varie » (signalé : lieu des racines hors
     programme) ;
   - modes `data-stab-mode` : « Pôles et réponse » (plan complexe à échelle égale, demi-plans teintés,
     droites ξ = 0,7, pôles hors cadre marqués au bord ; réponse indicielle de la BF avec bande ±5 %) ;
     « Bode et marges » (ωc0, Mφ, ωπ, MG comme `correcteurs.js`) ; « Balayage du gain » (Mφ(K) et MG(K),
     K_lim et K pour Mφ = 45° marqués) ; compact (< 560 px) : graphes empilés ;
   - calcul : Bode exact (phase continue + −ωT) ; stabilité par le critère du revers (|FTBO| monotone
     décroissant dans tous les cas proposés, BO stable) ⇒ intervalle(s) de K stables par balayage +
     dichotomie (cas zéro + retard : K_min < K < K_max possible) ; pôles : racines du polynôme
     caractéristique (Durand-Kerner + polissage de Newton) ; avec retard : Padé (4,4) pour les points de
     départ puis Newton sur l'équation exacte p^α D(p) + K N(p) e^(−Tp) = 0 (racines les plus à droite) ;
     réponse indicielle : modèle d'état en chaîne (premiers ordres, intégrateurs, zéro en sortie), boucle
     fermée exacte (expm) sans retard, file de retard (h = T/m) avec retard ; D₁ et t5% mesurés ;
   - tuiles `stab-l1…l5`/`stab-i1…i5`, badge `#stab-badge` (instable/limite : classe `critique`),
     `dessiner.etat` exposé ; écrire avec `I.nb`, couleurs `T.C`, `T.chap`, libellés ≥ 12 px ;
   - valider hors navigateur (node) : cohérence revers ↔ pôles sur une grille de cas, K_lim = 22 (§4),
     8 pour (1+p)³, 6 (méthode 2), 220 (§8).
8. Fiche `fiches/src/stabilite.html` (`data-annee="1"`, modèles `maxwell`, `serient`, `dyn2a`, lire
   `fiches/README.md`) ; `node tools/fiches.js stabilite --apercu --sortie=<ce dossier>/fiche`.
9. Contrôles (§ 4 et § 7 des consignes) : `node tools/chapitres.js`, `apercu-chapitre.js stabilite`
   (+ `--telephone`, `--onglets=simu`, `cartes`) avec captures regardées, `validate.py`, `check_js.py`,
   `node --check chapitres/interactif/stabilite.js`, suites `site` puis `mobile` (`--chapitres=stabilite`,
   l'une après l'autre, en arrière-plan). Exporter avant Playwright :
   `FONTCONFIG_FILE=/tmp/claude-0/-home-user/6f48d12f-3f0e-5709-96fa-34955b53c076/scratchpad/fonts.conf NODE_PATH=/opt/node22/lib/node_modules`.
10. Livraison : `bash …/regen/livrer.sh 7a4c5a5 "régénération 1A : stabilite"`, puis `rapport.md` et
    rapport court (≤ 25 lignes).

## Notes pour reprendre

- Fichiers autorisés : `chapitres/stabilite.html`, `const stabCards` d'`index.html`, panneau `stab-simu`
  d'`index.html`, `chapitres/interactif/stabilite.js` (à créer), `fiches/src/stabilite.html`, une ligne
  `--h` dans la région SIMU. Rien d'autre.
- Notations : ξ, ω₀, ω_c0, ωπ, Mφ (`M_\varphi`), M_G, K_lim, T_max ; marges usuelles Mφ ≥ 45°,
  MG ≥ 6 à 10 dB (le §8 et le Concours utilisent 10 dB).
- Voisins (pas de doublon, renvois) : `schblocs` (FTBO/FTBF), `sys2` §5 §7 (pôles dominants, traduire un
  cahier des charges), `bode` §8 (BF depuis la BO, résonance), `precision` §5 (dilemme stabilité-précision),
  `correcteurs` (2ᵉ année).
