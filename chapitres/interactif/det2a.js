/* ===== Déterminants, 2ᵉ année (det2a, préfixe dt2) =====
   dépend : trace-maths
   Schémas interactifs du cours (§1 : aire orientée [u, v] du parallélogramme, invariante quand on ajoute à v
   un multiple de u, et dont le signe dit le sens de rotation ; §8 : image du carré unité par un endomorphisme,
   d'aire |det f|, retournée si det f < 0) et simulateur « Déterminants » (drawDt2) : aire orientée de deux
   vecteurs du plan ; volume orienté de trois vecteurs de l'espace (vue 3D) ; calcul par le pivot de Gauss
   pas à pas, avec l'effet de chaque opération sur le déterminant. Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, L2 = M.L2, nb = I.nb, PI = Math.PI;
  const fm = v => nb(v, v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2);
  const W3 = p => [p[0], p[2], -p[1]];
  const det3 = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const repere2 = (f, g, x0, x1, y0, y1) => M.repere(f, g, Object.assign((() => { const k = Math.min(g.l / (x1 - x0), g.h / (y1 - y0)), mx = (x0 + x1) / 2, my = (y0 + y1) / 2; return { xmin: mx - g.l / 2 / k, xmax: mx + g.l / 2 / k, ymin: my - g.h / 2 / k, ymax: my + g.h / 2 / k }; })(), { gx: [-2, -1, 1, 2, 3, 4], gy: [-2, -1, 1, 2, 3], nomX: 'x', nomY: 'y' }));

  /* ---------- §1 : aire orientée ---------- */
  I.figure('dt2-aire', {
    titre: 'Aire orientée [u, v] : inchangée si l\'on ajoute à v un multiple de u ; son signe donne le sens de u vers v',
    vue: [560, 290], vueEtroite: [360, 450],
    reglages: [
      { id: 'lam', lib: 'On remplace v par v + λu : λ', min: -1.2, max: 1.2, pas: 0.05, val: 0.5, fmt: v => nb(v, 2) },
      { id: 'phi', lib: 'Rotation de v = (1, 2)', min: -180, max: 180, pas: 1, val: 0, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, u = [3, 1], ph = P.phi * PI / 180, v0 = [Math.cos(ph) - 2 * Math.sin(ph), Math.sin(ph) + 2 * Math.cos(ph)], v = [v0[0] + P.lam * u[0], v0[1] + P.lam * u[1]];
      const g = Nn ? { x: 20, y: 20, l: 330, h: 260 } : { x: 20, y: 20, l: 340, h: 250 };
      const R = repere2(f, g, -3, 6, -2.4, 3.6);
      const D0 = u[0] * v0[1] - u[1] * v0[0], D = u[0] * v[1] - u[1] * v[0];
      const para = (a, b, cls, w, ti) => M.ligne(f, R, [[0, 0], a, [a[0] + b[0], a[1] + b[1]], b, [0, 0]], cls, w, ti);
      el('polygon', M.coupe(R, { points: I.pts([[0, 0], u, [u[0] + v[0], u[1] + v[1]], v].map(p => [R.X(p[0]), R.Y(p[1])])), class: D >= 0 ? 'fl-green-soft' : 'fl-accent-soft' }));
      para(u, v0, 'sk-muted', 1, '4 3'); para(u, v, D >= 0 ? 'sk-green' : 'sk-accent', 1.6);
      M.droite(f, R, u, 'sk-muted', 0.8, '2 4', v0);
      M.vecteur(f, R, [0, 0], u, 'accent2', 2.4); M.vecteur(f, R, [0, 0], v, 'chap', 2.4);
      f.texte(f.svg, R.X(u[0]) + 6, R.Y(u[1]) + 14, 'u', { class: 'lab-it lab-b lab-accent2' }); f.texte(f.svg, R.X(v[0]) - 6, R.Y(v[1]) - 6, 'v + λu', { class: 'lab-it lab-b lab-chap', 'text-anchor': 'end' });
      const tx = Nn ? 14 : 380, ty = Nn ? 316 : 50, dy = 21;
      texte(f.svg, tx, ty, 'u = (3, 1)', { class: 'lab-accent2' });
      texte(f.svg, tx, ty + dy, '[u, v] = ' + nb(D0, 2) + ' (tirets)', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, '[u, v + λu] = ' + nb(D, 2), { class: 'lab-b ' + (D >= 0 ? 'lab-green' : 'lab-accent') });
      texte(f.svg, tx, ty + 3 * dy, D >= 0 ? 'positive : sens direct de u à v' : 'négative : sens indirect', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'même base, même hauteur', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §8 : image du carré unité ---------- */
  I.figure('dt2-image', {
    titre: 'Image du carré unité par f : un parallélogramme d\'aire |det f|, retourné si det f < 0',
    vue: [560, 290], vueEtroite: [360, 450],
    reglages: [
      { id: 'a', lib: 'Coefficient a₁₁', min: -2, max: 3, pas: 0.05, val: 2, fmt: v => nb(v, 2) },
      { id: 'b', lib: 'Coefficient a₁₂', min: -2, max: 3, pas: 0.05, val: 1, fmt: v => nb(v, 2) },
      { id: 'c', lib: 'Coefficient a₂₁', min: -2, max: 3, pas: 0.05, val: 1, fmt: v => nb(v, 2) },
      { id: 'd', lib: 'Coefficient a₂₂', min: -2, max: 3, pas: 0.05, val: 2, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, A = [[P.a, P.b], [P.c, P.d]], D = L2.det(A);
      const g = Nn ? { x: 20, y: 20, l: 330, h: 260 } : { x: 20, y: 20, l: 340, h: 250 };
      const R = repere2(f, g, -3.5, 5.5, -3, 5);
      const car = [[0, 0], [1, 0], [1, 1], [0, 1]], img = car.map(p => L2.ap(A, p));
      el('polygon', M.coupe(R, { points: I.pts(img.map(p => [R.X(p[0]), R.Y(p[1])])), class: D >= 0 ? 'fl-green-soft' : 'fl-accent-soft' }));
      M.ligne(f, R, car.concat([[0, 0]]), 'sk-ink', 1.6); M.ligne(f, R, img.concat([img[0]]), D >= 0 ? 'sk-green' : 'sk-accent', 2.2);
      M.vecteur(f, R, [0, 0], img[1], 'accent2', 2.4); M.vecteur(f, R, [0, 0], img[3], 'chap', 2.4);
      f.texte(f.svg, R.X(img[1][0]) + 6, R.Y(img[1][1]) + 14, 'f(e₁)', { class: 'lab-it lab-b lab-accent2' }); f.texte(f.svg, R.X(img[3][0]) - 6, R.Y(img[3][1]) - 6, 'f(e₂)', { class: 'lab-it lab-b lab-chap', 'text-anchor': 'end' });
      const tx = Nn ? 14 : 380, ty = Nn ? 316 : 50, dy = 21;
      texte(f.svg, tx, ty, 'det f = a₁₁a₂₂ − a₁₂a₂₁', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, '= ' + nb(D, 3), { class: 'lab-b ' + (D >= 0 ? 'lab-green' : 'lab-accent') });
      texte(f.svg, tx, ty + 2 * dy, 'aire de l\'image : ' + nb(Math.abs(D), 3), { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, Math.abs(D) < 1e-9 ? 'det = 0 : le carré s\'aplatit' : D > 0 ? 'det > 0 : orientation conservée' : 'det < 0 : orientation renversée', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'f inversible ⟺ det f ≠ 0', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const GAUSS = {
    g1: { m: [[2, 1, 3], [4, 1, 7], [-2, 5, 1]], nom: '(2 1 3 ; 4 1 7 ; −2 5 1)' },
    g2: { m: [[0, 2, 1], [1, 3, 2], [2, 1, 4]], nom: '(0 2 1 ; 1 3 2 ; 2 1 4) : échange nécessaire' },
    g3: { m: [[1, 2, 3], [4, 5, 6], [7, 8, 9]], nom: '(1 2 3 ; 4 5 6 ; 7 8 9) : non inversible' },
    vdm: { m: [[1, 1, 1], [1, 2, 4], [1, 3, 9]], nom: 'Vandermonde de 1, 2, 3' }
  };
  // étapes du pivot de Gauss : [matrice, texte, facteur cumulé (signe des échanges)]
  function etapes(m0){
    const m = m0.map(r => r.slice()), out = [{ m: m.map(r => r.slice()), t: 'matrice de départ', s: 1 }]; let s = 1;
    for(let c = 0; c < 3; c++){
      let p = c; while(p < 3 && Math.abs(m[p][c]) < 1e-12) p++;
      if(p === 3){ out.push({ m: m.map(r => r.slice()), t: 'colonne ' + (c + 1) + ' sans pivot : déterminant nul', s, nul: true }); return out; }
      if(p !== c){ [m[p], m[c]] = [m[c], m[p]]; s = -s; out.push({ m: m.map(r => r.slice()), t: 'échange L' + (c + 1) + ' ↔ L' + (p + 1) + ' : le déterminant change de signe', s }); }
      for(let i = c + 1; i < 3; i++){ const k = m[i][c] / m[c][c]; if(Math.abs(k) < 1e-12) continue; for(let j = 0; j < 3; j++) m[i][j] -= k * m[c][j]; out.push({ m: m.map(r => r.slice()), t: 'L' + (i + 1) + ' ← L' + (i + 1) + ' − (' + nb(k, 3) + ') L' + (c + 1) + ' : déterminant inchangé', s }); }
    }
    out.push({ m: m.map(r => r.slice()), t: 'triangulaire : déterminant = ' + (s < 0 ? '− ' : '') + 'produit des pivots', s, fin: true });
    return out;
  }
  const vue = I.vue3D({ az: 30, el: 22, f: 110, D: 10 });
  let attache = false;

  const dessiner = M.simulateur('dt2', {
    mode: 'aire',
    modes: { aire: ['ux', 'uy', 'vx', 'vy'], volume: ['wh', 'wt'], gauss: ['gm', 'et'] },
    fmt: { ux: v => nb(v, 1), uy: v => nb(v, 1), vx: v => nb(v, 1), vy: v => nb(v, 1), wh: v => nb(v, 2), wt: v => nb(v, 0) + '°', et: v => nb(v, 0) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T;
      if(!attache && S.$('canvas')){ attache = true; vue.attacher(S.$('canvas'), () => { if(window.drawDt2) window.drawDt2(); }, { horizontalSeul: true }); }

      if(mode === 'aire'){
        const u = [P.ux, P.uy], v = [P.vx, P.vy], D = u[0] * v[1] - u[1] * v[0];
        const g = { x: 40, y: 40, l: W - 60, h: H - 70 }, L = 4.5;
        const R = M.repereToile(T, g, { xmin: -L * g.l / g.h, xmax: L * g.l / g.h, ymin: -L, ymax: L, gx: [-4, -2, 2, 4], gy: [-4, -2, 2, 4], fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'x', nomY: 'y', titre: 'parallélogramme construit sur u (bleu) et v (rouge) ; triangle (O, u, v) d\'aire |[u, v]|/2' });
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        const pts = [[0, 0], u, [u[0] + v[0], u[1] + v[1]], v];
        ctx.fillStyle = D >= 0 ? C.green : C.accent; ctx.globalAlpha = 0.16; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(R.X(p[0]), R.Y(p[1])) : ctx.moveTo(R.X(p[0]), R.Y(p[1]))); ctx.fill();
        ctx.globalAlpha = 0.25; ctx.beginPath(); [[0, 0], u, v].forEach((p, i) => i ? ctx.lineTo(R.X(p[0]), R.Y(p[1])) : ctx.moveTo(R.X(p[0]), R.Y(p[1]))); ctx.fill(); ctx.globalAlpha = 1;
        M.trait(ctx, pts.concat([[0, 0]]).map(p => [R.X(p[0]), R.Y(p[1])]), D >= 0 ? C.green : C.accent, 1.6);
        M.pointe(ctx, R.X(0), R.Y(0), R.X(u[0]), R.Y(u[1]), C.accent2, 2.6); M.pointe(ctx, R.X(0), R.Y(0), R.X(v[0]), R.Y(v[1]), C.accent, 2.6);
        // arc orienté de u vers v
        const au = Math.atan2(u[1], u[0]); let av = Math.atan2(v[1], v[0]), d = av - au; while(d > PI) d -= 2 * PI; while(d < -PI) d += 2 * PI;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(R.X(0), R.Y(0), 30, -au, -(au + d), d > 0); ctx.stroke();
        ctx.restore();
        S.badge(Math.abs(D) < 1e-9 ? '[u, v] = 0 : u et v colinéaires, parallélogramme aplati' : D > 0 ? '[u, v] > 0 : on tourne de u vers v dans le sens direct' : '[u, v] < 0 : sens indirect');
        S.info([['u', '(' + nb(u[0], 1) + ' ; ' + nb(u[1], 1) + ')'], ['v', '(' + nb(v[0], 1) + ' ; ' + nb(v[1], 1) + ')'], ['[u, v] = u₁v₂ − u₂v₁', nb(D, 3)], ['Aire du parallélogramme', nb(Math.abs(D), 3)], ['Aire du triangle (O, u, v)', nb(Math.abs(D) / 2, 3)]]);
        return {};
      }

      if(mode === 'volume'){
        const u = [1.4, 0.2, 0], v = [0.4, 1.2, 0], t = P.wt * PI / 180, w = [0.6 * Math.cos(t), 0.6 * Math.sin(t), P.wh];
        const D = det3([u, v, w]);
        vue.cx = W / 2; vue.cy = H / 2 + 40; vue.f = Math.min(W, H) * 0.3;
        const S3 = (a, b, c) => [a[0] + b[0] + c[0], a[1] + b[1] + c[1], a[2] + b[2] + c[2]], O = [0, 0, 0];
        const som = [O, u, v, w, S3(u, v, O), S3(u, w, O), S3(v, w, O), S3(u, v, w)];
        const ar = [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 4], [2, 6], [3, 5], [3, 6], [4, 7], [5, 7], [6, 7]];
        const prims = [{ k: 'poly', pts: [O, u, S3(u, v, O), v].map(W3), c: 'accent2', a: 0.15 }];
        ar.forEach(([a, b]) => prims.push({ k: 'seg', a: W3(som[a]), b: W3(som[b]), c: D >= 0 ? 'green' : 'accent', l: 1.4 }));
        [[u, 'u', 'accent2'], [v, 'v', 'accent'], [w, 'w', 'chap']].forEach(([p, n, c]) => prims.push({ k: 'seg', a: [0, 0, 0], b: W3(p), c, l: 2.8, fleche: true, opac: true }, { k: 'txt', p: W3(p), t: n, c, gras: true, it: true, dx: 6, taille: 16 }));
        I.scene3D(vue, prims, T);
        M.txt(ctx, 'parallélépipède construit sur u, v, w : volume orienté det(u, v, w)', 16, 22, C.ink, 'left', 13, true);
        M.txt(ctx, 'base (u, v) dans le plan z = 0 ; glisser pour tourner', 16, 42, C.muted, 'left', 13);
        S.badge(Math.abs(D) < 1e-6 ? 'det = 0 : u, v, w coplanaires, famille liée' : D > 0 ? 'det > 0 : base directe' : 'det < 0 : base indirecte (w passe sous le plan de u et v)', Math.abs(D) < 1e-6 ? 'critique' : '');
        S.info([['u, v (fixes)', '(1,4 ; 0,2 ; 0) et (0,4 ; 1,2 ; 0)'], ['w', '(' + w.map(x => nb(x, 2)).join(' ; ') + ')'], ['det(u, v, w)', nb(D, 4)], ['Aire de la base × hauteur', nb((u[0] * v[1] - u[1] * v[0]), 3) + ' × ' + nb(w[2], 2)], ['Volume', nb(Math.abs(D), 4)]]);
        return {};
      }

      if(mode === 'gauss'){
        const G = GAUSS[P.gm], E = etapes(G.m), k = Math.min(P.et, E.length - 1), e = E[k];
        const ec = S.$('et'); if(ec && +ec.max !== E.length - 1){ ec.max = E.length - 1; }
        const cell = Math.min(70, (W - 80) / 6), x0 = W / 2 - 1.5 * cell, y0 = 90;
        M.txt(ctx, 'étape ' + k + ' sur ' + (E.length - 1) + ' : ' + e.t, 20, 30, C.ink, 'left', 14, true);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 - 10, y0 - 10); ctx.lineTo(x0 - 10, y0 + 3 * cell + 10); ctx.moveTo(x0 + 3 * cell + 10, y0 - 10); ctx.lineTo(x0 + 3 * cell + 10, y0 + 3 * cell + 10); ctx.stroke();
        e.m.forEach((r, i) => r.forEach((v, j) => { const piv = i === j && e.fin; if(piv){ ctx.fillStyle = C.green; ctx.globalAlpha = 0.18; ctx.fillRect(x0 + j * cell + 4, y0 + i * cell + 4, cell - 8, cell - 8); ctx.globalAlpha = 1; } M.txt(ctx, nb(Math.abs(v) < 1e-12 ? 0 : v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 3), x0 + (j + 0.5) * cell, y0 + (i + 0.5) * cell, j < i && Math.abs(v) < 1e-12 ? C.muted : C.ink, 'center', 18, piv); }));
        const prod = e.m[0][0] * e.m[1][1] * e.m[2][2] * e.s, d0 = det3(G.m);
        M.txt(ctx, 'det de départ (règle de Sarrus) : ' + nb(d0, 4), 20, y0 + 3 * cell + 50, C.muted, 'left', 14);
        if(e.fin) M.txt(ctx, 'produit des pivots ' + (e.s < 0 ? '× (−1) ' : '') + '= ' + nb(prod, 4), 20, y0 + 3 * cell + 76, C.green, 'left', 15, true);
        S.badge(e.nul ? 'Un pivot nul sans échange possible : det = 0, matrice non inversible' : 'Lᵢ ← Lᵢ + λLⱼ ne change pas le déterminant ; un échange de lignes le change de signe', e.nul ? 'critique' : '');
        S.info([['Matrice', G.nom], ['Étape', k + ' / ' + (E.length - 1)], ['Opération', e.t], ['Signe accumulé (échanges)', e.s > 0 ? '+1' : '−1'], ['Déterminant', nb(d0, 4)]]);
        return {};
      }
    }
  });
  if(dessiner) window.drawDt2 = dessiner;
})();
