/* ===== Projecteurs et symétries, 2ᵉ année (projsym, préfixe psy) =====
   dépend : trace-maths
   Schémas interactifs du cours (§1 : projection sur un plan F parallèlement à une droite G, en trois
   dimensions ; §3 : symétrie par rapport à F parallèlement à G ; §7 : projection et symétrie orthogonales)
   et simulateur « Projecteurs et symétries » (drawPsy) : action d'un projecteur, du projecteur associé et de
   la symétrie sur une figure du plan (matrice, trace = rang, déterminant) ; projection orthogonale sur un
   plan de l'espace (P = I − nnᵀ) ; reconnaître un projecteur ou une symétrie à sa matrice.
   Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, L2 = M.L2, nb = I.nb, PI = Math.PI, TAU = M.TAU;
  const fm = v => nb(v, v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2);
  const W3 = p => [p[0], p[2], -p[1]];
  const dir = a => [Math.cos(a), Math.sin(a)];
  // projection sur Vect(f) parallèlement à Vect(g) : x = αf + βg
  const proj = (f, g, x) => { const d = f[0] * g[1] - f[1] * g[0]; if(Math.abs(d) < 1e-9) return null; const al = (x[0] * g[1] - x[1] * g[0]) / d; return [al * f[0], al * f[1]]; };
  const matProj = (f, g) => { const d = f[0] * g[1] - f[1] * g[0]; return [[f[0] * g[1] / d, -f[0] * g[0] / d], [f[1] * g[1] / d, -f[1] * g[0] / d]]; };
  const repere2 = (f, g, L) => M.repere(f, g, { xmin: -L * g.l / g.h, xmax: L * g.l / g.h, ymin: -L, ymax: L, gx: [-3, -2, -1, 1, 2, 3].filter(v => Math.abs(v) < L * g.l / g.h), gy: [-3, -2, -1, 1, 2, 3].filter(v => Math.abs(v) < L), nomX: 'x', nomY: 'y' });
  const nomPt = (f, R, p, t, cls, dx, dy) => f.texte(f.svg, R.X(p[0]) + (dx === undefined ? 7 : dx), R.Y(p[1]) + (dy === undefined ? -7 : dy), t, { class: 'lab-it lab-b ' + (cls || '') });

  /* ---------- §1 : projection sur un plan parallèlement à une droite ---------- */
  I.figure('psy-projection', {
    titre: 'Projection sur le plan F parallèlement à la droite G : x glisse le long de G jusqu\'à F',
    vue: [560, 320], vueEtroite: [360, 420],
    troisD: { az: 30, el: 22, f: 82, D: 12, dy: 30, fEtroit: 68 },
    reglages: [
      { id: 'inc', lib: 'Inclinaison de G par rapport à la verticale', min: 0, max: 65, pas: 1, val: 35, fmt: v => nb(v, 0) + '°' },
      { id: 'azg', lib: 'Direction de G (azimut)', min: 0, max: 360, pas: 2, val: 200, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, i = P.inc * PI / 180, a = P.azg * PI / 180;
      const g = [Math.sin(i) * Math.cos(a), Math.sin(i) * Math.sin(a), Math.cos(i)], x = [0.9, 0.6, 1.4];
      const px = [x[0] - x[2] / g[2] * g[0], x[1] - x[2] / g[2] * g[1], 0];
      const L = 1.8, prims = [];
      prims.push({ k: 'poly', pts: [[-L, -L, 0], [L, -L, 0], [L, L, 0], [-L, L, 0]].map(W3), c: 'accent2', a: 0.14 });
      for(let k = -2; k <= 2; k++){ prims.push({ k: 'seg', a: W3([k * L / 2, -L, 0]), b: W3([k * L / 2, L, 0]), c: 'axis', l: 0.6 }, { k: 'seg', a: W3([-L, k * L / 2, 0]), b: W3([L, k * L / 2, 0]), c: 'axis', l: 0.6 }); }
      prims.push({ k: 'seg', a: W3(g.map(v => -1.6 * v)), b: W3(g.map(v => 2 * v)), c: 'green', l: 1.6, tiret: true });
      prims.push({ k: 'txt', p: W3(g.map(v => 2.1 * v)), t: 'G', c: 'green', gras: true, it: true });
      prims.push({ k: 'txt', p: W3([L, L, 0]), t: 'F', c: 'accent2', gras: true, it: true, dx: 6 });
      prims.push({ k: 'seg', a: W3(x), b: W3(px), c: 'green', l: 2, tiret: true, opac: true });
      prims.push({ k: 'seg', a: [0, 0, 0], b: W3(x), c: 'ink', l: 2.4, fleche: true, opac: true }, { k: 'txt', p: W3(x), t: 'x', c: 'ink', gras: true, it: true, dx: 6 });
      prims.push({ k: 'seg', a: [0, 0, 0], b: W3(px), c: 'chap', l: 2.6, fleche: true, opac: true }, { k: 'txt', p: W3(px), t: 'p(x)', c: 'chap', gras: true, it: true, dx: 6, dy: 14 });
      f.scene(prims);
      const tx = 14, ty = 24, dy = 20;
      texte(f.svg, tx, ty, 'p(x) ∈ F et x − p(x) ∈ G (tirets verts)', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'p(x) = (' + px.slice(0, 2).map(v => nb(v, 2)).join(' ; ') + ' ; 0)', { class: 'lab-chap' });
      if(!Nn) texte(f.svg, tx, ty + 2 * dy, 'G horizontale : plus de projection', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §3 : symétrie par rapport à F parallèlement à G ---------- */
  I.figure('psy-symetrie', {
    titre: 'Symétrie par rapport à F parallèlement à G : p(x) est le milieu de x et de s(x)',
    vue: [560, 290], vueEtroite: [360, 460],
    reglages: [
      { id: 'x1', lib: 'Première coordonnée de x', min: -3, max: 3, pas: 0.1, val: 3, fmt: v => nb(v, 1) },
      { id: 'x2', lib: 'Seconde coordonnée de x', min: -2.5, max: 2.5, pas: 0.1, val: 1, fmt: v => nb(v, 1) },
      { id: 'ag', lib: 'Direction de G (angle)', min: -80, max: 80, pas: 1, val: 0, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, fv = [Math.SQRT1_2, Math.SQRT1_2], gv = dir(P.ag * PI / 180), x = [P.x1, P.x2];
      const g = Nn ? { x: 20, y: 20, l: 330, h: 290 } : { x: 20, y: 20, l: 340, h: 250 };
      const R = repere2(f, g, 3.2);
      M.droite(f, R, fv, 'sk-accent2', 1.6); M.droite(f, R, gv, 'sk-green', 1.4, '6 4');
      const p = proj(fv, gv, x);
      if(p){
        const s = [2 * p[0] - x[0], 2 * p[1] - x[1]];
        M.droite(f, R, gv, 'sk-muted', 1, '3 3', x);
        M.vecteur(f, R, [0, 0], x, 'ink'); M.vecteur(f, R, [0, 0], p, 'chap'); M.vecteur(f, R, [0, 0], s, 'accent');
        M.point(f, R, p[0], p[1], 'fl-chap', 4);
        nomPt(f, R, x, 'x'); nomPt(f, R, p, 'p(x)', 'lab-chap', -8, 18); nomPt(f, R, s, 's(x)', 'lab-accent');
        const tx = Nn ? 14 : 380, ty = Nn ? 336 : 50, dy = 21;
        texte(f.svg, tx, ty, 'F = Vect((1, 1)) (bleu)', { class: 'lab-accent2' });
        texte(f.svg, tx, ty + dy, 'G = Vect((' + nb(gv[0], 2) + ', ' + nb(gv[1], 2) + ')) (vert)', { class: 'lab-green' });
        texte(f.svg, tx, ty + 2 * dy, 'p(x) = (' + nb(p[0], 2) + ' ; ' + nb(p[1], 2) + ')', { class: 'lab-chap' });
        texte(f.svg, tx, ty + 3 * dy, 's(x) = 2p(x) − x = (' + nb(s[0], 2) + ' ; ' + nb(s[1], 2) + ')', { class: 'lab-accent' });
        texte(f.svg, tx, ty + 4 * dy, 'x, p(x), s(x) alignés selon G', { class: 'lab-muted' });
      }
      return {};
    }
  });

  /* ---------- §7 : projection et symétrie orthogonales ---------- */
  I.figure('psy-orthogonale', {
    titre: 'Projection orthogonale sur une droite F et symétrie orthogonale (réflexion) par rapport à F',
    vue: [560, 290], vueEtroite: [360, 460],
    reglages: [
      { id: 'al', lib: 'Direction de F (angle)', min: 0, max: 180, pas: 1, val: 27, fmt: v => nb(v, 0) + '°' },
      { id: 'x1', lib: 'Première coordonnée de x', min: -3, max: 3, pas: 0.1, val: 1, fmt: v => nb(v, 1) },
      { id: 'x2', lib: 'Seconde coordonnée de x', min: -3, max: 3, pas: 0.1, val: 3, fmt: v => nb(v, 1) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, u = dir(P.al * PI / 180), x = [P.x1, P.x2];
      const g = Nn ? { x: 20, y: 20, l: 330, h: 290 } : { x: 20, y: 20, l: 340, h: 250 };
      const R = repere2(f, g, 3.4);
      M.droite(f, R, u, 'sk-accent2', 1.6);
      const k = x[0] * u[0] + x[1] * u[1], p = [k * u[0], k * u[1]], s = [2 * p[0] - x[0], 2 * p[1] - x[1]];
      el('line', M.coupe(R, { x1: R.X(x[0]), y1: R.Y(x[1]), x2: R.X(s[0]), y2: R.Y(s[1]), class: 'sk-dash' }));
      // angle droit en p(x)
      const n = [x[0] - p[0], x[1] - p[1]], nn = Math.hypot(...n);
      if(nn > 0.2){ const e = 0.22, a = [p[0] + e * u[0], p[1] + e * u[1]], b = [a[0] + e * n[0] / nn, a[1] + e * n[1] / nn], c = [p[0] + e * n[0] / nn, p[1] + e * n[1] / nn]; el('polyline', { points: I.pts([a, b, c].map(q => [R.X(q[0]), R.Y(q[1])])), class: 'sk-ink', fill: 'none', 'stroke-width': 1 }); }
      M.vecteur(f, R, [0, 0], x, 'ink'); M.vecteur(f, R, [0, 0], p, 'chap'); M.vecteur(f, R, [0, 0], s, 'accent');
      nomPt(f, R, x, 'x'); nomPt(f, R, p, 'p(x)', 'lab-chap', 8, 16); nomPt(f, R, s, 's(x)', 'lab-accent');
      const tx = Nn ? 14 : 380, ty = Nn ? 336 : 50, dy = 21;
      texte(f.svg, tx, ty, 'F = Vect(u), u unitaire (bleu)', { class: 'lab-accent2' });
      texte(f.svg, tx, ty + dy, 'p(x) = ⟨x, u⟩ u = (' + nb(p[0], 2) + ' ; ' + nb(p[1], 2) + ')', { class: 'lab-chap' });
      texte(f.svg, tx, ty + 2 * dy, 'x − p(x) ⊥ F, ‖x − p(x)‖ = ' + nb(nn, 2), { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, 's(x) = 2p(x) − x (réflexion)', { class: 'lab-accent' });
      texte(f.svg, tx, ty + 4 * dy, '‖s(x)‖ = ‖x‖ = ' + nb(Math.hypot(...x), 2), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const MAISON = [[0.3, 0.2], [1.3, 0.2], [1.3, 1], [0.8, 1.6], [0.3, 1], [0.3, 0.2], [0.6, 0.2], [0.6, 0.6], [0.9, 0.6], [0.9, 0.2]];
  const vue = I.vue3D({ az: 30, el: 34, f: 120, D: 10 });
  let attache = false;
  const fmat = A => '(' + A.map(r => r.map(v => nb(Math.abs(v) < 5e-13 ? 0 : v, 3)).join('  ')).join(' ; ') + ')';

  const dessiner = M.simulateur('psy', {
    mode: 'plan',
    modes: { plan: ['af', 'ag', 'tr'], espace: ['nt', 'np', 'qx'], matrice: ['m11', 'm12', 'm21', 'm22'] },
    fmt: { af: v => nb(v, 0) + '°', ag: v => nb(v, 0) + '°', nt: v => nb(v, 0) + '°', np: v => nb(v, 0) + '°', qx: v => nb(v, 2), m11: v => nb(v, 2), m12: v => nb(v, 2), m21: v => nb(v, 2), m22: v => nb(v, 2) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T;
      if(!attache && S.$('canvas')){ attache = true; vue.attacher(S.$('canvas'), () => { if(window.drawPsy) window.drawPsy(); }, { horizontalSeul: true }); }
      const g = { x: 40, y: 40, l: W - 60, h: H - 70 };
      const rep = (L, titre) => M.repereToile(T, g, { xmin: -L * g.l / g.h, xmax: L * g.l / g.h, ymin: -L, ymax: L, gx: [-3, -2, -1, 1, 2, 3].filter(v => Math.abs(v) < L * g.l / g.h), gy: [-3, -2, -1, 1, 2, 3].filter(v => Math.abs(v) < L), fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'x', nomY: 'y', titre });
      const ligne = (R, d, c, lw, ti) => M.trait(ctx, [[R.X(-50 * d[0]), R.Y(-50 * d[1])], [R.X(50 * d[0]), R.Y(50 * d[1])]], c, lw, ti);
      const poly = (R, pts, c, lw, fill) => { if(fill){ ctx.fillStyle = c; ctx.globalAlpha = 0.18; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(R.X(p[0]), R.Y(p[1])) : ctx.moveTo(R.X(p[0]), R.Y(p[1]))); ctx.fill(); ctx.globalAlpha = 1; } M.trait(ctx, pts.map(p => [R.X(p[0]), R.Y(p[1])]), c, lw); };

      if(mode === 'plan'){
        const fv = dir(P.af * PI / 180), gv = dir(P.ag * PI / 180), dd = fv[0] * gv[1] - fv[1] * gv[0];
        const R = rep(3, P.tr === 's' ? 'symétrie s = 2p − id par rapport à F parallèlement à G' : P.tr === 'q' ? 'projecteur associé q = id − p : sur G parallèlement à F' : 'projecteur p sur F parallèlement à G');
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        ligne(R, fv, C.accent2, 1.8); ligne(R, gv, C.green, 1.6, [6, 4]);
        poly(R, MAISON, C.ink, 1.6);
        if(Math.abs(dd) > 0.02){
          const Pm = matProj(fv, gv), A = P.tr === 'p' ? Pm : P.tr === 'q' ? [[1 - Pm[0][0], -Pm[0][1]], [-Pm[1][0], 1 - Pm[1][1]]] : [[2 * Pm[0][0] - 1, 2 * Pm[0][1]], [2 * Pm[1][0], 2 * Pm[1][1] - 1]];
          const img = MAISON.map(p => L2.ap(A, p));
          MAISON.forEach((p, i) => { if(i % 2 === 0) M.trait(ctx, [[R.X(p[0]), R.Y(p[1])], [R.X(img[i][0]), R.Y(img[i][1])]], C.muted, 0.8, [2, 3]); });
          poly(R, img, T.chap, 2.4, P.tr === 's');
          ctx.restore();
          const tr = L2.tr(A), dt = L2.det(A), A2 = L2.mul(A, A), err = Math.max(...[0, 1].flatMap(i => [0, 1].map(j => Math.abs(A2[i][j] - (P.tr === 's' ? (i === j ? 1 : 0) : A[i][j])))));
          S.badge(P.tr === 's' ? 's² = id : valeurs propres 1 (sur F) et −1 (sur G), det s = −1' : 'p² = p : valeurs propres 1 (sur l\'image) et 0 (sur le noyau), trace = rang = 1');
          S.info([['Matrice dans la base canonique', fmat(A)], ['Trace', nb(tr, 3)], ['Déterminant', nb(dt, 3)], [P.tr === 's' ? 'Écart à s² = id' : 'Écart à p² = p', nb(err, 6)], ['Rang', P.tr === 's' ? '2 (s inversible)' : '1']]);
        } else { ctx.restore(); S.badge('F et G confondues : elles ne sont pas supplémentaires, aucune projection', 'critique'); S.info([['F et G', 'non supplémentaires'], ['', ''], ['', ''], ['', ''], ['', '']]); }
        return {};
      }

      if(mode === 'espace'){
        const t = P.nt * PI / 180, ph = P.np * PI / 180, n = [Math.sin(t) * Math.cos(ph), Math.sin(t) * Math.sin(ph), Math.cos(t)];
        const x = [1.1, -0.4 + P.qx, 1.2], k = x[0] * n[0] + x[1] * n[1] + x[2] * n[2], p = x.map((v, i) => v - k * n[i]), s = p.map((v, i) => 2 * v - x[i]);
        vue.cx = W / 2; vue.cy = H / 2 + 20; vue.f = Math.min(W, H) * 0.24;
        // base du plan : deux vecteurs orthogonaux à n
        const e1 = Math.abs(n[2]) < 0.9 ? [-n[1], n[0], 0] : [1, 0, -n[0] / n[2]]; const n1 = Math.hypot(...e1); e1.forEach((v, i) => e1[i] = v / n1);
        const e2 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
        const L = 1.8, pl = (a, b) => [a * e1[0] + b * e2[0], a * e1[1] + b * e2[1], a * e1[2] + b * e2[2]];
        const prims = [{ k: 'poly', pts: [pl(-L, -L), pl(L, -L), pl(L, L), pl(-L, L)].map(W3), c: 'accent2', a: 0.14 }];
        for(let q = -2; q <= 2; q++) prims.push({ k: 'seg', a: W3(pl(q * L / 2, -L)), b: W3(pl(q * L / 2, L)), c: 'axis', l: 0.6 }, { k: 'seg', a: W3(pl(-L, q * L / 2)), b: W3(pl(L, q * L / 2)), c: 'axis', l: 0.6 });
        prims.push({ k: 'seg', a: [0, 0, 0], b: W3(n), c: 'green', l: 2.2, fleche: true }, { k: 'txt', p: W3(n.map(v => v * 1.15)), t: 'n', c: 'green', gras: true, it: true });
        prims.push({ k: 'seg', a: W3(x), b: W3(s), c: 'muted', l: 1, tiret: true, opac: true });
        prims.push({ k: 'seg', a: [0, 0, 0], b: W3(x), c: 'ink', l: 2.4, fleche: true, opac: true }, { k: 'txt', p: W3(x), t: 'x', it: true, gras: true, dx: 6 });
        prims.push({ k: 'seg', a: [0, 0, 0], b: W3(p), c: 'chap', l: 2.6, fleche: true, opac: true }, { k: 'txt', p: W3(p), t: 'p(x)', c: 'chap', it: true, gras: true, dx: 6 });
        prims.push({ k: 'seg', a: [0, 0, 0], b: W3(s), c: 'accent', l: 2.4, fleche: true, opac: true }, { k: 'txt', p: W3(s), t: 's(x)', c: 'accent', it: true, gras: true, dx: 6 });
        I.scene3D(vue, prims, T);
        M.txt(ctx, 'projection orthogonale sur le plan F de normale n, et réflexion par rapport à F', 16, 22, C.ink, 'left', 13, true);
        M.txt(ctx, 'glisser pour tourner la vue', 16, 42, C.muted, 'left', 13);
        const Pm = [0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? 1 : 0) - n[i] * n[j]));
        S.badge('P = I₃ − n nᵀ : symétrique et P² = P ; trace = rang = 2');
        S.info([['Normale n', '(' + n.map(v => nb(v, 3)).join(' ; ') + ')'], ['x', '(' + x.map(v => nb(v, 2)).join(' ; ') + ')'], ['p(x) = x − ⟨x, n⟩ n', '(' + p.map(v => nb(v, 3)).join(' ; ') + ')'], ['Distance de x à F', nb(Math.abs(k), 4)], ['Matrice de p (trace ' + nb(Pm[0][0] + Pm[1][1] + Pm[2][2], 2) + ')', fmat(Pm)]]);
        return {};
      }

      if(mode === 'matrice'){
        const A = [[P.m11, P.m12], [P.m21, P.m22]], A2 = L2.mul(A, A), I2 = [[1, 0], [0, 1]];
        const ecart = B => Math.max(...[0, 1].flatMap(i => [0, 1].map(j => Math.abs(A2[i][j] - B[i][j]))));
        const ep = ecart(A), es = ecart(I2), pr = L2.propres(A);
        const R = rep(3, 'image du quadrillage (couleur) et du carré unité par A');
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        ctx.globalAlpha = 0.5; for(let k = -4; k <= 4; k++){ const a = L2.ap(A, [k, -4]), b = L2.ap(A, [k, 4]), c = L2.ap(A, [-4, k]), d = L2.ap(A, [4, k]); M.trait(ctx, [[R.X(a[0]), R.Y(a[1])], [R.X(b[0]), R.Y(b[1])]], T.chap, 1); M.trait(ctx, [[R.X(c[0]), R.Y(c[1])], [R.X(d[0]), R.Y(d[1])]], T.chap, 1); } ctx.globalAlpha = 1;
        poly(R, [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]], C.ink, 1.4);
        poly(R, [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]].map(p => L2.ap(A, p)), T.chap, 2.4, true);
        if(pr.valeurs) pr.vecteurs.forEach((v, i) => { if(v) ligne(R, v, i ? C.green : C.accent2, 1.6, [6, 4]); });
        ctx.restore();
        const estP = ep < 1e-6, estS = es < 1e-6;
        S.badge(estP ? 'A² = A : projecteur sur Im A parallèlement à Ker A' : estS ? 'A² = I : symétrie par rapport à Ker(A − I) parallèlement à Ker(A + I)' : 'Ni projecteur (A² ≠ A) ni symétrie (A² ≠ I)', estP || estS ? '' : 'critique');
        S.info([['A', fmat(A)], ['A²', fmat(A2)], ['Écarts à A² = A et à A² = I', nb(ep, 3) + ' ; ' + nb(es, 3)], ['Valeurs propres', pr.valeurs ? pr.valeurs.map(v => nb(v, 3)).join(' et ') : 'complexes'], ['Trace et déterminant', nb(L2.tr(A), 3) + ' ; ' + nb(L2.det(A), 3)]]);
        return { estP, estS };
      }
    }
  });
  if(dessiner) window.drawPsy = dessiner;
})();
