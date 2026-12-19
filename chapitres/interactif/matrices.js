/* ===== Calcul matriciel (matrices, préfixe mat) =====
   dépend : trace-maths
   Schémas interactifs du cours : §5 (mat-pivot) le pivot de Gauss pas à pas sur la matrice augmentée d'un
   système 3 × 3, qui a une solution, une infinité ou aucune ; §12 (mat-droites) un système de deux équations
   à deux inconnues vu comme deux droites du plan (sécantes, parallèles, confondues) ; §12 (mat-plans) un
   système 3 × 3 vu comme trois plans de l'espace (un point, une droite ou aucun point commun).
   Pas de simulateur. Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, MOINS = '−';
  const W3 = p => [p[0], p[2], -p[1]];
  const add = (a, b) => a.map((v, i) => v + b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), mul = (k, a) => a.map(v => k * v);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const n = Math.hypot(...a); return n < 1e-12 ? a : mul(1 / n, a); };
  const nul = v => Math.abs(v) < 1e-9;
  const fm = v => { if(Math.abs(v) < 5e-4) return '0'; const r = Math.round(v); return Math.abs(v - r) < 5e-4 ? nb(r, 0) : nb(v, Math.abs(v * 10 - Math.round(v * 10)) < 5e-3 ? 1 : 2); };
  // « 2x − y + z = 3 » à partir des coefficients (inconnues absentes omises, « 0 = c » si aucune)
  function equation(co, noms, b){
    let s = '';
    co.forEach((c, i) => {
      if(Math.abs(c) < 5e-4) return;
      const a = Math.abs(c), k = Math.abs(a - 1) < 5e-4 ? '' : fm(a);
      s += s === '' ? (c < 0 ? MOINS : '') + k + noms[i] : (c < 0 ? ' − ' : ' + ') + k + noms[i];
    });
    return (s || '0') + ' = ' + fm(b);
  }
  const XYZ = ['x', 'y', 'z'];

  /* ---------- §5 : le pivot de Gauss pas à pas ---------- */
  const TOUS = [[0, 0], [1, 1], [2, 2]];
  const SYS = {
    u: [
      { m: [[1, 1, 1, 6], [2, 2, -1, 3], [1, -1, 2, 5]], op: 'Départ : matrice augmentée (A | B)', ch: [], pv: [], t: ['Premier pivot : le coefficient 1 de x dans L₁.', 'On annule les x situés en dessous.'] },
      { m: [[1, 1, 1, 6], [0, 0, -3, -9], [1, -1, 2, 5]], op: 'L₂ ← L₂ − 2L₁', ch: [1], pv: [[0, 0]], t: ['x disparaît de L₂, et y aussi.'] },
      { m: [[1, 1, 1, 6], [0, 0, -3, -9], [0, -2, 1, -1]], op: 'L₃ ← L₃ − L₁', ch: [2], pv: [[0, 0]], t: ['Colonne de x nettoyée sous le pivot.', 'L₂ n\'a plus de y : on échange L₂ et L₃.'] },
      { m: [[1, 1, 1, 6], [0, -2, 1, -1], [0, 0, -3, -9]], op: 'L₂ ↔ L₃', ch: [1, 2], pv: TOUS, t: ['Forme échelonnée : trois pivots,', 'autant que d\'inconnues (rang 3).'] },
      { m: [[1, 1, 1, 6], [0, -2, 1, -1], [0, 0, 1, 3]], op: 'L₃ ← (−1/3) L₃', ch: [2], pv: TOUS, t: ['La dernière ligne donne z = 3.'] },
      { m: [[1, 1, 1, 6], [0, -2, 1, -1], [0, 0, 1, 3]], op: 'Remontée', ch: [], pv: TOUS, t: ['z = 3, puis −2y + 3 = −1 donc y = 2,', 'puis x = 6 − 2 − 3 = 1.', 'Solution unique : (x, y, z) = (1, 2, 3).', 'Les trois plans ont un seul point commun.'], fin: 'ok', k0: 2 }
    ],
    i: [
      { m: [[1, 1, 1, 2], [1, 2, 3, 5], [2, 3, 4, 7]], op: 'Départ : matrice augmentée (A | B)', ch: [], pv: [], t: ['Premier pivot : le coefficient 1 de x dans L₁.'] },
      { m: [[1, 1, 1, 2], [0, 1, 2, 3], [2, 3, 4, 7]], op: 'L₂ ← L₂ − L₁', ch: [1], pv: [[0, 0]], t: ['x disparaît de L₂.'] },
      { m: [[1, 1, 1, 2], [0, 1, 2, 3], [0, 1, 2, 3]], op: 'L₃ ← L₃ − 2L₁', ch: [2], pv: [[0, 0], [1, 1]], t: ['L₃ est maintenant égale à L₂ :', 'une équation de trop.'] },
      { m: [[1, 1, 1, 2], [0, 1, 2, 3], [0, 0, 0, 0]], op: 'L₃ ← L₃ − L₂', ch: [2], pv: [[0, 0], [1, 1]], t: ['Ligne 0 = 0 : toujours vraie.', 'Deux pivots pour trois inconnues : rang 2.'], zero: 'ok' },
      { m: [[1, 1, 1, 2], [0, 1, 2, 3], [0, 0, 0, 0]], op: 'z, sans pivot, est libre', ch: [], pv: [[0, 0], [1, 1]], t: ['L₂ : y = 3 − 2z.', 'L₁ : x = 2 − y − z = −1 + z.'], zero: 'ok' },
      { m: [[1, 1, 1, 2], [0, 1, 2, 3], [0, 0, 0, 0]], op: 'Ensemble des solutions', ch: [], pv: [[0, 0], [1, 1]], t: ['(x, y, z) = (−1, 3, 0) + z (1, −2, 1), z réel :', 'une droite. Les trois plans ont', 'une droite commune.'], zero: 'ok', fin: 'ok' }
    ],
    a: [
      { m: [[1, 1, 1, 2], [1, 2, 3, 5], [2, 3, 4, 8]], op: 'Départ : matrice augmentée (A | B)', ch: [], pv: [], t: ['Même matrice A que « Une infinité »,', 'seul le second membre de L₃ change.'] },
      { m: [[1, 1, 1, 2], [0, 1, 2, 3], [2, 3, 4, 8]], op: 'L₂ ← L₂ − L₁', ch: [1], pv: [[0, 0]], t: ['x disparaît de L₂.'] },
      { m: [[1, 1, 1, 2], [0, 1, 2, 3], [0, 1, 2, 4]], op: 'L₃ ← L₃ − 2L₁', ch: [2], pv: [[0, 0], [1, 1]], t: ['L₂ et L₃ : mêmes coefficients,', 'seconds membres différents.'] },
      { m: [[1, 1, 1, 2], [0, 1, 2, 3], [0, 0, 0, 1]], op: 'L₃ ← L₃ − L₂', ch: [2], pv: [[0, 0], [1, 1]], t: ['Ligne 0 = 1 : impossible.'], zero: 'non' },
      { m: [[1, 1, 1, 2], [0, 1, 2, 3], [0, 0, 0, 1]], op: 'Lecture : système incompatible', ch: [], pv: [[0, 0], [1, 1]], t: ['Aucune solution : B n\'est pas', 'combinaison linéaire des colonnes de A.'], zero: 'non' },
      { m: [[1, 1, 1, 2], [0, 1, 2, 3], [0, 0, 0, 1]], op: 'Interprétation géométrique', ch: [], pv: [[0, 0], [1, 1]], t: ['Aucun point commun aux trois plans :', 'ils se coupent deux à deux selon trois', 'droites parallèles (un « prisme »).'], zero: 'non', fin: 'non' }
    ]
  };
  function matrice(f, x0, y0, cw, rh, e){
    const { el, texte } = f, sep = 12, l = 3 * cw + sep + cw, h = 3 * rh, xb = x0 + 3 * cw + sep + cw / 2;
    XYZ.forEach((n, j) => texte(f.svg, x0 + (j + 0.5) * cw, y0 - 10, n, { 'text-anchor': 'middle', class: 'lab-muted lab-it' }));
    texte(f.svg, xb, y0 - 10, 'B', { 'text-anchor': 'middle', class: 'lab-muted' });
    e.ch.forEach(i => el('rect', { x: x0 - 6, y: y0 + i * rh + 3, width: l + 12, height: rh - 6, rx: 5, class: 'fl-amber-soft' }));
    if(e.zero) el('rect', { x: x0 - 6, y: y0 + 2 * rh + 3, width: l + 12, height: rh - 6, rx: 5, class: e.zero === 'ok' ? 'fl-green-soft' : 'fl-accent-soft' });
    el('polyline', { points: I.pts([[x0 + 6, y0 - 1], [x0 - 4, y0 - 1], [x0 - 4, y0 + h + 1], [x0 + 6, y0 + h + 1]]), class: 'sk-ink', fill: 'none' });
    el('polyline', { points: I.pts([[x0 + l - 6, y0 - 1], [x0 + l + 4, y0 - 1], [x0 + l + 4, y0 + h + 1], [x0 + l - 6, y0 + h + 1]]), class: 'sk-ink', fill: 'none' });
    el('line', { x1: x0 + 3 * cw + sep / 2, y1: y0 + 3, x2: x0 + 3 * cw + sep / 2, y2: y0 + h - 3, class: 'sk-dash' });
    e.pv.forEach(([i, j]) => el('circle', { cx: x0 + (j + 0.5) * cw, cy: y0 + (i + 0.5) * rh, r: 13, class: 'sk-chap', 'stroke-width': 1.6 }));
    e.m.forEach((r, i) => {
      texte(f.svg, x0 - 14, y0 + (i + 0.5) * rh + 5, 'L' + M.ind(i + 1), { 'text-anchor': 'end', class: e.ch.includes(i) ? 'lab-b' : 'lab-muted' });
      r.forEach((v, j) => {
        const rouge = e.zero === 'non' && i === 2 && j === 3;
        texte(f.svg, j < 3 ? x0 + (j + 0.5) * cw : xb, y0 + (i + 0.5) * rh + 5, fm(v), { 'text-anchor': 'middle', style: 'font-size:15px', class: rouge ? 'lab-b lab-accent' : (e.ch.includes(i) ? 'lab-b' : null) });
      });
    });
  }
  I.figure('mat-pivot', {
    titre: 'Le pivot de Gauss pas à pas : chaque opération sur les lignes de la matrice augmentée donne un système équivalent',
    vue: [560, 296], vueEtroite: [360, 410],
    reglages: [
      { id: 'sys', type: 'choix', lib: 'Système', options: [['u', 'Une solution'], ['i', 'Une infinité'], ['a', 'Aucune']], val: 'u' },
      { id: 'e', lib: 'Étape', min: 0, max: 5, pas: 1, val: 0, fmt: v => nb(v, 0) + ' sur 5' }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, e = SYS[P.sys][P.e];
      texte(f.svg, Nn ? 14 : 20, Nn ? 22 : 26, 'Étape ' + P.e + ' sur 5', { class: 'lab-muted' });
      texte(f.svg, Nn ? 14 : 112, Nn ? 44 : 26, e.op, { class: 'lab-b lab-chap' });
      const x0 = Nn ? 98 : 64, y0 = Nn ? 84 : 72, cw = 44, rh = 34;
      matrice(f, x0, y0, cw, rh, e);
      const ex = Nn ? 40 : 318, ey = Nn ? 222 : y0 - 10, edy = Nn ? 22 : rh;
      texte(f.svg, ex, ey, 'Système équivalent', { class: 'lab-muted' });
      e.m.forEach((r, i) => {
        const y = Nn ? ey + 24 + i * edy : y0 + (i + 0.5) * rh + 5;
        texte(f.svg, ex, y, equation(r.slice(0, 3), XYZ, r[3]), { class: e.zero === 'non' && i === 2 ? 'lab-b lab-accent' : (e.ch.includes(i) ? 'lab-b' : null) });
      });
      const tx = Nn ? 14 : 20, ty = Nn ? 326 : 208;
      e.t.forEach((s, k) => texte(f.svg, tx, ty + 21 * k, s, { class: e.fin && k >= (e.k0 || 0) ? 'lab-b ' + (e.fin === 'ok' ? 'lab-green' : 'lab-accent') : null }));
      return {};
    }
  });

  /* ---------- §12 : deux équations, deux droites ---------- */
  // portion de la droite p + s d dans le cadre [x0, x1] × [y0, y1] : [s0, s1] ou null
  function dansCadre(p, d, b){
    let s0 = -Infinity, s1 = Infinity;
    for(let k = 0; k < 2; k++){
      const lo = k ? b[2] : b[0], hi = k ? b[3] : b[1];
      if(Math.abs(d[k]) < 1e-12){ if(p[k] < lo || p[k] > hi) return null; continue; }
      let a = (lo - p[k]) / d[k], c = (hi - p[k]) / d[k];
      if(a > c) [a, c] = [c, a];
      s0 = Math.max(s0, a); s1 = Math.min(s1, c);
    }
    return s0 < s1 ? [s0, s1] : null;
  }
  I.figure('mat-droites', {
    titre: 'Deux équations à deux inconnues : deux droites du plan, sécantes, parallèles ou confondues',
    vue: [560, 300], vueEtroite: [360, 476],
    reglages: [
      { id: 'a', lib: 'Coefficient a de x dans L₂', min: -3, max: 3, pas: 0.5, val: 1, fmt: v => fm(v) },
      { id: 'b', lib: 'Coefficient b de y dans L₂', min: -3, max: 3, pas: 0.5, val: -1, fmt: v => fm(v) },
      { id: 'c', lib: 'Second membre c de L₂', min: -6, max: 6, pas: 0.5, val: 1, fmt: v => fm(v) }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, a = P.a, b = P.b, c = P.c;
      const g = Nn ? { x: 22, y: 14, l: 316, h: 250 } : { x: 20, y: 16, l: 290, h: 268 };
      const xmin = -3, xmax = 7, ry = (xmax - xmin) * g.h / g.l / 2, ymin = 1 - ry, ymax = 1 + ry;
      const R = M.repere(f, g, { xmin, xmax, ymin, ymax, gx: [-2, 2, 4, 6], gy: [-2, 2, 4], nomX: 'x', nomY: 'y' });
      const cadre = [xmin, xmax, ymin, ymax];
      const det = b - 2 * a, r2 = c - 4 * a, plat = nul(a) && nul(b);
      // D₁ : x + 2y = 4
      M.droite(f, R, [-2, 1], 'sk-accent', 2.4, null, [4, 0]);
      M.etiquette(f, R, [-2.6, 3.3], 'D₁', 'lab-b lab-accent', 2, -8);
      // D₂ : ax + by = c
      if(!plat){
        const n2 = a * a + b * b, p = [a * c / n2, b * c / n2], d = [-b, a], s = dansCadre(p, d, cadre);
        const conf = nul(det) && nul(r2);
        M.droite(f, R, d, 'sk-accent2', 2.4, conf ? '9 7' : null, p);
        if(s){
          const sl = d[0] > 0 || (nul(d[0]) && d[1] > 0) ? s[1] - 0.1 * (s[1] - s[0]) : s[0] + 0.1 * (s[1] - s[0]), q = add(p, mul(sl, d));
          M.etiquette(f, R, q, 'D₂', 'lab-b lab-accent2', 6, conf ? 18 : -8);
        }
      }
      let concl, concl2, ok;
      if(!nul(det)){
        const x = (4 * b - 2 * c) / det, y = r2 / det;
        if(x > xmin && x < xmax && y > ymin && y < ymax){
          M.point(f, R, x, y, 'fl-green', 5);
          M.etiquette(f, R, [x, y], 'S', 'lab-b lab-green', -4, -12);
        }
        concl = 'Droites sécantes : une solution'; concl2 = 'S = (' + fm(x) + ' ; ' + fm(y) + ')'; ok = true;
      } else if(plat){
        ok = nul(c);
        concl = ok ? 'L₂ : 0 = 0, toujours vraie' : 'L₂ : 0 = ' + fm(c) + ', impossible';
        concl2 = ok ? 'solutions : tous les points de D₁' : 'aucune solution';
      } else if(nul(r2)){
        concl = 'Droites confondues'; concl2 = 'une infinité de solutions : D₁'; ok = true;
      } else {
        concl = 'Droites parallèles distinctes'; concl2 = 'ligne 0 = ' + fm(r2) + ' : aucune solution'; ok = false;
      }
      const tx = Nn ? 14 : 334, ty = Nn ? 296 : 34, dy = 22;
      texte(f.svg, tx, ty, 'L₁ : x + 2y = 4', { class: 'lab-b lab-accent' });
      texte(f.svg, tx, ty + dy, 'L₂ : ' + equation([a, b], ['x', 'y'], c), { class: 'lab-b lab-accent2' });
      const op = nul(a) ? 'L₂ n\'a pas de x' : 'L₂ ← L₂ ' + (a > 0 ? '− ' : '+ ') + (Math.abs(Math.abs(a) - 1) < 1e-9 ? '' : fm(Math.abs(a))) + 'L₁';
      texte(f.svg, tx, ty + 2 * dy + 10, 'Pivot : ' + op, { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy + 10, equation([0, det], ['x', 'y'], r2), {});
      texte(f.svg, tx, ty + 4 * dy + 20, 'ad − bc du cours : 1 × b − 2 × a = ' + fm(det), { class: 'lab-muted' });
      texte(f.svg, tx, ty + 5 * dy + 30, concl, { class: 'lab-b ' + (ok ? 'lab-green' : 'lab-accent') });
      texte(f.svg, tx, ty + 6 * dy + 30, concl2, { class: ok ? 'lab-green' : 'lab-accent' });
      return {};
    }
  });

  /* ---------- §12 : trois équations, trois plans ---------- */
  // L₁ : x + y = 1 ; L₂ : y + z = 2 ; L₃ : −x + (1 + t)z = 1 + d. Le pivot L₃ ← L₃ + L₁ − L₂ donne t z = d.
  // Normales deux à deux à 60° ou 120° (plans bien distincts à l'écran), toutes orthogonales à (1, −1, 1) pour t = 0.
  const C0 = [-1, 2, 0], W = unit([1, -1, 1]), LW = 2.1, LT = 1.7;
  // morceau de plan n·q = b (q relatif à C0) : parallélogramme centré sur le projeté de C0,
  // de demi-côtés LW (le long de W quand le plan le contient) et LT
  function morceauPlan(n, b){
    const nn = unit(n), c = mul(b / dot(n, n), n);
    let e1 = cross(nn, W);
    if(Math.hypot(...e1) < 1e-6) e1 = cross(nn, [1, 0, 0]);
    e1 = unit(e1);
    const e2 = cross(nn, e1);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => add(c, add(mul(i * LT, e1), mul(j * LW, e2))));
  }
  function interPlans(n1, b1, n2, b2, L){                // segment de la droite commune à deux plans (null s'ils sont parallèles)
    const u = cross(n1, n2), q = dot(u, u);
    if(q < 1e-9) return null;
    const p = mul(1 / q, add(mul(b1, cross(n2, u)), mul(b2, cross(u, n1)))), uu = unit(u);
    return [add(p, mul(-L, uu)), add(p, mul(L, uu))];
  }
  I.figure('mat-plans', {
    titre: 'Trois équations à trois inconnues : trois plans de l\'espace, qui ont un point, une droite ou aucun point en commun',
    vue: [560, 330], vueEtroite: [360, 520],
    troisD: { az: 105, el: 25, f: 46, D: 14, fEtroit: 44 },
    reglages: [
      { id: 't', lib: 'Coefficient de z dans L₃ : 1 + t, avec t =', min: -2, max: 2, pas: 0.25, val: 1, fmt: v => fm(v) },
      { id: 'd', lib: 'Second membre de L₃ : 1 + d, avec d =', min: -2, max: 2, pas: 0.5, val: 0, fmt: v => fm(v) }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, t = P.t, d = P.d;
      if(f.v3){ f.v3.cx = Nn ? 180 : 170; f.v3.cy = Nn ? 158 : 168; }
      const N = [[1, 1, 0], [0, 1, 1], [-1, 0, 1 + t]], B0 = [1, 2, 1 + d], B = B0.map((b, i) => b - dot(N[i], C0));
      const COUL = ['accent', 'accent2', 'amber'], NOMS = ['P₁', 'P₂', 'P₃'], prims = [];
      const ecran = q => f.v3 ? f.v3.proj(W3(q)) : [0, 0];
      N.forEach((n, i) => {
        const poly = morceauPlan(n, B[i]);
        prims.push({ k: 'poly', pts: poly.map(W3), c: COUL[i], a: 0.17 });
        poly.forEach((p, k) => prims.push({ k: 'seg', a: W3(p), b: W3(poly[(k + 1) % 4]), c: COUL[i], l: 1.2 }));
        // étiquette au coin le plus à gauche (P₁), le plus à droite (P₂), le plus haut (P₃) à l'écran
        const cle = [q => -ecran(q)[0], q => ecran(q)[0], q => -ecran(q)[1]][i];
        const sm = poly.reduce((m, q) => cle(q) > cle(m) ? q : m), c = mul(0.25, poly.reduce(add));
        prims.push({ k: 'txt', p: W3(add(c, mul(0.84, sub(sm, c)))), t: NOMS[i], c: COUL[i], gras: true, dx: -8, dy: 5 });
      });
      const sol = !nul(t), compat = !sol && nul(d);
      if(sol){
        const z = d / t, X = [-1 + z, 2 - z, z], q = sub(X, C0);
        if(Math.hypot(...q) <= 2.2){
          [[0, 1], [0, 2], [1, 2]].forEach(([i, j]) => { const s = interPlans(N[i], B[i], N[j], B[j], 1.3); if(s) prims.push({ k: 'seg', a: W3(s[0]), b: W3(s[1]), c: 'ink', l: 1.1, tiret: true }); });
          prims.push({ k: 'pt', p: W3(q), c: 'ink', r: 5, opac: true }, { k: 'txt', p: W3(q), t: 'S', c: 'ink', gras: true, dx: 8, dy: -6 });
        }
      } else if(compat){
        const s = interPlans(N[0], B[0], N[1], B[1], LW + 0.3);
        if(s) prims.push({ k: 'seg', a: W3(s[0]), b: W3(s[1]), c: 'ink', l: 3.2, opac: true }, { k: 'txt', p: W3(ecran(s[0])[0] > ecran(s[1])[0] ? s[0] : s[1]), t: 'D', c: 'ink', gras: true, dx: 6, dy: -4 });
      } else {
        [[0, 1], [0, 2], [1, 2]].forEach(([i, j]) => { const s = interPlans(N[i], B[i], N[j], B[j], LW); if(s) prims.push({ k: 'seg', a: W3(s[0]), b: W3(s[1]), c: 'ink', l: 2, tiret: '6 4', opac: true }); });
      }
      f.scene(prims);
      const tx = Nn ? 14 : 344, ty = Nn ? 326 : 34, dy = 22;
      texte(f.svg, tx, ty, 'L₁ : ' + equation(N[0], XYZ, B0[0]), { class: 'lab-b lab-accent' });
      texte(f.svg, tx, ty + dy, 'L₂ : ' + equation(N[1], XYZ, B0[1]), { class: 'lab-b lab-accent2' });
      texte(f.svg, tx, ty + 2 * dy, 'L₃ : ' + equation(N[2], XYZ, B0[2]), { class: 'lab-b lab-amber' });
      texte(f.svg, tx, ty + 3 * dy + 10, 'Pivot : L₃ ← L₃ + L₁ − L₂', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy + 10, equation([0, 0, t], XYZ, d) + (sol ? '' : (compat ? ' (vraie)' : ' (impossible)')), { class: sol || compat ? null : 'lab-b lab-accent' });
      const L = sol
        ? ['Rang 3 : un seul point commun S', 'S = (' + fm(-1 + d / t) + ' ; ' + fm(2 - d / t) + ' ; ' + fm(d / t) + ')']
        : compat ? ['Rang 2, compatible : une droite D', '(−1, 2, 0) + z (1, −1, 1)'] : ['Rang 2, incompatible : aucun point', 'commun, trois droites parallèles'];
      texte(f.svg, tx, ty + 5 * dy + 20, L[0], { class: 'lab-b ' + (sol || compat ? 'lab-green' : 'lab-accent') });
      texte(f.svg, tx, ty + 6 * dy + 20, L[1], { class: sol || compat ? 'lab-green' : 'lab-accent' });
      if(sol && Math.hypot(...sub([-1 + d / t, 2 - d / t, d / t], C0)) > 2.2) texte(f.svg, tx, ty + 7 * dy + 20, '(en dehors de la partie dessinée)', { class: 'lab-muted' });
      return {};
    }
  });
})();
