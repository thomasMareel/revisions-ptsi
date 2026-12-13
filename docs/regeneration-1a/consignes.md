# Consignes des rédacteurs — régénération de la 1ʳᵉ année

Mission d'un rédacteur : **un chapitre de 1ʳᵉ année**, porté au niveau des chapitres de 2ᵉ année. Plan
général et suivi : `docs/regeneration-1a.md`. Ces consignes complètent `CLAUDE.md`, qui fait foi.

## 0. Cadre de travail

- Tu travailles dans **ton worktree git** (le dossier courant : `git rev-parse --show-toplevel`). Ne touche
  **jamais** `/home/user/revisions-ptsi` ni un autre worktree. **Aucune commande git**, sauf la livraison
  finale (§ 8). Pas de sous-agent. Seule exception, au tout début : si `git rev-parse --short HEAD` ne
  donne pas le commit de base de ta mission, lance `git reset --hard <base>`.
- Tout en français. Lis d'abord `CLAUDE.md` (en entier), puis les passages utiles de
  `GABARIT-CHAPITRE.md`, `docs/interface.md` (sections citées plus bas) et `fiches/README.md`.
- Conteneur : avant toute commande Playwright (outils, tests, fiches) :
  `export FONTCONFIG_FILE="$(git rev-parse --show-toplevel)/tools/regen/fonts.conf" NODE_PATH=/opt/node22/lib/node_modules`.
  Ne lance ni `npm install` ni `npx playwright install`. Une commande longue : en arrière-plan.
- Ton dossier de sortie (essais, captures, journaux, fiche en aperçu) : `<sortie>`, chemin donné dans ta mission
  (bloc-notes, perdu si le conteneur change). Le **rapport** et l'**inventaire** vont, eux, **dans le dépôt**
  (§ 1 et § 8) : ils partent avec ta livraison.
- `index.html` (≈ 3 Mo) ne se lit **jamais** en entier : ancres `grep -n`, puis `sed -n 'A,Bp'`.

## 1. Inventaire du programme (avant d'écrire)

- Programme officiel PTSI (2021), en texte (s'il manque : `bash tools/regen/programmes.sh`) : SI `/home/user/pdf-pt/prog/si.txt` (lignes marquées **S1**
  ou **S2** ; S3/S4 = 2ᵉ année), physique-chimie `/home/user/pdf-pt/prog/ptsi.txt`, maths
  `/home/user/pdf-pt/prog/ptsi_maths.txt`, informatique `/home/user/pdf-pt/prog/info.txt` (1ʳᵉ année).
  Lis la partie du programme qui concerne ton chapitre **et ses commentaires** ; repère aussi les
  capacités qu'un chapitre voisin traite déjà (pas de doublon : on y renvoie).
- Lis **tout** ton chapitre (`chapitres/<id>.html` : Cours, Méthodes, Exercices ; par morceaux), son
  paquet de cartes (`grep -n 'const <prefix>Cards' index.html`) et son simulateur s'il en a un.
- Écris l'inventaire dans **`docs/programme-ptsi/<matière>/<id>.md`** (`<matière>` : `physique-chimie`,
  `mathematiques`, `informatique` ; titre `### Inventaire du programme : « <nom> » (<id>)`) : un tableau « capacité exigible (texte du programme, abrégé) | § du
  cours | état (✅ couvert au niveau attendu · 🔶 à approfondir · ❌ absent · ⚠️ hors programme présenté
  comme exigible) | ce que tu as fait ».

## 2. Révision approfondie du cours (`chapitres/<id>.html`)

But : **tout le programme**, au niveau d'un concours PT, juste, clair, bien illustré.
- **Garder les § existants** (numéros et titres : vidéos et cartes y renvoient ; on peut retoucher le
  texte d'un titre sans changer son numéro) ; ce qui manque va dans de nouvelles sections **à la suite**,
  ou dans la section qui convient si c'est un complément court.
- Bloc « AU PROGRAMME · PTSI » en tête (le garder ou le créer) : `.reveal` « Programme officiel »
  listant les capacités exigibles **du programme réel** (texte officiel, abrégé fidèlement) avec renvoi aux §.
- Compléter les ❌/🔶, corriger toute erreur (physique, calcul, unité, notation, signe), **réécrire les
  passages faibles** (explication trop courte, saut logique, exemple absent). Chaque notion : définition,
  propriété/loi (encadrés `.def-box`, `.prop-box`), formule en `.formula` avec `data-nom`, exemple
  d'application chiffré, figure si elle aide (SVG aux couleurs du thème : `.svg-*`, `.lab-*` ; vecteurs en
  **gras** dans les SVG).
- Hors programme : signalé **sur place** (encadré « Hors programme en PTSI (vu en 2ᵉ année) » ou
  « (pour aller plus loin) »), jamais présenté comme exigible ; ne rien supprimer de juste.
- Notations communes : `CLAUDE.md` › « Rédaction des contenus » (ξ, ω₀, Q, τ = 2Q/ω₀, \(\vec{\mathcal M}\),
  \(\vec\Gamma\), E(X), V(X), rg, ch, sh…). Cohérence avec les chapitres voisins et la 2ᵉ année.
- **Rédaction originale** : ni manuel, ni web, ni le dépôt `cours-pt-spe`. Exemples et exercices inventés.

## 3. Méthodes, exercices, cartes

- **Méthodes** (panneau Méthodes, `.method-box`, étapes `<span class="step">`) : 6 à 10, une par
  savoir-faire du programme, chacune avec un exemple court ; « Pièges classiques » à la fin.
- **Exercices** (`.exo` dans `.exo-wrapper`, `.num`, `h3`, `.statement`, bouton « Voir la solution »
  + `.solution`) : 8 à 12, difficulté croissante, solutions **complètes et vérifiées** (refais chaque
  calcul ; Python exécuté si code), dont un « Concours PT » (`.exo.concours`) en fin. Garder les
  exercices justes existants (retouchés si besoin).
- **Cartes** (`const <prefix>Cards` dans `index.html`) : 30 à 45 au total, couvrant tout le programme,
  `cat:'form'` pour une formule, `cat:'val'` pour une valeur. **Règle d'état (INTOUCHABLE, `CLAUDE.md` ›
  « Flashcards »)** : ajouter des cartes **à la fin** du paquet ; corriger une carte **sur place** (même
  rang), en retouchant soit la question soit la réponse si possible ; ne pas déplacer de cartes ; ne
  supprimer une carte que si elle est fausse ou en double. Formules des cartes : Unicode par défaut ; dès
  qu'une carte mêle phrase et formules de façon ambiguë (l'aperçu des cartes le montre : « 2D », « B ? »,
  mots en italique mathématique), l'écrire **entièrement** en `\\( … \\)` (antislash doublé dans la chaîne JS).
- Hors programme dans les cartes : « Hors programme en PTSI (…) : » en tête de la réponse.

## 4. Affichage parfait (contrôle obligatoire)

- Formules : `\( … \)` en ligne, `$$ … $$` en bloc (**jamais** `\[ … \]`) ; `\lt`/`\gt` dans une formule ;
  pas de macro d'extension (`\cancel`, `\ce`, `\si`, `\unicode`…) ; formule longue : `.formula` + `$$`,
  coupée en deux lignes (`\begin{aligned}`) si elle dépasse ≈ 60 caractères. Notations « X_y » hors
  formule : `\( X_y \)` (`python3 tools/validate.py --souligne`).
- Après chaque grande étape :
  `node tools/chapitres.js && node tools/apercu-chapitre.js <id>` puis `… --telephone` : **✓ aucun
  problème** exigé (TeX en clair, erreur MathJax, débordement, schéma vide, erreur JS…), avertissements
  « formule qui défile » (bloc ou formule en ligne `.mj-large`) sur ordinateur à corriger, et sur téléphone
  autant que possible (formule coupée en `aligned`, phrase scindée) ; puis **regarde les captures** (`tests/sortie/apercu/<id>/`,
  `…-tel/`) avec l'outil Read : formules bien composées, rien de coupé ni de superposé, figures lisibles,
  cartes propres (onglet « cartes » : toutes les cartes rendues en liste). Corrige et recommence.

## 5. Simulateur et schémas

- Si ta mission annonce un **nouveau simulateur** (`drawFn` donné) : l'onglet est déjà préparé dans
  `index.html` (`<section class="panel" id="<prefix>-simu"><div class="sim-wrapper">…` dans le bloc du
  chapitre : remplis-le) ; le code va dans **`chapitres/interactif/<id>.js`** (`window.<drawFn> = …`),
  jamais dans `index.html`. Lis `GABARIT-CHAPITRE.md` › « Ajouter un simulateur », `docs/interface.md` ›
  « Simulateurs » et « Schémas interactifs et simulateurs à la demande », `docs/schemas-simulateurs.md`
  › « Principes », et deux simulateurs récents comme modèles (`chapitres/interactif/cotation.js`,
  `chapitres/interactif/premierordre.js`, et le balisage de leur onglet dans `index.html`). Règles :
  couleurs du thème seulement (`__CV()`, `__CVA`, `__CVchap(canvas)`, variables CSS), libellés ≥ 12 px,
  `__grandeur`, `window.__nb`, téléphone (gabarit étroit) ; un simulateur **pédagogique** : quelques
  réglages qui changent un résultat du cours, valeurs affichées, lecture guidée ; **au moins 3 cas**
  (boutons `data-<prefix>-mode`, exigés par la suite `interactions` pour tout simulateur de
  `chapitres/interactif/`), chacun peignant la toile, badge renseigné, au plus une mesure vide. Si, après réflexion, un
  simulateur n'apporte rien à ce chapitre, dis-le dans ton rapport (l'onglet sera retiré).
- Chapitre qui a déjà un simulateur : le vérifier (justesse, lisibilité, téléphone) ; le corriger ou
  l'enrichir si utile (s'il est dans `index.html`, une refonte va dans `chapitres/interactif/<id>.js`).
- Schémas du cours : figures SVG fixes, ou schéma interactif (`<figure class="schema interactif"
  data-interactif="nom" …>` + code dans `chapitres/interactif/<id>.js`) quand le mouvement aide.
- Contrôle : `node tools/apercu-chapitre.js <id> --onglets=simu` (et `--telephone`), et regarde.

## 6. Fiche de révision (`fiches/src/<id>.html`)

- L'onglet « Fiche » est déjà préparé. Écris la fiche selon `fiches/README.md` et les modèles validés
  (`fiches/src/maxwell.html`, `serient.html`, `dyn2a.html`), avec **`data-annee="1"`** sur l'`<article>`
  (en-tête « PTSI · 1ʳᵉ année »). Source : **ton cours révisé** seulement. Deux pages A4 (trois au plus,
  la dernière bien remplie).
- Composer : `node tools/fiches.js <id> --apercu --sortie=<sortie>/fiche` → « ✓ » exigé ; regarde chaque
  page (PNG) : lisibilité, colonnes équilibrées, rien de coupé. **Ne lance pas** `--site`.

## 7. Vérifications finales

Dans ton worktree :
1. `node tools/chapitres.js` puis `python3 tools/validate.py` → seuls tolérés : les messages sur les
   **fiches** (registre non régénéré : c'est l'intégrateur qui le fait) ;
2. `python3 tools/check_js.py` → `blocs en erreur: 0` ; `node --check chapitres/interactif/<id>.js` ;
3. `node tests/run.js --suite=site --chapitres=<id>` et `--suite=mobile --chapitres=<id>` → OK (en
   arrière-plan si besoin ; jamais deux suites lourdes en même temps) ;
4. `node tools/apercu-chapitre.js <id>` et `--telephone` → ✓, captures regardées ;
5. fiche → ✓, pages regardées.

## 8. Livraison

Écris d'abord ton compte rendu dans **`docs/regeneration-1a/comptes-rendus/<id>.md`** (titre
`# Rapport — régénération 1A : <id> (<nom>), lot <lot>`, puis le détail), puis livre :
`bash tools/regen/livrer.sh <base> "régénération 1A : <id>"`
(`<base>` donné dans ta mission) : il remet les données générées dans leur état de base et commite tout
(chapitre, cartes, simulateur, fiche, inventaire, compte rendu). Rends enfin un **rapport court** (≤ 25 lignes) : ce qui a été ajouté ou
corrigé (§ nouveaux, erreurs trouvées), nombre de méthodes / exercices / cartes (avant → après), simulateur
(fait ou non, pourquoi), fiche (pages), résultats des contrôles, points d'attention (doute, choix notable).
