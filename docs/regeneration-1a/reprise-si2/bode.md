# État de la régénération 1A : chapitre `bode` (pause demandée le 2026-12-09)

Worktree : `/home/user/revisions-ptsi/.claude/worktrees/agent-adc8fa3fb2fda78a4`, remis sur la base `7a4c5a5`
(`git reset --hard 7a4c5a5` fait au début). **Aucun fichier du dépôt n'a encore été modifié** (git status propre).
Seul fichier écrit : `calc/verif1.py` (vérifications numériques) dans ce dossier.

## Fait (lecture et analyse)

- Lu : consignes, CLAUDE.md, `chapitres/bode.html` en entier (AU PROGRAMME, §1 à §9, Pour aller plus loin,
  10 méthodes, 10 exercices + 1 Concours PT), paquet `bodeCards` (32 cartes, `index.html` ≈ l. 23256),
  balisage du chapitre (`id="chap-bode"` ≈ l. 14925 ; panneau `bode-simu` vide à remplir), entrée vidéo
  (`video/slci/ch5` ; la vidéo dit « environ −112° » pour l'exemple 2 du §3), sections voisines
  (sys1 §4 §7, sys2 §3 §6, precision §4), modèles de simulateur (`premierordre.js`, `correcteurs.js`,
  balisage de `po-simu` et `corr-simu`), socle `commun.js` (toile, graphe, animer…), `fiches/README.md`,
  fiche modèle `fiches/src/correcteurs.html` (en-tête 1A : `data-annee="1"`, voir `fiches/src/mcc.html`).
- Programme (`/home/user/pdf-pt/prog/si.txt`) : B2 S1 signaux périodiques (l. 512-517) ; B2 S2 modèle de
  comportement depuis une réponse temporelle ou fréquentielle (l. 519-528) ; C2 S1 réponse temporelle,
  sinus en régime permanent (l. 860-869) ; C2 S2 « Allures des diagrammes réel et asymptotique de Bode »
  (l. 877) ; C2 S2 rapidité/bande passante (l. 880-892) ; D2 S2 choisir entrées/sorties pour identifier
  (l. 1097) ; D3 S2 erreurs de mesure (l. 1125) ; B3 S2 confronter modèle et mesures (l. 762) ; Black,
  Nyquist hors programme (l. 910). Physique PTSI (`ptsi.txt` l. 804-852) : décomposition d'un signal
  périodique fournie, filtrage d'un signal périodique (chapitre `filtres`).
- Aperçu de la base : `apercu-chapitre bode` (ordinateur, cours/meth/exos/cartes) → ✓ aucun problème.
- Tous les calculs du cours, des méthodes et des exercices refaits (à la main + `calc/verif1.py`) :
  justes, sauf les 3 points ci-dessous.

## Erreurs trouvées (à corriger)

1. §3, exemple 2 : phase en 10 rad/s = −111,47° (écrit « ≈ −112° ») → écrire « ≈ −111,5° » et marge
   « 68,5° » (texte de l'étape 4 **et** libellé SVG `φ(10) ≈ −112°` de la figure suivante).
2. Exercice 5 : légende de la figure « ωc0 ≈ 30,2 » alors que le texte (juste) dit 30,1 (calcul : 30,15).
3. Exercice 8, Q3 : écart de phase à 1 Hz = 3,4° (écrit 3,5°) ; « les autres points donnent 9,7 ms » →
   « entre 9,6 et 10,1 ms » (calculs : 10,1 ; 9,6 ; 9,7 ; 9,9 ms).

## Reste à faire (dans l'ordre)

1. `inventaire.md` (tableau capacité | § | état | ce qui a été fait) — contenu prévu :
   signaux périodiques (B2 S1) 🔶 → §10 ; sinus en régime permanent (C2 S1) ✅ §1 (+ sys2 §6) ; Bode réel et
   asymptotique ✅ §2-§7 ; modèle de comportement depuis réponse fréquentielle ✅ §5 §7, 🔶 lien temps ↔
   fréquence → §11 ; bande passante ✅ §5 §8 (formule du 2e ordre : renvoi sys2 §3) ; protocole D2 ✅ §9 ;
   erreurs de mesure D3 ❌ → complément §9 ; confrontation B3 ✅ §9 ; calcul numérique ⇆ I ✅ §4 ;
   marges → renvoi `stabilite` ; avance de phase, Black, Nyquist : hors programme ✅ signalés.
2. Cours (`chapitres/bode.html`), § 1 à 9 gardés (numéros et titres) :
   - AU PROGRAMME : ajouter §10, §11, erreurs de mesure (§9), sinus du 2e ordre (renvoi sys2 §6).
   - §1 : note sur une FTBO de classe 1 (réponse de K/p à E_m sin ωt depuis le repos :
     (K E_m/ω)(1 − cos ωt) = sinusoïde prévue par le Bode + constante K E_m/ω).
   - §2 : gain K < 0 (même gain, phase décalée de 180°).
   - §3 : « esquisser la phase réelle d'un 1er ordre » : droite (échelle log) de 0° en 0,1/τ à −90° en
     10/τ, −45° en 1/τ, écart ≤ 5,7° (cohérent avec sys1 l. 676 « asymptote oblique… Bode §3 ») ;
     corrections du point 1.
   - §9 : complément « précision d'un relevé » : δφ = 360° f δt (résolution temporelle), avec N points
     par période la phase est connue à 360°/N près ; exemple chiffré (1 ms : 0,72° à 2 Hz, 18° à 50 Hz).
   - **§10 nouveau** « ENTRÉES PÉRIODIQUES : SUPERPOSER LES SINUSOÏDES » : superposition (linéarité),
     composante continue (point de fonctionnement : s = K E₀ + |H|E_m sin(ωt + φ) en classe 0),
     harmoniques (décomposition fournie, renvoi au chapitre de physique `filtres`), non-linéarité =
     fréquences nouvelles. Exemple : MCC sous hacheur 0/24 V, rapport cyclique 0,5, 1 kHz :
     u = 12 V + (2·24/π)[sin ωt + (1/3) sin 3ωt + …] (fondamental 15,3 V) ; Ω/U = 10/(1 + 0,1p) :
     vitesse moyenne 120 rad/s, ondulation du fondamental ≈ 10·15,3/(0,1·6283) ≈ 0,24 rad/s (0,2 %),
     harmonique 3 neuf fois plus petite ; constante électrique négligée (surestime l'ondulation).
   - **§11 nouveau** « TEMPS ET FRÉQUENCE : DEUX LECTURES D'UN MÊME MODÈLE » : tableau
     modèle | réponse indicielle | Bode | paramètres ; correspondances : palier BF ↔ gain statique ;
     classe ↔ pente BF ↔ rampe ; écart de degrés n − m ↔ pente HF −20(n − m) ↔ départ (saut si 0,
     pente non nulle si 1, tangente horizontale si 2 : théorème de la valeur initiale) ; résonance
     (ξ < 0,71) ↔ dépassement (ξ < 1) ; bande passante ↔ t_r5% (produit ≈ 3) ; retard ↔ phase qui plonge ;
     un exemple chiffré.
   - Corrections exercices 5 et 8 (points 2 et 3).
3. Méthodes : 10 existantes (justes) ; en ajouter 1 ou 2 (entrée périodique ; passer du Bode à
   l'allure indicielle) dans la limite de 10 → plutôt enrichir/remplacer sans dépasser 10, ou rester à 10
   en fusionnant (à décider) ; garder « Pièges classiques ».
4. Exercices : 11 justes ; en ajouter 1 (entrée périodique / hacheur, ou relevé avec erreurs de mesure),
   12 au total, Concours PT en dernier.
5. Cartes (`const bodeCards`, 32) : ajouter à la fin ≈ 8 cartes (§10, §11, classe 1 et sinusoïde, K < 0,
   phase à main levée, précision de phase 360°/N, non-linéarité = nouvelles fréquences…) ; aucune
   déplacée ; cartes existantes justes (rien à corriger repéré).
6. Simulateur `drawBode` (`chapitres/interactif/bode.js`, balisage dans le panneau `bode-simu`
   d'`index.html`, ligne `#bode-canvas{ --h:560px; }` dans la région SIMU **après `#en2-canvas`**
   pour éviter un conflit avec les autres rédacteurs). Conception arrêtée :
   - modes `data-bode-mode` : « Diagramme de Bode » (gain + phase, réels en encre du chapitre,
     asymptotes en tirets accent2, pentes écrites sur les segments, briques séparées en option, curseur ω
     réglable et au clic sur la toile) ; « Réponse à une sinusoïde » (deux voies e(t) / s(t) comme un
     oscilloscope, S_m et Δt = −φ/ω annotés, option « démarrer du repos ») ; « Identifier un relevé »
     (points mesurés d'un système caché, bruit fixe, à recouvrir avec le modèle ; écarts max en dB et en °).
   - réglages : exemple du cours (select : §1, §3 ex. 1 et 2, §6 ×2, §7, §8, exo 3, dérivateur filtré),
     K (log), intégrateur/double intégrateur/dérivateur (select), 1er ordre τ₁, 1er ordre τ₂, zéro τ_z,
     2e ordre ω₀ et ξ, retard T (cases + curseurs log, curseur caché si la case est décochée), ω (log).
     État exact gardé dans un objet (les préréglages ne passent pas par l'arrondi des curseurs).
   - asymptotes : ξ ≥ 1 tracé comme deux 1ers ordres (cassures ω₀(ξ ± √(ξ² − 1))), ξ < 1 une cassure −40 ;
     retard : pas d'asymptote de phase ; phase réelle continue (somme des arguments, atan2 du 2e ordre).
   - réponse depuis le repos exacte : s = s_ss − C e^{At} x_ss(0) (partie strictement propre R/D en forme
     compagne, x_ss(0) = Im((jωI − A)⁻¹B), e^{Ah} par mise à l'échelle et élévations au carré), retard =
     décalage de T ; la partie polynomiale (dérivateur) n'a pas de transitoire pour t > 0.
   - conventions du test : `#bode-canvas`, `#bode-badge`, `#bode-l1…l5` / `#bode-i1…i5`, `window.drawBode`,
     `dessiner.etat`, couleurs `__CV`/`T.chap`, `I.nb`, libellés ≥ 12 px, gabarit compact au téléphone.
7. Fiche `fiches/src/bode.html` (`data-annee="1"`, `data-mat="si"`, domaine « Automatique », modèle
   `correcteurs.html`), 2 pages ; `node tools/fiches.js bode --apercu --sortie=<ce dossier>/fiche`.
8. Contrôles : `node tools/chapitres.js`, `validate.py`, `check_js.py`, `node --check
   chapitres/interactif/bode.js`, apercu ordinateur et `--telephone` (captures regardées), suites `site`
   et `mobile` sur `bode` (l'une après l'autre), fiche ✓.
9. Livraison : `bash …/regen/livrer.sh 7a4c5a5 "régénération 1A : bode"`, puis `rapport.md` et rapport court.

## Notes pour reprendre

- Avant Playwright : `export FONTCONFIG_FILE=/tmp/claude-0/-home-user/6f48d12f-3f0e-5709-96fa-34955b53c076/scratchpad/fonts.conf NODE_PATH=/opt/node22/lib/node_modules`.
- Lancer les scripts Python depuis le worktree (un `cd` vers le scratchpad dans une commande composée est refusé).
- Valeurs vérifiées utiles : §8 ωc0 = 7,86 rad/s, Mφ = 51,8° ; concours C2 = 4,92 rad/s (1,25 ωc0) ;
  exo 2 coupure exacte 24,94 rad/s ; exo 7 ω(−180°) = 16,32 rad/s, gain −4,27 dB.
- Bande passante d'un 2e ordre : déjà dans sys2 §3 (ω_BP) → renvoi, pas de doublon.
- Bouton « Valeurs par défaut » : code ≈ l. 36024 d'`index.html` (vérifier s'il remet aussi les `<select>`).
