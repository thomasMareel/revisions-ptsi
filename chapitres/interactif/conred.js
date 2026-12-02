/* ===== Matrices symétriques et réduction des coniques, 2ᵉ année (conred, préfixe crd) =====
   dépend : trace-maths
   Schémas interactifs du cours (§3 : théorème spectral, image du cercle unité par une matrice symétrique,
   vecteurs propres orthogonaux et quotient ⟨Sx, x⟩ compris entre les valeurs propres ; §6 : repère réduit
   d'une conique, rotation par les vecteurs propres puis translation au centre) et simulateur « Réduire une
   conique » (drawCrd) : équation générale ax² + 2bxy + cy² + dx + ey + f = 0 et sa réduction complète ;
   classification λ₁X² + λ₂Y² = h ; matrice symétrique ou non (vecteurs propres orthogonaux ou non).
   Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, TAU = M.TAU, PI = Math.PI;
  const fm = v => nb(v, v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2);
  const vec = (f, x1, y1, x2, y2, c, w) => { if(Math.hypot(x2 - x1, y2 - y1) > 2) M.fleche(f, x1, y1, x2, y2, c, w || 2); };
  // éléments propres d'une matrice symétrique (a b ; b c) : λ₁ ≥ λ₂, angle θ du premier vecteur propre
  const propres = (a, b, c) => { const m = (a + c) / 2, d = Math.hypot((a - c) / 2, b), th = 0.5 * Math.atan2(2 * b, a - c); return { l1: m + d, l2: m - d, th }; };
  function courbeSVG(f, R, F, cls, w){
    const o = R.o, n = 160, g = [];
    for(let j = 0; j <= n; j++){ const y = o.ymax - (o.ymax - o.ymin) * j / n, row = []; for(let i = 0; i <= n; i++) row.push(F(o.xmin + (o.xmax - o.xmin) * i / n, y)); g.push(row); }
    const c = I.cheminSVG();
    I.isolignes(c, g, [0], i => R.X(o.xmin + (o.xmax - o.xmin) * i / n), j => R.Y(o.ymax - (o.ymax - o.ymin) * j / n));
    if(c.d) f.el('path', { d: c.d, class: cls || 'sk-chap', fill: 'none', 'stroke-width': w || 2.4 });
  }
  // réduction complète de ax² + 2bxy + cy² + dx + ey + f = 0
  function reduire(a, b, c, d, e, f){
    const pr = propres(a, b, c), det = a * c - b * b, u = [Math.cos(pr.th), Math.sin(pr.th)], v = [-u[1], u[0]];
    const out = { det, l1: pr.l1, l2: pr.l2, th: pr.th, u, v };
    if(Math.abs(det) > 1e-9){
      const x0 = (-d * c + e * b) / (2 * det), y0 = (-e * a + d * b) / (2 * det), F0 = f + (d * x0 + e * y0) / 2;
      Object.assign(out, { centre: [x0, y0], h: -F0 });
      const h = -F0, L1 = pr.l1, L2 = pr.l2;
      if(det > 0) out.nat = (h * L1 > 1e-9) ? (Math.abs(L1 - L2) < 1e-9 ? 'cercle' : 'ellipse') : Math.abs(h) < 1e-9 ? 'un point' : 'ensemble vide';
      else out.nat = Math.abs(h) < 1e-9 ? 'deux droites sécantes' : 'hyperbole';
      out.genre = det > 0 ? 'ellipse' : 'hyperbole';
    } else {
      out.genre = 'parabole';
      // valeur propre nulle : coefficients du premier degré dans la base propre
      const nul = Math.abs(pr.l1) < Math.abs(pr.l2) ? 1 : 2, w0 = nul === 1 ? u : v, w1 = nul === 1 ? v : u, ln = nul === 1 ? pr.l2 : pr.l1;
      const dp = d * w0[0] + e * w0[1], ep = d * w1[0] + e * w1[1];
      if(Math.abs(dp) > 1e-9) out.nat = 'parabole';
      else { const hh = ep * ep / (4 * ln) - f; out.nat = Math.abs(hh) < 1e-9 ? 'une droite (double)' : hh * ln > 0 ? 'deux droites parallèles' : 'ensemble vide'; }
    }
    return out;
  }

  /* ---------- §3 : théorème spectral ---------- */
  I.figure('crd-spectral', {
    titre: 'Matrice symétrique : vecteurs propres orthogonaux, et ⟨Sx, x⟩ compris entre les valeurs propres',
    vue: [560, 300], vueEtroite: [360, 480],
    reglages: [
      { id: 'th', lib: 'Vecteur x du cercle unité (angle)', min: 0, max: 360, pas: 1, val: 20, fmt: v => nb(v, 0) + '°' },
      { id: 'b', lib: 'Coefficient b de S = (a b ; b c)', min: -1.5, max: 1.5, pas: 0.05, val: 0.8, fmt: v => nb(v, 2) },
      { id: 'a', lib: 'Coefficient a', min: -2, max: 2.5, pas: 0.05, val: 2, fmt: v => nb(v, 2) },
      { id: 'c', lib: 'Coefficient c', min: -2, max: 2.5, pas: 0.05, val: 0.6, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, a = P.a, b = P.b, c = P.c, pr = propres(a, b, c);
      const g = Nn ? { x: 30, y: 20, l: 300, h: 260 } : { x: 24, y: 20, l: 270, h: 260 };
      const L = Math.max(1.6, Math.abs(pr.l1), Math.abs(pr.l2)) * 1.1;
      const R = M.repere(f, g, { xmin: -L * g.l / g.h, xmax: L * g.l / g.h, ymin: -L, ymax: L, gx: [-2, -1, 1, 2].filter(v => Math.abs(v) < L * g.l / g.h), gy: [-2, -1, 1, 2].filter(v => Math.abs(v) < L), nomX: 'x', nomY: 'y' });
      const sc = R.X(1) - R.X(0);
      el('circle', M.coupe(R, { cx: R.X(0), cy: R.Y(0), r: sc, class: 'sk-muted' }));
      const img = []; for(let i = 0; i <= 120; i++){ const t = TAU * i / 120, x = [Math.cos(t), Math.sin(t)]; img.push([R.X(a * x[0] + b * x[1]), R.Y(b * x[0] + c * x[1])]); }
      el('polyline', { points: I.pts(img), class: 'sk-chap', fill: 'none', 'stroke-width': 2.2 });
      const u = [Math.cos(pr.th), Math.sin(pr.th)], v = [-u[1], u[0]];
      [[u, pr.l1], [v, pr.l2]].forEach(([w, l]) => { el('line', M.coupe(R, { x1: R.X(-L * 2 * w[0]), y1: R.Y(-L * 2 * w[1]), x2: R.X(L * 2 * w[0]), y2: R.Y(L * 2 * w[1]), class: 'sk-green', 'stroke-width': 1, 'stroke-dasharray': '5 4' })); vec(f, R.X(0), R.Y(0), R.X(l * w[0]), R.Y(l * w[1]), 'green', 2); });
      const t = P.th * PI / 180, x = [Math.cos(t), Math.sin(t)], sx = [a * x[0] + b * x[1], b * x[0] + c * x[1]], q = x[0] * sx[0] + x[1] * sx[1];
      vec(f, R.X(0), R.Y(0), R.X(x[0]), R.Y(x[1]), 'accent2', 2.2);
      vec(f, R.X(0), R.Y(0), R.X(sx[0]), R.Y(sx[1]), 'accent', 2.2);
      texte(f.svg, R.X(x[0] * 1.15), R.Y(x[1] * 1.15) + 4, 'x', { class: 'lab-it lab-b lab-accent2', 'text-anchor': 'middle' });
      texte(f.svg, R.X(sx[0]) + 6, R.Y(sx[1]) - 6, 'Sx', { class: 'lab-it lab-b lab-accent' });
      const tx = Nn ? 14 : 316, ty = Nn ? 316 : 50, dy = 21;
      texte(f.svg, tx, ty, 'S = (' + nb(a, 2) + '  ' + nb(b, 2) + ' ; ' + nb(b, 2) + '  ' + nb(c, 2) + ')', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'λ₁ = ' + nb(pr.l1, 3) + ', λ₂ = ' + nb(pr.l2, 3), { class: 'lab-green' });
      texte(f.svg, tx, ty + 2 * dy, 'vecteurs propres orthogonaux (vert)', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, 'image du cercle unité (couleur)', { class: 'lab-chap' });
      texte(f.svg, tx, ty + 4 * dy, '⟨Sx, x⟩ = ' + nb(q, 3), { class: 'lab-b' });
      texte(f.svg, tx, ty + 5 * dy, 'λ₂ ≤ ⟨Sx, x⟩ ≤ λ₁ pour ‖x‖ = 1', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 6 * dy, 'égalités sur les vecteurs propres', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §6 : repère réduit ---------- */
  I.figure('crd-repere', {
    titre: 'Repère réduit d\'une conique : rotation par les vecteurs propres de A, puis translation au centre Ω',
    vue: [560, 300], vueEtroite: [360, 470],
    reglages: [
      { id: 'b', lib: 'Coefficient b (terme 2bxy)', min: -2, max: 2, pas: 0.05, val: 1, fmt: v => nb(v, 2) },
      { id: 'a', lib: 'Coefficient a (terme ax²)', min: -1, max: 3, pas: 0.05, val: 2, fmt: v => nb(v, 2) },
      { id: 'c', lib: 'Coefficient c (terme cy²)', min: -1, max: 3, pas: 0.05, val: 2, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, a = P.a, b = P.b, c = P.c, d = -2, e = 1, ff = -1;
      const g = Nn ? { x: 30, y: 20, l: 300, h: 250 } : { x: 24, y: 20, l: 300, h: 260 };
      const xr = 3 * g.l / g.h, R = M.repere(f, g, { xmin: -xr, xmax: xr, ymin: -3, ymax: 3, gx: [-3, -2, -1, 1, 2, 3], gy: [-2, -1, 1, 2], nomX: 'x', nomY: 'y' });
      const r = reduire(a, b, c, d, e, ff);
      courbeSVG(f, R, (x, y) => a * x * x + 2 * b * x * y + c * y * y + d * x + e * y + ff, 'sk-chap', 2.6);
      const O = r.centre || [0, 0], sc = 1.4;
      vec(f, R.X(0), R.Y(0), R.X(r.u[0]), R.Y(r.u[1]), 'muted', 1.4);
      if(r.centre){
        [[r.u, 'u'], [r.v, 'v']].forEach(([w, n]) => { el('line', M.coupe(R, { x1: R.X(O[0] - 3.5 * w[0]), y1: R.Y(O[1] - 3.5 * w[1]), x2: R.X(O[0] + 3.5 * w[0]), y2: R.Y(O[1] + 3.5 * w[1]), class: 'sk-green', 'stroke-width': 1, 'stroke-dasharray': '5 4' })); vec(f, R.X(O[0]), R.Y(O[1]), R.X(O[0] + sc * w[0]), R.Y(O[1] + sc * w[1]), 'green', 2.2); texte(f.svg, R.X(O[0] + sc * 1.15 * w[0]), R.Y(O[1] + sc * 1.15 * w[1]) + 4, n, { class: 'lab-it lab-b lab-green', 'text-anchor': 'middle' }); });
        M.point(f, R, O[0], O[1], 'fl-ink', 4.5);
        texte(f.svg, R.X(O[0]) - 8, R.Y(O[1]) + 16, 'Ω', { class: 'lab-it lab-b', 'text-anchor': 'end' });
      }
      const tx = Nn ? 14 : 344, ty = Nn ? 300 : 44, dy = 21;
      texte(f.svg, tx, ty, 'ax² + 2bxy + cy² − 2x + y = 1', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'det A = ' + nb(r.det, 2) + ' : genre ' + r.genre, { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, 'λ₁ = ' + nb(r.l1, 3) + ', λ₂ = ' + nb(r.l2, 3), { class: 'lab-green' });
      texte(f.svg, tx, ty + 3 * dy, 'rotation θ = ' + nb(r.th * 180 / PI, 1) + '°', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, r.centre ? 'centre Ω (' + nb(O[0], 2) + ' ; ' + nb(O[1], 2) + ')' : 'pas de centre (det A = 0)', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 5 * dy, r.centre ? 'λ₁X² + λ₂Y² = ' + nb(r.h, 3) : 'réduite : Y² = 2pX (au signe près)', { class: 'lab-b' });
      texte(f.svg, tx, ty + 6 * dy, 'nature : ' + r.nat, { class: 'lab-b lab-chap' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const dessiner = M.simulateur('crd', {
    mode: 'reduction',
    modes: { reduction: ['a', 'b', 'c', 'd', 'e', 'f'], classif: ['lb', 'h'], spectral: ['a', 'b', 'c', 'dl', 'ang'] },
    fmt: { a: v => nb(v, 2), b: v => nb(v, 2), c: v => nb(v, 2), d: v => nb(v, 1), e: v => nb(v, 1), f: v => nb(v, 1), lb: v => nb(v, 2), h: v => nb(v, 2), dl: v => nb(v, 2), ang: v => nb(v, 0) + '°' },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T, compact = W < 600;
      const courbe = (R, F, c, lw) => { const o = R.o, n = 200, g = []; for(let j = 0; j <= n; j++){ const y = o.ymax - (o.ymax - o.ymin) * j / n, row = []; for(let i = 0; i <= n; i++) row.push(F(o.xmin + (o.xmax - o.xmin) * i / n, y)); g.push(row); } ctx.strokeStyle = c; ctx.lineWidth = lw || 2.4; I.isolignes(ctx, g, [0], i => R.X(o.xmin + (o.xmax - o.xmin) * i / n), j => R.Y(o.ymax - (o.ymax - o.ymin) * j / n)); };
      const repereCarre = (g, L, titre, noms) => M.repereToile(T, g, { xmin: -L * g.l / g.h, xmax: L * g.l / g.h, ymin: -L, ymax: L, gx: [-4, -2, 2, 4].filter(v => Math.abs(v) < L * g.l / g.h), gy: [-4, -2, 2, 4].filter(v => Math.abs(v) < L), fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: noms[0], nomY: noms[1], titre });

      if(mode === 'reduction'){
        const { a, b, c, d, e } = P, ff = P.f, r = reduire(a, b, c, d, e, ff);
        const g1 = compact ? { x: 30, y: 40, l: W - 50, h: H * 0.5 - 30 } : { x: 30, y: 40, l: W / 2 - 50, h: H - 70 };
        const g2 = compact ? { x: 30, y: g1.y + g1.h + 50, l: W - 50, h: H - (g1.y + g1.h + 50) - 24 } : { x: W / 2 + 20, y: 40, l: W / 2 - 40, h: H - 70 };
        const R1 = repereCarre(g1, 5, 'repère initial (O ; i, j)', ['x', 'y']);
        ctx.save(); ctx.beginPath(); ctx.rect(g1.x, g1.y, g1.l, g1.h); ctx.clip();
        courbe(R1, (x, y) => a * x * x + 2 * b * x * y + c * y * y + d * x + e * y + ff, T.chap, 2.6);
        const O = r.centre || [0, 0];
        if(r.centre){ [r.u, r.v].forEach(w => { M.trait(ctx, [[R1.X(O[0] - 8 * w[0]), R1.Y(O[1] - 8 * w[1])], [R1.X(O[0] + 8 * w[0]), R1.Y(O[1] + 8 * w[1])]], C.green, 1.2, [6, 4]); M.pointe(ctx, R1.X(O[0]), R1.Y(O[1]), R1.X(O[0] + 1.5 * w[0]), R1.Y(O[1] + 1.5 * w[1]), C.green, 2.2); }); M.disque(ctx, R1.X(O[0]), R1.Y(O[1]), 4.5, C.ink); }
        ctx.restore();
        // repère réduit : équation λ₁X² + λ₂Y² = h, ou parabole
        const R2 = repereCarre(g2, 5, 'repère réduit (Ω ; u, v)', ['X', 'Y']);
        ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y, g2.l, g2.h); ctx.clip();
        if(r.centre) courbe(R2, (X, Y) => r.l1 * X * X + r.l2 * Y * Y - r.h, T.chap, 2.6);
        else courbe(R2, (X, Y) => { const x = O[0] + X * r.u[0] + Y * r.v[0], y = O[1] + X * r.u[1] + Y * r.v[1]; return a * x * x + 2 * b * x * y + c * y * y + d * x + e * y + ff; }, T.chap, 2.6);
        ctx.restore();
        S.badge('Genre ' + r.genre + ' (det A = ' + nb(r.det, 3) + ') ; nature : ' + r.nat);
        S.info([['Matrice A', '(' + nb(a, 2) + ' ' + nb(b, 2) + ' ; ' + nb(b, 2) + ' ' + nb(c, 2) + ')'], ['Valeurs propres', nb(r.l1, 4) + ' et ' + nb(r.l2, 4)], ['Angle de rotation θ', nb(r.th * 180 / PI, 2) + '°'],
          ['Centre Ω', r.centre ? '(' + nb(O[0], 3) + ' ; ' + nb(O[1], 3) + ')' : 'aucun (det A = 0)'], ['Équation réduite', r.centre ? nb(r.l1, 3) + ' X² + ' + nb(r.l2, 3) + ' Y² = ' + nb(r.h, 3) : 'du type Y² = 2pX, ou droites']]);
        return { nat: r.nat };
      }

      if(mode === 'classif'){
        const l1 = 1, l2 = P.lb, h = P.h;
        const g1 = compact ? { x: 46, y: 40, l: W - 70, h: H * 0.45 } : { x: 56, y: 44, l: W * 0.42, h: H - 90 };
        // carte (λ₂, h) : régions de nature pour λ₁ = 1
        const RA = M.repereToile(T, g1, { xmin: -2, xmax: 2, ymin: -2, ymax: 2, gx: [-2, -1, 0, 1, 2], gy: [-2, -1, 0, 1, 2], fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'λ₂', nomY: 'h', titre: 'natures de X² + λ₂ Y² = h' });
        const zone = (x0, y0, x1, y1, c, a) => { ctx.fillStyle = c; ctx.globalAlpha = a; ctx.fillRect(RA.X(x0), RA.Y(y1), RA.X(x1) - RA.X(x0), RA.Y(y0) - RA.Y(y1)); ctx.globalAlpha = 1; };
        zone(0, 0, 2, 2, C.green, 0.16); zone(0, -2, 2, 0, C.muted, 0.12); zone(-2, -2, 0, 2, C.accent, 0.12);
        M.txt(ctx, 'ellipses', RA.X(1), RA.Y(1), C.green, 'center', 13, true); M.txt(ctx, 'vide', RA.X(1), RA.Y(-1), C.muted, 'center', 13, true); M.txt(ctx, 'hyperboles', RA.X(-1), RA.Y(1.4), C.accent, 'center', 13, true);
        M.disque(ctx, RA.X(l2), RA.Y(h), 6, T.chap);
        const g2 = compact ? { x: 30, y: g1.y + g1.h + 52, l: W - 50, h: H - (g1.y + g1.h + 52) - 24 } : { x: W * 0.42 + 100, y: 44, l: W * 0.58 - 120, h: H - 90 };
        const R2 = repereCarre(g2, 3, 'la conique dans (Ω ; u, v)', ['X', 'Y']);
        ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y, g2.l, g2.h); ctx.clip();
        courbe(R2, (X, Y) => l1 * X * X + l2 * Y * Y - h, T.chap, 2.6);
        if(Math.abs(h) < 1e-9 && l2 > 0) M.disque(ctx, R2.X(0), R2.Y(0), 4, T.chap);
        ctx.restore();
        let nat;
        if(Math.abs(l2) < 1e-9) nat = h > 0 ? 'deux droites parallèles X = ±√h' : Math.abs(h) < 1e-9 ? 'une droite (double)' : 'ensemble vide';
        else if(l2 > 0) nat = h > 0 ? (Math.abs(l2 - 1) < 1e-9 ? 'cercle' : 'ellipse de demi-axes ' + nb(Math.sqrt(h), 2) + ' et ' + nb(Math.sqrt(h / l2), 2)) : Math.abs(h) < 1e-9 ? 'le point Ω' : 'ensemble vide';
        else nat = Math.abs(h) < 1e-9 ? 'deux droites sécantes Y = ±' + nb(Math.sqrt(-1 / l2), 2) + ' X' : 'hyperbole d\'axe focal ' + (h > 0 ? 'dirigé par u' : 'dirigé par v');
        S.badge('λ₁ = 1, λ₂ = ' + nb(l2, 2) + ', h = ' + nb(h, 2) + ' : ' + nat);
        S.info([['Équation réduite', 'X² + ' + nb(l2, 2) + ' Y² = ' + nb(h, 2)], ['det A = λ₁λ₂', nb(l2, 2)], ['Genre', l2 > 1e-9 ? 'ellipse' : l2 < -1e-9 ? 'hyperbole' : 'parabole (cas λ₂ = 0)'], ['Nature', nat], ['Rappel', 'genre n\'est pas nature : il faut le signe de h']]);
        return { nat };
      }

      if(mode === 'spectral'){
        const { a, b, c } = P, dl = P.dl, Mx = [[a, b + dl], [b - dl, c]], tr = a + c, det = Mx[0][0] * Mx[1][1] - Mx[0][1] * Mx[1][0], disc = tr * tr / 4 - det;
        const g1 = compact ? { x: 30, y: 40, l: W - 50, h: H * 0.5 - 20 } : { x: 30, y: 40, l: W / 2 - 40, h: H - 70 };
        let nmax = 1.2; for(let i = 0; i < 90; i++){ const t = PI * i / 90; nmax = Math.max(nmax, Math.hypot(Mx[0][0] * Math.cos(t) + Mx[0][1] * Math.sin(t), Mx[1][0] * Math.cos(t) + Mx[1][1] * Math.sin(t))); }
        const R1 = repereCarre(g1, nmax * 1.15, dl === 0 ? 'S symétrique : image du cercle unité' : 'matrice non symétrique (δ = ' + nb(dl, 2) + ')', ['x', 'y']);
        ctx.save(); ctx.beginPath(); ctx.rect(g1.x, g1.y, g1.l, g1.h); ctx.clip();
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(R1.X(0), R1.Y(0), R1.X(1) - R1.X(0), 0, TAU); ctx.stroke();
        const img = []; for(let i = 0; i <= 160; i++){ const t = TAU * i / 160; img.push([R1.X(Mx[0][0] * Math.cos(t) + Mx[0][1] * Math.sin(t)), R1.Y(Mx[1][0] * Math.cos(t) + Mx[1][1] * Math.sin(t))]); }
        M.trait(ctx, img, T.chap, 2.4);
        let vp = [];
        if(disc >= 0){ const l = [tr / 2 + Math.sqrt(disc), tr / 2 - Math.sqrt(disc)]; vp = l.map(L => { let w = Math.abs(Mx[0][1]) > 1e-9 ? [Mx[0][1], L - Mx[0][0]] : Math.abs(Mx[1][0]) > 1e-9 ? [L - Mx[1][1], Mx[1][0]] : (Math.abs(L - Mx[0][0]) < 1e-9 ? [1, 0] : [0, 1]); const n = Math.hypot(...w); return { L, w: [w[0] / n, w[1] / n] }; });
          vp.forEach(({ L, w }) => { M.trait(ctx, [[R1.X(-5 * w[0]), R1.Y(-5 * w[1])], [R1.X(5 * w[0]), R1.Y(5 * w[1])]], C.green, 1.2, [6, 4]); M.pointe(ctx, R1.X(0), R1.Y(0), R1.X(L * w[0]), R1.Y(L * w[1]), C.green, 2.2); }); }
        const t = P.ang * PI / 180, x = [Math.cos(t), Math.sin(t)], sx = [Mx[0][0] * x[0] + Mx[0][1] * x[1], Mx[1][0] * x[0] + Mx[1][1] * x[1]];
        M.pointe(ctx, R1.X(0), R1.Y(0), R1.X(x[0]), R1.Y(x[1]), C.accent2, 2.2); M.pointe(ctx, R1.X(0), R1.Y(0), R1.X(sx[0]), R1.Y(sx[1]), C.accent, 2.2);
        ctx.restore();
        // quotient de Rayleigh q(θ) = ⟨Mx, x⟩
        const g2 = compact ? { x: 46, y: g1.y + g1.h + 52, l: W - 66, h: H - (g1.y + g1.h + 52) - 26 } : { x: W / 2 + 40, y: 40, l: W / 2 - 64, h: H - 70 };
        const q = u => { const c0 = Math.cos(u), s0 = Math.sin(u); return a * c0 * c0 + 2 * b * c0 * s0 + c * s0 * s0; };
        const qs = []; for(let i = 0; i <= 200; i++) qs.push(q(PI * i / 200));
        const lo = Math.min(...qs) - 0.5, hi = Math.max(...qs) + 0.5;
        const R2 = M.repereToile(T, g2, { xmin: 0, xmax: PI, ymin: lo, ymax: hi, gx: [0, PI / 2, PI], gy: [Math.ceil(lo), Math.floor(hi)].concat(lo < 0 && hi > 0 ? [0] : []), fx: v => v === 0 ? '0' : Math.abs(v - PI) < 1e-9 ? 'π' : 'π/2', fy: v => nb(v, 0), axeY: 0, axeX: lo, nomX: 'θ', titre: '⟨Sx, x⟩ pour x = (cos θ, sin θ)' });
        const pr = propres(a, b, c);
        [pr.l1, pr.l2].forEach(L => M.trait(ctx, [[g2.x, R2.Y(L)], [g2.x + g2.l, R2.Y(L)]], C.green, 1.2, [6, 4]));
        M.trait(ctx, qs.map((v, i) => [R2.X(PI * i / 200), R2.Y(v)]), C.accent, 2.4);
        const tt = ((t % PI) + PI) % PI; M.disque(ctx, R2.X(tt), R2.Y(q(tt)), 5, C.accent);
        const orth = vp.length === 2 ? Math.abs(vp[0].w[0] * vp[1].w[0] + vp[0].w[1] * vp[1].w[1]) : null;
        S.badge(dl === 0 ? 'S symétrique réelle : diagonalisable dans une base orthonormée de vecteurs propres' : disc < 0 ? 'Non symétrique : valeurs propres complexes, aucun vecteur propre réel' : 'Non symétrique : vecteurs propres réels mais non orthogonaux', dl === 0 ? '' : 'critique');
        S.info([['Matrice', '(' + nb(Mx[0][0], 2) + ' ' + nb(Mx[0][1], 2) + ' ; ' + nb(Mx[1][0], 2) + ' ' + nb(Mx[1][1], 2) + ')'], ['Valeurs propres', disc >= 0 ? nb(tr / 2 + Math.sqrt(disc), 4) + ' et ' + nb(tr / 2 - Math.sqrt(disc), 4) : nb(tr / 2, 3) + ' ± ' + nb(Math.sqrt(-disc), 3) + ' i'],
          ['|⟨u₁, u₂⟩| (vecteurs propres unitaires)', orth === null ? '—' : nb(orth, 4)], ['⟨Sx, x⟩ (partie symétrique)', nb(q(t), 4)], ['Encadrement par la partie symétrique', nb(pr.l2, 3) + ' ≤ ⟨Sx, x⟩ ≤ ' + nb(pr.l1, 3)]]);
        return { orth };
      }
    }
  });
  if(dessiner) window.drawCrd = dessiner;
})();
