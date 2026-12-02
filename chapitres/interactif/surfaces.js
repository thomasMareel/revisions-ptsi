/* ===== Courbes et surfaces de l'espace, 2ᵉ année (surfaces, préfixe srf) =====
   dépend : trace-maths
   Schémas interactifs du cours (§2 : nappe paramétrée, courbes coordonnées, plan tangent et normale ;
   §7 : surface de révolution engendrée par une méridienne ; §9 : lignes de niveau de x² − y² et gradient),
   en trois dimensions pour les deux premiers (glisser ou flèches du clavier pour tourner), et simulateur
   « Surfaces » (drawSrf) : nappes usuelles et plan tangent, surfaces réglées (hyperboloïde à une nappe,
   paraboloïde hyperbolique), sections par des plans horizontaux. Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, TAU = M.TAU, PI = Math.PI;
  const fm = v => nb(v, v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2);
  const W3 = p => [p[0], p[2], -p[1]];                   // (x, y, z) mathématique → repère de la vue (z vertical)
  const add = (a, b, k) => [a[0] + (k === undefined ? 1 : k) * b[0], a[1] + (k === undefined ? 1 : k) * b[1], a[2] + (k === undefined ? 1 : k) * b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => Math.hypot(a[0], a[1], a[2]);
  const unit = a => { const n = norm(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
  const du = (S, u, v) => { const h = 1e-4, a = S(u + h, v), b = S(u - h, v); return [(a[0] - b[0]) / (2 * h), (a[1] - b[1]) / (2 * h), (a[2] - b[2]) / (2 * h)]; };
  const dv = (S, u, v) => { const h = 1e-4, a = S(u, v + h), b = S(u, v - h); return [(a[0] - b[0]) / (2 * h), (a[1] - b[1]) / (2 * h), (a[2] - b[2]) / (2 * h)]; };
  // maillage d'une nappe : lignes u = cste et v = cste
  function maillage(S, u0, u1, v0, v1, nu, nv, c, l){
    const out = [];
    for(let i = 0; i <= nu; i++){ const u = u0 + (u1 - u0) * i / nu, pts = []; for(let j = 0; j <= 40; j++) pts.push(W3(S(u, v0 + (v1 - v0) * j / 40))); out.push({ k: 'ligne', pts, c, l: l || 0.9 }); }
    for(let j = 0; j <= nv; j++){ const v = v0 + (v1 - v0) * j / nv, pts = []; for(let i = 0; i <= 40; i++) pts.push(W3(S(u0 + (u1 - u0) * i / 40, v))); out.push({ k: 'ligne', pts, c, l: l || 0.9 }); }
    return out;
  }
  const axes = (L, noms) => [[L, 0, 0], [0, L, 0], [0, 0, L]].flatMap((d, i) => [{ k: 'seg', a: [0, 0, 0], b: W3(d), c: 'axis', fleche: true, l: 1 }, { k: 'txt', p: W3(d.map(x => x * 1.1)), t: noms[i], c: 'muted', it: true }]);

  /* ---------- §2 : nappe paramétrée et plan tangent ---------- */
  const NAP = (u, v) => [u, v, 0.45 * (u * u - v * v) / 1.5 + 0.25 * Math.sin(1.5 * u)];
  I.figure('srf-nappe', {
    titre: 'Nappe paramétrée : courbes coordonnées, vecteurs tangents ∂M/∂u et ∂M/∂v, plan tangent et normale',
    vue: [560, 320], vueEtroite: [360, 420],
    troisD: { az: 35, el: 22, f: 78, D: 12, dy: 20, fEtroit: 62 },
    reglages: [
      { id: 'u', lib: 'Paramètre u du point', min: -1.3, max: 1.3, pas: 0.02, val: 0.5, fmt: v => nb(v, 2) },
      { id: 'v', lib: 'Paramètre v du point', min: -1.3, max: 1.3, pas: 0.02, val: -0.4, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, u = P.u, v = P.v;
      const prims = maillage(NAP, -1.5, 1.5, -1.5, 1.5, 10, 10, 'chap', 0.8);
      const cu = [], cv = []; for(let j = 0; j <= 40; j++){ const s = -1.5 + 3 * j / 40; cu.push(W3(NAP(s, v))); cv.push(W3(NAP(u, s))); }
      prims.push({ k: 'ligne', pts: cu, c: 'accent2', l: 2.4, tiret: '5 3' }, { k: 'ligne', pts: cv, c: 'green', l: 2.4, tiret: '5 3' });
      const m = NAP(u, v), a = du(NAP, u, v), b = dv(NAP, u, v), n = unit(cross(a, b)), ua = unit(a), ub = unit(b);
      const L = 0.7, coin = (s, t) => W3(add(add(m, ua, s * L), ub, t * L));
      prims.push({ k: 'poly', pts: [coin(-1, -1), coin(1, -1), coin(1, 1), coin(-1, 1)], c: 'amber', a: 0.28 });
      prims.push({ k: 'seg', a: W3(m), b: W3(add(m, ua, 0.8)), c: 'accent2', l: 2.6, fleche: true, opac: true });
      prims.push({ k: 'seg', a: W3(m), b: W3(add(m, ub, 0.8)), c: 'green', l: 2.6, fleche: true, opac: true });
      prims.push({ k: 'seg', a: W3(m), b: W3(add(m, n, 0.9)), c: 'accent', l: 2.6, fleche: true, opac: true });
      prims.push({ k: 'pt', p: W3(m), r: 5, c: 'ink', opac: true });
      prims.push({ k: 'txt', p: W3(add(m, n, 1.05)), t: 'N', c: 'accent', gras: true, it: true });
      f.scene(prims);
      const tx = Nn ? 14 : 14, ty = Nn ? 24 : 24, dy = 20;
      texte(f.svg, tx, ty, 'M(u, v) = (u, v, h(u, v))', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'courbes u ↦ M(u, v₀) (bleu) et v ↦ M(u₀, v) (vert)', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, 'N = ∂M/∂u ∧ ∂M/∂v (rouge), plan tangent (orange)', { class: 'lab-muted' });
      if(!Nn) texte(f.svg, tx, ty + 3 * dy, 'glisser pour tourner la vue', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §7 : surface de révolution ---------- */
  const PROFILS = {
    vase: { r: z => 0.7 + 0.35 * Math.sin(2.2 * z), z: [-1.2, 1.2], nom: 'r(z) = 0,7 + 0,35 sin 2,2z' },
    cone: { r: z => 0.15 + 0.55 * (z + 1.2), z: [-1.2, 1.2], nom: 'cône : r(z) affine' },
    sphere: { r: z => Math.sqrt(Math.max(0, 1.2 * 1.2 - z * z)), z: [-1.2, 1.2], nom: 'sphère : r(z) = √(R² − z²)' }
  };
  I.figure('srf-revolution', {
    titre: 'Surface de révolution : la méridienne tourne autour de l\'axe ; chaque point décrit un parallèle',
    vue: [560, 320], vueEtroite: [360, 420],
    troisD: { az: 25, el: 18, f: 80, D: 12, dy: 10, fEtroit: 66 },
    reglages: [
      { id: 'phi', lib: 'Angle de rotation balayé', min: 10, max: 360, pas: 1, val: 230, fmt: v => nb(v, 0) + '°' },
      { id: 'z', lib: 'Hauteur du parallèle mis en évidence', min: -1.1, max: 1.1, pas: 0.02, val: 0.3, fmt: v => nb(v, 2) },
      { id: 'pr', type: 'choix', lib: 'Méridienne', options: [['vase', 'profil sinusoïdal'], ['cone', 'segment (cône)'], ['sphere', 'demi-cercle (sphère)']], val: 'vase' }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, Pr = PROFILS[P.pr], ph = P.phi * PI / 180, [z0, z1] = Pr.z;
      const S = (t, z) => [Pr.r(z) * Math.cos(t), Pr.r(z) * Math.sin(t), z];
      const prims = [{ k: 'seg', a: W3([0, 0, -1.6]), b: W3([0, 0, 1.7]), c: 'axis', fleche: true, l: 1.2 }, { k: 'txt', p: W3([0, 0, 1.85]), t: 'Δ', c: 'ink', gras: true }];
      for(let i = 0; i <= 18; i++){ const t = ph * i / 18, pts = []; for(let j = 0; j <= 40; j++) pts.push(W3(S(t, z0 + (z1 - z0) * j / 40))); prims.push({ k: 'ligne', pts, c: 'chap', l: 0.9 }); }
      for(let j = 0; j <= 10; j++){ const z = z0 + (z1 - z0) * j / 10, pts = []; for(let i = 0; i <= 60; i++) pts.push(W3(S(ph * i / 60, z))); prims.push({ k: 'ligne', pts, c: 'chap', l: 0.9 }); }
      const mer = []; for(let j = 0; j <= 60; j++) mer.push(W3(S(ph, z0 + (z1 - z0) * j / 60)));
      prims.push({ k: 'ligne', pts: mer, c: 'accent', l: 3 });
      const par = []; for(let i = 0; i <= 80; i++) par.push(W3(S(TAU * i / 80, P.z)));
      prims.push({ k: 'ligne', pts: par, c: 'green', l: 2.2, tiret: '5 3' });
      const m = S(ph, P.z); prims.push({ k: 'pt', p: W3(m), r: 5, c: 'ink', opac: true }, { k: 'seg', a: W3([0, 0, P.z]), b: W3(m), c: 'muted', l: 1, tiret: true });
      f.scene(prims);
      const tx = 14, ty = 24, dy = 20;
      texte(f.svg, tx, ty, 'méridienne (rouge) : ' + Pr.nom, { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'parallèle (vert) : cercle de rayon r(z) = ' + nb(Pr.r(P.z), 2), { class: 'lab-green' });
      texte(f.svg, tx, ty + 2 * dy, 'équation : x² + y² = r(z)²', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §9 : lignes de niveau de x² − y² ---------- */
  I.figure('srf-niveaux', {
    titre: 'Lignes de niveau de f(x, y) = x² − y² : hyperboles et diagonales ; le gradient leur est orthogonal',
    vue: [560, 300], vueEtroite: [360, 460],
    reglages: [{ id: 'c', lib: 'Niveau c', min: -3, max: 3, pas: 0.05, val: 1, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, c = P.c;
      const g = Nn ? { x: 20, y: 20, l: 320, h: 300 } : { x: 20, y: 20, l: 280, h: 270 };
      const R = M.repere(f, g, { xmin: -2.6, xmax: 2.6, ymin: -2.6 * g.h / g.l, ymax: 2.6 * g.h / g.l, gx: [-2, -1, 1, 2], gy: [-2, -1, 1, 2].filter(v => Math.abs(v) < 2.6 * g.h / g.l), nomX: 'x', nomY: 'y' });
      const n = 120, o = R.o, grid = []; for(let j = 0; j <= n; j++){ const y = o.ymax - (o.ymax - o.ymin) * j / n, row = []; for(let i = 0; i <= n; i++){ const x = o.xmin + (o.xmax - o.xmin) * i / n; row.push(x * x - y * y); } grid.push(row); }
      const dessine = (niv, cls, w) => { const cc = I.cheminSVG(); I.isolignes(cc, grid, niv, i => R.X(o.xmin + (o.xmax - o.xmin) * i / n), j => R.Y(o.ymax - (o.ymax - o.ymin) * j / n)); if(cc.d) el('path', { d: cc.d, class: cls, fill: 'none', 'stroke-width': w }); };
      dessine([-3, -2, -1, 1, 2, 3].filter(v => Math.abs(v - c) > 0.04), 'sk-muted', 1.1);
      dessine([0], 'sk-ink', 1.6);
      dessine([c], 'sk-chap', 2.6);
      // gradients en quelques points de la ligne de niveau c
      for(let k = -3; k <= 3; k++){
        const t = k * 0.45; let p;
        if(c > 0.02) p = [Math.sqrt(c) * Math.cosh(t), Math.sqrt(c) * Math.sinh(t)]; else if(c < -0.02) p = [Math.sqrt(-c) * Math.sinh(t), Math.sqrt(-c) * Math.cosh(t)]; else p = [t, t];
        [1, -1].forEach(s => { const q = c > 0.02 ? [s * p[0], p[1]] : c < -0.02 ? [p[0], s * p[1]] : [p[0], s * p[1]]; if(Math.abs(q[0]) > 2.4 || Math.abs(q[1]) > o.ymax - 0.1) return; const gr = [2 * q[0], -2 * q[1]], ng = Math.hypot(...gr); if(ng < 1e-6) return; M.fleche(f, R.X(q[0]), R.Y(q[1]), R.X(q[0]) + 22 * gr[0] / ng, R.Y(q[1]) - 22 * gr[1] / ng, 'green', 1.4); });
      }
      const tx = Nn ? 14 : 320, ty = Nn ? 350 : 60, dy = 21;
      texte(f.svg, tx, ty, 'niveau c = ' + nb(c, 2) + ' (couleur)', { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + dy, c > 0.02 ? 'c > 0 : hyperbole d\'axe (Ox)' : c < -0.02 ? 'c < 0 : hyperbole d\'axe (Oy)' : 'c = 0 : les deux diagonales', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, '∇f = (2x, −2y) (vert)', { class: 'lab-green' });
      texte(f.svg, tx, ty + 3 * dy, 'orthogonal aux lignes de niveau', { class: 'lab-green' });
      texte(f.svg, tx, ty + 4 * dy, 'O : col de la surface z = x² − y²', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const NAPPES = {
    sphere: { S: (u, v) => [Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v)], U: [0, TAU], V: [-PI / 2 + 0.05, PI / 2 - 0.05], nom: 'sphère (cos v cos u, cos v sin u, sin v)', pos: 'au-dessous de son plan tangent (côté du centre)' },
    tore: { S: (u, v) => [(1.2 + 0.45 * Math.cos(v)) * Math.cos(u), (1.2 + 0.45 * Math.cos(v)) * Math.sin(u), 0.45 * Math.sin(v)], U: [0, TAU], V: [0, TAU], nom: 'tore', pos: null },
    parell: { S: (u, v) => [u, v, 0.5 * (u * u + v * v)], U: [-1.4, 1.4], V: [-1.4, 1.4], nom: 'paraboloïde elliptique z = (x² + y²)/2', pos: 'au-dessus de son plan tangent en tout point' },
    selle: { S: (u, v) => [u, v, 0.5 * (u * u - v * v)], U: [-1.4, 1.4], V: [-1.4, 1.4], nom: 'paraboloïde hyperbolique z = (x² − y²)/2', pos: 'traverse son plan tangent en tout point (col)' },
    hyp1: { S: (u, v) => [Math.cosh(v) * Math.cos(u), Math.cosh(v) * Math.sin(u), Math.sinh(v)], U: [0, TAU], V: [-1.1, 1.1], nom: 'hyperboloïde à une nappe x² + y² − z² = 1', pos: 'traverse son plan tangent' },
    cone: { S: (u, v) => [v * Math.cos(u), v * Math.sin(u), v], U: [0, TAU], V: [-1.3, 1.3], nom: 'cône x² + y² = z²', pos: 'le plan tangent contient une génératrice' }
  };
  const SECT = {
    bol: { f: (x, y) => 0.5 * (x * x + y * y), nom: 'z = (x² + y²)/2', z: [0, 2] },
    selle: { f: (x, y) => 0.5 * (x * x - y * y), nom: 'z = (x² − y²)/2', z: [-1, 1] },
    ondes: { f: (x, y) => 0.8 * Math.sin(1.6 * x) * Math.cos(1.6 * y), nom: 'z = 0,8 sin(1,6x) cos(1,6y)', z: [-0.8, 0.8] },
    singe: { f: (x, y) => 0.35 * (x * x * x - 3 * x * y * y), nom: 'z = 0,35 (x³ − 3xy²)', z: [-1.2, 1.2] }
  };
  const vue = I.vue3D({ az: 35, el: 24, f: 130, D: 10 });
  let attache = false;

  const dessiner = M.simulateur('srf', {
    mode: 'nappes',
    modes: { nappes: ['np', 'u', 'v'], reglees: ['rg', 'nl', 'sl'], sections: ['sc', 'zc'] },
    fmt: { u: v => nb(v, 2), v: v => nb(v, 2), nl: v => nb(v, 0), sl: v => nb(v, 2), zc: v => nb(v, 2) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T, compact = W < 600;
      if(!attache && S.$('canvas')){ attache = true; vue.attacher(S.$('canvas'), () => { if(window.drawSrf) window.drawSrf(); }, { horizontalSeul: true }); }
      vue.cx = W / 2; vue.cy = H / 2 + 20; vue.f = Math.min(W, H) * 0.26;
      const legende = (l1, l2) => { M.txt(ctx, l1, 16, 22, C.ink, 'left', 13, true); M.txt(ctx, l2, 16, 42, C.muted, 'left', 13); };

      if(mode === 'nappes'){
        const N = NAPPES[P.np], [u0, u1] = N.U, [v0, v1] = N.V, u = u0 + (u1 - u0) * P.u, v = v0 + (v1 - v0) * P.v;
        S.$('u-val').textContent = nb(u, 2); S.$('v-val').textContent = nb(v, 2);
        const prims = axes(1.8, ['x', 'y', 'z']).concat(maillage(N.S, u0, u1, v0, v1, 16, 12, 'chap', 0.8));
        const m = N.S(u, v), a = du(N.S, u, v), b = dv(N.S, u, v), n = cross(a, b), nn = norm(n);
        if(nn > 1e-6){
          const ua = unit(a), ub = unit(cross(n, a)), un = unit(n), L = 0.6, coin = (s, t) => W3(add(add(m, ua, s * L), ub, t * L));
          prims.push({ k: 'poly', pts: [coin(-1, -1), coin(1, -1), coin(1, 1), coin(-1, 1)], c: 'amber', a: 0.3 });
          prims.push({ k: 'seg', a: W3(m), b: W3(add(m, un, 0.7)), c: 'accent', l: 2.6, fleche: true, opac: true });
        }
        prims.push({ k: 'seg', a: W3(m), b: W3(add(m, unit(a), 0.6)), c: 'accent2', l: 2.4, fleche: true, opac: true }, { k: 'seg', a: W3(m), b: W3(add(m, unit(b), 0.6)), c: 'green', l: 2.4, fleche: true, opac: true });
        prims.push({ k: 'pt', p: W3(m), r: 5.5, c: 'ink', opac: true });
        I.scene3D(vue, prims, T);
        legende(N.nom, 'plan tangent (orange), normale N (rouge) ; glisser pour tourner');
        const regulier = nn > 1e-6;
        S.badge(regulier ? 'Point régulier : ∂M/∂u et ∂M/∂v indépendants, plan tangent bien défini' : 'Point singulier : ∂M/∂u ∧ ∂M/∂v = 0 (sommet du cône, par exemple)', regulier ? '' : 'critique');
        S.info([['Point M(u, v)', '(' + m.map(x => nb(x, 2)).join(' ; ') + ')'], ['∂M/∂u (bleu)', '(' + a.map(x => nb(x, 2)).join(' ; ') + ')'], ['∂M/∂v (vert)', '(' + b.map(x => nb(x, 2)).join(' ; ') + ')'], ['Normale ∂M/∂u ∧ ∂M/∂v', '(' + n.map(x => nb(x, 2)).join(' ; ') + ')'], ['Position par rapport au plan tangent', N.pos || (Math.cos(v) > 0 ? 'côté extérieur : au-dessous' : Math.cos(v) < -0.05 ? 'côté intérieur : la surface traverse son plan tangent' : 'cercle de contact')]]);
        return { regulier };
      }

      if(mode === 'reglees'){
        const rg = P.rg, nl = P.nl, sl = P.sl;
        const prims = axes(1.8, ['x', 'y', 'z']);
        let titre;
        if(rg === 'hyp1'){
          titre = 'hyperboloïde à une nappe x² + y² − z² = 1 : deux familles de droites';
          // droites (cos t − s sin t, sin t + s cos t, ± s)
          for(let k = 0; k < nl; k++){ const t = TAU * k / nl; [1, -1].forEach((e, i) => { const a = [Math.cos(t), Math.sin(t), 0], d = [-Math.sin(t), Math.cos(t), e]; prims.push({ k: 'seg', a: W3(add(a, d, -1.3)), b: W3(add(a, d, 1.3)), c: i ? 'accent2' : 'chap', l: 1 }); }); }
          const t = TAU * sl, a = [Math.cos(t), Math.sin(t), 0], d = [-Math.sin(t), Math.cos(t), 1];
          prims.push({ k: 'seg', a: W3(add(a, d, -1.3)), b: W3(add(a, d, 1.3)), c: 'accent', l: 3, opac: true });
        } else if(rg === 'ph'){
          titre = 'paraboloïde hyperbolique z = xy : droites x = cste et y = cste';
          for(let k = 0; k <= nl; k++){ const c = -1.3 + 2.6 * k / nl; prims.push({ k: 'seg', a: W3([c, -1.3, -1.3 * c]), b: W3([c, 1.3, 1.3 * c]), c: 'chap', l: 1 }, { k: 'seg', a: W3([-1.3, c, -1.3 * c]), b: W3([1.3, c, 1.3 * c]), c: 'accent2', l: 1 }); }
          const c = -1.3 + 2.6 * sl; prims.push({ k: 'seg', a: W3([c, -1.3, -1.3 * c]), b: W3([c, 1.3, 1.3 * c]), c: 'accent', l: 3, opac: true });
        } else {
          titre = 'cylindre x² + y² = 1 : génératrices parallèles à (Oz)';
          for(let k = 0; k < nl; k++){ const t = TAU * k / nl; prims.push({ k: 'seg', a: W3([Math.cos(t), Math.sin(t), -1.3]), b: W3([Math.cos(t), Math.sin(t), 1.3]), c: 'chap', l: 1 }); }
          [-1.3, 0, 1.3].forEach(z => { const pts = []; for(let i = 0; i <= 60; i++) pts.push(W3([Math.cos(TAU * i / 60), Math.sin(TAU * i / 60), z])); prims.push({ k: 'ligne', pts, c: 'accent2', l: 1 }); });
          const t = TAU * sl; prims.push({ k: 'seg', a: W3([Math.cos(t), Math.sin(t), -1.3]), b: W3([Math.cos(t), Math.sin(t), 1.3]), c: 'accent', l: 3, opac: true });
        }
        I.scene3D(vue, prims, T);
        legende(titre, 'droite mise en évidence en rouge ; glisser pour tourner');
        S.badge('Surface réglée : réunion de droites (génératrices) ; on la paramètre par M(t, s) = A(t) + s u(t)');
        S.info([['Surface', titre.split(' :')[0]], ['Nombre de droites par famille', nb(nl, 0)], ['Familles de génératrices', rg === 'cyl' ? 'une' : 'deux'], ['Paramétrage', rg === 'hyp1' ? '(cos t − s sin t, sin t + s cos t, ±s)' : rg === 'ph' ? '(a, s, as) et (s, a, as)' : '(cos t, sin t, s)'], ['Vérification', rg === 'hyp1' ? 'x² + y² − z² = 1 + s² − s² = 1' : rg === 'ph' ? 'z = xy sur chaque droite' : 'x² + y² = 1']]);
        return {};
      }

      if(mode === 'sections'){
        const F = SECT[P.sc], zc = F.z[0] + (F.z[1] - F.z[0]) * P.zc, L = 1.6;
        S.$('zc-val').textContent = 'z = ' + nb(zc, 2);
        const Sg = (x, y) => [x, y, Math.max(-2, Math.min(2.2, F.f(x, y)))];
        const prims = axes(1.9, ['x', 'y', 'z']).concat(maillage(Sg, -L, L, -L, L, 16, 16, 'chap', 0.8));
        prims.push({ k: 'poly', pts: [[-L, -L], [L, -L], [L, L], [-L, L]].map(([x, y]) => W3([x, y, zc])), c: 'accent2', a: 0.14 });
        // section : isoligne f = zc, en 3D sur la surface et en projection dans le plan z = −1,6
        let fmin = Infinity; for(let i = 0; i <= 20; i++) for(let j = 0; j <= 20; j++) fmin = Math.min(fmin, F.f(-L + 2 * L * i / 20, -L + 2 * L * j / 20));
        const zp = Math.max(-2, fmin) - 0.35;
        const n = 80, grid = []; for(let j = 0; j <= n; j++){ const y = -L + 2 * L * j / n, row = []; for(let i = 0; i <= n; i++) row.push(F.f(-L + 2 * L * i / n, y)); grid.push(row); }
        const segs = []; const coll = { beginPath(){}, stroke(){}, moveTo(x, y){ segs.push([[x, y]]); }, lineTo(x, y){ segs[segs.length - 1].push([x, y]); } };
        I.isolignes(coll, grid, [zc], i => -L + 2 * L * i / n, j => -L + 2 * L * j / n);
        segs.forEach(sg => { if(sg.length < 2) return; prims.push({ k: 'seg', a: W3([sg[0][0], sg[0][1], zc]), b: W3([sg[1][0], sg[1][1], zc]), c: 'accent', l: 2.6, opac: true }); prims.push({ k: 'seg', a: W3([sg[0][0], sg[0][1], zp]), b: W3([sg[1][0], sg[1][1], zp]), c: 'green', l: 1.6 }); });
        I.scene3D(vue, prims, T);
        legende(F.nom + ' coupée par le plan z = ' + nb(zc, 2), 'section (rouge) et sa projection, ligne de niveau (vert, en bas)');
        S.badge('La projection sur (xOy) de la section par le plan z = c est la ligne de niveau f(x, y) = c');
        S.info([['Surface', F.nom], ['Plan de section', 'z = ' + nb(zc, 3)], ['Ligne de niveau', 'f(x, y) = ' + nb(zc, 3)], ['Projection (vert)', 'dans le plan z = ' + nb(zp, 2)], ['Remarque', P.sc === 'selle' && Math.abs(zc) < 0.03 ? 'niveau du col : deux droites sécantes' : P.sc === 'bol' && zc < 0.02 ? 'niveau minimal : un point' : 'courbe régulière']]);
        return {};
      }
    }
  });
  if(dessiner) window.drawSrf = dessiner;
})();
