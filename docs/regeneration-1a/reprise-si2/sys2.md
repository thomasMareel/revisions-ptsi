# État — régénération 1A, chapitre sys2 (préfixe s2), base 7a4c5a5

Worktree : /home/user/revisions-ptsi/.claude/worktrees/agent-a24f78513c737b6bd (HEAD = 7a4c5a5, déjà remis à la base ;
**aucun fichier du dépôt modifié**, aucune commande git hormis le reset initial).

## Fait (lecture, vérification)

- Consignes, programme SI (si.txt : B2 S1/S2, C1 S2, C2 S1/S2, D2 S2, B3 S2) et tout le chapitre lus :
  cours (AU PROGRAMME + §1 à §8 + « Pour aller plus loin »), 10 méthodes, 11 exercices + Concours PT,
  44 cartes (index.html l. 23208-23254), simulateur drawSys2 (index.html, IIFE « SYSTÈME 2e ORDRE —
  RÉPONSE INDICIELLE », vers l. 29995-30161 ; panneau `s2-simu` vers l. 14857 ; `#s2-canvas{ --h:440px; }`
  vers l. 2350 ; ligne resize commune l. 19950 à ne pas casser).
- Tous les calculs numériques du cours, des méthodes et des exercices refaits : **justes** (abaque, tables
  t_r5%·ω0 et t_m·ω0, dépassements, identifications, Concours PT, Δω exo 06 = 1,0025e4).
  Script : calc/abaque.py, calc/abaque2.py (t_r5%·ω0 min ≈ 2,86 en ξ* = 0,690 ; marches en ξ = 0,430 et 0,303).
- Aperçu initial (ordinateur) : ✓ aucun problème, 3 avertissements « formule qui défile » dans le cours
  (captures et rapport : avant/).

## Reste à faire (dans l'ordre)

1. **Inventaire** `inventaire.md` (tableau capacité | § | état | fait). Constat : presque tout ✅ ; 🔶 identification
   sur relevé fréquentiel (§4 n'a qu'un encadré), 🔶 stabilité (ξ < 0, règle des signes des coefficients).
2. **Cours** (`chapitres/sys2.html`) :
   - §1 : ajouter ξ < 0 → instable, critère « a₂p² + a₁p + a₀ stable ⟺ coefficients de même signe » ; mettre
     τ₁, τ₂ (paragraphe après la figure des pôles) dans une `.formula` (fractions en ligne trop lourdes) ;
   - §2 : couper en `aligned` la réponse pseudo-périodique (l. 130, défile de 145 px) et s(t_k) de la
     démonstration (l. 149, 113 px) ; le 3ᵉ avertissement (6 px) à trouver (D₁ l. 135 ou gain l. 263) ;
     figure des réponses indicielles : étiquette « ξ = 0,5 » touche la courbe ξ = 0,2 → la mettre vers
     (166, 50) et « ξ = 0,7 » vers (210, 63) ;
   - §4 : nouvel exemple « identifier sur un relevé fréquentiel » (avec figure SVG : points mesurés + modèle) et
     formule ξ² = (1 − √(1 − 1/Q_r²))/2 ; données prévues : plateau 6 dB (K = 2), phase −90° à 9 rad/s
     (ω₀ = 9), pic +6 dB au-dessus du plateau (Q_r = 2 → ξ = 0,259), contrôle ω_r = 8,4 rad/s ; essai
     (sinus de faible amplitude, régime permanent, plusieurs pulsations) ;
   - bloc AU PROGRAMME : citer « stabilité : définition, position des pôles » et l'identification fréquentielle.
3. **Méthodes** (10, le maximum) : enrichir la méthode 4 (« … ou l'identifier sur un relevé fréquentiel »).
4. **Exercices** (12, le maximum) : l'exo 02 double l'exo 07 (même D₁ = 30 %, ξ = 0,358) → le remplacer par une
   identification sur relevé fréquentiel (refaire chaque calcul).
5. **Cartes** (44 → 45 au plus) : ajouter **à la fin** « Comment reconnaître un 2e ordre sur une réponse
   indicielle ? » (tangente horizontale…) ou ξ depuis Q_r ; carte 23 : remplacer ωc par ω_BP dans la réponse
   (question inchangée, même rang) ; vérifier le rendu des cartes Unicode (cartes 4, 6, 18, 23) sur la capture
   « cartes ».
6. **Simulateur : refonte décidée** (ancien : pas de graduation de temps, encart des pôles qui masque la courbe
   et coupe les pôles, pas de Tp/t_m, pas de __grandeur/__nb) → `chapitres/interactif/sys2.js`,
   `window.drawSys2 = …`, retirer l'ancienne IIFE d'index.html, réécrire le panneau `s2-simu`
   (`data-s2-mode`, `#s2-badge`, `#s2-l1…l5`/`#s2-i1…i5`, contrôles `#s2-<id>-ctrl`), hausser `--h` (≈ 520 px).
   Modes prévus : réponses temporelles (ξ 0-2,5, ω₀, K, entrée échelon/impulsion/rampe/sinus, u = ω/ω₀ ;
   D₁, t₁, Tp, t_r5%, t_m ; plan des pôles à côté, dessous au téléphone) ; abaque (t_r5%·ω₀ en log-log + réponse
   réduite et bande) ; résonance (Bode gain/phase, ω_r, Q_r, K/2ξ, ω_BP, curseur u) ; boucle K/(p(1 + τp))
   (ξ = 1/(2√(Kτ)), ω₀ = √(K/τ), lieu des pôles, traînage a/K) ; identification (relevés bruités : nacelle §4,
   exo 07 ; superposer le modèle). Modèles : `chapitres/interactif/correcteurs.js` (I.toile, I.graphe,
   info/badge, data-corr-mode) et `premierordre.js`.
7. **Fiche** `fiches/src/sys2.html` (`data-annee="1"`, 2 pages), d'après fiches/README.md et modèles maxwell,
   serient, dyn2a ; `node tools/fiches.js sys2 --apercu --sortie=<sortie>/fiche` (pas `--site`).
8. **Vérifications** (consignes § 7) : `node tools/chapitres.js`, `validate.py`, `check_js.py`,
   `node --check chapitres/interactif/sys2.js`, suites `site` puis `mobile` avec `--chapitres=sys2`, aperçus
   ordinateur et `--telephone` (captures regardées), fiche.
9. **Livraison** : `bash …/regen/livrer.sh 7a4c5a5 "régénération 1A : sys2"`, puis `rapport.md` et rapport court.

## Notes

- Env Playwright : `export FONTCONFIG_FILE=/tmp/claude-0/-home-user/6f48d12f-3f0e-5709-96fa-34955b53c076/scratchpad/fonts.conf NODE_PATH=/opt/node22/lib/node_modules`.
- Aperçu : `node tools/apercu-chapitre.js sys2 --sortie=…/regen/sys2/<dossier>` (≈ 45 s).
- Une commande Bash composée (heredoc + chaîne) est refusée par l'isolation du worktree : écrire les scripts avec
  Write, puis les lancer seuls.
- Aucun test ne lit les identifiants de l'ancien simulateur s2 (grep fait) ; vidéo sys2 = video/slci/ch4,
  chapitres repérés par le contenu des §, garder numéros et titres des §.
