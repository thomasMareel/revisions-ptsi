# État de la mission `slci` (lot SI-2, base 7a4c5a5) — pause du 2026-12-09

## Fait
- Worktree remis sur la base : branche `worktree-agent-a166435c9b6d3cd65` = `7a4c5a5` (`git reset --hard`). **Aucun fichier du dépôt modifié.**
- Lu : `docs/regeneration-1a/consignes.md`, `docs/regeneration-1a.md`, `docs/programme-ptsi/sciences-industrielles.md` (modèle d'inventaire SI-1),
  `fiches/README.md`, `docs/interface.md` (Contenu, Simulateurs, Schémas interactifs, Onglet Fiche, Couleurs), `GABARIT-CHAPITRE.md` › simulateur,
  `docs/schemas-simulateurs.md` › Principes, programme SI (`/home/user/pdf-pt/prog/si.txt`, B2/C1/C2 l. 460-930), tout `chapitres/slci.html`,
  le paquet `slciCards` (52 cartes, index.html l. ≈ 25294), le simulateur `drawSlci` (index.html l. ≈ 28450-28905), `premierordre.js`, `commun.js` (toile, graphe).
- Un aperçu de référence (état de base) a été lancé en arrière-plan vers `…/regen/slci/apercu-base/` (sans effet sur le dépôt).

## Constat
- Cours déjà riche : bloc AU PROGRAMME + §1 à §8, 10 méthodes, 12 exercices (dont Concours PT), calculs vérifiés justes (§3, §5 : 40,07 E₀, §7, méthodes 4, 6, 8, 10).
- Programme couvert sauf **signaux périodiques** (S1, une phrase seulement : 🔶) ; « modèles des constituants » (B2 S3) à peine évoqué (colonne « Exemples » du §5) ;
  hypothèses de modélisation non regroupées. Voisins : `schblocs` §5 fait déjà la chaîne fonctionnelle → schéma-blocs (ne pas dupliquer, renvoyer) ;
  `sys1`, `sys2`, `bode` ont leurs propres simulateurs (drawSys1, drawSys2, drawBode).
- Exercices pas en difficulté croissante (exo 07 ★ après exo 06 ★★★) ; exos 03 et 04 = deux exercices hors programme (décomposition).
- Simulateur `drawSlci` (index.html) : 1er/2e ordre temporel + Bode, **doublon** de sys1/sys2/bode, axes sans graduations, nombres à point décimal dans la toile.

## Reste à faire (dans l'ordre)
1. `inventaire.md` (tableau capacité | § | état | fait) dans ce dossier.
2. Cours (`chapitres/slci.html`, § gardés) : §2 sous-partie « signaux périodiques » (sinusoïde, créneau = moyenne + fondamental + harmoniques, figure SVG) ;
   §6 h3 « modèles des constituants usuels » (tableau : capteur, variateur/hacheur, réducteur, poulies, vis-écrou, pignon-crémaillère → gains ; vitesse→position 1/p ;
   moteur CC → renvoi `mcc` ; réservoir, enceinte, retard) + encadré des **hypothèses** de modélisation (renvoi `schblocs` §5) ;
   §7 exemple « créneau périodique à travers un premier ordre » (superposition) ; mettre à jour le `.reveal` Programme officiel.
3. Méthodes : étendre la méthode 8 au signal périodique (rester à 10).
4. Exercices : fusionner 03 + 04 (hors programme, parties A/B) ; nouvel exercice « chauffage tout ou rien : entrée périodique » (moyenne + fondamental) ;
   ordre : 01, 07, 02, 05, 09, 10, 08, nouveau, 03+04, 06, 11, concours (renuméroter EXO 01…11 ; vérifier qu'aucun renvoi ne cite un numéro d'exercice).
5. Cartes (règle d'état : sur place, même rang ; ajouts en fin) : retoucher 1 (« équation diff. »), 3 (mélange formule/texte), 17 (stabilité : pôles de H ; FTBF pour un asservissement),
   19 et 20 (M_G, ω_π, M_φ hors \( \) : à écrire en \( \)), vérifier toutes dans l'aperçu « cartes » ; ajouter 2-3 cartes : signal périodique, modèles des constituants (52 → ≈ 55).
6. Simulateur : refonte dans `chapitres/interactif/slci.js` (`window.drawSlci = …`), ancien code retiré d'index.html (bloc « SLCI SIMULATEUR »), panneau `slci-simu` réécrit
   (badge `#slci-badge`, mesures `#slci-l1…l5`/`#slci-i1…i5`). Modes prévus : `t2` « Pôles et réponse indicielle » (plan complexe + réponse, ξ de −0,5 à 2 : instable/limite),
   `lect` « Lire S(p) » (K(1+T_z p)/((1+τ₁p)(1+τ₂p)) : s(0⁺), pente lim p²S, valeur finale, t₅%), `ent` « Entrées composées » (créneau, rampe saturée, sinusoïde : composantes et superposition),
   `euler` (pas h, exact vs Euler, |1+hλ|). Hauteur : ligne partagée `#opt-canvas, #lin-canvas, #slci-canvas, #flt-canvas{ --h:450px; }` (garder 450 si possible).
   **Contrainte du test `regressions` B3 (ne pas modifier le test)** : bouton `data-slci-mode="t2"`, curseurs `slci-K` (0,1-10 pas 0,1), `slci-w0` (0,5-20 pas 0,1), `slci-z`
   (valeurs 0,05 ; 1,2 ; 1,5 ; 2 atteignables, pas 0,025 depuis le min), tuile `.sim-info` dont le `.lbl` contient « t₅% » avec la valeur exacte à 2 % (apériodique ET ξ = 0,05, ω₀ = 0,5 :
   t₅% ≈ 120 s hors fenêtre) ; H = Kω₀²/(p²+2ξω₀p+ω₀²) ; courbe en `__CVchap`, qui part de s = 0 et atteint son palier dans les 10 % de droite (fenêtre fixée par le pôle lent) ;
   **axe des temps tracé en `C.ink`** (I.graphe trace son cadre en `muted` : ajouter la ligne s = 0 à l'encre, ≥ 30 % de la largeur, rangée la plus « encre » de la moitié basse) ;
   rien d'autre en couleur chap à gauche de la courbe (pôles en accent, axes du plan en muted). Test `interactions` : ≥ 3 cas, toile peinte, badge non vide, ≤ 1 mesure vide par cas.
7. Fiche `fiches/src/slci.html` (`data-annee="1"`, 2 pages) : `node tools/fiches.js slci --apercu --sortie=…/regen/slci/fiche` (pas `--site`).
8. Contrôles : `node tools/chapitres.js`, `apercu-chapitre.js slci` (+ `--telephone`, `--onglets=simu`, `cartes`), captures lues ; `validate.py` (seuls messages fiches tolérés),
   `check_js.py`, `node --check chapitres/interactif/slci.js`, suites `site`, `mobile` (`--chapitres=slci`) **et `regressions`** (B3), une à la fois, en arrière-plan.
9. Livraison : `bash …/regen/livrer.sh 7a4c5a5 "régénération 1A : slci"`, puis `rapport.md` et rapport court (≤ 25 lignes).

## Notes
- Aperçu de base (ordinateur) terminé : ✓ aucun problème, 3 avertissements « formule qui défile » à corriger : §5 (tableau des modèles, 99 px), §6 (tableau effort-flux, 44 px),
  une formule en ligne des Méthodes (22 px). Captures : `…/regen/slci/apercu-base/`.
- Env. Playwright : `export FONTCONFIG_FILE=/tmp/claude-0/-home-user/6f48d12f-3f0e-5709-96fa-34955b53c076/scratchpad/fonts.conf NODE_PATH=/opt/node22/lib/node_modules`.
- Vidéos : garder numéros et titres des §1-§8.
- Notations : ξ, ω₀, K, τ, \( \omega_{c0} \), \( M_\varphi \), \( M_G \), ε ; `\lt`/`\gt` ; `$$` jamais `\[`.
