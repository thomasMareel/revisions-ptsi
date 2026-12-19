/* ===== Analyse asymptotique (asympt, préfixe asy) =====
   dépend : trace-maths
   Schémas interactifs du cours : §1, le rapport f/g sur un voisinage du point que l'on resserre
   (équivalence : le rapport tend vers 1 ; négligeabilité : vers 0 ; domination : il reste borné sans
   limite), avec les deux courbes à côté ; §2, les croissances comparées à différentes échelles :
   (ln x)ᵖ contre x, ou xᵖ contre eˣ, tracées sur [1, X] ou [0, X] pour X de plus en plus grand, avec
   leurs points de croisement (le terme qui l'emporte « à la fin » peut perdre longtemps).
   Pas de simulateur. Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, exp = M.exp;
  const MOINS = '−';
  // nombre à la française avec le signe moins typographique
  const n = (v, d) => (v < 0 ? MOINS : '') + nb(Math.abs(v), d);
  // graduations « rondes » (1, 2, 5 × 10ᵏ) de ]a, b]
  const graduations = (a, b, k) => {
    const p = I.pasRond((b - a) / (k || 3)), g = [];
    for(let v = Math.ceil(a / p - 1e-9) * p; v <= b + 1e-9 * Math.abs(b); v += p) if(v > a + 1e-9 * p) g.push(v);
    return g;
  };
  // nombre court pour une graduation : 20, 1 000, 2 × 10⁶
  const court = v => (Math.abs(v) >= 1e5 ? sci(v, 1).replace(',0 ×', ' ×').replace(/^1 × /, '') : nb(v, Math.abs(v) < 10 && Math.abs(v - Math.round(v)) > 1e-9 ? 1 : 0));

  /* ---------- §1 : le rapport f/g sur un voisinage du point ---------- */
  const EX = {
    sin:   { pt: 0, f: Math.sin, g: x => x, nf: 'sin x', ng: 'x', rel: 'sim', lim: 1, ry: [-0.15, 1.3] },
    cos:   { pt: 0, f: x => 2 * Math.pow(Math.sin(x / 2), 2), g: x => x * x / 2, nf: '1 ' + MOINS + ' cos x', ng: 'x²/2', rel: 'sim', lim: 1, ry: [-0.15, 1.3] },
    carre: { pt: 0, f: x => x * x, g: x => x, nf: 'x²', ng: 'x', rel: 'o', lim: 0, ry: [-1.3, 1.3] },
    xsin:  { pt: 'inf', f: x => x + Math.sin(x), g: x => x, nf: 'x + sin x', ng: 'x', rel: 'sim', lim: 1, ry: [0.6, 1.4] },
    osc:   { pt: 'inf', f: x => x * Math.sin(x), g: x => x, nf: 'x sin x', ng: 'x', rel: 'O', ry: [-1.45, 1.45] }
  };
  const LARGEUR_INF = 30;            // en +∞ : fenêtre [A, A + 30], environ cinq périodes de sin
  I.figure('asy-rapport', {
    titre: 'Deux fonctions f et g près d\'un point, et leur rapport f/g sur un voisinage que l\'on resserre',
    vue: [560, 310], vueEtroite: [360, 540],
    reglages: [
      { id: 'ex', lib: 'Exemple', type: 'choix', val: 'sin', options: [['sin', 'sin x et x'], ['cos', '1 ' + MOINS + ' cos x et x²/2'], ['carre', 'x² et x'], ['xsin', 'x + sin x et x'], ['osc', 'x sin x et x']] },
      { id: 'v', lib: 'Voisinage du point', min: 0, max: 100, pas: 1, val: 0, fmt: v => nb(v, 0) + ' %' }
    ],
    dessiner(f){
      const { P, texte } = f, E = EX[P.ex] || EX.sin, Nn = f.etroit, k = P.v / 100;
      const enZero = E.pt === 0;
      const d = 3 * Math.pow(1 / 60, k), A = 5 * Math.pow(100, k);
      const a = enZero ? -d : A, b = enZero ? d : A + LARGEUR_INF;
      // valeurs sur la fenêtre (le point 0 exclu : le rapport n'y est pas défini)
      const N = 600, xs = [];
      for(let i = 0; i <= N; i++){ const x = a + (b - a) * i / N; if(!enZero || Math.abs(x) > 1e-9 * d) xs.push(x); }
      let ymin = Infinity, ymax = -Infinity, rmin = Infinity, rmax = -Infinity;
      xs.forEach(x => {
        const u = E.f(x), v = E.g(x), r = u / v;
        ymin = Math.min(ymin, u, v); ymax = Math.max(ymax, u, v);
        rmin = Math.min(rmin, r); rmax = Math.max(rmax, r);
      });
      if(enZero){ ymin = Math.min(ymin, 0); ymax = Math.max(ymax, 0); }
      const pad = 0.12 * (ymax - ymin || 1);
      // cadres : côte à côte (large) ou l'un sous l'autre (téléphone)
      const g1 = Nn ? { x: 34, y: 52, l: 306, h: 150 } : { x: 34, y: 46, l: 226, h: 178 };
      const g2 = Nn ? { x: 34, y: 262, l: 306, h: 150 } : { x: 314, y: 46, l: 226, h: 178 };
      const gx = enZero ? [-d, d] : [A, A + LARGEUR_INF];
      const fx = v => enZero ? n(v, d < 0.1 ? 3 : d < 1 ? 2 : 1) : nb(v, 0);
      const R1 = M.repere(f, g1, { xmin: a, xmax: b, ymin: ymin - pad, ymax: ymax + pad, gx, gy: [], fx: null, fy: null, nomX: 'x', origine: false });
      // bornes de la fenêtre sous le cadre (l'axe des abscisses peut traverser les courbes)
      texte(f.svg, g1.x, g1.y + g1.h + 16, fx(a), { class: 'lab-muted' });
      texte(f.svg, g1.x + g1.l, g1.y + g1.h + 16, fx(b), { class: 'lab-muted', 'text-anchor': 'end' });
      M.trace(f, R1, E.g, a, b, { cls: 'sk-accent2', w: 2, n: 400 });
      M.trace(f, R1, E.f, a, b, { cls: 'sk-chap', w: 2.4, n: 600 });
      const R2 = M.repere(f, g2, { xmin: a, xmax: b, ymin: E.ry[0], ymax: E.ry[1], gx, gy: [], fx, fy: null, nomX: 'x', origine: false, quad: false });
      // valeur visée par le rapport (1, 0) ou bornes (±1), écrite à gauche du cadre
      const ref = E.rel === 'sim' ? [1] : E.rel === 'o' ? [0] : [-1, 1];
      ref.forEach(y => {
        M.ligne(f, R2, [[a, y], [b, y]], 'sk-dash', 1.2);
        texte(f.svg, g2.x - 6, R2.Y(y) + 4, n(y, 0), { class: 'lab-muted', 'text-anchor': 'end' });
      });
      const q = x => E.f(x) / E.g(x);
      if(enZero){
        M.trace(f, R2, q, a, -1e-9 * d, { cls: 'sk-accent', w: 2.4, n: 300 });
        M.trace(f, R2, q, 1e-9 * d, b, { cls: 'sk-accent', w: 2.4, n: 300 });
        f.el('circle', { cx: R2.X(0), cy: R2.Y(E.lim), r: 4, class: 'fl-paper' });
        f.el('circle', { cx: R2.X(0), cy: R2.Y(E.lim), r: 4, class: 'sk-accent', 'stroke-width': 1.6 });
      } else M.trace(f, R2, q, a, b, { cls: 'sk-accent', w: 2.4, n: 600 });
      // titres et légendes
      const decale = enZero ? 4 : 14;
      texte(f.svg, g1.x, Nn ? 18 : 16, 'les fonctions f et g', { class: 'lab-b' });
      texte(f.svg, g1.x + decale, Nn ? 38 : 34, 'f = ' + E.nf, { class: 'lab-chap lab-b' });
      texte(f.svg, g1.x + decale + (Nn ? 150 : 124), Nn ? 38 : 34, 'g = ' + E.ng, { class: 'lab-accent2 lab-b' });
      texte(f.svg, g2.x, Nn ? 236 : 16, 'le rapport f/g', { class: 'lab-accent lab-b' });
      // bilan sous les graphes
      const vois = enZero ? '0 < |x| ≤ ' + nb(d, d < 0.1 ? 3 : 2) : 'x entre ' + nb(A, 0) + ' et ' + nb(A + LARGEUR_INF, 0);
      const bornes = 'rapport entre ' + n(rmin, 4) + ' et ' + n(rmax, 4);
      const pt = enZero ? 'en 0' : 'en +∞';
      const ecart = Math.max(Math.abs(rmin - 1), Math.abs(rmax - 1)) * 100;
      const verdict = E.rel === 'sim' ? ['rapport → 1 : ' + E.nf + ' ∼ ' + E.ng + ' ' + pt, E.pt === 'inf' ? 'mais l\'écart f − g = sin x ne tend pas vers 0' : 'écart relatif au plus ' + nb(ecart, ecart < 1 ? 3 : 1) + ' % sur ce voisinage']
        : E.rel === 'o' ? ['rapport → 0 : ' + E.nf + ' = o(' + E.ng + ') ' + pt, 'f devient petite devant g']
        : ['rapport borné sans limite : ' + E.nf + ' = O(' + E.ng + ') ' + pt, 'ni équivalente à x, ni négligeable devant x'];
      const lignes = Nn
        ? [['pour ' + vois + ' :', 'lab-muted'], [bornes, ''], [verdict[0], 'lab-b lab-accent'], [verdict[1], 'lab-muted']]
        : [['pour ' + vois + ' : ' + bornes, ''], [verdict[0], 'lab-b lab-accent'], [verdict[1], 'lab-muted']];
      const ty = Nn ? 456 : 262, dy = Nn ? 21 : 20;
      lignes.forEach(([t, cls], i) => texte(f.svg, Nn ? 14 : 34, ty + i * dy, t, { class: cls }));
      return { valeurs: { v: enZero ? '|x| ≤ ' + nb(d, d < 0.1 ? 3 : 2) : 'x ≥ ' + nb(A, 0) } };
    }
  });

  /* ---------- §2 : croissances comparées à différentes échelles ---------- */
  // racines de u = p ln u (u > 0) : aucune si p < e ; deux sinon (u₀ < e < u₁)
  function racines(p){
    if(p < Math.E) return [];
    const h = u => u - p * Math.log(u), dicho = (a, b) => { for(let i = 0; i < 200; i++){ const m = (a + b) / 2; if((h(a) > 0) === (h(m) > 0)) a = m; else b = m; } return (a + b) / 2; };
    return [dicho(1, p), dicho(p, 50 * p)];        // h(1) > 0, h(p) < 0, h(50p) > 0
  }
  const DUEL = {
    // f perd à la fin, g gagne ; Lf, Lg : logarithmes des valeurs ; x0 : début du tracé
    log: { x0: 1, Lf: (x, p) => p * Math.log(Math.log(x)), Lg: x => Math.log(x), nf: p => '(ln x)' + exp(p), ng: () => 'x', ver: x => Math.exp(x) },
    exp: { x0: 0, Lf: (x, p) => p * Math.log(x), Lg: x => x, nf: p => 'x' + exp(p), ng: () => 'eˣ', ver: x => x }
  };
  I.figure('asy-echelles', {
    titre: 'Croissances comparées à différentes échelles : (ln x) puissance p contre x, ou x puissance p contre exponentielle de x, tracées jusqu\'à X de plus en plus grand',
    vue: [560, 300], vueEtroite: [360, 410],
    reglages: [
      { id: 'duel', lib: 'Comparer', type: 'choix', val: 'log', options: [['log', '(ln x)ᵖ et x'], ['exp', 'xᵖ et eˣ']] },
      { id: 'p', lib: 'Exposant p', min: 1, max: 10, pas: 1, val: 3, fmt: v => nb(v, 0) },
      { id: 'z', lib: 'Échelle (zoom arrière)', min: 0, max: 100, pas: 1, val: 45, fmt: v => nb(v, 0) + ' %' }
    ],
    dessiner(f){
      const { P, texte } = f, D = DUEL[P.duel] || DUEL.log, p = P.p, Nn = f.etroit;
      const r = racines(p), u1 = r.length ? r[1] : 2 * p;
      // échelle : u = ln X (duel logarithme) ou u = X (duel exponentielle), de 1 à 1,5 fois le dernier croisement
      const umin = 1, umax = Math.max(1.5 * u1, 6), u = umin + (umax - umin) * P.z / 100;
      const X = D.ver(u), x0 = D.x0;
      const Lf = x => (x <= x0) ? -Infinity : D.Lf(x, p), Lg = D.Lg;
      // hauteur du cadre : la plus grande des deux valeurs en X (les deux fonctions croissent)
      const LM = Math.max(Lf(X), Lg(X));
      const yf = x => Math.exp(Lf(x) - LM), yg = x => Math.exp(Lg(x) - LM);
      const g = Nn ? { x: 30, y: 34, l: 306, h: 196 } : { x: 30, y: 34, l: 318, h: 218 };
      const gx = graduations(x0, X, 2);
      const R = M.repere(f, g, { xmin: x0, xmax: X, ymin: 0, ymax: 1.08, gx, gy: [], fx: court, fy: null, nomX: 'x', origine: false });
      // croisements visibles : traits verticaux
      r.map(D.ver).filter(c => c > x0 && c <= X).forEach(c => {
        M.ligne(f, R, [[c, 0], [c, yg(c)]], 'sk-dash', 1.2);
        M.point(f, R, c, yg(c), 'fl-ink', 3.6);
      });
      M.trace(f, R, yg, x0, X, { cls: 'sk-accent2', w: 2.4, n: 500 });
      M.trace(f, R, yf, x0 + (X - x0) * 1e-6, X, { cls: 'sk-chap', w: 2.6, n: 800 });
      const nf = D.nf(p), ng = D.ng(p);
      texte(f.svg, g.x, 16, 'tracé de ' + (x0 === 1 ? '1' : '0') + ' à X ; le haut du cadre vaut ' + sci(Math.exp(LM), 2), { class: 'lab-muted' });
      M.legende(f, g.x + 10, g.y + 16, [[nf, 'sk-chap'], [ng, 'sk-accent2']]);
      // bilan
      const rap = Lf(X) - Lg(X), gagne = rap > 0 ? nf : ng;
      const lignes = [
        ['X = ' + sci(X, 2), 'lab-b'],
        ['en x = X : ' + nf + ' / ' + ng + ' ≈ ' + sci(Math.exp(rap), 2), ''],
        ['à cette échelle, ' + gagne + ' l\'emporte', 'lab-b ' + (rap > 0 ? 'lab-chap' : 'lab-accent2')]
      ];
      if(r.length){
        const c = r.map(D.ver);
        lignes.push(['croisements : x ≈ ' + sci(c[0], 2) + ' et x ≈ ' + sci(c[1], 2), 'lab-muted']);
        lignes.push(['au-delà de ' + sci(c[1], 2) + ', ' + ng + ' gagne pour toujours', 'lab-muted']);
      } else lignes.push([nf + ' < ' + ng + ' pour tout x ' + (x0 === 1 ? '> 1' : '≥ 0') + ' (p < e)', 'lab-muted']);
      lignes.push(['donc ' + nf + ' = o(' + ng + ') en +∞', 'lab-b lab-accent2']);
      if(Nn){
        // sous le graphe ; la largeur X est déjà dans le réglage
        lignes.slice(1).forEach(([t, cls], i) => texte(f.svg, 14, g.y + g.h + 46 + i * 21, t, { class: cls }));
      } else {
        // colonne de droite (≈ 190 unités) : une idée par paragraphe, coupé aux espaces
        let y = 50;
        lignes.forEach(([t, cls]) => {
          const morceaux = coupe(t, 29);
          morceaux.forEach((m, j) => { texte(f.svg, 368, y, m, { class: cls }); y += j < morceaux.length - 1 ? 17 : 25; });
        });
      }
      return { valeurs: { z: 'X = ' + sci(X, 2) } };
    }
  });
  // coupe un texte en lignes d'au plus l caractères, aux espaces
  function coupe(t, l){
    const mots = t.split(' '), out = []; let c = '';
    mots.forEach(m => { if(c && (c + ' ' + m).length > l){ out.push(c); c = m; } else c = c ? c + ' ' + m : m; });
    if(c) out.push(c);
    return out;
  }
})();
