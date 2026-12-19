# Gabarit — Ajouter un nouveau chapitre

Ce fichier est un **modèle à copier-coller** dans `index.html`. Il n'est pas utilisé par le site, c'est juste une aide-mémoire.

> 💡 **Retrouver un endroit dans `index.html`** : le fichier fait des dizaines de milliers de lignes et les numéros de ligne changent à chaque modification. On cherche donc un **texte repère** : dans ton éditeur, `Ctrl+F` puis le repère indiqué (par ex. `const CHAP_GROUPS`) ; dans un terminal, `grep -n "const CHAP_GROUPS" index.html`.

## Principe : 6 endroits à modifier

| # | Quoi | Où (texte repère à chercher) |
|---|------|------------------------------|
| A | L'**entrée dans le tableau `CHAPTERS`** | `const CHAPTERS = [` — parmi les chapitres de la même matière |
| B | L'**id dans `CHAP_GROUPS`** (range le chapitre dans le menu, dans l'ordre) | `const CHAP_GROUPS` — dans le bon groupe |
| C | L'**id dans `__YEAR2A`** — *seulement pour un chapitre de 2ᵉ année* | `window.__YEAR2A = new Set` |
| D | Le **bloc du chapitre** (onglets + panneaux) | le bon `<main>` : `id="si-content"` pour la SI, le `<main>` principal pour les autres matières |
| D′ | Le **contenu** des onglets Cours, Méthodes, Exercices | un fichier à part, `chapitres/<id>.html` (voir la fin de la section D) |
| E | Les **flashcards** (`const …Cards` + `makeFlash(...)`) | juste après une ligne `Flash = makeFlash(` existante (repère : `Flash = makeFlash(`) |

⚠️ **Il n'y a PAS de bouton de navigation à écrire.** La navigation des chapitres (barre latérale, tiroir, page « Chapitres » du téléphone), les boutons `.chap-btn`, l'en-tête du chapitre (intercalaire avec fil d'Ariane, Formulaire, Imprimer, Épingler), les compteurs des onglets, le rail « Dans ce chapitre » et les cartes précédent / suivant sont construits automatiquement à partir de `CHAPTERS` et `CHAP_GROUPS` ; un bouton ajouté à la main serait effacé.

## Convention de nommage (à choisir avant de commencer)

- **`id`** du chapitre : un identifiant unique, ex. `magnetisme`. Le bloc devient `id="chap-magnetisme"`, et le lien direct `…/index.html#magnetisme/cours`.
- **`prefix`** : un préfixe court pour les panneaux et les flashcards, ex. `mag`. Les panneaux deviennent `mag-cours`, `mag-meth`, `mag-flash`, `mag-exos`.
- ⚠️ `id` et `prefix` peuvent être différents (c'est le cas de la plupart des chapitres) — choisis-les **uniques** : vérifie qu'aucun autre chapitre ne les utilise déjà (`grep -n "id:'magnetisme'" index.html`, `grep -n "prefix:'mag'" index.html`).

Dans les gabarits ci-dessous, remplace **`monid`** par ton id et **`mon`** par ton prefix.

---

## A. Entrée dans le tableau `CHAPTERS`

À coller dans `const CHAPTERS = [ … ]`, parmi les chapitres de la même matière :

```js
{ id:'monid', prefix:'mon', name:'Nom complet du chapitre',
  matiere:'physique', sub:'ondes', subLabel:'Ondes & signaux', domain:'ondes',
  matiereLabel:'Sous-titre affiché', panels:['cours','meth','flash','exos'], drawFn:null,
  mobLabel:'Nom court (menu)' },
```

- `matiere` : `'physique'`, `'maths'`, `'si'`, `'info'` ou `'anglais'`.
- `sub` / `subLabel` : tu peux les recopier d'un voisin, mais ils sont **réécrits automatiquement** par `CHAP_GROUPS` (étape B).
- `matiereLabel` (petit tag affiché dans le fil d'Ariane de l'en-tête du chapitre et repris par l'impression) et `domain` (ancien code de couleur, gardé pour compatibilité : la couleur vient maintenant de `matiere`) **ne sont pas** réécrits : recopie-les d'un chapitre du **même groupe**.
- `panels` : la liste des onglets. Elle doit correspondre **exactement** aux onglets du bloc D.
- `drawFn:null` car pas de simulateur (voir la dernière section sinon).
- **Anglais (ou autre langue)** : `panels:['cours','flash']` en général (pas d'exercices). Les cartes sont affichées en texte brut (pas de maths) et peuvent être lues à voix haute.

---

## B. Ranger le chapitre dans `CHAP_GROUPS`

Cherche `const CHAP_GROUPS`. Chaque ligne est un groupe `[ code, 'Libellé', [ids dans l'ordre] ]`. Ajoute `'monid'` dans la liste du bon groupe, **à la position voulue** (c'est l'ordre d'affichage dans le menu) :

```js
['ondes',  'Ondes & signaux',   ['regimecontinu','premierordre','rlc', 'monid', 'signaux', …]],
```

> Si tu oublies cette étape, le chapitre existe quand même mais il est rejeté **tout en bas** de la liste.

## C. Chapitre de 2ᵉ année (sinon, passe à D)

Juste en dessous de `CHAP_GROUPS`, ajoute `'monid'` dans `window.__YEAR2A = new Set([ … ])`. Le chapitre reçoit alors le badge « 2ᵉ année » dans l'en-tête du chapitre (« 2A » dans la navigation) et n'apparaît que lorsque « 2ᵉ année » est sélectionnée dans la navigation.

---

## D. Bloc du chapitre

À coller dans le bon `<main>` (entre deux chapitres existants : cherche `id="chap-` d'un voisin). Pour la **SI**, c'est dans `<main id="si-content">`.
Ce gabarit est la **version sans simulateur** (le cas le plus courant). Pour un chapitre d'anglais, garde seulement les onglets Cours et Flashcards (et renumérote : 01, 02). Les numéros `<span class="num">01</span>` restent dans le HTML mais **ne s'affichent plus** ; l'onglet « Flashcards » est affiché « Cartes », et au téléphone « Simulateur » / « Exercices » deviennent « Simu » / « Exos » (fait par le site).

```html
<!-- ====================== CHAPITRE : Nom du chapitre ====================== -->
<div class="chapter" id="chap-monid">

<nav class="tabs">
  <button class="tab active" data-panel="mon-cours"><span class="num">01</span>Cours</button>
  <button class="tab" data-panel="mon-meth"><span class="num">02</span>Méthodes</button>
  <button class="tab" data-panel="mon-flash"><span class="num">03</span>Flashcards</button>
  <button class="tab" data-panel="mon-exos"><span class="num">04</span>Exercices</button>
</nav>

<!-- ---------- COURS ---------- -->
<section class="panel active" id="mon-cours">
  <div class="course-section">
    <div class="sec-num">§1 · TITRE DE SECTION</div>
    <h2>Titre principal</h2>
    <div class="intro">Phrase d'introduction de la section.</div>

    <h3>Sous-titre</h3>
    <p>Paragraphe de cours. Math en ligne : \(a^2 + b^2 = c^2\).</p>
    <div class="formula" data-nom="Équivalence masse-énergie">$$E = mc^2$$</div>

    <div class="def-box">La <strong>notion définie</strong> est … (intitulé « DÉFINITION » ajouté par le site).</div>
    <div class="prop-box"><strong>Nom du résultat :</strong> énoncé à retenir (intitulé « À RETENIR »).</div>
    <div class="notice"><strong>Piège classique :</strong> remarque, erreur fréquente (intitulé « À NOTER »).</div>

    <div class="reveal" onclick="this.classList.toggle('open')">
      <span class="label">Application</span>
      <span class="prompt">Énoncé court de l'application</span>
      <div class="content"><p>Réponse révélée au clic.</p></div>
    </div>
  </div>
</section>

<!-- ---------- MÉTHODES ---------- -->
<section class="panel" id="mon-meth">
  <div class="course-section">
    <div class="sec-num">MÉTHODES · NOM</div>
    <h2>Stratégies pour les exercices</h2>
    <div class="method-box">
      <strong>Méthode 1 — Titre de la méthode</strong>
      <ol>
        <li><span class="step">Étape 1.</span> Première étape.</li>
        <li><span class="step">Étape 2.</span> Deuxième étape.</li>
      </ol>
    </div>
    <!-- Les « Étape n. » deviennent des pastilles numérotées à l'écran (texte gardé pour les lecteurs d'écran). -->
  </div>
</section>

<!-- ---------- FLASHCARDS (ne pas modifier, sauf le prefix) ---------- -->
<section class="panel" id="mon-flash">
<div class="flash-wrapper">
  <div class="flash-progress" id="mon-flash-prog">Carte 1 / —</div>
  <div class="flash-card" onclick="flashFlip('mon')">
    <div class="flash-side" id="mon-flash-content"><span class="tag">Question</span><div>Chargement…</div></div>
    <div class="flash-hint">Touche pour révéler · Espace / ← → pour naviguer</div>
  </div>
  <div class="flash-controls">
    <button class="hard" onclick="flashRate('mon', 0)">À revoir</button>
    <button class="ok" onclick="flashRate('mon', 1)">Hésitant</button>
    <button class="easy" onclick="flashRate('mon', 2)">Acquis</button>
  </div>
  <div class="flash-stats-wrap">
    <span id="mon-stats">—</span>
    <div style="margin-top:0.8rem"><button class="flash-reset" onclick="flashReset('mon')">↺ Réinitialiser ma progression</button></div>
  </div>
</div>
</section>

<!-- ---------- EXERCICES ---------- -->
<section class="panel" id="mon-exos">
<div class="exo-wrapper">
  <div class="exo">
    <span class="num">EXO 01</span><span class="diff">★ ☆ ☆</span>
    <h3>Titre de l'exercice</h3>
    <div class="statement">Énoncé de l'exercice. Math : \(x \in \mathbb{R}\).</div>
    <div class="q"><strong>Q1.</strong> Première question.</div>
    <button class="toggle-sol" onclick="toggleSol(this)">Voir la solution</button>
    <div class="solution">
      <h4>Correction</h4>
      <p><strong>Q1.</strong> Réponse.</p>
    </div>
  </div>
  <!-- Exercice type concours (facultatif), à placer ICI, à l'intérieur de .exo-wrapper,
       sans </div> supplémentaire :
  <div class="exo concours">
    <span class="num">EXO 05</span><span class="diff">★ ★ ★</span>
    <h3>Titre — Concours PT</h3>
    <div class="exo-source">Exercice <strong>original</strong> au format concours (thème…).</div>
    <p class="exo-part">Partie A — Titre de la partie</p>
    <div class="q"><strong>Q1.</strong> …</div>
    … (bouton + solution comme ci-dessus)
  </div> -->
</div>
</section>

</div>
<!-- ====================== FIN CHAPITRE ====================== -->
```

**Ce que le site ajoute tout seul** (ne pas l'écrire dans le HTML) :
- les **intitulés des encadrés** : « DÉFINITION » (`.def-box`), « À RETENIR » (`.prop-box`), « À NOTER » (`.notice`) ; commence l'encadré directement par le texte, ou par un `<strong>` qui nomme la notion ;
- le **surtitre** `§1 · TITRE` est découpé (« §1 » passe dans la marge sur ordinateur) : garde exactement la forme `§n · TITRE` en tête de chaque `.course-section` (les surtitres sans « §n », comme `MÉTHODES · NOM`, restent tels quels) ;
- la **difficulté** `★ ☆ ☆` / `★ ★ ☆` / `★ ★ ★` devient 3 barres + « Facile » / « Moyen » / « Difficile », et l'onglet Exercices reçoit des filtres (difficulté, Concours PT) : garde exactement ce format d'étoiles ;
- la **typographie française** (espaces fines avant ; ! ? », insécables avant :) : écris les espaces normalement ;
- `data-nom="…"` (facultatif) sur une `.formula` : nom de la formule, affiché dans la marge (au-dessus au téléphone) et repris par le Formulaire et la recherche ;
- deux `.formula` qui se suivent sont fusionnées en un seul bloc ; une formule trop longue défile horizontalement ;
- les **couleurs** : celles de la matière du chapitre (`matiere`), y compris dans les schémas SVG si tu utilises les classes existantes (`.svg-*`, `.lab-*`) — jamais de couleur écrite en dur.

**Règles pour les formules du cours** :
- en ligne `\( … \)`, en bloc `$$ … $$` (pas `\[ … \]`) ;
- jamais un `<` collé à une lettre dans une formule (`\(a<b\)` casse la page) : écrire `\(a \lt b\)` ;
- pas de commandes exotiques (`\cancel`, `\ce`…) : elles ne sont pas disponibles hors-ligne ;
- une très longue formule en ligne devient défilante sur téléphone (lisible mais moins confortable) : la mettre plutôt en bloc `$$ … $$` dans une `<div class="formula">`.

### D′. Où va le contenu : `chapitres/<id>.html`

Le bloc ci-dessus montre le chapitre **assemblé**. Depuis le 2026-11-27, le **contenu** des onglets Cours, Méthodes et Exercices ne reste pas dans `index.html` (le site ne le charge qu'à l'ouverture du chapitre : démarrage deux fois plus rapide au téléphone) :

- dans `index.html`, ces trois panneaux restent **vides** : `<section class="panel active" id="mon-cours"></section>`, `<section class="panel" id="mon-meth"></section>`, `<section class="panel" id="mon-exos"></section>` (les onglets, le panneau Flashcards, le simulateur et les vidéos ne changent pas) ;
- leur contenu va dans un fichier **`chapitres/monid.html`** (nommé par l'`id` du chapitre, pas par le `prefix`), un `<template>` par onglet, dans le même ordre que dans `index.html` :

```html
<!-- Chapitre « Nom du chapitre » (monid) : contenu des onglets Cours, Méthodes et Exercices, chargé à l'ouverture du chapitre.
     On l'édite ici, puis : node tools/chapitres.js (docs/chargement-chapitres.md). -->
<template class="pan-tpl" data-panneau="mon-cours">
  <div class="course-section"> … </div>
</template>
<template class="pan-tpl" data-panneau="mon-meth"> … </template>
<template class="pan-tpl" data-panneau="mon-exos">
  <div class="exo-wrapper"> … </div>
</template>
```

Dans ce fichier : jamais de `<script>`, de `<style>`, ni le texte `</template>` dans le contenu.

---

## E. Flashcards

Cherche une ligne `Flash = makeFlash(` d'un chapitre voisin et colle ton paquet **juste après** (les cartes doivent être déclarées après la définition de `makeFlash`, sinon tout le site plante) :

```js
const monCards = [
  {q:"Première question ?", a:"Première réponse."},
  {q:"Période propre ?", a:"T₀ = 2π√(LC)", cat:'form'},
  {q:"Vitesse de la lumière dans le vide ?", a:"c ≈ 3,00·10⁸ m/s", cat:'val'}
];
const monFlash = makeFlash(monCards, 'mon', 'mon-flash-content', 'mon-flash-prog', 'mon-stats');
```

- La fiche affichée (en-tête, badges « Formule » / « Grandeur », boutons de notation avec la date de prochaine révision, « Voir dans le cours ») est construite par le site à partir du HTML du panneau Flashcards ci-dessus : ne pas modifier ce HTML, sauf le prefix.
- **Formules : caractères Unicode par défaut.** Écris `ω₀`, `√(LC)`, `½`, `→`, `x²`, `e^(iθ)`, `u_n` : le site les convertit tout seul en belles formules (même police que le cours). Si une carte s'affiche mal, tu peux l'écrire directement en LaTeX, avec **deux** antislashs dans le code JS : `a:"\\(\\omega_0 = \\dfrac{1}{\\sqrt{LC}}\\)"`.
- **Anglais** : texte brut, pas de maths ; tu peux utiliser `<strong>`, `<em>`, `<br>` dans les réponses.
- `cat` est **facultatif** : `'form'` (formule) ou `'val'` (grandeur usuelle) permet de filtrer ces cartes dans le Quiz.
- **Modifier un paquet plus tard** : tu peux ajouter, supprimer ou réordonner des cartes, et corriger une réponse, **sans perdre ta progression**. Tu peux aussi retoucher le texte des cartes — question, réponse ou les deux, même avec un « rechercher/remplacer » sur tout le paquet — **tant que tu ne changes ni le nombre ni l'ordre des cartes** : chaque carte garde sa progression. Deux exceptions rares : une question présente **en double** dans le paquet (même question sur deux cartes) — n'en retouche **qu'une copie par mise à jour** (d'abord la question de l'une ; plus tard la réponse de l'autre, ou la suppression d'une copie) ; et une réponse que tu **déplaces d'une carte à une autre** en retouchant aussi leurs questions — les deux cartes peuvent alors échanger leur progression.
  - Attention si tu **retouches la question** d'une carte **en même temps** que tu ajoutes, supprimes ou déplaces des cartes **tout près d'elle** (entre les mêmes cartes voisines) : sa progression peut repartir de zéro, ou même être remplacée par celle d'une carte supprimée à côté (surtout si tu as aussi changé sa réponse).
  - Une carte ajoutée **exactement à la place** d'une carte supprimée (entre les mêmes voisines) **hérite de la progression** de la carte supprimée. Pour qu'elle reparte de zéro, ajoute-la à un autre endroit du paquet.
  - Le plus sûr : faire les retouches de texte et les ajouts/suppressions dans **deux mises à jour séparées** (en ouvrant le site entre les deux, sur chaque appareil où tu révises : la progression est enregistrée dans le navigateur).

---

## Onglet « Vidéos » (optionnel)

Si le chapitre a des cours vidéo en ligne (YouTube, non répertoriés), il reçoit un onglet « Vidéos » **entre Cours et Méthodes** :

- dans `CHAPTERS` : `panels:['cours','video','meth','flash','exos']` ;
- dans le bloc D, l'onglet `<button class="tab" data-panel="mon-video"><span class="num">02</span>Vidéos</button>` juste après Cours (et renuméroter les suivants), et le panneau, juste après celui du Cours :
  ```html
  <section class="panel" id="mon-video">
    <div class="vid-liste" data-videos="monid"></div>
  </section>
  ```
- les vidéos elles-mêmes (identifiant YouTube, titre, durée, image d'aperçu, parties) vont dans la table `window.__VIDEOS` d'`index.html` (repère : `window.__VIDEOS = {`), jamais dans le HTML du chapitre. Le site construit les lecteurs tout seul ; le lecteur YouTube n'est chargé qu'au clic. Mode d'emploi complet : `video/README.md`, section « Intégration au site ».

## Vérification après ajout

1. **Change le numéro de version** au moment de publier : en haut de `sw.js`, incrémente `CACHE_VERSION` (ex. `'ptsi-cache-v88'` → `'ptsi-cache-v89'`). Sans ça, l'application installée ne proposera pas la mise à jour.
2. **Régénère les données dérivées puis lance le validateur** (quelques secondes) :
   ```
   node tools/chapitres.js
   python tools/validate.py
   ```
   Le premier outil met à jour l'empreinte de chaque fichier de chapitre (inscrite dans `index.html` : le téléphone saura qu'il doit retélécharger ce chapitre) et l'index de la recherche (`chapitres/recherche.json`) ; il lui faut Playwright, comme les tests. Le validateur vérifie la cohérence `CHAPTERS` ↔ page, les IDs dupliqués, les flashcards câblées, les `drawFn`, les `<` mal placés dans les formules, les panneaux vides dans `index.html` et leur contenu dans `chapitres/`, et que les données dérivées sont à jour. Il affiche `[OK]` ou la liste des erreurs.
3. **Vérifie la syntaxe JavaScript** : `python tools/check_js.py` (doit afficher `blocs en erreur: 0`).
4. **Lance les tests navigateur** (mode d'emploi : [`tests/README.md`](tests/README.md)) :
   ```
   npm run test:rapide
   node tests/run.js --suite=site --chapitres=monid
   ```
5. Ouvre le site dans le navigateur **par un petit serveur local** (dans le dossier : `python -m http.server`, puis <http://localhost:8000> ; un double-clic sur `index.html` ne charge plus les chapitres), avec la **console** ouverte (F12) : aucune erreur rouge ne doit apparaître. Vérifie que le chapitre est dans le menu (au bon endroit), que les onglets fonctionnent, que les formules se rendent et que les flashcards défilent.

---

## Ajouter un simulateur (optionnel, avancé)

Un simulateur est un dessin sur un `<canvas>` piloté par des curseurs. Le plus simple est de copier un simulateur existant qui ressemble au tien (par ex. le 1ᵉʳ ordre : cherche `SYSTÈME 1er ORDRE`).

**1. Dans le bloc D** : ajoute l'onglet et le panneau (et renumérote les onglets suivants).

```html
<button class="tab" data-panel="mon-simu"><span class="num">03</span>Simulateur</button>
…
<section class="panel" id="mon-simu">
<div class="sim-wrapper">
  <h2>Simulateur — Titre</h2>
  <p class="lead">Une phrase qui dit ce qu'on observe en bougeant les curseurs.</p>
  <div class="sim-controls">
    <div class="control">
      <label for="mon-a">Paramètre a</label>
      <input type="range" id="mon-a" min="0" max="10" step="0.1" value="2">
      <span class="value" id="mon-a-val">2</span>
    </div>
    <div class="control">
      <label for="mon-anim">Animer</label>
      <input type="checkbox" id="mon-anim" style="width:auto;align-self:start">
      <span class="value" id="mon-anim-val">non</span>
    </div>
  </div>
  <canvas id="mon-canvas"></canvas>
  <div class="sim-info">
    <div><span class="lbl">Résultat</span><span id="mon-info">—</span></div>
  </div>
</div>
</section>
```

**2. Dans `CHAPTERS`** : `panels:['cours','meth','simu','flash','exos']` et `drawFn:'drawMon'`.

**3. Le code** : il va dans `chapitres/interactif/<id>.js`, jamais dans `index.html` (le modèle ci-dessous montre l'organisation d'un simulateur ; dans le fichier du chapitre, il pose `window.drawMon = …`).

> **Toutes matières (physique-chimie depuis le 2026-11-29, SI et mathématiques depuis la régénération de la 1ʳᵉ année ; en mathématiques, ligne « dépend : trace-maths » dans l'en-tête)** : le code ne va **pas** dans `index.html` mais dans `chapitres/interactif/<id>.js` (chargé à la première ouverture de l'onglet Simulateur ; modèles : `oemvide.js` en 3D, `dispinterf.js` en 2D), avec les aides du socle `chapitres/interactif/commun.js` (`__interactif.toile`, `graphe`, `vue3D`, `scene3D`, `animer`…). Le balisage (étape 1) et `CHAPTERS` (étape 2) restent comme ci-dessous ; le fichier pose `window.drawMon = …` ; puis `node tools/chapitres.js` (empreinte du fichier dans le manifeste). Détail : `docs/interface.md` › « Schémas interactifs et simulateurs à la demande ».

```js
/* ===== MON SIMULATEUR ===== */
(function(){
  const canvas = document.getElementById('mon-canvas');
  if(!canvas) return;                      // défensif : jamais d'erreur au chargement
  const ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(id);
  let animId = null, t = 0;

  function render(){
    // Garde « panneau actif » : ne rien dessiner si l'onglet Simulateur est caché
    const panel = $('mon-simu'); if(panel && !panel.classList.contains('active')) return;
    const dpr = window.devicePixelRatio || 1;          // relu à chaque dessin
    const r = canvas.getBoundingClientRect();
    canvas.width = r.width * dpr; canvas.height = r.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = r.width, H = r.height, C = __CV();       // couleurs du thème (clair/sombre)
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = C.grid;  /* … grille … */
    ctx.strokeStyle = C.accent; ctx.lineWidth = 2;     /* … courbe … */
    ctx.fillStyle = __CVA('accent2', 0.15);            // couleur du thème avec transparence
    $('mon-info').textContent = '…';
  }

  // Boucle d'animation : s'arrête d'elle-même quand le canvas n'est plus visible
  function loop(){
    if(canvas.offsetParent === null){ animId = null; return; }
    t += 0.02; render(); animId = requestAnimationFrame(loop);
  }
  function start(){ if(animId === null) animId = requestAnimationFrame(loop); }
  function stop(){ if(animId !== null){ cancelAnimationFrame(animId); animId = null; render(); } }

  $('mon-a').addEventListener('input', () => { $('mon-a-val').textContent = $('mon-a').value; render(); });
  // Case nommée « …-anim » : décochée automatiquement si l'utilisateur préfère réduire les animations
  $('mon-anim').addEventListener('change', () => {
    $('mon-anim-val').textContent = $('mon-anim').checked ? 'oui' : 'non';
    if($('mon-anim').checked) start(); else stop();
  });

  function drawMon(){ render(); if($('mon-anim').checked) start(); }
  window.drawMon = drawMon;                // OBLIGATOIRE : le site appelle window[drawFn]
})();
```

**4. Les finitions** :
- **Couleurs** : uniquement `__CV()` (`C.ink`, `C.paper`, `C.accent`, `C.accent2`, `C.green`, `C.amber`, `C.muted`, `C.grid`), `__CVA('nom', alpha)` et, pour la **courbe principale**, `__CVchap(canvas)` (couleur de la matière du chapitre) — **jamais** de couleur écrite en dur (`'#c8472e'`, `rgba(…)`), sinon le simulateur devient illisible en thème sombre.
- **Libellés du canvas** : au moins 12 px (`ctx.font = '12px "Source Sans 3"'`, ou `JetBrains Mono` pour les valeurs) ; un libellé posé sur une courbe se lit mieux avec `__texteDetoure(ctx, texte, x, y)` (pavé de la couleur du fond sous le texte).
- **Redimensionnement de la fenêtre** : ajoute ta fonction au gestionnaire global (repère : `window.addEventListener('resize',()=>{drawSim();`) sur le modèle `if(typeof drawMon==='function')drawMon();`.
- **Mise en page** : rien à écrire ; la région CSS « SIMU » place la courbe à gauche et les réglages à droite (au téléphone : la courbe d'abord, puis les réglages) et ajoute un bouton « Valeurs par défaut ». Hauteur de la toile : 380 px par défaut ; pour une autre hauteur, ajoute une ligne comme `#mon-canvas{ --h:450px; }` à côté des autres (repère : `#tr-canvas{ --h:560px; }`).
- **Badge de régime** (`.regime-badge`) : variantes existantes `.pseudo`, `.critique`, `.aperiodique` ; une nouvelle variante reçoit ses couleurs (jetons uniquement) à côté d'elles, dans la région SIMU.
- **Teste dans les deux thèmes** (bouton Thème), puis `node tests/run.js --suite=site --chapitres=monid` : la suite vérifie que le simulateur s'exécute et dessine en clair et en sombre.

## Ajouter un schéma interactif dans le cours (physique-chimie)

Un schéma qu'on règle ou qu'on fait tourner, à côté du paragraphe qu'il illustre (2D ou 3D). Plan et lots : `docs/schemas-simulateurs.md` ; mécanisme : `docs/interface.md` › « Schémas interactifs et simulateurs à la demande ».

**1. Dans `chapitres/<id>.html`**, à l'endroit voulu (aucun `<script>` dans un chapitre) :

```html
<figure class="schema interactif" data-interactif="mon-schema" style="--ratio:580/300">
<!-- facultatif : une figure fixe existante, gardée comme version de repli -->
<figcaption>Ce que montre le schéma, et ce qu'on peut faire varier.</figcaption>
</figure>
```

**2. Dans `chapitres/interactif/<id>.js`** :

```js
I.figure('mon-schema', {
  titre: 'Nom accessible du schéma',
  vue: [580, 300], vueEtroite: [360, 330],          // gabarit large, gabarit du téléphone (libellés à 13 px)
  reglages: [{ id: 'a', lib: 'Angle α', min: 0, max: 90, pas: 1, val: 30, fmt: v => I.nb(v, 0) + '°' }],
  anim: { auto: false },                            // facultatif : bouton Lecture/Pause, temps f.t (s)
  // troisD: { az: -30, el: 18, f: 110, fEtroit: 70 }, // facultatif : vue 3D, f.scene([...primitives])
  dessiner(f){
    const x0 = f.etroit ? 20 : 40;                  // positions selon le gabarit
    f.el('line', { x1: x0, y1: 150, x2: f.W - 20, y2: 150, class: 'sk-axis' });
    I.texte(f.svg, x0, 30, 'α = ' + I.nb(f.P.a, 0) + '°', { class: 'lab-b' });
  }
});
```

Classes de couleur : `sk-*` (traits), `fl-*` (remplissages), `lab-*` (textes) : `ink`, `axis`, `accent`, `accent2`, `green`, `amber`, `chap`. Vecteurs en **gras** (`lab-b`), pas de flèche combinante. Puis `node tools/chapitres.js`, et vérifier au téléphone (390 px) et en sombre.

