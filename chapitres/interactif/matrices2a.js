/* ===== Calcul matriciel, 2ᵉ année (matrices2a, préfixe mx2) =====
   dépend : trace-maths
   Schémas interactifs du cours (§1 : coordonnées d'un vecteur dans deux bases, X = PX' ; §2 : le rang comme
   dimension de l'espace engendré par les colonnes, en trois dimensions) et simulateur « Calcul matriciel »
   (drawMx2) : un même endomorphisme dans deux bases (A' = P⁻¹AP, trace et déterminant invariants) ;
   polynôme annulateur en taille 2 et puissances par division euclidienne ; produit et déterminant par blocs.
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
  const fm = v => { if(Math.abs(v) < 5e-4) return '0'; const r = Math.round(v); return Math.abs(v - r) < 5e-4 ? nb(r, 0) : nb(v, Math.abs(v * 10 - Math.round(v * 10)) < 5e-3 ? 1 : 2); };
  const rang = cols => { const a = cols.map(c => c.slice()); let r = 0; for(let c = 0; c < 3 && r < a.length; c++){ let p = r; for(let i = r; i < a.length; i++) if(Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i; if(Math.abs(a[p][c]) < 1e-6) continue; [a[p], a[r]] = [a[r], a[p]]; for(let i = r + 1; i < a.length; i++){ const k = a[i][c] / a[r][c]; for(let j = c; j < 3; j++) a[i][j] -= k * a[r][j]; } r++; } return r; };
  // matrices 2 × 2
  const m2 = { mul: (A, B) => [[A[0][0] * B[0][0] + A[0][1] * B[1][0], A[0][0] * B[0][1] + A[0][1] * B[1][1]], [A[1][0] * B[0][0] + A[1][1] * B[1][0], A[1][0] * B[0][1] + A[1][1] * B[1][1]]], add: (A, B) => A.map((r, i) => r.map((v, j) => v + B[i][j])), k: (k, A) => A.map(r => r.map(v => k * v)), det: A => A[0][0] * A[1][1] - A[0][1] * A[1][0], tr: A => A[0][0] + A[1][1], inv: A => { const d = A[0][0] * A[1][1] - A[0][1] * A[1][0]; return [[A[1][1] / d, -A[0][1] / d], [-A[1][0] / d, A[0][0] / d]]; } };
  const I2 = [[1, 0], [0, 1]];

  /* ---------- §1 : coordonnées dans deux bases ---------- */
  I.figure('mx2-changement', {
    titre: 'Un même vecteur x, deux jeux de coordonnées : X dans la base canonique, X′ = P⁻¹X dans la base B′',
    vue: [560, 290], vueEtroite: [360, 480],
    reglages: [
      { id: 'a1', lib: 'Direction de e′₁ (angle)', min: -90, max: 180, pas: 1, val: 45, fmt: v => nb(v, 0) + '°' },
      { id: 'a2', lib: 'Direction de e′₂ (angle)', min: -180, max: 90, pas: 1, val: -45, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, r2 = Math.SQRT2;
      const e1 = [r2 * Math.cos(rad(P.a1)), r2 * Math.sin(rad(P.a1))], e2 = [r2 * Math.cos(rad(P.a2)), r2 * Math.sin(rad(P.a2))], x = [3, 1];
      const g = Nn ? { x: 20, y: 20, l: 320, h: 290 } : { x: 20, y: 20, l: 340, h: 250 };
      const L = 3.2, R = M.repere(f, g, { xmin: -L * g.l / g.h + 1, xmax: L * g.l / g.h + 1, ymin: -L, ymax: L, gx: [-2, -1, 1, 2, 3, 4].filter(v => v < L * g.l / g.h + 1), gy: [-3, -2, -1, 1, 2, 3], nomX: 'x', nomY: 'y' });
      const Pm = [[e1[0], e2[0]], [e1[1], e2[1]]], d = m2.det(Pm), tx = Nn ? 14 : 380, ty = Nn ? 336 : 46, dy = 21;
      texte(f.svg, tx, ty, 'P = (' + fm(Pm[0][0]) + '  ' + fm(Pm[0][1]) + ' ; ' + fm(Pm[1][0]) + '  ' + fm(Pm[1][1]) + ')', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'colonnes : e′₁ et e′₂', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, 'X = (3 ; 1)', { class: 'lab-b' });
      if(Math.abs(d) > 0.05){
        const Xp = [(x[0] * e2[1] - x[1] * e2[0]) / d, (e1[0] * x[1] - e1[1] * x[0]) / d];
        for(let i = -5; i <= 5; i++){ M.droite(f, R, e2, 'sk-grid', 0.8, null, mul(i, e1)); M.droite(f, R, e1, 'sk-grid', 0.8, null, mul(i, e2)); }
        const a = mul(Xp[0], e1);
        M.ligne(f, R, [[0, 0], a], 'sk-accent', 1.6, '6 4'); M.ligne(f, R, [a, x], 'sk-accent2', 1.6, '6 4');
        M.vecteur(f, R, [0, 0], e1, 'accent', 2.6); M.vecteur(f, R, [0, 0], e2, 'accent2', 2.6); M.vecteur(f, R, [0, 0], x, 'ink', 2.4);
        f.texte(f.svg, R.X(e1[0]) + 6, R.Y(e1[1]) - 6, 'e′₁', { class: 'lab-b lab-accent' }); f.texte(f.svg, R.X(e2[0]) + 6, R.Y(e2[1]) + 16, 'e′₂', { class: 'lab-b lab-accent2' });
        f.texte(f.svg, R.X(x[0]) + 6, R.Y(x[1]) - 6, 'x', { class: 'lab-it lab-b' });
        texte(f.svg, tx, ty + 3 * dy, 'X′ = P⁻¹X = (' + fm(Xp[0]) + ' ; ' + fm(Xp[1]) + ')', { class: 'lab-b lab-chap' });
        texte(f.svg, tx, ty + 4 * dy, 'x = ' + fm(Xp[0]) + ' e′₁ + ' + fm(Xp[1]) + ' e′₂ (tirets)', { class: 'lab-muted' });
      } else {
        M.vecteur(f, R, [0, 0], e1, 'accent', 2.6); M.vecteur(f, R, [0, 0], e2, 'accent2', 2.6); M.vecteur(f, R, [0, 0], x, 'ink', 2.4);
        texte(f.svg, tx, ty + 3 * dy, 'e′₁, e′₂ colinéaires : pas une base,', { class: 'lab-b lab-accent' });
        texte(f.svg, tx, ty + 4 * dy, 'P n\'est pas inversible', { class: 'lab-b lab-accent' });
      }
      return {};
    }
  });

  /* ---------- §2 : le rang, dimension de l'espace des colonnes ---------- */
  const N0 = unit([-0.3, -0.2, 1]), P0 = unit([1, 0, 0.3]), Q0 = cross(N0, P0);
  I.figure('mx2-rang', {
    titre: 'Le rang de A est la dimension de l\'espace engendré par ses colonnes C₁, C₂, C₃',
    vue: [560, 320], vueEtroite: [360, 440],
    troisD: { az: 34, el: 20, f: 80, D: 12, dy: 34, fEtroit: 66 },
    reglages: [
      { id: 'h', lib: 'Hauteur de C₃ au-dessus du plan (C₁, C₂)', min: -1, max: 1, pas: 0.05, val: 0, fmt: v => nb(v, 2) },
      { id: 'b', lib: 'Angle entre C₁ et C₂', min: 0, max: 150, pas: 5, val: 70, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P, texte } = f, b = rad(P.b);
      const C1 = mul(1.4, P0), C2 = mul(1.2, add(mul(Math.cos(b), P0), mul(Math.sin(b), Q0))), C3 = add(add(mul(0.5, C1), mul(0.7, C2)), mul(P.h, N0));
      const r = rang([C1, C2, C3]), L = 1.6, prims = [];
      if(r === 2){ prims.push({ k: 'poly', pts: [add(mul(-L, P0), mul(-L, Q0)), add(mul(L, P0), mul(-L, Q0)), add(mul(L, P0), mul(L, Q0)), add(mul(-L, P0), mul(L, Q0))].map(W3), c: 'green', a: 0.15 }); }
      else if(r === 3) prims.push({ k: 'poly', pts: [add(mul(-L, P0), mul(-L, Q0)), add(mul(L, P0), mul(-L, Q0)), add(mul(L, P0), mul(L, Q0)), add(mul(-L, P0), mul(L, Q0))].map(W3), c: 'axis', a: 0.08 });
      if(r === 1) prims.push({ k: 'seg', a: W3(mul(-1.6, P0)), b: W3(mul(1.9, P0)), c: 'green', l: 3.2, opac: true });
      if(r === 3){ const pr = add(add(mul(0.5, C1), mul(0.7, C2)), [0, 0, 0]); prims.push({ k: 'seg', a: W3(pr), b: W3(C3), c: 'muted', l: 1, tiret: true }); }
      [[C1, 'C₁', 'accent'], [C2, 'C₂', 'accent2'], [C3, 'C₃', 'chap']].forEach(([c, t, k]) => prims.push({ k: 'seg', a: [0, 0, 0], b: W3(c), c: k, l: 2.6, fleche: true, opac: true }, { k: 'txt', p: W3(c), t, c: k, gras: true, dx: 7 }));
      prims.push({ k: 'pt', p: [0, 0, 0], c: 'ink', r: 3 });
      f.scene(prims);
      const tx = 14, ty = 24, dy = 20;
      texte(f.svg, tx, ty, 'Vect(C₁, C₂, C₃) : ' + (r === 1 ? 'une droite (vert)' : r === 2 ? 'un plan (vert)' : 'tout l\'espace'), { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'rg A = ' + r + ', dim ker A = 3 − ' + r + ' = ' + (3 - r), { class: 'lab-b lab-chap' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const MAT = { sym: [[3, 1], [1, 3]], cis: [[2, 1], [0, 2]], rot: [[0, -1], [1, 0]], quel: [[1, 2], [2, -2]] };
  const MB = { A: [[1, 2], [3, 4]], B: [[0, 1], [1, 0]], C: [[2, 1], [0, 1]], D: [[2, 1], [1, 1]] };
  const NB = { A: [[1, 0], [1, 1]], B: [[2, 0], [0, 1]], C: [[0, 1], [1, 0]], D: [[1, 1], [0, 1]] };
  const det4 = m => { const a = m.map(r => r.slice()); let d = 1; for(let c = 0; c < 4; c++){ let p = c; for(let i = c; i < 4; i++) if(Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i; if(Math.abs(a[p][c]) < 1e-12) return 0; if(p !== c){ [a[p], a[c]] = [a[c], a[p]]; d = -d; } d *= a[c][c]; for(let i = c + 1; i < 4; i++){ const k = a[i][c] / a[c][c]; for(let j = c; j < 4; j++) a[i][j] -= k * a[c][j]; } } return d; };
  const assemble = (A, B, C, D) => [A[0].concat(B[0]), A[1].concat(B[1]), C[0].concat(D[0]), C[1].concat(D[1])];
  const mul4 = (X, Y) => X.map(r => Y[0].map((_, j) => r.reduce((s, v, k) => s + v * Y[k][j], 0)));
  // dessin d'une matrice : crochets, coefficients, blocs surlignés ; renvoie la largeur
  function matrice(T, Mx, x, y, cell, o){
    const { ctx, C } = T; o = o || {};
    const n = Mx.length, p = Mx[0].length, w = p * cell, h = n * 26;
    if(o.surligne) o.surligne.forEach(([i0, j0, i1, j1, c]) => { ctx.fillStyle = C[c] || c; ctx.globalAlpha = 0.18; ctx.fillRect(x + j0 * cell, y + i0 * 26, (j1 - j0) * cell, (i1 - i0) * 26); ctx.globalAlpha = 1; });
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.beginPath();
    ctx.moveTo(x + 5, y - 2); ctx.lineTo(x - 2, y - 2); ctx.lineTo(x - 2, y + h + 2); ctx.lineTo(x + 5, y + h + 2);
    ctx.moveTo(x + w - 5, y - 2); ctx.lineTo(x + w + 2, y - 2); ctx.lineTo(x + w + 2, y + h + 2); ctx.lineTo(x + w - 5, y + h + 2); ctx.stroke();
    if(o.blocs){ ctx.setLineDash([3, 3]); ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke(); ctx.setLineDash([]); }
    Mx.forEach((r, i) => r.forEach((v, j) => M.txt(ctx, fm(v), x + (j + 0.5) * cell, y + i * 26 + 18, o.couleur ? (C[o.couleur] || o.couleur) : C.ink, 'center', 14, !!o.gras)));
    return w;
  }

  const dessiner = M.simulateur('mx2', {
    mode: 'semblables',
    modes: { semblables: ['ma', 'b1', 'b2'], annulateur: ['ca', 'cb', 'cc', 'cd', 'n'], blocs: ['blk', 'z'] },
    fmt: { b1: v => nb(v, 0) + '°', b2: v => nb(v, 0) + '°', ca: v => nb(v, 1), cb: v => nb(v, 1), cc: v => nb(v, 1), cd: v => nb(v, 1), n: v => nb(v, 0), z: v => nb(v, 1) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T, large = W >= 620;

      if(mode === 'semblables'){
        const A = MAT[P.ma], e1 = [Math.cos(rad(P.b1)), Math.sin(rad(P.b1))], e2 = [Math.cos(rad(P.b2)), Math.sin(rad(P.b2))];
        const Pm = [[e1[0], e2[0]], [e1[1], e2[1]]], d = m2.det(Pm);
        const g = large ? { x: 30, y: 54, l: W * 0.55 - 40, h: H - 80 } : { x: 30, y: 54, l: W - 50, h: H * 0.5 };
        const L = 3.2, R = M.repereToile(T, g, { xmin: -L * g.l / g.h, xmax: L * g.l / g.h, ymin: -L, ymax: L, gx: [-3, -2, -1, 1, 2, 3], gy: [-3, -2, -1, 1, 2, 3], fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'x', nomY: 'y', titre: 'base B′ = (e′₁, e′₂) et images f(e′₁), f(e′₂) : les colonnes de A′ en sont les coordonnées dans B′' });
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        const Ae1 = [A[0][0] * e1[0] + A[0][1] * e1[1], A[1][0] * e1[0] + A[1][1] * e1[1]], Ae2 = [A[0][0] * e2[0] + A[0][1] * e2[1], A[1][0] * e2[0] + A[1][1] * e2[1]];
        [[Ae1, C.accent], [Ae2, C.accent2]].forEach(([v, c]) => { M.trait(ctx, [[R.X(0), R.Y(0)], [R.X(v[0]), R.Y(v[1])]], c, 1.8, [6, 4]); M.disque(ctx, R.X(v[0]), R.Y(v[1]), 4, c); });
        M.pointe(ctx, R.X(0), R.Y(0), R.X(e1[0]), R.Y(e1[1]), C.accent, 2.8); M.pointe(ctx, R.X(0), R.Y(0), R.X(e2[0]), R.Y(e2[1]), C.accent2, 2.8);
        M.txt(ctx, 'e′₁', R.X(e1[0]) + 6, R.Y(e1[1]) - 6, C.accent, 'left', 14, true); M.txt(ctx, 'e′₂', R.X(e2[0]) + 6, R.Y(e2[1]) + 16, C.accent2, 'left', 14, true);
        M.txt(ctx, 'f(e′₁)', R.X(Ae1[0]) + 6, R.Y(Ae1[1]) - 6, C.accent, 'left', 13); M.txt(ctx, 'f(e′₂)', R.X(Ae2[0]) + 6, R.Y(Ae2[1]) + 16, C.accent2, 'left', 13);
        ctx.restore();
        const x0 = large ? W * 0.58 : 40, y0 = large ? 80 : g.y + g.h + 34, cell = 50;
        if(Math.abs(d) < 0.03){ M.txt(ctx, 'e′₁ et e′₂ colinéaires : P n\'est pas inversible', x0, y0, C.accent, 'left', 14, true); S.badge('B′ n\'est pas une base', 'critique'); S.info([['P', 'non inversible'], ['tr A', fm(m2.tr(A))], ['det A', fm(m2.det(A))], ['tr A′', '—'], ['det A′', '—']]); return {}; }
        const Ap = m2.mul(m2.inv(Pm), m2.mul(A, Pm));
        const lig = (lbl, Mx, y, c) => { M.txt(ctx, lbl, x0, y + 30, C.ink, 'left', 14, true); return matrice(T, Mx, x0 + 92, y + 10, cell, { couleur: c }); };
        if(large){ lig('A =', A, y0); lig('P =', Pm, y0 + 76); lig('A′ = P⁻¹AP =', Ap, y0 + 152, 'chap'); }
        else { M.txt(ctx, 'A = (' + A.map(r => r.map(fm).join('  ')).join(' ; ') + ')', x0 - 10, y0, C.ink, 'left', 14, true); M.txt(ctx, 'A′ = P⁻¹AP = (' + Ap.map(r => r.map(fm).join('  ')).join(' ; ') + ')', x0 - 10, y0 + 24, C.chap, 'left', 14, true); }
        const diag = Math.abs(Ap[0][1]) < 0.02 && Math.abs(Ap[1][0]) < 0.02;
        S.badge(diag ? 'B′ formée de vecteurs propres : A′ est diagonale' : 'A′ change avec la base, mais pas sa trace ni son déterminant', diag ? '' : '');
        S.info([['P (colonnes e′₁, e′₂)', '(' + Pm.map(r => r.map(v => nb(v, 2)).join('  ')).join(' ; ') + ')'], ['tr A', fm(m2.tr(A))], ['tr A′', nb(m2.tr(Ap), 3)], ['det A', fm(m2.det(A))], ['det A′', nb(m2.det(Ap), 3)]]);
        return {};
      }

      if(mode === 'annulateur'){
        const A = [[P.ca, P.cb], [P.cc, P.cd]], t = m2.tr(A), dd = m2.det(A), A2 = m2.mul(A, A), tA = m2.k(t, A), dI = m2.k(dd, I2), Z = m2.add(m2.add(A2, m2.k(-1, tA)), dI);
        let al = 0, be = 1; const n = Math.round(P.n); for(let k = 0; k < n; k++){ const a2 = t * al + be, b2 = -dd * al; al = a2; be = b2; }
        const An = m2.add(m2.k(al, A), m2.k(be, I2));
        const items = [['A', A, 'ink'], ['A²', A2, 'ink'], ['tr(A)·A', tA, 'ink'], ['det(A)·I₂', dI, 'ink'], ['A² − tr(A)·A + det(A)·I₂', Z.map(r => r.map(v => Math.abs(v) < 1e-9 ? 0 : v)), 'green'], ['Aⁿ = αₙA + βₙI₂ (n = ' + n + ')', An, 'chap']];
        if(Math.abs(dd) > 1e-9) items.push(['A⁻¹ = (tr(A)·I₂ − A) / det A', m2.k(1 / dd, m2.add(m2.k(t, I2), m2.k(-1, A))), 'accent2']);
        M.txt(ctx, 'En taille 2 : A² − tr(A)·A + det(A)·I₂ = 0', 16, 24, C.ink, 'left', 14, true);
        if(large){ const cw = (W - 32) / 2, hh = 68, cell = 54; items.forEach(([lbl, Mx, c], k) => { const cx = 16 + (k % 2) * cw, cy = 44 + Math.floor(k / 2) * hh; M.txt(ctx, lbl, cx, cy + 34, C[c], 'left', 13, true); matrice(T, Mx, cx + Math.min(cw - 2 * cell - 18, 230), cy + 14, cell, { couleur: c }); }); }
        else items.forEach(([lbl, Mx, c], k) => { M.txt(ctx, lbl + ' :', 16, 62 + k * 46, C[c], 'left', 13, true); M.txt(ctx, '(' + Mx.map(r => r.map(fm).join('   ')).join(' ; ') + ')', 30, 82 + k * 46, C[c], 'left', 14); });
        S.badge('Xⁿ = Q(X)(X² − tr(A)X + det A) + αₙX + βₙ, donc Aⁿ = αₙA + βₙI₂');
        S.info([['tr A', fm(t)], ['det A', fm(dd)], ['n', String(n)], ['αₙ', fm(al)], ['βₙ', fm(be)]]);
        return {};
      }

      if(mode === 'blocs'){
        const z = P.z, Cz = m2.k(z, MB.C), Mm = assemble(MB.A, MB.B, Cz, MB.D), Nm = assemble(NB.A, NB.B, NB.C, NB.D), MN = mul4(Mm, Nm);
        const bi = +P.blk[0] - 1, bj = +P.blk[1] - 1, cell = large ? 40 : Math.min(32, (W - 70) / 8.6);
        const hlM = [[2 * bi, 0, 2 * bi + 2, 4, 'accent']], hlN = [[0, 2 * bj, 4, 2 * bj + 2, 'accent2']], hlP = [[2 * bi, 2 * bj, 2 * bi + 2, 2 * bj + 2, 'chap']];
        const y1 = 46, wM = 4 * cell, xM = large ? 30 : 16, xN = xM + wM + 36, xP = large ? xN + wM + 46 : W / 2 - wM / 2, yP = large ? y1 : y1 + 4 * 26 + 40;
        M.txt(ctx, 'M', xM + wM / 2, y1 - 12, C.ink, 'center', 14, true); matrice(T, Mm, xM, y1, cell, { blocs: true, surligne: hlM });
        M.txt(ctx, '×', xM + wM + 18, y1 + 56, C.ink, 'center', 18, true);
        M.txt(ctx, 'N', xN + wM / 2, y1 - 12, C.ink, 'center', 14, true); matrice(T, Nm, xN, y1, cell, { blocs: true, surligne: hlN });
        if(large) M.txt(ctx, '=', xN + wM + 23, y1 + 56, C.ink, 'center', 18, true);
        M.txt(ctx, 'MN', xP + wM / 2, yP - 12, C.ink, 'center', 14, true); matrice(T, MN, xP, yP, cell, { blocs: true, surligne: hlP });
        const nomsM = [['A', 'B'], ['C', 'D']], nomsN = [['A′', 'B′'], ['C′', 'D′']], blM = [[MB.A, MB.B], [Cz, MB.D]], blN = [[NB.A, NB.B], [NB.C, NB.D]];
        const t1 = m2.mul(blM[bi][0], blN[0][bj]), t2 = m2.mul(blM[bi][1], blN[1][bj]), y2 = yP + 4 * 26 + 30;
        const formule = nomsM[bi][0] + nomsN[0][bj] + ' + ' + nomsM[bi][1] + nomsN[1][bj];
        M.txt(ctx, 'bloc (' + (bi + 1) + ', ' + (bj + 1) + ') de MN = ' + formule, 16, y2, C.chap, 'left', 14, true);
        const c2 = large ? 40 : 34; let x = 16;
        x += matrice(T, t1, x + 4, y2 + 12, c2) + 24; M.txt(ctx, '+', x - 10, y2 + 42, C.ink, 'center', 16, true);
        x += matrice(T, t2, x + 4, y2 + 12, c2) + 24; M.txt(ctx, '=', x - 10, y2 + 42, C.ink, 'center', 16, true);
        matrice(T, m2.add(t1, t2), x + 4, y2 + 12, c2, { couleur: 'chap', gras: true });
        const dM = det4(Mm), dA = m2.det(MB.A), dD = m2.det(MB.D);
        S.badge(Math.abs(z) < 1e-9 ? 'C = 0 : M est triangulaire par blocs, det M = det A × det D' : 'C ≠ 0 : det M n\'est plus, en général, det A × det D', Math.abs(z) < 1e-9 ? '' : 'critique');
        S.info([['det A', fm(dA)], ['det D', fm(dD)], ['det A × det D', fm(dA * dD)], ['det M', fm(dM)], ['Bloc calculé', formule]]);
        return {};
      }
    }
  });
  if(dessiner) window.drawMx2 = dessiner;
})();
