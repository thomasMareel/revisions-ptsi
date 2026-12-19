/* ===== Fonctions de deux variables, 1ʳᵉ année (fdv, préfixe fdv) =====
   dépend : trace-maths
   Schémas interactifs du cours (§2 : surface, plan z = k et ligne de niveau, en trois dimensions ;
   §3 : coupes du fil rouge et tangentes, en trois dimensions ; §6 : gradient, ligne de niveau et dérivée
   selon un vecteur unitaire ; §9 : lignes de niveau autour d'un minimum local et d'un col) et simulateur
   « Géométrie d'une fonction de deux variables » (drawFdv) : coupes et dérivées partielles (surface en trois
   dimensions, glisser pour tourner) ; plan tangent et erreur de l'approximation affine ; dérivée selon un
   vecteur. Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, PI = Math.PI;
  // au plus dm décimales, sans zéros inutiles : 2 ; 0,5 ; 1,95
  const fd = (v, dm) => { for(let d = 0; d < dm; d++){ const p = Math.pow(10, d); if(Math.abs(v * p - Math.round(v * p)) < 1e-7) return nb(v, d); } return nb(v, dm); };
  const fm = v => fd(v, 2);
  const coord = (a, b, d) => '(' + fd(a, d) + ' ; ' + fd(b, d) + ')';
  const grad = (a, b, n = 5) => { const p = I.pasRond((b - a) / n), t = []; for(let v = Math.ceil(a / p) * p; v <= b + 1e-9; v += p) t.push(+v.toFixed(10)); return t; };

  /* ---------- fonctions : valeur, gradient exact, fenêtre [xa, xb, ya, yb] ---------- */
  const FONCS = {
    cours: { f: (x, y) => x * x * Math.exp(y) - 3 * x * y, g: (x, y) => [2 * x * Math.exp(y) - 3 * y, x * x * Math.exp(y) - 3 * x], v: [0, 2, -1, 1], nom: 'f(x, y) = x² exp(y) − 3xy' },
    bol: { f: (x, y) => x * x + y * y, g: (x, y) => [2 * x, 2 * y], v: [-2, 2, -2, 2], nom: 'f(x, y) = x² + y²' },
    selle: { f: (x, y) => x * y, g: (x, y) => [y, x], v: [-2, 2, -2, 2], nom: 'f(x, y) = xy' },
    bosse: { f: (x, y) => x * Math.exp(-x * x - y * y), g: (x, y) => { const e = Math.exp(-x * x - y * y); return [(1 - 2 * x * x) * e, -2 * x * y * e]; }, v: [-2, 2, -2, 2], nom: 'f(x, y) = x exp(−x² − y²)' }
  };
  /* Monde 3D (commun.js : x à droite, y vers le haut, z vers l'observateur) : la fenêtre devient le carré
     [−1, 1]², la cote z est ramenée dans [−0,65 ; 0,65], le plan de base est à la hauteur −1. */
  function monde(F){
    const [xa, xb, ya, yb] = F.v, xc = (xa + xb) / 2, yc = (ya + yb) / 2, hx = (xb - xa) / 2, hy = (yb - ya) / 2;
    if(!F.zr){
      let a = Infinity, b = -Infinity;
      for(let i = 0; i <= 48; i++) for(let j = 0; j <= 48; j++){ const z = F.f(xa + (xb - xa) * i / 48, ya + (yb - ya) * j / 48); a = Math.min(a, z); b = Math.max(b, z); }
      F.zr = [a, b];
    }
    const [zm, zM] = F.zr, Z = z => -0.65 + 1.3 * (z - zm) / (zM - zm);
    const Wb = (x, y, w) => [(x - xc) / hx, w, -(y - yc) / hy];
    return { Z, Wb, W: (x, y, z) => Wb(x, y, Z(z)), xa, xb, ya, yb, xc, yc, hx, hy, zm, zM };
  }
  function maillage(F, R, n, c, l){
    const prims = [], m = 32;
    for(let i = 0; i <= n; i++){
      const a = R.xa + (R.xb - R.xa) * i / n, b = R.ya + (R.yb - R.ya) * i / n, l1 = [], l2 = [];
      for(let j = 0; j <= m; j++){ const y = R.ya + (R.yb - R.ya) * j / m, x = R.xa + (R.xb - R.xa) * j / m; l1.push(R.W(a, y, F.f(a, y))); l2.push(R.W(x, b, F.f(x, b))); }
      prims.push({ k: 'ligne', pts: l1, c, l }, { k: 'ligne', pts: l2, c, l });
    }
    return prims;
  }
  // cadre du plan de base et axes (x vers la droite, y vers le fond, z vers le haut)
  function socle(R){
    const b = -1, o = R.Wb(R.xa, R.ya, b);
    return [
      { k: 'ligne', pts: [o, R.Wb(R.xb, R.ya, b), R.Wb(R.xb, R.yb, b), R.Wb(R.xa, R.yb, b), o], c: 'axis', l: 1 },
      { k: 'seg', a: o, b: [1.3, b, 1], c: 'axis', l: 1.2, fleche: true }, { k: 'txt', p: [1.42, b, 1], t: 'x', it: true, dy: 4 },
      { k: 'seg', a: o, b: [-1, b, -1.35], c: 'axis', l: 1.2, fleche: true }, { k: 'txt', p: [-1, b, -1.5], t: 'y', it: true, dx: -4 },
      { k: 'seg', a: o, b: [-1, 1.05, 1], c: 'axis', l: 1.2, fleche: true }, { k: 'txt', p: [-1, 1.16, 1], t: 'z', it: true, dx: -4 }
    ];
  }
  // segments d'une ligne de niveau (carrés marchants du socle) en coordonnées de la fonction
  function segNiveau(fn, R, k, n){
    const g = [];
    for(let j = 0; j <= n; j++){ const y = R.ya + (R.yb - R.ya) * j / n, row = []; for(let i = 0; i <= n; i++) row.push(fn(R.xa + (R.xb - R.xa) * i / n, y)); g.push(row); }
    const segs = []; let p = null;
    const col = { beginPath(){}, stroke(){}, moveTo(x, y){ p = [x, y]; }, lineTo(x, y){ segs.push([p, [x, y]]); } };
    I.isolignes(col, g, [k], i => R.xa + (R.xb - R.xa) * i / n, j => R.ya + (R.yb - R.ya) * j / n);
    return segs;
  }
  // isolignes dans un schéma SVG : grille n × n sur le repère R
  function niveauxSVG(f, R, fn, niveaux, cls, n, w){
    n = n || 90; const o = R.o, g = [];
    for(let j = 0; j <= n; j++){ const y = o.ymax - (o.ymax - o.ymin) * j / n, row = []; for(let i = 0; i <= n; i++) row.push(fn(o.xmin + (o.xmax - o.xmin) * i / n, y)); g.push(row); }
    const c = I.cheminSVG();
    I.isolignes(c, g, niveaux, i => R.X(o.xmin + (o.xmax - o.xmin) * i / n), j => R.Y(o.ymax - (o.ymax - o.ymin) * j / n));
    if(c.d) f.el('path', M.coupe(R, { d: c.d, class: cls || 'sk-accent2', fill: 'none', 'stroke-width': w || 1.4 }));
  }
  const vec = (f, x1, y1, x2, y2, c, w) => { if(Math.hypot(x2 - x1, y2 - y1) > 2) M.fleche(f, x1, y1, x2, y2, c, w || 2); };

  /* ---------- §2 : surface, plan z = k, ligne de niveau ---------- */
  const SURF = {
    bol: { f: (x, y) => x * x + y * y, v: [-1.2, 1.2, -1.2, 1.2], nom: 'z = x² + y² (bol)' },
    selle: { f: (x, y) => x * y, v: [-1.2, 1.2, -1.2, 1.2], nom: 'z = xy (selle)' },
    cone: { f: (x, y) => Math.hypot(x, y), v: [-1.2, 1.2, -1.2, 1.2], nom: 'z = √(x² + y²) (cône)' }
  };
  function descNiveau(fn, k){
    const z = Math.abs(k) < 1e-9;
    if(fn === 'selle') return z ? ['les deux axes'] : ['hyperbole y = ' + nb(k, 2) + '/x', Math.abs(k) > 1.44 ? 'hors de la fenêtre' : ''];
    if(k < -1e-9) return ['vide : k < 0', ''];
    if(z) return ['le seul point O', ''];
    const r = fn === 'bol' ? Math.sqrt(k) : k;
    return ['cercle de centre O,', 'de rayon ' + (fn === 'bol' ? '√k ≈ ' : 'k = ') + nb(r, 2) + (r > 1.2 ? ' (hors cadre)' : '')];
  }
  I.figure('fdv-surface', {
    titre: 'Surface z = f(x, y), plan horizontal z = k et ligne de niveau k',
    vue: [560, 320], vueEtroite: [360, 465],
    troisD: { az: 30, el: 22, f: 88, D: 9, fEtroit: 88 },
    reglages: [
      { id: 'k', lib: 'Niveau k', min: -1, max: 2.5, pas: 0.05, val: 0.8, fmt: v => nb(v, 2) },
      { id: 'fn', type: 'choix', lib: 'Fonction', val: 'bol', options: [['bol', 'x² + y²'], ['selle', 'xy'], ['cone', '√(x² + y²)']] }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, F = SURF[P.fn] || SURF.bol, R = monde(F), k = P.k, Zk = R.Z(k);
      f.v3.cx = Nn ? f.W / 2 : 188; f.v3.cy = Nn ? 138 : f.H / 2 + 8;
      const prims = socle(R).concat(maillage(F, R, 12, 'chap', 1));
      if(Zk > -1.02 && Zk < 1.15) prims.push({ k: 'poly', pts: [R.Wb(R.xa, R.ya, Zk), R.Wb(R.xb, R.ya, Zk), R.Wb(R.xb, R.yb, Zk), R.Wb(R.xa, R.yb, Zk)], c: 'ink', a: 0.09 });
      segNiveau(F.f, R, k, 64).forEach(([p, q]) => {
        prims.push({ k: 'seg', a: R.Wb(p[0], p[1], Zk), b: R.Wb(q[0], q[1], Zk), c: 'accent2', l: 3 });
        prims.push({ k: 'seg', a: R.Wb(p[0], p[1], -1), b: R.Wb(q[0], q[1], -1), c: 'accent2', l: 1.3 });
      });
      f.scene(prims);
      const d = descNiveau(P.fn, k), tx = Nn ? 14 : 352, ty = Nn ? 315 : 52, dy = 21;
      texte(f.svg, tx, ty, F.nom, { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'plan z = k (grisé), k = ' + nb(k, 2), { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, 'ligne de niveau k (bleu) :', { class: 'lab-accent2 lab-b' });
      texte(f.svg, tx, ty + 3 * dy, d[0], { class: 'lab-accent2' });
      if(d[1]) texte(f.svg, tx, ty + 4 * dy, d[1], { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 5 * dy, 'épais : sur la surface', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 6 * dy, 'fin : projetée sur la base', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §3 : coupes du fil rouge et tangentes ---------- */
  const FR = FONCS.cours;
  I.figure('fdv-coupes', {
    titre: 'Coupes de la surface z = x² exp(y) − 3xy et tangentes : leurs pentes sont les dérivées partielles',
    vue: [560, 320], vueEtroite: [360, 470],
    troisD: { az: 34, el: 24, f: 88, D: 9, fEtroit: 88 },
    reglages: [
      { id: 'x0', lib: 'Abscisse x₀', min: 0.2, max: 1.8, pas: 0.05, val: 1, fmt: v => nb(v, 2) },
      { id: 'y0', lib: 'Ordonnée y₀', min: -0.8, max: 0.8, pas: 0.05, val: 0, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, R = monde(FR), x0 = P.x0, y0 = P.y0, z0 = FR.f(x0, y0), [gx, gy] = FR.g(x0, y0);
      f.v3.cx = Nn ? f.W / 2 : 188; f.v3.cy = Nn ? 125 : f.H / 2 + 8;
      const prims = socle(R).concat(maillage(FR, R, 10, 'axis', 0.8)), cx = [], cy = [], n = 60;
      for(let i = 0; i <= n; i++){ const x = R.xa + (R.xb - R.xa) * i / n, y = R.ya + (R.yb - R.ya) * i / n; cx.push(R.W(x, y0, FR.f(x, y0))); cy.push(R.W(x0, y, FR.f(x0, y))); }
      prims.push({ k: 'ligne', pts: cx, c: 'green', l: 2.8 }, { k: 'ligne', pts: cy, c: 'accent', l: 2.8 });
      const d = 0.45;
      prims.push({ k: 'seg', a: R.W(x0 - d, y0, z0 - d * gx), b: R.W(x0 + d, y0, z0 + d * gx), c: 'green', l: 1.8, tiret: '6 4' });
      prims.push({ k: 'seg', a: R.W(x0, y0 - d, z0 - d * gy), b: R.W(x0, y0 + d, z0 + d * gy), c: 'accent', l: 1.8, tiret: '6 4' });
      prims.push({ k: 'seg', a: R.Wb(x0, y0, -1), b: R.W(x0, y0, z0), c: 'ink', l: 1, tiret: '3 3' });
      prims.push({ k: 'pt', p: R.Wb(x0, y0, -1), r: 3, c: 'ink' });
      prims.push({ k: 'pt', p: R.W(x0, y0, z0), r: 5, c: 'ink', opac: true });
      f.scene(prims);
      const tx = Nn ? 14 : 352, ty = Nn ? 300 : 46, dy = 21;
      texte(f.svg, tx, ty, 'z = x² exp(y) − 3xy', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'M₀ = ' + coord(x0, y0, 2), { class: '' });
      texte(f.svg, tx, ty + 2 * dy, 'f(M₀) = ' + fd(z0, 3), { class: '' });
      texte(f.svg, tx, ty + 3 * dy, '∂f/∂x (M₀) = ' + fd(gx, 3), { class: 'lab-green lab-b' });
      texte(f.svg, tx, ty + 4 * dy, '∂f/∂y (M₀) = ' + fd(gy, 3), { class: 'lab-accent lab-b' });
      texte(f.svg, tx, ty + 5 * dy, 'vert : coupe y = y₀', { class: 'lab-green' });
      texte(f.svg, tx, ty + 6 * dy, 'rouge : coupe x = x₀', { class: 'lab-accent' });
      texte(f.svg, tx, ty + 7 * dy, 'tirets : tangentes', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §6 : gradient, ligne de niveau, dérivée selon u ---------- */
  I.figure('fdv-direction', {
    titre: 'Gradient, ligne de niveau et dérivée selon un vecteur unitaire u',
    vue: [560, 300], vueEtroite: [360, 640],
    reglages: [
      { id: 'th', lib: 'Angle θ de u', min: 0, max: 360, pas: 1, val: 37, fmt: v => nb(v, 0) + '°' },
      { id: 'x0', lib: 'Abscisse de A', min: 0.3, max: 1.7, pas: 0.05, val: 1, fmt: v => nb(v, 2) },
      { id: 'y0', lib: 'Ordonnée de A', min: -0.7, max: 0.7, pas: 0.05, val: 0, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit;
      const g = Nn ? { x: 40, y: 20, l: 290, h: 290 } : { x: 34, y: 16, l: 264, h: 264 };
      const R = M.repere(f, g, { xmin: 0, xmax: 2, ymin: -1, ymax: 1, gx: [0.5, 1, 1.5, 2], gy: [-1, -0.5, 0.5, 1], fx: fm, fy: fm, nomX: 'x', nomY: 'y' });
      const x = P.x0, y = P.y0, fA = FR.f(x, y), gr = FR.g(x, y), ng = Math.hypot(gr[0], gr[1]);
      const th = P.th * PI / 180, u = [Math.cos(th), Math.sin(th)], du = gr[0] * u[0] + gr[1] * u[1], tg = Math.atan2(gr[1], gr[0]) * 180 / PI;
      niveauxSVG(f, R, FR.f, [-0.5, 0, 0.5, 1.5, 2, 3, 4, 5, 6], 'sk-accent2', 100, 1.2);
      niveauxSVG(f, R, FR.f, [fA], 'sk-ink', 140, 2.4);
      const sc = R.X(1) - R.X(0), t = [-gr[1] / ng, gr[0] / ng];
      el('line', M.coupe(R, { x1: R.X(x - 0.6 * t[0]), y1: R.Y(y - 0.6 * t[1]), x2: R.X(x + 0.6 * t[0]), y2: R.Y(y + 0.6 * t[1]), class: 'sk-ink', 'stroke-dasharray': '5 4', 'stroke-width': 1.3 }));
      const kg = Math.min(0.16, 0.6 / ng) * sc;
      vec(f, R.X(x), R.Y(y), R.X(x) + kg * gr[0], R.Y(y) - kg * gr[1], 'green', 2.6);
      vec(f, R.X(x), R.Y(y), R.X(x) + 0.42 * sc * u[0], R.Y(y) - 0.42 * sc * u[1], 'accent', 2.4);
      M.point(f, R, x, y, 'fl-ink', 4.5);
      texte(f.svg, R.X(x) - 9, R.Y(y) - 8, 'A', { class: 'lab-it lab-b', 'text-anchor': 'end' });
      // dérivée selon u en fonction de l'angle θ
      const g2 = Nn ? { x: 52, y: 352, l: 278, h: 110 } : { x: 352, y: 28, l: 188, h: 104 };
      const hm = ng * 1.15, R2 = M.repere(f, g2, { xmin: 0, xmax: 360, ymin: -hm, ymax: hm, gx: [90, 180, 270, 360], gy: [], fx: v => v + '°', nomX: 'θ' });
      M.trace(f, R2, a => ng * Math.cos((a - tg) * PI / 180), 0, 360, { cls: 'sk-chap', w: 2 });
      M.point(f, R2, P.th, du, 'fl-accent', 4.5);
      texte(f.svg, g2.x + 4, g2.y - 6, 'dérivée selon u, en fonction de θ', { class: 'lab-muted' });
      const tx = Nn ? 14 : 352, ty = Nn ? 506 : 172, dy = 20;
      texte(f.svg, tx, ty, 'A = ' + coord(x, y, 2) + ', f(A) = ' + fd(fA, 2), { class: '' });
      texte(f.svg, tx, ty + dy, '∇f(A) = ' + coord(gr[0], gr[1], 2) + ' (vert)', { class: 'lab-green' });
      texte(f.svg, tx, ty + 2 * dy, 'u = ' + coord(u[0], u[1], 2) + ' (rouge)', { class: 'lab-accent' });
      texte(f.svg, tx, ty + 3 * dy, 'dérivée selon u : ' + fd(du, 2), { class: 'lab-b' });
      texte(f.svg, tx, ty + 4 * dy, Math.abs(du) < 0.03 * ng ? 'u tangent à la ligne de niveau' : du > 0 ? 'f croît selon u' : 'f décroît selon u', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 5 * dy, 'maximum ‖∇f(A)‖ = ' + fd(ng, 2), { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §9 : minimum local et col ---------- */
  const Gc = (x, y) => x * x * x - 12 * x + 3 * y * y + 6 * y;
  I.figure('fdv-critiques', {
    titre: 'Lignes de niveau de f(x, y) = x³ − 12x + 3y² + 6y : un minimum local et un col',
    vue: [560, 290], vueEtroite: [360, 430],
    reglages: [{ id: 'c', lib: 'Niveau mis en évidence c', min: -25, max: 35, pas: 0.5, val: -12, fmt: v => nb(v, 1) }],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit;
      const g = Nn ? { x: 28, y: 18, l: 312, h: 234 } : { x: 30, y: 18, l: 320, h: 240 };
      const R = M.repere(f, g, { xmin: -4, xmax: 4, ymin: -4, ymax: 2, gx: [-4, -3, -2, -1, 1, 2, 3, 4], gy: [-4, -3, -2, -1, 1, 2], fx: v => v % 2 === 0 ? fm(v) : '', fy: v => v % 2 === 0 ? fm(v) : '', nomX: 'x', nomY: 'y' });
      niveauxSVG(f, R, Gc, [-16, -12, -8, -4, 0, 4, 8, 18, 24, 30], 'sk-axis', 110, 1.1);
      niveauxSVG(f, R, Gc, [13], 'sk-ink', 160, 1.8);
      niveauxSVG(f, R, Gc, [P.c], 'sk-chap', 160, 2.8);
      M.point(f, R, 2, -1, 'fl-green', 5.5); M.point(f, R, -2, -1, 'fl-amber', 5.5);
      texte(f.svg, R.X(2) + 8, R.Y(-1) - 8, 'min', { class: 'lab-green lab-b' });
      texte(f.svg, R.X(-2) + 8, R.Y(-1) - 8, 'col', { class: 'lab-amber lab-b' });
      const c = P.c, tx = Nn ? 14 : 368, ty = Nn ? 290 : 44, dy = 21;
      texte(f.svg, tx, ty, 'niveau c = ' + nb(c, 1) + ' (couleur)', { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + dy, 'minimum local (2 ; −1)', { class: 'lab-green' });
      texte(f.svg, tx, ty + 2 * dy, 'où f = −19', { class: 'lab-green' });
      texte(f.svg, tx, ty + 3 * dy, 'col (−2 ; −1), où f = 13', { class: 'lab-amber' });
      texte(f.svg, tx, ty + 4 * dy, 'niveau 13 (trait épais) :', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 5 * dy, 'il se croise au col', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 6 * dy, c < -19 ? 'c < −19 : branche à gauche' : Math.abs(c - 13) < 0.3 ? 'c = 13 : niveau du col' : c < 13 ? 'boucle autour du minimum' : 'c > 13 : une seule courbe', { class: 'lab-b' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const vue = I.vue3D({ az: 34, el: 24, f: 120, D: 9 });
  let attache = false;
  const demi = F => (F.v[1] - F.v[0]) / 2;
  const posX = (F, s) => (F.v[0] + F.v[1]) / 2 + s * demi(F), posY = (F, s) => (F.v[2] + F.v[3]) / 2 + s * (F.v[3] - F.v[2]) / 2;
  // z = a x + b y + c, écrit simplement
  function affine(a, b, c){
    const t = (v, s, pre) => { const r = +v.toFixed(2); if(r === 0) return ''; const sg = r < 0 ? ' − ' : (pre ? ' + ' : ''); const m = Math.abs(r); return (r < 0 && !pre ? '−' : sg) + (s && m === 1 ? '' : fm(m)) + s; };
    let e = t(a, 'x', false); e += t(b, 'y', !!e); const cc = +c.toFixed(2);
    if(cc !== 0 || !e) e += e ? (cc < 0 ? ' − ' : ' + ') + fm(Math.abs(cc)) : fm(cc);
    return 'z = ' + e;
  }
  function carte(T, R, fn, niveaux, c, w){                // isolignes sur la toile
    const o = R.o, n = 120, g = [];
    for(let j = 0; j <= n; j++){ const y = o.ymax - (o.ymax - o.ymin) * j / n, row = []; for(let i = 0; i <= n; i++) row.push(fn(o.xmin + (o.xmax - o.xmin) * i / n, y)); g.push(row); }
    T.ctx.strokeStyle = c; T.ctx.lineWidth = w || 1.2; T.ctx.setLineDash([]);
    I.isolignes(T.ctx, g, niveaux, i => R.X(o.xmin + (o.xmax - o.xmin) * i / n), j => R.Y(o.ymax - (o.ymax - o.ymin) * j / n));
  }
  // graphe d'une fonction partielle et de sa tangente
  function graphePartiel(T, g, a, b, fn, t0, pente, coul, titre, nom, peu){
    const { ctx, C } = T, ys = [];
    for(let i = 0; i <= 120; i++) ys.push(fn(a + (b - a) * i / 120));
    let lo = Math.min(...ys), hi = Math.max(...ys); const pad = (hi - lo) * 0.12 || 1; lo -= pad; hi += pad;
    const R = M.repereToile(T, g, { xmin: a, xmax: b, ymin: lo, ymax: hi, gx: grad(a, b, peu ? 2 : 5), gy: grad(lo, hi, peu ? 3 : 5), fx: fm, fy: fm, nomX: nom, titre });
    ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
    M.courbe(T, R, fn, a, b, coul, 2.4);
    const z0 = fn(t0), d = (b - a) * 0.3;
    M.trait(ctx, [[R.X(t0 - d), R.Y(z0 - d * pente)], [R.X(t0 + d), R.Y(z0 + d * pente)]], C.ink, 1.6, [6, 4]);
    M.disque(ctx, R.X(t0), R.Y(z0), 5, C.ink);
    ctx.restore();
  }

  const dessiner = M.simulateur('fdv', {
    mode: 'coupes',
    modes: { coupes: ['fn', 'x0', 'y0'], tangent: ['fn', 'x0', 'y0', 'th', 'r'], direction: ['fn', 'x0', 'y0', 'th'] },
    fmt: {
      x0: (v, P) => nb(posX(FONCS[P.fn] || FONCS.cours, v), 2), y0: (v, P) => nb(posY(FONCS[P.fn] || FONCS.cours, v), 2),
      th: v => nb(v, 0) + '°', r: (v, P) => nb(v * demi(FONCS[P.fn] || FONCS.cours), 2)
    },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T, compact = W < 600, F = FONCS[P.fn] || FONCS.cours, R = monde(F);
      if(!attache && S.$('canvas')){ attache = true; vue.attacher(S.$('canvas'), () => { if(window.drawFdv) window.drawFdv(); }, { horizontalSeul: true }); }
      const x0 = posX(F, P.x0), y0 = posY(F, P.y0), z0 = F.f(x0, y0), [gx, gy] = F.g(x0, y0), ng = Math.hypot(gx, gy);
      const th = P.th * PI / 180, u = [Math.cos(th), Math.sin(th)];
      const place3D = () => {
        vue.cx = compact ? W / 2 : W * 0.3; vue.cy = compact ? H * 0.27 : H * 0.5;
        vue.f = compact ? Math.min(W * 0.22, H * 0.175) : Math.min(W * 0.165, H * 0.32);
      };
      const titre3D = (t1, t2) => { M.txt(ctx, t1, 16, 20, C.ink, 'left', 13, true); M.txt(ctx, t2, 16, 39, C.muted, 'left', 13); };

      if(mode === 'coupes'){
        place3D();
        const prims = socle(R).concat(maillage(F, R, 14, 'chap', 0.9)), cx = [], cy = [], n = 60;
        for(let i = 0; i <= n; i++){ const x = R.xa + (R.xb - R.xa) * i / n, y = R.ya + (R.yb - R.ya) * i / n; cx.push(R.W(x, y0, F.f(x, y0))); cy.push(R.W(x0, y, F.f(x0, y))); }
        prims.push({ k: 'ligne', pts: cx, c: 'green', l: 3 }, { k: 'ligne', pts: cy, c: 'accent', l: 3 });
        const d = 0.4 * demi(F);
        prims.push({ k: 'seg', a: R.W(x0 - d, y0, z0 - d * gx), b: R.W(x0 + d, y0, z0 + d * gx), c: 'ink', l: 1.6, tiret: true });
        prims.push({ k: 'seg', a: R.W(x0, y0 - d, z0 - d * gy), b: R.W(x0, y0 + d, z0 + d * gy), c: 'ink', l: 1.6, tiret: true });
        prims.push({ k: 'seg', a: R.Wb(x0, y0, -1), b: R.W(x0, y0, z0), c: 'muted', l: 1, tiret: true });
        prims.push({ k: 'pt', p: R.W(x0, y0, z0), r: 6, c: 'ink', opac: true });
        I.scene3D(vue, prims, T);
        titre3D(F.nom, 'vert : coupe y = y₀ ; rouge : coupe x = x₀ ; glisser pour tourner');
        const ga = compact ? { x: 36, y: H * 0.66, l: W / 2 - 50, h: H * 0.25 } : { x: W * 0.6 + 10, y: 70, l: W * 0.4 - 40, h: (H - 170) / 2 };
        const gb = compact ? { x: W / 2 + 26, y: H * 0.66, l: W / 2 - 40, h: H * 0.25 } : { x: W * 0.6 + 10, y: 70 + (H - 170) / 2 + 66, l: W * 0.4 - 40, h: (H - 170) / 2 };
        graphePartiel(T, ga, R.xa, R.xb, x => F.f(x, y0), x0, gx, C.green, compact ? 'pente ∂f/∂x en x₀' : 'z = f(x, y₀) : pente ∂f/∂x en x₀', 'x', compact);
        graphePartiel(T, gb, R.ya, R.yb, y => F.f(x0, y), y0, gy, C.accent, compact ? 'pente ∂f/∂y en y₀' : 'z = f(x₀, y) : pente ∂f/∂y en y₀', 'y', compact);
        const h = 1e-3, tx = (F.f(x0 + h, y0) - z0) / h, ty = (F.f(x0, y0 + h) - z0) / h;
        S.badge(ng < 1e-9 ? 'Point critique : les deux tangentes sont horizontales (∂f/∂x = ∂f/∂y = 0)' : 'Les pentes des tangentes aux coupes sont les dérivées partielles en (x₀, y₀)');
        S.info([['(x₀ ; y₀)', coord(x0, y0, 2)], ['f(x₀, y₀)', fd(z0, 4)], ['∂f/∂x (x₀, y₀) : pente verte', fd(gx, 4)], ['∂f/∂y (x₀, y₀) : pente rouge', fd(gy, 4)], ['Taux d\'accroissement (h = 0,001)', coord(tx, ty, 4)]]);
        return { gx, gy };
      }

      if(mode === 'tangent'){
        place3D();
        const rho = P.r * demi(F), hh = rho * u[0], kk = rho * u[1], xm = x0 + hh, ym = y0 + kk, fM = F.f(xm, ym), ap = z0 + gx * hh + gy * kk, err = fM - ap;
        const prims = socle(R).concat(maillage(F, R, 14, 'chap', 0.8));
        const dz = R.zM - R.zm; let d = Math.max(0.4 * demi(F), 1.15 * rho);
        d = Math.min(d, demi(F), 0.6 * dz / (Math.abs(gx) + Math.abs(gy) + 1e-9));
        const pl = (a, b) => R.W(x0 + a, y0 + b, z0 + gx * a + gy * b), coins = [pl(-d, -d), pl(d, -d), pl(d, d), pl(-d, d)];
        prims.push({ k: 'poly', pts: coins, c: 'accent2', a: 0.28 }, { k: 'ligne', pts: coins.concat([coins[0]]), c: 'accent2', l: 1.4 });
        prims.push({ k: 'seg', a: R.Wb(x0, y0, -1), b: R.Wb(xm, ym, -1), c: 'ink', l: 1.6 });
        prims.push({ k: 'seg', a: R.Wb(x0, y0, -1), b: R.W(x0, y0, z0), c: 'muted', l: 1, tiret: true });
        prims.push({ k: 'seg', a: R.Wb(xm, ym, -1), b: R.W(xm, ym, Math.min(fM, ap)), c: 'muted', l: 1, tiret: true });
        prims.push({ k: 'seg', a: R.W(xm, ym, ap), b: R.W(xm, ym, fM), c: 'accent', l: 3.4, dz: 5 });
        prims.push({ k: 'pt', p: R.W(x0, y0, z0), r: 6, c: 'ink', opac: true });
        prims.push({ k: 'pt', p: R.W(xm, ym, fM), r: 5.5, c: 'chap', opac: true });
        prims.push({ k: 'pt', p: R.W(xm, ym, ap), r: 5, c: 'accent2', opac: true });
        I.scene3D(vue, prims, T);
        titre3D(F.nom + ' et plan tangent en (x₀, y₀)', 'rouge : erreur f(M) − approximation ; glisser pour tourner');
        // erreur / distance en fonction de ρ, dans la direction u
        const rmax = 0.8 * demi(F), q = [];
        for(let i = 1; i <= 160; i++){ const r = rmax * i / 160, e = F.f(x0 + r * u[0], y0 + r * u[1]) - z0 - r * (gx * u[0] + gy * u[1]); q.push([r, Math.abs(e) / r]); }
        const ymax = Math.max(0.02, ...q.map(p => p[1])) * 1.15;
        const g2 = compact ? { x: 50, y: H * 0.66, l: W - 70, h: H * 0.24 } : { x: W * 0.62 + 30, y: 90, l: W * 0.38 - 56, h: H - 160 };
        const R2 = M.repereToile(T, g2, { xmin: 0, xmax: rmax, ymin: 0, ymax, gx: grad(0, rmax, compact ? 4 : 5), gy: grad(0, ymax, compact ? 3 : 5), fx: fm, fy: v => nb(v, 2), nomX: 'ρ', titre: '|erreur| / ρ en fonction de ρ = ‖(h, k)‖' });
        ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y, g2.l, g2.h); ctx.clip();
        M.trait(ctx, q.map(p => [R2.X(p[0]), R2.Y(p[1])]), C.accent, 2.4);
        M.disque(ctx, R2.X(rho), R2.Y(Math.abs(err) / rho), 5.5, T.chap);
        ctx.restore();
        const rapport = Math.abs(err) / rho;
        S.badge(ng < 1e-9 && Math.abs(err) < 1e-12 ? 'Plan tangent horizontal et confondu avec la surface dans cette direction' : 'Erreur / distance = ' + fd(rapport, 4) + ' : ce rapport tend vers 0 avec ρ (développement limité à l\'ordre 1)');
        S.info([['M = (x₀ + h ; y₀ + k)', '(' + nb(xm, 3) + ' ; ' + nb(ym, 3) + ')'], ['f(M), valeur exacte', fd(fM, 5)], ['Approximation affine', fd(ap, 5)], ['Erreur, et erreur / ‖(h, k)‖', I.sci(err, 3) + ' ; ' + fd(rapport, 4)], ['Plan tangent', affine(gx, gy, z0 - gx * x0 - gy * y0)]]);
        return { err, rapport };
      }

      if(mode === 'direction'){
        const [xa, xb, ya, yb] = F.v;
        const g = compact ? { x: 40, y: 44, l: W - 60, h: H * 0.48 } : { x: 50, y: 44, l: W * 0.56 - 70, h: H - 80 };
        const k = Math.min(g.l / (xb - xa), g.h / (yb - ya)), mx = (xa + xb) / 2, my = (ya + yb) / 2;
        const o = { xmin: mx - g.l / 2 / k, xmax: mx + g.l / 2 / k, ymin: my - g.h / 2 / k, ymax: my + g.h / 2 / k };
        const R1 = M.repereToile(T, g, Object.assign(o, { gx: grad(o.xmin, o.xmax), gy: grad(o.ymin, o.ymax), fx: fm, fy: fm, nomX: 'x', nomY: 'y', titre: F.nom + ' : lignes de niveau' }));
        const niv = []; for(let i = 1; i < 12; i++) niv.push(R.zm + (R.zM - R.zm) * i / 12);
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        carte(T, R1, F.f, niv, C.accent2, 1.2);
        carte(T, R1, F.f, [z0], C.ink, 2.4);
        const sc = R1.X(1) - R1.X(0);
        if(ng > 1e-9){
          const t = [-gy / ng, gx / ng], L = 60 / sc;
          M.trait(ctx, [[R1.X(x0 - L * t[0]), R1.Y(y0 - L * t[1])], [R1.X(x0 + L * t[0]), R1.Y(y0 + L * t[1])]], C.ink, 1.4, [6, 4]);
          M.pointe(ctx, R1.X(x0), R1.Y(y0), R1.X(x0) + 62 * gx / ng, R1.Y(y0) - 62 * gy / ng, C.green, 2.8);
        }
        M.pointe(ctx, R1.X(x0), R1.Y(y0), R1.X(x0) + 52 * u[0], R1.Y(y0) - 52 * u[1], C.accent, 2.6);
        M.disque(ctx, R1.X(x0), R1.Y(y0), 5.5, T.chap);
        ctx.restore();
        // dérivée selon u en fonction de l'angle
        const tg = Math.atan2(gy, gx), hm = Math.max(ng, 0.05) * 1.2;
        const g2 = compact ? { x: 50, y: g.y + g.h + 50, l: W - 70, h: H - (g.y + g.h + 50) - 28 } : { x: W * 0.56 + 20, y: 90, l: W * 0.44 - 50, h: H * 0.5 };
        const R2 = M.repereToile(T, g2, { xmin: 0, xmax: 360, ymin: -hm, ymax: hm, gx: [90, 180, 270, 360], gy: grad(-hm, hm, compact ? 3 : 5), fx: v => v + '°', fy: fm, nomX: 'θ', titre: 'Dérivée selon u = (cos θ, sin θ) : ‖∇f‖ cos α' });
        ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y, g2.l, g2.h); ctx.clip();
        M.courbe(T, R2, a => gx * Math.cos(a * PI / 180) + gy * Math.sin(a * PI / 180), 0, 360, T.chap, 2.4);
        const du = gx * u[0] + gy * u[1];
        M.disque(ctx, R2.X(P.th), R2.Y(du), 5.5, C.accent);
        ctx.restore();
        if(!compact){
          const lx = g2.x, ly = g2.y + g2.h + 50;
          M.txt(ctx, 'vert : gradient ∇f(x₀, y₀)', lx, ly, C.green, 'left', 13);
          M.txt(ctx, 'rouge : vecteur unitaire u', lx, ly + 20, C.accent, 'left', 13);
          M.txt(ctx, 'tirets : tangente à la ligne de niveau', lx, ly + 40, C.ink, 'left', 13);
        }
        const tq = 1e-3, taux = (F.f(x0 + tq * u[0], y0 + tq * u[1]) - z0) / tq;
        S.badge(ng < 1e-9 ? 'Point critique : la dérivée est nulle dans toutes les directions' : Math.abs(du) < 0.02 * ng ? 'u tangent à la ligne de niveau : dérivée selon u nulle' : du > 0 ? 'f croît dans la direction u (angle aigu avec le gradient)' : 'f décroît dans la direction u (angle obtus avec le gradient)');
        S.info([['∇f(x₀, y₀) (vert)', coord(gx, gy, 4)], ['u (rouge)', '(' + nb(u[0], 3) + ' ; ' + nb(u[1], 3) + ')'], ['Dérivée selon u : ∇f · u', fd(du, 4)], ['Taux d\'accroissement (t = 0,001)', fd(taux, 4)], ['Pente maximale ‖∇f(x₀, y₀)‖', fd(ng, 4)]]);
        return { du };
      }
    }
  });
  if(dessiner) window.drawFdv = dessiner;
})();
