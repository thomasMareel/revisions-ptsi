/* ===== Isométries vectorielles, 2ᵉ année (isometries, préfixe iso) =====
   dépend : trace-maths
   Schémas interactifs du cours (§1 : symétrie orthogonale par rapport à un plan F de l'espace, s(x) = 2p(x) − x ;
   §5 : rotation et réflexion du plan euclidien agissant sur une figure ; §6-§7 : rotation de l'espace d'axe
   orienté par k et d'angle θ, composante axiale fixe et composante orthogonale qui tourne) et simulateur
   « Isométries » (drawIso) : composée de deux réflexions du plan (une rotation d'angle double) ; rotation de
   l'espace (formule de Rodrigues, trace 1 + 2 cos θ) ; reconnaître une matrice orthogonale 3 × 3 et retrouver
   l'axe et l'angle d'une rotation. Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, L2 = M.L2, nb = I.nb, PI = Math.PI, TAU = M.TAU;
  const fm = v => nb(v, v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2);
  const W3 = p => [p[0], p[2], -p[1]];
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), nrm = a => Math.sqrt(dot(a, a));
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const rodrigues = (k, t) => { const c = Math.cos(t), s = Math.sin(t), C = 1 - c, [x, y, z] = k; return [[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]]; };
  const ap3 = (A, v) => A.map(r => dot(r, v));
  const det3 = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const fmat = A => '(' + A.map(r => r.map(v => nb(Math.abs(v) < 5e-13 ? 0 : v, 3)).join('  ')).join(' ; ') + ')';
  // figure non symétrique (lettre F) pour voir l'orientation
  const LETTRE = [[0, 0], [0, 1.6], [1, 1.6], [1, 1.35], [0.3, 1.35], [0.3, 0.95], [0.8, 0.95], [0.8, 0.7], [0.3, 0.7], [0.3, 0], [0, 0]];

  /* ---------- §1 : symétrie orthogonale par rapport à un plan ---------- */
  I.figure('iso-symetrie', {
    titre: 'Symétrie orthogonale par rapport au plan F : x = a + b, s(x) = a − b',
    vue: [560, 320], vueEtroite: [360, 420],
    troisD: { az: 30, el: 20, f: 84, D: 12, dy: 10, fEtroit: 70 },
    reglages: [
      { id: 'h', lib: 'Composante b de x orthogonale à F', min: -1.4, max: 1.4, pas: 0.05, val: 1.1, fmt: v => nb(v, 2) },
      { id: 'u', lib: 'Position de a dans F (angle)', min: 0, max: 360, pas: 2, val: 40, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, u = P.u * PI / 180, a = [0.9 * Math.cos(u), 0.9 * Math.sin(u), 0], x = [a[0], a[1], P.h], s = [a[0], a[1], -P.h];
      const L = 1.6, prims = [{ k: 'poly', pts: [[-L, -L, 0], [L, -L, 0], [L, L, 0], [-L, L, 0]].map(W3), c: 'accent2', a: 0.14 }];
      for(let k = -2; k <= 2; k++) prims.push({ k: 'seg', a: W3([k * L / 2, -L, 0]), b: W3([k * L / 2, L, 0]), c: 'axis', l: 0.6 }, { k: 'seg', a: W3([-L, k * L / 2, 0]), b: W3([L, k * L / 2, 0]), c: 'axis', l: 0.6 });
      prims.push({ k: 'seg', a: [0, 0, 0], b: W3([0, 0, 1.6]), c: 'green', l: 1, tiret: true }, { k: 'txt', p: W3([0, 0, 1.75]), t: 'F⊥', c: 'green', it: true, gras: true });
      prims.push({ k: 'seg', a: W3(x), b: W3(s), c: 'muted', l: 1, tiret: true, opac: true });
      prims.push({ k: 'seg', a: [0, 0, 0], b: W3(a), c: 'chap', l: 2.6, fleche: true, opac: true }, { k: 'txt', p: W3(a), t: 'a = p(x)', c: 'chap', it: true, gras: true, dx: 6, dy: 14 });
      prims.push({ k: 'seg', a: W3(a), b: W3(x), c: 'green', l: 2.2, fleche: true, opac: true }, { k: 'seg', a: W3(a), b: W3(s), c: 'green', l: 2.2, fleche: true, opac: true, tiret: true });
      prims.push({ k: 'seg', a: [0, 0, 0], b: W3(x), c: 'ink', l: 2.4, fleche: true, opac: true }, { k: 'txt', p: W3(x), t: 'x', it: true, gras: true, dx: 6 });
      prims.push({ k: 'seg', a: [0, 0, 0], b: W3(s), c: 'accent', l: 2.4, fleche: true, opac: true }, { k: 'txt', p: W3(s), t: 's(x)', c: 'accent', it: true, gras: true, dx: 6 });
      prims.push({ k: 'txt', p: W3([L, L, 0]), t: 'F', c: 'accent2', it: true, gras: true });
      f.scene(prims);
      texte(f.svg, 14, 24, 'x = a + b, a ∈ F, b ∈ F⊥ ; s(x) = a − b = 2p(x) − x', { class: 'lab-b' });
      texte(f.svg, 14, 44, '‖s(x)‖ = ‖x‖ = ' + nb(Math.hypot(0.9, P.h), 3) + ' : s est une isométrie', { class: 'lab-muted' });
      if(!Nn) texte(f.svg, 14, 64, '[x, s(x)] ⟂ F, coupé en son milieu', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §5 : isométries du plan ---------- */
  I.figure('iso-plan', {
    titre: 'Isométries du plan : rotation d\'angle θ (directe) ou réflexion d\'axe d\'angle θ/2 (indirecte)',
    vue: [560, 300], vueEtroite: [360, 470],
    reglages: [
      { id: 'th', lib: 'Angle θ', min: -180, max: 180, pas: 1, val: 70, fmt: v => nb(v, 0) + '°' },
      { id: 'c', type: 'choix', lib: 'Isométrie', options: [['rot', 'rotation Rθ'], ['ref', 'réflexion Sθ']], val: 'rot' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, t = P.th * PI / 180, c = Math.cos(t), s = Math.sin(t), rot = P.c === 'rot';
      const A = rot ? [[c, -s], [s, c]] : [[c, s], [s, -c]];
      const g = Nn ? { x: 20, y: 20, l: 330, h: 290 } : { x: 20, y: 20, l: 340, h: 260 };
      const L = 2.4, R = M.repere(f, g, { xmin: -L * g.l / g.h, xmax: L * g.l / g.h, ymin: -L, ymax: L, gx: [-2, -1, 1, 2], gy: [-2, -1, 1, 2], nomX: 'x', nomY: 'y' });
      if(!rot) M.droite(f, R, [Math.cos(t / 2), Math.sin(t / 2)], 'sk-green', 1.6, '6 4');
      el('circle', { cx: R.X(0), cy: R.Y(0), r: R.X(1) - R.X(0), class: 'sk-muted' });
      M.ligne(f, R, LETTRE, 'sk-ink', 2);
      el('polygon', M.coupe(R, { points: I.pts(LETTRE.map(p => L2.ap(A, p)).map(p => [R.X(p[0]), R.Y(p[1])])), class: 'fl-accent-soft' }));
      M.ligne(f, R, LETTRE.map(p => L2.ap(A, p)), 'sk-chap', 2.4);
      M.vecteur(f, R, [0, 0], [A[0][0], A[1][0]], 'accent2', 2.2); M.vecteur(f, R, [0, 0], [A[0][1], A[1][1]], 'accent', 2.2);
      const tx = Nn ? 14 : 380, ty = Nn ? 336 : 50, dy = 21;
      texte(f.svg, tx, ty, rot ? 'Rθ = (cos θ  −sin θ ; sin θ  cos θ)' : 'Sθ = (cos θ  sin θ ; sin θ  −cos θ)', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'det = ' + (rot ? '+1 : directe' : '−1 : indirecte'), { class: rot ? 'lab-green' : 'lab-accent' });
      texte(f.svg, tx, ty + 2 * dy, rot ? 'la lettre tourne sans se retourner' : 'axe d\'angle θ/2 (tirets verts)', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, 'images de e₁ (bleu) et e₂ (rouge) :', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'colonnes orthonormées', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §6-§7 : rotation de l'espace ---------- */
  I.figure('iso-rotation3d', {
    titre: 'Rotation d\'axe orienté par k et d\'angle θ : la composante selon k est fixe, la composante orthogonale tourne',
    vue: [560, 320], vueEtroite: [360, 420],
    troisD: { az: 25, el: 18, f: 84, D: 12, dy: 10, fEtroit: 70 },
    reglages: [
      { id: 'th', lib: 'Angle θ', min: 0, max: 360, pas: 1, val: 100, fmt: v => nb(v, 0) + '°' },
      { id: 'inc', lib: 'Inclinaison de l\'axe k', min: 0, max: 80, pas: 1, val: 20, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, t = P.th * PI / 180, i = P.inc * PI / 180, k = [Math.sin(i), 0, Math.cos(i)];
      const x = [1.1, 0.5, 0.6], xa = k.map(v => v * dot(x, k)), xp = x.map((v, j) => v - xa[j]), w = cross(k, xp);
      const rx = xa.map((v, j) => v + Math.cos(t) * xp[j] + Math.sin(t) * w[j]);
      const prims = [{ k: 'seg', a: W3(k.map(v => -1.4 * v)), b: W3(k.map(v => 1.7 * v)), c: 'green', l: 1.6, fleche: true }, { k: 'txt', p: W3(k.map(v => 1.85 * v)), t: 'k', c: 'green', gras: true, it: true }];
      const cer = [], arc = []; for(let j = 0; j <= 80; j++){ const u = TAU * j / 80, p = xa.map((v, m) => v + Math.cos(u) * xp[m] + Math.sin(u) * w[m]); cer.push(W3(p)); if(u <= t) arc.push(W3(p)); }
      prims.push({ k: 'ligne', pts: cer, c: 'muted', l: 1, tiret: true }); if(arc.length > 1) prims.push({ k: 'ligne', pts: arc, c: 'amber', l: 2.6 });
      prims.push({ k: 'seg', a: [0, 0, 0], b: W3(xa), c: 'green', l: 2.4, opac: true });
      prims.push({ k: 'seg', a: W3(xa), b: W3(x), c: 'muted', l: 1.4, opac: true }, { k: 'seg', a: W3(xa), b: W3(rx), c: 'muted', l: 1.4, opac: true });
      prims.push({ k: 'seg', a: [0, 0, 0], b: W3(x), c: 'ink', l: 2.4, fleche: true, opac: true }, { k: 'txt', p: W3(x), t: 'x', it: true, gras: true, dx: 6 });
      prims.push({ k: 'seg', a: [0, 0, 0], b: W3(rx), c: 'accent', l: 2.4, fleche: true, opac: true }, { k: 'txt', p: W3(rx), t: 'r(x)', c: 'accent', it: true, gras: true, dx: 6 });
      f.scene(prims);
      texte(f.svg, 14, 24, 'r(x) = ⟨x, k⟩k + cos θ x⊥ + sin θ k ∧ x', { class: 'lab-b' });
      texte(f.svg, 14, 44, 'trace de la matrice : 1 + 2 cos θ = ' + nb(1 + 2 * Math.cos(t), 3), { class: 'lab-muted' });
      if(!Nn) texte(f.svg, 14, 64, 'x⊥ tourne de θ (arc orange)', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const M3 = {
    rot: { m: [[2, -1, 2], [2, 2, -1], [-1, 2, 2]].map(r => r.map(v => v / 3)), nom: '(1/3)(2 −1 2 ; 2 2 −1 ; −1 2 2)' },
    perm: { m: [[0, 0, 1], [1, 0, 0], [0, 1, 0]], nom: 'permutation circulaire (0 0 1 ; 1 0 0 ; 0 1 0)' },
    refl: { m: [[0, -1, 0], [-1, 0, 0], [0, 0, 1]], nom: 'réflexion (0 −1 0 ; −1 0 0 ; 0 0 1)' },
    antirot: { m: [[0, -1, 0], [1, 0, 0], [0, 0, -1]], nom: '(0 −1 0 ; 1 0 0 ; 0 0 −1)' },
    pasortho: { m: [[1, 1, 0], [0, 1, 0], [0, 0, 1]], nom: 'cisaillement (1 1 0 ; 0 1 0 ; 0 0 1)' }
  };
  function analyse(A){
    const At = [0, 1, 2].map(i => [0, 1, 2].map(j => A[j][i])), G = [0, 1, 2].map(i => [0, 1, 2].map(j => dot(At[i], At[j])));
    const ecart = Math.max(...G.flatMap((r, i) => r.map((v, j) => Math.abs(v - (i === j ? 1 : 0))))), d = det3(A), tr = A[0][0] + A[1][1] + A[2][2];
    if(ecart > 1e-6) return { ortho: false, ecart, d, tr };
    if(d > 0){
      const c = (tr - 1) / 2; let k;
      if(c > 1 - 1e-9) return { ortho: true, ecart, d, tr, nat: 'identité', k: null, t: 0 };
      // axe : noyau de A − I (somme des produits vectoriels de lignes)
      const B = A.map((r, i) => r.map((v, j) => v - (i === j ? 1 : 0))); const cands = [cross(B[0], B[1]), cross(B[0], B[2]), cross(B[1], B[2])]; k = cands.reduce((m, v) => nrm(v) > nrm(m) ? v : m, cands[0]); const n = nrm(k); k = k.map(v => v / n);
      const xx = Math.abs(k[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], xp = cross(k, xx), s = dot(cross(xp, ap3(A, xp)), k);
      const t = Math.atan2(s / dot(xp, xp), c);
      return { ortho: true, ecart, d, tr, nat: 'rotation', k, t };
    }
    const c = (tr + 1) / 2;
    return { ortho: true, ecart, d, tr, nat: Math.abs(tr - 1) < 1e-9 ? 'réflexion (symétrie orthogonale par rapport à un plan)' : 'composée d\'une rotation et d\'une réflexion (anti-rotation)', t: Math.acos(Math.max(-1, Math.min(1, c))) };
  }
  const vue = I.vue3D({ az: 30, el: 22, f: 120, D: 10 });
  let attache = false;
  const CUBE = (() => { const s = 0.7, out = []; [-1, 1].forEach(a => [-1, 1].forEach(b => { out.push([[a * s, b * s, -s], [a * s, b * s, s]], [[a * s, -s, b * s], [a * s, s, b * s]], [[-s, a * s, b * s], [s, a * s, b * s]]); })); return out; })();

  const dessiner = M.simulateur('iso', {
    mode: 'composition',
    modes: { composition: ['al', 'be'], espace: ['ax', 'ay', 'th'], matrice: ['m3'] },
    fmt: { al: v => nb(v, 0) + '°', be: v => nb(v, 0) + '°', ax: v => nb(v, 0) + '°', ay: v => nb(v, 0) + '°', th: v => nb(v, 0) + '°' },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T;
      if(!attache && S.$('canvas')){ attache = true; vue.attacher(S.$('canvas'), () => { if(window.drawIso) window.drawIso(); }, { horizontalSeul: true }); }

      if(mode === 'composition'){
        const a = P.al * PI / 180, b = P.be * PI / 180, Sa = [[Math.cos(2 * a), Math.sin(2 * a)], [Math.sin(2 * a), -Math.cos(2 * a)]], Sb = [[Math.cos(2 * b), Math.sin(2 * b)], [Math.sin(2 * b), -Math.cos(2 * b)]], Rr = L2.mul(Sb, Sa);
        const g = { x: 40, y: 40, l: W - 60, h: H - 70 }, L = 2.4;
        const R = M.repereToile(T, g, { xmin: -L * g.l / g.h, xmax: L * g.l / g.h, ymin: -L, ymax: L, gx: [-2, -1, 1, 2], gy: [-2, -1, 1, 2], fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'x', nomY: 'y', titre: 'réflexion d\'axe Dα, puis réflexion d\'axe Dβ : la composée est la rotation d\'angle 2(β − α)' });
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        const ligne = (d, c) => M.trait(ctx, [[R.X(-9 * d[0]), R.Y(-9 * d[1])], [R.X(9 * d[0]), R.Y(9 * d[1])]], c, 1.8, [6, 4]);
        ligne([Math.cos(a), Math.sin(a)], C.accent2); ligne([Math.cos(b), Math.sin(b)], C.green);
        const trace = (pts, c, lw, fill) => { if(fill){ ctx.fillStyle = c; ctx.globalAlpha = 0.18; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(R.X(p[0]), R.Y(p[1])) : ctx.moveTo(R.X(p[0]), R.Y(p[1]))); ctx.fill(); ctx.globalAlpha = 1; } M.trait(ctx, pts.map(p => [R.X(p[0]), R.Y(p[1])]), c, lw); };
        trace(LETTRE, C.ink, 2); trace(LETTRE.map(p => L2.ap(Sa, p)), C.accent2, 1.6); trace(LETTRE.map(p => L2.ap(Rr, p)), T.chap, 2.6, true);
        ctx.restore();
        const ang = Math.atan2(Rr[1][0], Rr[0][0]) * 180 / PI;
        S.badge('Sβ ∘ Sα = R₂₍β₋α₎ : deux réflexions font une rotation (directe), d\'angle double de l\'angle entre les axes');
        S.info([['Sα (bleu, image intermédiaire)', fmat(Sa)], ['Sβ', fmat(Sb)], ['Sβ ∘ Sα (couleur)', fmat(Rr)], ['Angle de la rotation obtenue', nb(ang, 1) + '°'], ['2(β − α)', nb(((2 * (P.be - P.al) + 540) % 360) - 180, 1) + '°']]);
        return {};
      }

      if(mode === 'espace' || mode === 'matrice'){
        let A, info, badge, k = null, t = 0, cls = '';
        if(mode === 'espace'){
          const a1 = P.ax * PI / 180, a2 = P.ay * PI / 180; k = [Math.sin(a1) * Math.cos(a2), Math.sin(a1) * Math.sin(a2), Math.cos(a1)]; t = P.th * PI / 180; A = rodrigues(k, t);
          badge = 'Rotation : matrice orthogonale de déterminant 1, trace 1 + 2 cos θ, axe = Ker(A − I)';
          info = [['Axe k', '(' + k.map(v => nb(v, 3)).join(' ; ') + ')'], ['Angle θ', nb(P.th, 0) + '°'], ['Matrice (formule de Rodrigues)', fmat(A)], ['Trace et 1 + 2 cos θ', nb(A[0][0] + A[1][1] + A[2][2], 4) + ' ; ' + nb(1 + 2 * Math.cos(t), 4)], ['Déterminant', nb(det3(A), 4)]];
        } else {
          const E = M3[P.m3]; A = E.m; const r = analyse(A);
          if(!r.ortho){ badge = 'Colonnes non orthonormées : ce n\'est pas une isométrie'; cls = 'critique'; info = [['Matrice', E.nom], ['Écart maximal à AᵀA = I', nb(r.ecart, 4)], ['Déterminant', nb(r.d, 4)], ['Conclusion', 'non orthogonale'], ['', '']]; }
          else { k = r.k; t = r.t || 0; badge = r.d > 0 ? 'det = 1 : ' + r.nat + (r.k ? ' d\'angle ' + nb(t * 180 / PI, 1) + '°' : '') : 'det = −1 : ' + r.nat; info = [['Matrice', E.nom], ['AᵀA = I ?', 'oui (écart ' + nb(r.ecart, 6) + ')'], ['Déterminant et trace', nb(r.d, 3) + ' ; ' + nb(r.tr, 3)], ['Nature', r.nat], [r.k ? 'Axe et angle' : 'Angle (cos θ par la trace)', r.k ? '(' + r.k.map(v => nb(v, 3)).join(' ; ') + '), θ = ' + nb(t * 180 / PI, 1) + '°' : nb(t * 180 / PI, 1) + '°']]; }
        }
        vue.cx = W / 2; vue.cy = H / 2 + 20; vue.f = Math.min(W, H) * 0.28;
        const prims = [];
        [[1.5, 0, 0], [0, 1.5, 0], [0, 0, 1.5]].forEach((d, i) => prims.push({ k: 'seg', a: [0, 0, 0], b: W3(d), c: 'axis', l: 0.8 }, { k: 'txt', p: W3(d.map(v => v * 1.08)), t: ['x', 'y', 'z'][i], c: 'muted', it: true }));
        CUBE.forEach(([a, b]) => prims.push({ k: 'seg', a: W3(a), b: W3(b), c: 'muted', l: 1, tiret: true }, { k: 'seg', a: W3(ap3(A, a)), b: W3(ap3(A, b)), c: 'chap', l: 2 }));
        [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((e, i) => prims.push({ k: 'seg', a: [0, 0, 0], b: W3(ap3(A, e)), c: ['accent2', 'green', 'accent'][i], l: 2.6, fleche: true, opac: true }));
        if(k) prims.push({ k: 'seg', a: W3(k.map(v => -1.6 * v)), b: W3(k.map(v => 1.8 * v)), c: 'amber', l: 2.2, fleche: true }, { k: 'txt', p: W3(k.map(v => 1.95 * v)), t: 'axe', c: 'amber', gras: true });
        I.scene3D(vue, prims, T);
        M.txt(ctx, 'cube (tirets) et son image (couleur) ; images de e₁, e₂, e₃ (bleu, vert, rouge)', 16, 22, C.ink, 'left', 13, true);
        M.txt(ctx, 'glisser pour tourner la vue', 16, 42, C.muted, 'left', 13);
        S.badge(badge, cls); S.info(info);
        return {};
      }
    }
  });
  if(dessiner) window.drawIso = dessiner;
})();
