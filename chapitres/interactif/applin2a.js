/* ===== Applications linéaires, 2ᵉ année (applin2a, préfixe al2) =====
   dépend : trace-maths
   Schémas interactifs du cours (§5 : stabilité d'un plan F de ℝ³ lue sur la matrice dans une base adaptée,
   bloc nul en bas à gauche ; §7 : droites stables de l'endomorphisme de matrice (2 1 ; 1 2), repérées par
   l'annulation de det(x, u(x))) et simulateur « Applications linéaires » (drawAl2) : noyau et image d'un
   endomorphisme de ℝ³ (théorème du rang) ; une forme linéaire, son noyau (un hyperplan) et ses plans de
   niveau ; une application du plan définie par les images d'une base (isomorphisme ou non).
   Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, PI = Math.PI, rad = d => d * PI / 180;
  const W3 = p => [p[0], p[2], -p[1]];
  const add = (a, b) => a.map((v, i) => v + b[i]), mul = (k, a) => a.map(v => k * v), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const n = Math.hypot(...a); return n < 1e-12 ? a : mul(1 / n, a); };
  const ap3 = (A, x) => A.map(r => dot(r, x));
  const carre = (e, w, L, c, a) => ({ k: 'poly', pts: [add(mul(-L, e), mul(-L, w)), add(mul(L, e), mul(-L, w)), add(mul(L, e), mul(L, w)), add(mul(-L, e), mul(L, w))].map(W3), c, a });
  const bordCarre = (e, w, L, c, l, tiret) => { const s = [add(mul(-L, e), mul(-L, w)), add(mul(L, e), mul(-L, w)), add(mul(L, e), mul(L, w)), add(mul(-L, e), mul(L, w))]; return s.map((p, i) => ({ k: 'seg', a: W3(p), b: W3(s[(i + 1) % 4]), c, l: l || 1, tiret })); };
  const planNormal = n => { const m = unit(n), e = unit(cross(m, Math.abs(m[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])); return [e, cross(m, e)]; };
  const fm2 = v => nb(Math.abs(v) < 5e-3 ? 0 : v, Math.abs(v - Math.round(v)) < 5e-3 ? 0 : 2);

  /* ---------- §5 : stabilité et matrice par blocs ---------- */
  I.figure('al2-blocs', {
    titre: 'F (plan horizontal) est stable par u si et seulement si le bloc en bas à gauche de la matrice est nul',
    vue: [560, 320], vueEtroite: [360, 530],
    troisD: { az: 30, el: 22, f: 74, D: 12, fEtroit: 64 },
    reglages: [
      { id: 's', lib: 'Bloc en bas à gauche : s × (0,7  0,5)', min: -1, max: 1, pas: 0.05, val: 0, fmt: v => nb(v, 2) },
      { id: 'b', lib: 'Bloc en haut à droite : b × (0,6 ; 0,5)', min: -1, max: 1, pas: 0.05, val: 1, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit;
      if(f.v3){ f.v3.cx = Nn ? 180 : 160; f.v3.cy = Nn ? 170 : 180; }
      const A = [[1.1, -0.5, 0.6 * P.b], [0.4, 0.9, 0.5 * P.b], [0.7 * P.s, 0.5 * P.s, 1.2]];
      const L = 1.3, prims = [carre([1, 0, 0], [0, 1, 0], L, 'accent2', 0.13), ...bordCarre([1, 0, 0], [0, 1, 0], L, 'accent2', 0.8)];
      prims.push({ k: 'seg', a: W3([0, 0, -1.1]), b: W3([0, 0, 1.5]), c: 'green', l: 1.4, tiret: true }, { k: 'txt', p: W3([0, 0, 1.55]), t: 'G', c: 'green', gras: true, it: true, dx: 6 });
      prims.push({ k: 'txt', p: W3([L, -L, 0]), t: 'F', c: 'accent2', gras: true, it: true, dx: 6 });
      const n = 48, cerc = [], img = [];
      for(let i = 0; i <= n; i++){ const t = 2 * PI * i / n, c = [0.8 * Math.cos(t), 0.8 * Math.sin(t), 0]; cerc.push(c); img.push(ap3(A, c)); }
      for(let i = 0; i < n; i++){ prims.push({ k: 'seg', a: W3(cerc[i]), b: W3(cerc[i + 1]), c: 'ink', l: 1 }, { k: 'seg', a: W3(img[i]), b: W3(img[i + 1]), c: 'accent', l: 2.2, opac: true }); }
      for(let i = 0; i < n; i += 6) if(Math.abs(img[i][2]) > 0.04) prims.push({ k: 'seg', a: W3(img[i]), b: W3([img[i][0], img[i][1], 0]), c: 'muted', l: 0.8, tiret: true });
      const ue3 = ap3(A, [0, 0, 1]);
      prims.push({ k: 'seg', a: [0, 0, 0], b: W3([0, 0, 1]), c: 'green', l: 2.4, fleche: true, opac: true }, { k: 'txt', p: W3([0, 0, 1]), t: 'e₃', c: 'green', gras: true, dx: -22 });
      prims.push({ k: 'seg', a: [0, 0, 0], b: W3(ue3), c: 'chap', l: 2.4, fleche: true, opac: true }, { k: 'txt', p: W3(ue3), t: 'u(e₃)', c: 'chap', gras: true, dx: 8 });
      f.scene(prims);
      // matrice dans la base (e₁, e₂, e₃), adaptée à E = F ⊕ G
      const cw = Nn ? 62 : 54, chh = 30, x0 = Nn ? 180 - 1.5 * cw : 360, y0 = Nn ? 350 : 70;
      const zC = Math.abs(P.s) < 1e-9, zB = Math.abs(P.b) < 1e-9;
      el('rect', { x: x0, y: y0 + 2 * chh, width: 2 * cw, height: chh, class: zC ? 'fl-green-soft' : 'fl-accent-soft' });
      el('rect', { x: x0 + 2 * cw, y: y0, width: cw, height: 2 * chh, class: zB ? 'fl-green-soft' : 'fl-muted-soft' });
      el('polyline', { points: I.pts([[x0 + 8, y0 - 4], [x0 - 2, y0 - 4], [x0 - 2, y0 + 3 * chh + 4], [x0 + 8, y0 + 3 * chh + 4]]), class: 'sk-ink', fill: 'none' });
      el('polyline', { points: I.pts([[x0 + 3 * cw - 8, y0 - 4], [x0 + 3 * cw + 2, y0 - 4], [x0 + 3 * cw + 2, y0 + 3 * chh + 4], [x0 + 3 * cw - 8, y0 + 3 * chh + 4]]), class: 'sk-ink', fill: 'none' });
      el('line', { x1: x0 + 2 * cw, y1: y0, x2: x0 + 2 * cw, y2: y0 + 3 * chh, class: 'sk-dash' });
      el('line', { x1: x0, y1: y0 + 2 * chh, x2: x0 + 3 * cw, y2: y0 + 2 * chh, class: 'sk-dash' });
      A.forEach((r, i) => r.forEach((v, j) => texte(f.svg, x0 + (j + 0.5) * cw, y0 + (i + 0.5) * chh + 5, fm2(v), { 'text-anchor': 'middle', class: i === 2 && j < 2 ? (zC ? 'lab-b lab-green' : 'lab-b lab-accent') : '' })));
      const tx = Nn ? 14 : 350, ty = y0 + 3 * chh + 30, dy = 20;
      texte(f.svg, tx, ty, zC ? 'bloc nul : u(F) ⊂ F, F stable' : 'u(F) sort du plan : F non stable', { class: 'lab-b ' + (zC ? 'lab-green' : 'lab-accent') });
      texte(f.svg, tx, ty + dy, zB ? 'B = 0 : G stable aussi (blocs diagonaux)' : 'B ≠ 0 : u(e₃) ∉ G', { class: zB ? 'lab-green' : 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, 'cercle de F (noir) et son image (rouge)', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §7 : droites stables ---------- */
  I.figure('al2-droites', {
    titre: 'Une droite Vect(x) est stable quand u(x) est colinéaire à x : det(x, u(x)) = 0',
    vue: [560, 290], vueEtroite: [360, 520],
    reglages: [
      { id: 'th', lib: 'Direction du vecteur unitaire x (angle θ)', min: 0, max: 180, pas: 1, val: 0, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, t = rad(P.th), x = [Math.cos(t), Math.sin(t)], ux = [2 * x[0] + x[1], x[0] + 2 * x[1]], D = x[0] * ux[1] - x[1] * ux[0];
      const g = Nn ? { x: 20, y: 20, l: 320, h: 270 } : { x: 20, y: 20, l: 300, h: 250 };
      const L = 3.2, R = M.repere(f, g, { xmin: -L * g.l / g.h, xmax: L * g.l / g.h, ymin: -L, ymax: L, gx: [-3, -2, -1, 1, 2, 3].filter(v => Math.abs(v) < L * g.l / g.h), gy: [-3, -2, -1, 1, 2, 3], nomX: 'x', nomY: 'y' });
      M.droite(f, R, [1, 1], 'sk-accent', 1.2, '6 4'); M.droite(f, R, [1, -1], 'sk-accent2', 1.2, '6 4');
      M.droite(f, R, x, 'sk-muted', 0.8, '2 4');
      M.vecteur(f, R, [0, 0], ux, 'chap', 2.4); M.vecteur(f, R, [0, 0], x, 'ink', 2.4);
      f.texte(f.svg, R.X(x[0]) + 6, R.Y(x[1]) + 16, 'x', { class: 'lab-it lab-b' });
      f.texte(f.svg, R.X(ux[0]) + 6, R.Y(ux[1]) - 6, 'u(x)', { class: 'lab-it lab-b lab-chap' });
      f.texte(f.svg, R.X(2.3) + 4, R.Y(2.3) + 14, 'Vect(a)', { class: 'lab-b lab-accent' });
      f.texte(f.svg, R.X(-2.3) + 6, R.Y(2.3) - 4, 'Vect(b)', { class: 'lab-b lab-accent2' });
      // courbe θ ↦ det(x, u(x)) = cos 2θ
      const g2 = Nn ? { x: 50, y: 330, l: 290, h: 110 } : { x: 360, y: 50, l: 180, h: 130 };
      const R2 = M.repere(f, g2, { xmin: 0, xmax: 180, ymin: -1.2, ymax: 1.2, gx: [45, 90, 135], gy: [-1, 1], fx: v => nb(v, 0) + '°', fy: v => nb(v, 0), nomX: 'θ', nomY: '' });
      M.trace(f, R2, th => Math.cos(2 * rad(th)), 0, 180, { cls: 'sk-chap', w: 2 });
      [45, 135].forEach(th => M.point(f, R2, th, 0, 'fl-green', 4));
      M.point(f, R2, P.th, D, 'fl-ink', 5);
      texte(f.svg, g2.x, g2.y - 12, 'det(x, u(x)) = cos 2θ', { class: 'lab-b' });
      const stable = Math.abs(D) < 0.02, lam = stable ? (dot([...x, 0], [...ux, 0])) : 0;
      const tx = g2.x - (Nn ? 36 : 0), ty = g2.y + g2.h + 34;
      texte(f.svg, tx, ty, 'u(x) = (' + nb(ux[0], 2) + ' ; ' + nb(ux[1], 2) + ')', { class: 'lab-chap' });
      texte(f.svg, tx, ty + 21, stable ? 'u(x) = ' + nb(lam, 0) + 'x : Vect(x) stable' : 'Vect(x) n\'est pas stable', { class: 'lab-b ' + (stable ? 'lab-green' : 'lab-muted') });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const vue = I.vue3D({ az: 32, el: 22, f: 120, D: 10 });
  let attache = false;
  const lettreF = [[[0, 0], [0, 1.5]], [[0, 1.5], [0.9, 1.5]], [[0, 0.8], [0.6, 0.8]]];

  const dessiner = M.simulateur('al2', {
    mode: 'rang',
    modes: { rang: ['rg', 'p', 'q'], formes: ['fa', 'fb', 'fk'], base: ['ax', 'ay', 'bx', 'by'] },
    fmt: { p: v => nb(v, 2), q: v => nb(v, 2), fa: v => nb(v, 2), fb: v => nb(v, 2), fk: v => nb(v, 2), ax: v => nb(v, 1), ay: v => nb(v, 1), bx: v => nb(v, 1), by: v => nb(v, 1) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T;
      if(!attache && S.$('canvas')){ attache = true; vue.attacher(S.$('canvas'), () => { if(window.drawAl2) window.drawAl2(); }, { horizontalSeul: true }); }

      if(mode === 'rang'){
        vue.cx = W / 2; vue.cy = H / 2 + 34; vue.f = Math.min(W, H) * 0.25;
        const p = P.p, q = P.q, r = +P.rg, L = 1.3, prims = [];
        let A, ker = null, kerPlan = null, imPlan = null, imDroite = null;
        if(r === 2){ A = [[1, 0, p], [0, 1, q], [1, 1, p + q]]; ker = unit([-p, -q, 1]); imPlan = [-1, -1, 1]; }
        else if(r === 1){ const c = [1, 0.6, 0.8], w = [1, p, q]; A = c.map(ci => w.map(wj => ci * wj)); kerPlan = w; imDroite = unit(c); }
        else A = [[1, 0, p], [0, 1, q], [0.4, -0.3, 1]];
        if(imPlan){ const [e, w] = planNormal(imPlan); prims.push(carre(e, w, L, 'accent2', 0.14), ...bordCarre(e, w, L, 'accent2', 0.9)); }
        if(kerPlan){ const [e, w] = planNormal(kerPlan); prims.push(carre(e, w, L, 'green', 0.14), ...bordCarre(e, w, L, 'green', 0.9)); }
        if(ker) prims.push({ k: 'seg', a: W3(mul(-1.6, ker)), b: W3(mul(1.6, ker)), c: 'green', l: 3, opac: true }, { k: 'txt', p: W3(mul(1.65, ker)), t: 'ker A', c: 'green', gras: true, dx: 6 });
        if(imDroite) prims.push({ k: 'seg', a: W3(mul(-1.6, imDroite)), b: W3(mul(1.6, imDroite)), c: 'accent2', l: 3, opac: true }, { k: 'txt', p: W3(mul(1.65, imDroite)), t: 'Im A', c: 'accent2', gras: true, dx: 6 });
        const x = [0.7, -0.4, 0.6], Ax = ap3(A, x);
        prims.push({ k: 'seg', a: [0, 0, 0], b: W3(x), c: 'ink', l: 2.2, fleche: true, opac: true }, { k: 'txt', p: W3(x), t: 'x', c: 'ink', gras: true, it: true, dx: 6 });
        if(Math.hypot(...Ax) > 0.02) prims.push({ k: 'seg', a: [0, 0, 0], b: W3(Ax), c: 'chap', l: 2.6, fleche: true, opac: true }, { k: 'txt', p: W3(Ax), t: 'Ax', c: 'chap', gras: true, it: true, dx: 6 });
        prims.push({ k: 'pt', p: [0, 0, 0], c: 'ink', r: 3 });
        I.scene3D(vue, prims, T);
        M.txt(ctx, r === 3 ? 'A inversible : ker A = {0}, Im A = ℝ³' : r === 2 ? 'noyau : une droite (vert), image : un plan (bleu)' : 'noyau : un plan (vert), image : une droite (bleu)', 16, 22, C.ink, 'left', 13, true);
        M.txt(ctx, 'rg A + dim ker A = ' + r + ' + ' + (3 - r) + ' = 3', 16, 42, C.chap, 'left', 13, true);
        S.badge(r === 3 ? 'Rang 3 : A est inversible (injective et surjective)' : 'Rang ' + r + ' : Ax tombe toujours dans Im A, et les vecteurs de ker A sont envoyés sur 0', r === 3 ? '' : 'critique');
        S.info([['Ligne 1 de A', A[0].map(fm2).join('  ')], ['Ligne 2 de A', A[1].map(fm2).join('  ')], ['Ligne 3 de A', A[2].map(fm2).join('  ')], ['rg A', String(r)], ['dim ker A', String(3 - r)]]);
        return {};
      }

      if(mode === 'formes'){
        vue.cx = W / 2; vue.cy = H / 2 + 30; vue.f = Math.min(W, H) * 0.25;
        const n = [P.fa, P.fb, 1], k = P.fk, nn = dot(n, n), L = 1.2, prims = [], [e, w] = planNormal(n);
        prims.push(carre(e, w, L, 'accent2', 0.15), ...bordCarre(e, w, L, 'accent2', 1));
        const c0 = mul(k / nn, n);
        if(Math.abs(k) > 1e-9){ const sh = p => add(p, c0); const s = [add(mul(-L, e), mul(-L, w)), add(mul(L, e), mul(-L, w)), add(mul(L, e), mul(L, w)), add(mul(-L, e), mul(L, w))].map(sh); prims.push({ k: 'poly', pts: s.map(W3), c: 'green', a: 0.13 }); s.forEach((p, i) => prims.push({ k: 'seg', a: W3(p), b: W3(s[(i + 1) % 4]), c: 'green', l: 1, tiret: true })); prims.push({ k: 'txt', p: W3(s[2]), t: 'φ = ' + nb(k, 2), c: 'green', gras: true, dx: 6 }); }
        prims.push({ k: 'txt', p: W3(add(mul(L, e), mul(-L, w))), t: 'ker φ', c: 'accent2', gras: true, dx: 6 });
        prims.push({ k: 'seg', a: [0, 0, 0], b: W3(mul(1 / Math.sqrt(nn), n)), c: 'chap', l: 2.6, fleche: true, opac: true }, { k: 'txt', p: W3(mul(1 / Math.sqrt(nn), n)), t: 'n', c: 'chap', gras: true, it: true, dx: 6 });
        prims.push({ k: 'pt', p: [0, 0, 0], c: 'ink', r: 3 });
        I.scene3D(vue, prims, T);
        const eq = [[n[0], 'x'], [n[1], 'y'], [n[2], 'z']].filter(t => Math.abs(t[0]) > 5e-3).map((t, i) => (t[0] < 0 ? (i ? ' − ' : '−') : (i ? ' + ' : '')) + (Math.abs(Math.abs(t[0]) - 1) < 5e-3 ? '' : nb(Math.abs(t[0]), 2)) + t[1]).join('');
        M.txt(ctx, 'φ(x, y, z) = ' + eq, 16, 22, C.ink, 'left', 13, true);
        M.txt(ctx, 'ker φ (bleu) : hyperplan d\'équation φ = 0 ; plan vert : φ = ' + nb(k, 2), 16, 42, C.muted, 'left', 13);
        S.badge('Le noyau d\'une forme linéaire non nulle est un hyperplan : dim ker φ = 3 − 1 = 2');
        S.info([['Forme φ', eq], ['dim ker φ', '2 (hyperplan)'], ['Rang de φ', '1 (Im φ = ℝ)'], ['Plans de niveau φ = k', 'parallèles à ker φ'], ['Vecteur normal n (produit scalaire canonique)', '(' + n.map(v => nb(v, 2)).join(' ; ') + ')']]);
        return {};
      }

      if(mode === 'base'){
        const a = [P.ax, P.ay], b = [P.bx, P.by], D = a[0] * b[1] - a[1] * b[0], ap = p => [p[0] * a[0] + p[1] * b[0], p[0] * a[1] + p[1] * b[1]];
        const g = { x: 30, y: 54, l: W - 50, h: H - 80 }, L = 3.4;
        const R = M.repereToile(T, g, { xmin: -L * g.l / g.h, xmax: L * g.l / g.h, ymin: -L, ymax: L, gx: [-3, -2, -1, 1, 2, 3], gy: [-3, -2, -1, 1, 2, 3], fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'x', nomY: 'y', titre: 'u est déterminée par u(e₁) (rouge) et u(e₂) (bleu) : image du quadrillage et de la lettre F' });
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        ctx.globalAlpha = 0.5;
        for(let i = -6; i <= 6; i++){ const p1 = ap([i, -8]), p2 = ap([i, 8]), q1 = ap([-8, i]), q2 = ap([8, i]); M.trait(ctx, [[R.X(p1[0]), R.Y(p1[1])], [R.X(p2[0]), R.Y(p2[1])]], C.chap, 0.8); M.trait(ctx, [[R.X(q1[0]), R.Y(q1[1])], [R.X(q2[0]), R.Y(q2[1])]], C.chap, 0.8); }
        ctx.globalAlpha = 1;
        lettreF.forEach(s => { M.trait(ctx, s.map(p => [R.X(p[0]), R.Y(p[1])]), C.muted, 3); M.trait(ctx, s.map(p => ap(p)).map(p => [R.X(p[0]), R.Y(p[1])]), C.ink, 3.4); });
        if(Math.abs(D) < 1e-9){
          const im = Math.hypot(...a) > 1e-9 ? a : b, kr = Math.hypot(a[0], b[0]) > 1e-9 ? [b[0], -a[0]] : [b[1], -a[1]];
          if(Math.hypot(...im) > 1e-9) M.trait(ctx, [[R.X(-9 * im[0]), R.Y(-9 * im[1])], [R.X(9 * im[0]), R.Y(9 * im[1])]], C.accent2, 2.4);
          if(Math.hypot(...kr) > 1e-9) M.trait(ctx, [[R.X(-9 * kr[0]), R.Y(-9 * kr[1])], [R.X(9 * kr[0]), R.Y(9 * kr[1])]], C.green, 2.2, [7, 5]);
        }
        M.pointe(ctx, R.X(0), R.Y(0), R.X(a[0]), R.Y(a[1]), C.accent, 2.8); M.pointe(ctx, R.X(0), R.Y(0), R.X(b[0]), R.Y(b[1]), C.accent2, 2.8);
        M.txt(ctx, 'u(e₁)', R.X(a[0]) + 6, R.Y(a[1]) + 16, C.accent, 'left', 14, true); M.txt(ctx, 'u(e₂)', R.X(b[0]) + 6, R.Y(b[1]) - 8, C.accent2, 'left', 14, true);
        ctx.restore();
        S.badge(Math.abs(D) < 1e-9 ? 'u(e₁) et u(e₂) colinéaires : u n\'est pas un isomorphisme, le plan est écrasé sur Im u (bleu), ker u en vert' : 'u(e₁), u(e₂) forment une base : u est un isomorphisme', Math.abs(D) < 1e-9 ? 'critique' : '');
        S.info([['u(e₁) = 1re colonne', '(' + nb(a[0], 1) + ' ; ' + nb(a[1], 1) + ')'], ['u(e₂) = 2e colonne', '(' + nb(b[0], 1) + ' ; ' + nb(b[1], 1) + ')'], ['u(x e₁ + y e₂)', 'x u(e₁) + y u(e₂)'], ['det(u(e₁), u(e₂))', nb(D, 2)], ['Rang de u', Math.abs(D) > 1e-9 ? '2' : (Math.hypot(...a) + Math.hypot(...b) > 1e-9 ? '1' : '0')]]);
        return {};
      }
    }
  });
  if(dessiner) window.drawAl2 = dessiner;
})();
