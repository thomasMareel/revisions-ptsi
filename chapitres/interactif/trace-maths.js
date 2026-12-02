/* ===== TRACÉS MATHÉMATIQUES : module partagé des chapitres de mathématiques de 2ᵉ année =====
   (chapitres/interactif/trace-maths.js, chargé avant le fichier du chapitre grâce à la ligne
   « dépend : trace-maths » de son en-tête : manifeste __CHAPITRES.d ; docs/schemas-simulateurs.md).
   Outils seulement, rien n'est dessiné ici : repère à axes passant par l'origine (schéma SVG ou toile),
   courbe coupée au bord du cadre et aux discontinuités, aire sous une courbe, légende, petits textes,
   et la mécanique commune des simulateurs (cas, réglages, valeurs affichées, mesures, badge). */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || I.maths) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const POL = '"Source Sans 3", system-ui, sans-serif';
  const M = { TAU, POL };
  const EXP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '+': '⁺', 'n': 'ⁿ' };
  const IND = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '-': '₋', '+': '₊', 'n': 'ₙ', 'k': 'ₖ', 'p': 'ₚ' };
  M.exp = s => String(s).replace(/[-+0-9n]/g, c => EXP[c] || c);          // exposant : x² , x¹⁰
  M.ind = s => String(s).replace(/[-+0-9nkp]/g, c => IND[c] || c);         // indice : S₁₂
  M.nb = nb;
  M.fact = n => { let p = 1; for(let k = 2; k <= n; k++) p *= k; return p; };
  M.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* fonction Γ (approximation de Lanczos, g = 7 ; formule des compléments pour x < 1/2) */
  const LZ = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  M.gamma = function G(x){
    if(x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * G(1 - x));
    x -= 1; let a = LZ[0]; const t = x + 7.5;
    for(let i = 1; i < 9; i++) a += LZ[i] / (x + i);
    return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * a;
  };
  /* intégrale de Simpson de f sur [a, b] (n pair) */
  M.simpson = function(f, a, b, n){
    n = n || 200; if(n % 2) n++;
    const h = (b - a) / n; let s = f(a) + f(b);
    for(let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
    return s * h / 3;
  };

  /* ---------- repère d'un schéma SVG ----------
     g = { x, y, l, h } (cadre en unités du viewBox) ; o = { xmin, xmax, ymin, ymax, gx, gy (graduations),
     fx, fy (format des graduations ; null : aucune étiquette), nomX, nomY, quad (quadrillage, vrai par défaut),
     axeX, axeY (position des axes, 0 par défaut si dans l'intervalle) }. Renvoie { X, Y, g, o }. */
  M.repere = function(f, g, o){
    const { el, texte } = f;
    const X = v => g.x + (v - o.xmin) / (o.xmax - o.xmin) * g.l, Y = v => g.y + g.h - (v - o.ymin) / (o.ymax - o.ymin) * g.h;
    const ax = o.axeY !== undefined ? o.axeY : (o.xmin <= 0 && o.xmax >= 0 ? 0 : o.xmin);
    const ay = o.axeX !== undefined ? o.axeX : (o.ymin <= 0 && o.ymax >= 0 ? 0 : o.ymin);
    const fx = o.fx === undefined ? (v => nb(v, 0)) : o.fx, fy = o.fy === undefined ? (v => nb(v, 0)) : o.fy;
    const gx = o.gx || [], gy = o.gy || [];
    if(o.quad !== false){
      gx.forEach(v => el('line', { x1: X(v), y1: g.y, x2: X(v), y2: g.y + g.h, class: 'sk-grid' }));
      gy.forEach(v => el('line', { x1: g.x, y1: Y(v), x2: g.x + g.l, y2: Y(v), class: 'sk-grid' }));
    }
    el('line', { x1: g.x, y1: Y(ay), x2: g.x + g.l + 7, y2: Y(ay), class: 'sk-axis', 'marker-end': 'url(#sk-arrow-ink)' });
    el('line', { x1: X(ax), y1: g.y + g.h, x2: X(ax), y2: g.y - 7, class: 'sk-axis', 'marker-end': 'url(#sk-arrow-ink)' });
    if(fx) gx.forEach((v, i) => {
      if(Math.abs(v - ax) < 1e-9 && ax === 0 && ay === 0 && o.origine !== false) return;
      const t = fx(v); if(t === '' || t == null) return;
      const bord = X(v) > g.x + g.l - 12 ? 'end' : X(v) < g.x + 10 ? 'start' : 'middle';
      el('line', { x1: X(v), y1: Y(ay) - 3, x2: X(v), y2: Y(ay) + 3, class: 'sk-axis' });
      texte(f.svg, X(v), Y(ay) + 16, t, { class: 'lab-muted', 'text-anchor': bord });
    });
    if(fy) gy.forEach(v => {
      if(Math.abs(v - ay) < 1e-9 && ax === 0 && ay === 0) return;
      const t = fy(v); if(t === '' || t == null) return;
      el('line', { x1: X(ax) - 3, y1: Y(v), x2: X(ax) + 3, y2: Y(v), class: 'sk-axis' });
      texte(f.svg, X(ax) - 6, Y(v) + 4, t, { class: 'lab-muted', 'text-anchor': 'end' });
    });
    if(ax === 0 && ay === 0 && o.origine !== false) texte(f.svg, X(0) - 5, Y(0) + 15, 'O', { class: 'lab-muted', 'text-anchor': 'end' });
    if(o.nomX) texte(f.svg, g.x + g.l + 6, Y(ay) - 8, o.nomX, { class: 'lab-it', 'text-anchor': 'end' });
    if(o.nomY) texte(f.svg, X(ax) + 8, g.y + 6, o.nomY, { class: 'lab-it' });
    // découpe au cadre : courbes, droites et aires ne débordent pas sur les textes voisins
    const id = (f.id || 'fig') + '-c' + (++nDecoupe), cp = el('clipPath', { id });
    el('rect', { x: g.x, y: g.y - 3, width: g.l, height: g.h + 6 }, cp);
    return { X, Y, g, o, ax, ay, clip: 'url(#' + id + ')' };
  };
  let nDecoupe = 0;
  /* attribut de découpe au cadre du repère R (à ajouter aux traits tracés directement) */
  M.coupe = (R, at) => Object.assign(at || {}, R && R.clip ? { 'clip-path': R.clip } : {});

  /* morceaux d'une courbe y = fn(x) sur [a, b] : coupée hors de [ymin, ymax] (avec le point de sortie)
     et aux sauts (asymptotes, discontinuités) ; points en coordonnées du repère */
  function morceaux(R, fn, a, b, n){
    const o = R.o, lo = o.ymin, hi = o.ymax, out = [];
    let cur = [], prev = null;
    const coupe = (p, q, lim) => { const t = (lim - p[1]) / (q[1] - p[1]); return [p[0] + t * (q[0] - p[0]), lim]; };
    for(let i = 0; i <= n; i++){
      const x = a + (b - a) * i / n, y = fn(x), p = [x, y];
      const fini = typeof y === 'number' && isFinite(y), dedans = fini && y >= lo && y <= hi;
      if(dedans){
        if(!cur.length && prev && isFinite(prev[1])){
          // entrée dans le cadre : par le bord que le point précédent dépassait, s'il est voisin
          if(prev[1] > hi && hi - y < y - lo) cur.push(coupe(p, prev, hi));
          else if(prev[1] < lo && y - lo < hi - y) cur.push(coupe(p, prev, lo));
        }
        cur.push(p);
      } else if(cur.length){
        const q = cur[cur.length - 1];
        if(fini && y > hi && hi - q[1] < q[1] - lo) cur.push(coupe(q, p, hi));
        else if(fini && y < lo && q[1] - lo < hi - q[1]) cur.push(coupe(q, p, lo));
        out.push(cur); cur = [];
      }
      prev = fini ? p : null;
    }
    if(cur.length) out.push(cur);
    return out;
  }
  M.morceaux = morceaux;

  /* courbe SVG : opt = { cls, w, n, tiret } */
  M.trace = function(f, R, fn, a, b, opt){
    opt = opt || {};
    morceaux(R, fn, a, b, opt.n || 260).forEach(m => {
      if(m.length < 2) return;
      const at = { points: I.pts(m.map(p => [R.X(p[0]), R.Y(p[1])])), class: opt.cls || 'sk-chap', fill: 'none', 'stroke-width': opt.w || 2.2 };
      if(opt.tiret) at['stroke-dasharray'] = opt.tiret;
      f.el('polyline', M.coupe(R, at));
    });
  };
  /* ligne brisée SVG à partir de points du repère */
  M.ligne = function(f, R, pts, cls, w, tiret){
    const at = { points: I.pts(pts.map(p => [R.X(p[0]), R.Y(p[1])])), class: cls || 'sk-ink', fill: 'none', 'stroke-width': w || 1.6 };
    if(tiret) at['stroke-dasharray'] = tiret;
    return f.el('polyline', M.coupe(R, at));
  };
  /* aire entre la courbe et l'axe des abscisses (valeurs ramenées au cadre) */
  M.aire = function(f, R, fn, a, b, cls, n){
    n = n || 160;
    const o = R.o, c = v => Math.max(o.ymin, Math.min(o.ymax, v)), y0 = c(0), pts = [[R.X(a), R.Y(y0)]];
    for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); pts.push([R.X(x), R.Y(c(isFinite(y) ? y : (y > 0 ? o.ymax : o.ymin)))]); }
    pts.push([R.X(b), R.Y(y0)]);
    return f.el('polygon', M.coupe(R, { points: I.pts(pts), class: cls || 'fl-accent-soft' }));
  };
  M.point = (f, R, x, y, cls, r) => f.el('circle', { cx: R.X(x), cy: R.Y(y), r: r || 4.5, class: cls || 'fl-chap' });
  /* légende SVG : items = [[libellé, classe du trait, tiret]] */
  M.legende = function(f, x, y, items, pas){
    items.forEach(([lib, cls, tiret], i) => {
      const yy = y + (pas || 18) * i, at = { x1: x, y1: yy - 4, x2: x + 22, y2: yy - 4, class: cls, 'stroke-width': 2.4 };
      if(tiret) at['stroke-dasharray'] = tiret;
      f.el('line', at); f.texte(f.svg, x + 28, yy, lib, {});
    });
  };
  /* flèche SVG (trait et pointe de la même couleur) */
  M.fleche = function(f, x1, y1, x2, y2, coul, w, R){
    const c = coul || 'ink', a = Math.atan2(y2 - y1, x2 - x1), t = 8;
    f.el('line', M.coupe(R, { x1, y1, x2: x2 - 0.6 * t * Math.cos(a), y2: y2 - 0.6 * t * Math.sin(a), class: 'sk-' + c, 'stroke-width': w || 1.8 }));
    f.el('polygon', M.coupe(R, { points: I.pts([[x2, y2], [x2 - t * Math.cos(a - 0.4), y2 - t * Math.sin(a - 0.4)], [x2 - t * Math.cos(a + 0.4), y2 - t * Math.sin(a + 0.4)]]), class: 'fl-' + c }));
  };
  /* étiquette d'un point du repère, ramenée dans le cadre quand le point en sort (largeur estimée du texte) */
  M.etiquette = function(f, R, p, t, cls, dx, dy, ancre){
    const g = R.g, w = 7.4 * String(t).length, fin = ancre === 'end';
    let x = R.X(p[0]) + (dx === undefined ? 7 : dx), y = R.Y(p[1]) + (dy === undefined ? -7 : dy);
    x = fin ? Math.max(g.x + w + 2, Math.min(g.x + g.l - 2, x)) : Math.max(g.x + 2, Math.min(g.x + g.l - w, x));
    y = Math.max(g.y + 14, Math.min(g.y + g.h - 4, y));
    const at = { class: cls || '' }; if(fin) at['text-anchor'] = 'end';
    return f.texte(f.svg, x, y, t, at);
  };

  /* ---------- algèbre linéaire du plan : matrices 2 × 2 [[a, b], [c, d]] ----------
     ap(A, x) : image ; det, inv, mul ; propres(A) : valeurs propres réelles (triées) et vecteurs propres
     unitaires, ou { complexes: [re, im] } ; grilleLin : image d'un quadrillage par A dans un schéma SVG */
  const L2 = {
    ap: (A, x) => [A[0][0] * x[0] + A[0][1] * x[1], A[1][0] * x[0] + A[1][1] * x[1]],
    det: A => A[0][0] * A[1][1] - A[0][1] * A[1][0],
    tr: A => A[0][0] + A[1][1],
    mul: (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]],
    inv: A => { const d = A[0][0] * A[1][1] - A[0][1] * A[1][0]; return [[A[1][1] / d, -A[0][1] / d], [-A[1][0] / d, A[0][0] / d]]; },
    propres(A){
      const t = A[0][0] + A[1][1], d = A[0][0] * A[1][1] - A[0][1] * A[1][0], D = t * t / 4 - d;
      if(D < -1e-12) return { complexes: [t / 2, Math.sqrt(-D)] };
      const r = Math.sqrt(Math.max(0, D)), ls = [t / 2 + r, t / 2 - r];
      const v = l => { const w = Math.abs(A[0][1]) > 1e-12 || Math.abs(A[0][0] - l) > 1e-12 ? [A[0][1], l - A[0][0]] : [l - A[1][1], A[1][0]]; let n = Math.hypot(w[0], w[1]); if(n < 1e-12){ const z = [l - A[1][1], A[1][0]]; n = Math.hypot(z[0], z[1]); return n < 1e-12 ? null : [z[0] / n, z[1] / n]; } return [w[0] / n, w[1] / n]; };
      const vs = ls.map(v);
      return { valeurs: ls, vecteurs: vs, double: r < 1e-9 };
    }
  };
  M.L2 = L2;
  M.grilleLin = function(f, R, A, n, cls){
    n = n || 4; const at = c => M.coupe(R, { class: cls || 'sk-muted', fill: 'none', 'stroke-width': 1 });
    for(let k = -n; k <= n; k++){
      const p1 = L2.ap(A, [k, -n]), p2 = L2.ap(A, [k, n]), q1 = L2.ap(A, [-n, k]), q2 = L2.ap(A, [n, k]);
      f.el('line', Object.assign(at(), { x1: R.X(p1[0]), y1: R.Y(p1[1]), x2: R.X(p2[0]), y2: R.Y(p2[1]) }));
      f.el('line', Object.assign(at(), { x1: R.X(q1[0]), y1: R.Y(q1[1]), x2: R.X(q2[0]), y2: R.Y(q2[1]) }));
    }
  };
  /* droite vectorielle (ou affine, par p) dirigée par d, découpée au cadre */
  M.droite = (f, R, d, cls, w, tiret, p) => { p = p || [0, 0]; const L = 1e3, at = { x1: R.X(p[0] - L * d[0]), y1: R.Y(p[1] - L * d[1]), x2: R.X(p[0] + L * d[0]), y2: R.Y(p[1] + L * d[1]), class: cls || 'sk-dash', 'stroke-width': w || 1.2 }; if(tiret) at['stroke-dasharray'] = tiret; return f.el('line', M.coupe(R, at)); };
  /* vecteur d'origine a (coordonnées du repère) et d'extrémité b */
  M.vecteur = (f, R, a, b, coul, w) => { if(Math.hypot(R.X(b[0]) - R.X(a[0]), R.Y(b[1]) - R.Y(a[1])) > 2) M.fleche(f, R.X(a[0]), R.Y(a[1]), R.X(b[0]), R.Y(b[1]), coul || 'ink', w || 2.2, R); };

  /* ---------- toile des simulateurs ---------- */
  M.txt = (ctx, s, x, y, c, al, taille, gras, ital) => { ctx.font = (ital ? 'italic ' : '') + (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); return ctx.measureText(s).width; };
  M.trait = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
  M.disque = (ctx, x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  M.pointe = function(ctx, x1, y1, x2, y2, c, lw){
    const a = Math.atan2(y2 - y1, x2 - x1), t = 9;
    ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = lw || 1.8; ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - 0.6 * t * Math.cos(a), y2 - 0.6 * t * Math.sin(a)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - t * Math.cos(a - 0.4), y2 - t * Math.sin(a - 0.4)); ctx.lineTo(x2 - t * Math.cos(a + 0.4), y2 - t * Math.sin(a + 0.4)); ctx.closePath(); ctx.fill();
  };
  /* repère sur la toile : mêmes options que M.repere (g en pixels CSS) ; titre facultatif au-dessus */
  M.repereToile = function(T, g, o){
    const { ctx, C } = T;
    const X = v => g.x + (v - o.xmin) / (o.xmax - o.xmin) * g.l, Y = v => g.y + g.h - (v - o.ymin) / (o.ymax - o.ymin) * g.h;
    const ax = o.axeY !== undefined ? o.axeY : (o.xmin <= 0 && o.xmax >= 0 ? 0 : o.xmin);
    const ay = o.axeX !== undefined ? o.axeX : (o.ymin <= 0 && o.ymax >= 0 ? 0 : o.ymin);
    const fx = o.fx === undefined ? (v => nb(v, 0)) : o.fx, fy = o.fy === undefined ? (v => nb(v, 0)) : o.fy;
    const gx = o.gx || [], gy = o.gy || [];
    ctx.save();
    if(o.quad !== false){
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1;
      gx.forEach(v => { ctx.beginPath(); ctx.moveTo(X(v), g.y); ctx.lineTo(X(v), g.y + g.h); ctx.stroke(); });
      gy.forEach(v => { ctx.beginPath(); ctx.moveTo(g.x, Y(v)); ctx.lineTo(g.x + g.l, Y(v)); ctx.stroke(); });
    }
    M.pointe(ctx, g.x, Y(ay), g.x + g.l + 8, Y(ay), C.muted, 1.2);
    M.pointe(ctx, X(ax), g.y + g.h, X(ax), g.y - 8, C.muted, 1.2);
    ctx.font = '12px ' + POL; ctx.fillStyle = C.muted;
    if(fx) gx.forEach(v => {
      if(Math.abs(v - ax) < 1e-9 && ax === 0 && ay === 0) return;
      const t = fx(v); if(t === '' || t == null) return;
      ctx.textAlign = X(v) > g.x + g.l - 14 ? 'right' : X(v) < g.x + 10 ? 'left' : 'center'; ctx.textBaseline = 'top';
      ctx.fillText(t, X(v), Y(ay) + 5);
    });
    if(fy) gy.forEach(v => {
      if(Math.abs(v - ay) < 1e-9 && ax === 0 && ay === 0) return;
      const t = fy(v); if(t === '' || t == null) return;
      ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(t, X(ax) - 6, Y(v));
    });
    if(o.nomX) M.txt(ctx, o.nomX, g.x + g.l + 6, Y(ay) - 11, C.ink, 'right', 14, false, true);
    if(o.nomY) M.txt(ctx, o.nomY, X(ax) + 9, g.y + 2, C.ink, 'left', 14, false, true);
    if(o.titre) M.titre(T, o.titre, g.x, g.y - 16);
    ctx.restore();
    return { X, Y, g, o, ax, ay };
  };
  /* titre d'un graphe (gras, 13 px) : sur deux lignes, au-dessus, s'il ne tient pas dans la largeur de la toile */
  M.titre = function(T, titre, x, y){
    const { ctx, C, W } = T, dispo = W - x - 8;
    ctx.font = '600 13px ' + POL;
    if(ctx.measureText(titre).width <= dispo){ M.txt(ctx, titre, x, y, C.ink, 'left', 13, true); return; }
    const mots = titre.split(' '); let l1 = '';
    for(let i = 0; i < mots.length; i++){ const e = l1 ? l1 + ' ' + mots[i] : mots[i]; if(ctx.measureText(e).width > dispo && l1) break; l1 = e; }
    let l2 = titre.slice(l1.length).trim();
    while(l2.length > 3 && ctx.measureText(l2).width > dispo) l2 = l2.slice(0, -2).trim() + '…';
    M.txt(ctx, l1, x, y - 16, C.ink, 'left', 13, true); M.txt(ctx, l2, x, y, C.ink, 'left', 13, true);
  };
  /* courbe sur la toile, coupée au cadre et aux sauts */
  M.courbe = function(T, R, fn, a, b, c, lw, tiret, n){
    morceaux(R, fn, a, b, n || 400).forEach(m => { if(m.length > 1) M.trait(T.ctx, m.map(p => [R.X(p[0]), R.Y(p[1])]), c, lw || 2.2, tiret); });
  };
  M.aireToile = function(T, R, fn, a, b, c, alpha, n){
    const { ctx } = T, o = R.o, cl = v => Math.max(o.ymin, Math.min(o.ymax, v)), y0 = cl(0);
    n = n || 200;
    ctx.save(); ctx.globalAlpha = alpha || 0.18; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(R.X(a), R.Y(y0));
    for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); ctx.lineTo(R.X(x), R.Y(cl(isFinite(y) ? y : (y > 0 ? o.ymax : o.ymin)))); }
    ctx.lineTo(R.X(b), R.Y(y0)); ctx.closePath(); ctx.fill(); ctx.restore();
  };
  M.legendeToile = function(T, x, y, items){
    const { ctx, C } = T;
    items.forEach(([lib, c, tiret], i) => {
      ctx.font = '13px ' + POL; const tw = ctx.measureText(lib).width, yy = y + 19 * i;
      ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, yy - 9, tw + 36, 18); ctx.globalAlpha = 1;
      M.trait(ctx, [[x, yy], [x + 24, yy]], c, 2.4, tiret ? [6, 4] : null); M.txt(ctx, lib, x + 30, yy, C.ink, 'left', 13);
    });
  };

  /* ---------- mécanique commune d'un simulateur ----------
     pre : préfixe ; def = { mode (cas de départ), modes: { cas: [réglages visibles] }, fmt: { réglage: (v, P) => texte },
     dessiner(T, mode, P, S) → état (rangé dans dessiner.etat) }. Renvoie la fonction de dessin (window.drawX). */
  M.simulateur = function(pre, def){
    const $ = id => document.getElementById(pre + '-' + id);
    const canvas = $('canvas');
    if(!canvas) return null;
    let mode = def.mode;
    const P = {}, TOUS = Array.from(new Set([].concat(...Object.values(def.modes))));
    function lire(){
      TOUS.forEach(k => {
        const e = $(k); if(!e) return;
        P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value;
      });
      TOUS.forEach(k => { const v = $(k + '-val'); if(v && def.fmt && def.fmt[k]) v.textContent = def.fmt[k](P[k], P); });
    }
    function visibles(){ TOUS.forEach(c => { const e = $(c + '-ctrl'); if(e) e.style.display = def.modes[mode].includes(c) ? '' : 'none'; }); }
    const S = {
      info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', ''], a = $('l' + i), b = $('i' + i); if(!a) continue; a.textContent = x[0]; b.textContent = x[1]; a.parentNode.style.display = x[0] ? '' : 'none'; } },
      badge(txt, cls){ const b = $('badge'); if(!b) return; b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); },
      lib(id, txt){ const e = $(id + '-lab'); if(e) e.textContent = txt; },
      $
    };
    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      dessiner.etat = Object.assign({ mode }, def.dessiner(T, mode, P, S) || {});
    }
    document.querySelectorAll('#' + pre + '-simu [data-' + pre + '-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.getAttribute('data-' + pre + '-mode');
      document.querySelectorAll('#' + pre + '-simu [data-' + pre + '-mode]').forEach(x => x.classList.toggle('active', x === b));
      if(def.auChangement) def.auChangement(mode, S);
      dessiner();
    }));
    document.querySelectorAll('#' + pre + '-simu .sim-controls input, #' + pre + '-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
    lire(); visibles();
    return dessiner;
  };

  I.maths = M;
})();
