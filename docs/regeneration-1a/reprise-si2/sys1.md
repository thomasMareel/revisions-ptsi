# État — régénération 1A, chapitre `sys1` (préfixe `s1`), lot SI-2, base `7a4c5a5`

Pause demandée le 2026-12-09. Worktree : `/home/user/revisions-ptsi/.claude/worktrees/agent-ace8835f90f21a9d1`
(remis à `7a4c5a5` par `git reset --hard` au début, comme le prévoient les consignes). Rien n'est livré, aucun commit.

## Fait

- Lu : `CLAUDE.md`, `docs/regeneration-1a/consignes.md`, `docs/regeneration-1a.md`, `livrer.sh`, `GABARIT-CHAPITRE.md`,
  `fiches/README.md`, `docs/interface.md` (Contenu, Simulateurs, Schémas interactifs), `docs/schemas-simulateurs.md` › Principes,
  le programme SI (`/home/user/pdf-pt/prog/si.txt` : B2 l. 485-530, B3 l. 760-780, C1 l. 785-800, C2 l. 855-910, D2/D3 l. 1075-1130),
  tout `chapitres/sys1.html` (Cours §1-§8 + Pour aller plus loin, 10 méthodes, 11 exercices + Concours), les 44 cartes
  (`const s1Cards`, l. ≈ 23160 d'`index.html`), le simulateur `drawSys1` (IIFE l. ≈ 30322-30413) et son panneau `s1-simu` (l. ≈ 14777).
- Aperçu de départ (`node tools/apercu-chapitre.js sys1`) : ✓ aucun problème, 1 avertissement : une formule de bloc du cours
  défile (97 px) — sans doute « Premier ordre retardé » (§7) : à couper en `aligned`.
- **Seule modification faite** (`chapitres/sys1.html`, bloc « AU PROGRAMME · PTSI ») : liste « Programme officiel » complétée
  (ordre, classe ; dérivateur et identification sur Bode au §7 ; choix des réglages de l'essai (D2) ; retard de traînage §3 ;
  théorème de la valeur finale ; stabilité par le pôle §1) et paragraphe « Relève de la 2ᵉ année » (filtres numériques passe-bas S3,
  nouveau complément « Pour aller plus loin »). Fichier cohérent (balises fermées). `node tools/chapitres.js` pas encore relancé.

## Reste à faire (dans l'ordre)

1. **Cours** (`chapitres/sys1.html`, § gardés, numéros et titres inchangés : vidéo `video/slci/ch3`) :
   - §1 : dans la `.def-box`, préciser « ordre 1, classe 0, aucun zéro ».
   - §2 : `.reveal` « Valeur finale et pente à l'origine par les théorèmes » : TVF \(\lim_{p\to0} pS(p) = KE_0\) ; TVI
     \(s(0^+) = 0\) ; \(s'(0^+) = \lim_{p\to\infty} p\,[pS(p) - s(0^+)] = KE_0/\tau\).
   - §3 : nommer le « retard de traînage » (terme du programme) ; écart par la TVF pour \(K = 1\) :
     \(\varepsilon(p) = \dfrac{a\tau}{p(1 + \tau p)}\) → \(a\tau\).
   - §6 : dans la démonstration, écart statique retrouvé par la TVF.
   - §7 : ligne « saut puis retour vers zéro » → dérivateur filtré \(\dfrac{K\tau p}{1 + \tau p}\) (réponse \(KE_0 e^{-t/\tau}\) ;
     dérivateur pur irréalisable) ; nouveau h3 « Reconnaître un modèle sur un diagramme de Bode » (tableau : gain, intégrateur,
     dérivateur, premier ordre, retard, intégrateur + premier ordre ; renvoi `bode`) ; couper la formule « Premier ordre retardé »
     en `\begin{aligned}` (avertissement de l'aperçu).
   - Pour aller plus loin : h3 « Lisser un relevé : le filtre numérique passe-bas du premier ordre » (Hors programme en PTSI,
     vu en 2ᵉ année S3) : \(y_{k+1} = y_k + \frac{h}{\tau_f}(x_k - y_k)\) = méthode d'Euler sur \(\tau_f y' + y = x\).
2. **Méthodes** (10, maximum atteint) : enrichir la 2 (TVF/TVI) et la 8 (dérivateur filtré, signatures de Bode).
3. **Exercices** (12 avec le Concours, maximum) : remettre en difficulté croissante, ordre visé : 01 (ident. indicielle ★),
   ancien 07 (performances ★, + Q4 rampe \(e = 0{,}5t\) avec \(K = 2\) : écart qui diverge), ancien 02 (RC ★★, + Q4 sortie aux bornes
   de R : \(\dfrac{\tau p}{1 + \tau p}\), dérivateur filtré, réponse \(5e^{-t}\)), 03, 04, ancien 06 (passer en ★★), ancien 09, ancien 05,
   ancien 08, ancien 10, ancien 11 (★★★), Concours. Renuméroter les `EXO nn`. Revérifier tous les calculs (Python).
4. **Cartes** (`const s1Cards`, sur place, même rang ; une seule ajout possible à la fin → 45) : c7 (réponse : « −1 sur l'asymptote
   logarithmique » → gain divisé par 10 par décade) ; c11 (réponse : capacité thermique massique, \(\tau = mc_p/(hS)\)) ; c17 (réponse :
   K a une unité ; amplification seulement si mêmes unités) ; ajouter à la fin une carte TVF/TVI (valeur finale \(KE_0\), pente
   \(KE_0/\tau\)). Regarder l'onglet « cartes » de l'aperçu (rendu de c1, c7, c15, c17…).
5. **Simulateur** : refonte prévue dans `chapitres/interactif/sys1.js` (`window.drawSys1 = …`, socle `__interactif` : `toile`, `graphe`,
   `animer`, `nb`), en retirant l'IIFE « SYSTÈME 1er ORDRE — RÉPONSE INDICIELLE » d'`index.html` (garder la ligne `resize` commune).
   Défauts de l'ancien : badge `.pseudo` (classe du 2ᵉ ordre), `withA` qui parse un hexadécimal, `dpr` lu une fois, une seule entrée
   (doublon du simulateur `slci`). Nouveau balisage du panneau `s1-simu` (conventions du test `interactions` : boutons
   `data-s1-mode`, badge `#s1-badge`, mesures `#s1-l1…l5` / `#s1-i1…i5`, toile `#s1-canvas`). Six cas prévus : Échelon (K, τ, E₀,
   équilibre de départ s₀, retard T, tangente ; 63 %, 95 %, 10-90 %, piège « 63 % de la valeur finale ») ; Rampe (a ; asymptote,
   écart, K ≠ 1) ; Impulsion (aire A, durée δ du rectangle → Dirac) ; Sinusoïde (ω en log, transitoire puis régime permanent, Sₘ, Δt,
   point sur le Bode) ; Boucle fermée (K_c, saturation de la commande : linéaire vs réel, commande u(t)) ; Identifier (relevés bruités
   à graine fixe : étuve §5, moteur §5, sonde §3, échangeur retardé ; curseurs du modèle dont min/max/value (attribut) sont posés par
   le JS au changement de relevé ; écart max en % de la variation). Hauteur : ligne `#s1-canvas, #int-canvas{ --h:430px; }`
   (région SIMU) à scinder si besoin (≈ 500 px). 6 boutons de mode : déjà vu ailleurs (auto-fit, 3 + 3).
6. **Fiche** `fiches/src/sys1.html` (`data-mat="si"`, `data-annee="1"`, modèles `maxwell`, `serient`, `dyn2a`), puis
   `node tools/fiches.js sys1 --apercu --sortie=<sortie>/fiche` → ✓, pages regardées (pas `--site`).
7. **Vérifications** (§ 7 des consignes) : `node tools/chapitres.js`, `python3 tools/validate.py` (seuls messages tolérés : fiches),
   `python3 tools/check_js.py`, `node --check chapitres/interactif/sys1.js`, aperçu ordinateur + `--telephone` (+ `--onglets=simu`),
   captures regardées ; `node tests/run.js --suite=site --chapitres=sys1` puis `--suite=mobile --chapitres=sys1` (une à la fois,
   en arrière-plan) ; éventuellement `interactions`.
8. **Inventaire** `<sortie>/inventaire.md` (tableau capacité | § | état | fait), puis **livraison** :
   `bash /tmp/claude-0/-home-user/6f48d12f-3f0e-5709-96fa-34955b53c076/scratchpad/regen/livrer.sh 7a4c5a5 "régénération 1A : sys1"`,
   `<sortie>/rapport.md` et rapport court (≤ 25 lignes).

## Notes pour reprendre

- Environnement Playwright : `export FONTCONFIG_FILE=/tmp/claude-0/-home-user/6f48d12f-3f0e-5709-96fa-34955b53c076/scratchpad/fonts.conf NODE_PATH=/opt/node22/lib/node_modules`.
- Inventaire déjà établi (à écrire) : tout le programme S1/S2 du chapitre est couvert ✅ ; 🔶 dérivateur et identification
  fréquentielle des modèles voisins (§7), TVF/TVI jamais utilisés explicitement, « retard de traînage » non nommé ; renvois :
  Bode détaillé → `bode`, précision générale → `precision`, stabilité → `stabilite`, Laplace/TVF → `slci`.
- L'amorce de `drawSys1` n'est posée que si l'ancien `drawSys1` d'`index.html` a disparu et si `__CHAPITRES.s.sys1` liste
  `drawSys1` (écrit par `node tools/chapitres.js` ; `livrer.sh` remet le manifeste à la base, l'intégrateur le régénère).
- Le bouton « Valeurs par défaut » remet `value` à `defaultValue` (attribut `value`) : pour les curseurs du mode Identifier,
  poser aussi l'attribut `value` quand le JS change de relevé.
