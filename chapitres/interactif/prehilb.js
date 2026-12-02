/* ===== Espaces préhilbertiens, 2ᵉ année (prehilb, préfixe phb) =====
   dépend : trace-maths
   Schémas interactifs du cours (§5 : deuxième étape de Gram-Schmidt ; §7 : projection orthogonale sur un plan
   de l'espace et Pythagore ; §8 : meilleure approximation affine de t² pour ∫₀¹ fg, minimum 1/180 ; droite des
   moindres carrés des quatre points du cours, minimum 0,7) et simulateur « Projections orthogonales »
   (drawPhb) : Gram-Schmidt dans l'espace (vue 3D) ; meilleure approximation d'une fonction par des polynômes
   de degré ≤ n sur [−1, 1] (polynômes de Legendre) ; droite de régression et équations normales.
   Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, PI = Math.PI, TAU = M.TAU, simp = M.simpson;
  const fm = v => nb(v, v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2);
  const W3 = p => [p[0], p[2], -p[1]];
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), nrm = a => Math.sqrt(dot(a, a));
  const comb = (a, b, k) => a.map((v, i) => v + k * b[i]);
  const angleDroit = (f, R, p, u, v, e) => { const a = comb(p, u, e), b = comb(a, v, e), c = comb(p, v, e); f.el('polyline', { points: I.pts([a, b, c].map(q => [R.X(q[0]), R.Y(q[1])])), class: 'sk-ink', fill: 'none', 'stroke-width': 1 }); };

  /* ---------- §5 : Gram-Schmidt ---------- */
  I.figure('phb-gram', {
    titre: 'Gram-Schmidt : on retire à e₂ sa composante selon ε₁, puis on norme le reste',
    vue: [560, 290], vueEtroite: [360, 460],
    reglages: [
      { id: 'phi', lib: 'Direction de e₂ (angle)', min: 20, max: 160, pas: 1, val: 55, fmt: v => nb(v, 0) + '°' },
      { id: 'r', lib: 'Norme de e₂', min: 0.8, max: 2.6, pas: 0.05, val: 2, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, e1 = [2.2, 0.5], ph = P.phi * PI / 180, e2 = [P.r * Math.cos(ph), P.r * Math.sin(ph)];
      const g = Nn ? { x: 20, y: 20, l: 330, h: 270 } : { x: 20, y: 20, l: 330, h: 250 };
      const L = 2.6, R = M.repere(f, g, { xmin: -L * g.l / g.h * 0.6, xmax: L * g.l / g.h * 1.4, ymin: -0.6, ymax: 2.9, gx: [-1, 1, 2, 3], gy: [1, 2], nomX: 'x', nomY: 'y' });
      const n1 = nrm(e1), eps1 = e1.map(v => v / n1), k = dot(e2, eps1), pr = eps1.map(v => k * v), v2 = comb(e2, pr, -1), eps2 = v2.map(v => v / nrm(v2));
      M.droite(f, R, eps1, 'sk-muted', 1, '4 4');
      f.el('line', M.coupe(R, { x1: R.X(e2[0]), y1: R.Y(e2[1]), x2: R.X(pr[0]), y2: R.Y(pr[1]), class: 'sk-dash' }));
      angleDroit(f, R, pr, eps1, eps2, 0.15);
      M.vecteur(f, R, [0, 0], e1, 'ink', 2); M.vecteur(f, R, [0, 0], e2, 'ink', 2);
      M.vecteur(f, R, [0, 0], pr, 'amber', 2); M.vecteur(f, R, [0, 0], v2, 'green', 2.2);
      M.vecteur(f, R, [0, 0], eps1, 'accent2', 2.6); M.vecteur(f, R, [0, 0], eps2, 'accent', 2.6);
      const lab = (p, t, c, dx, dy) => f.texte(f.svg, R.X(p[0]) + dx, R.Y(p[1]) + dy, t, { class: 'lab-it lab-b ' + c });
      lab(e1, 'e₁', '', 6, 14); lab(e2, 'e₂', '', 6, -6); lab(eps1, 'ε₁', 'lab-accent2', -4, 18); lab(eps2, 'ε₂', 'lab-accent', -18, -4); lab(v2, 'v₂', 'lab-green', -22, 0);
      const tx = Nn ? 14 : 370, ty = Nn ? 320 : 50, dy = 21;
      texte(f.svg, tx, ty, 'ε₁ = e₁ / ‖e₁‖ (bleu)', { class: 'lab-accent2' });
      texte(f.svg, tx, ty + dy, 'v₂ = e₂ − ⟨e₂, ε₁⟩ ε₁ (vert)', { class: 'lab-green' });
      texte(f.svg, tx, ty + 2 * dy, '⟨e₂, ε₁⟩ = ' + nb(k, 3) + ' (orange)', { class: 'lab-amber' });
      texte(f.svg, tx, ty + 3 * dy, 'ε₂ = v₂ / ‖v₂‖ (rouge)', { class: 'lab-accent' });
      texte(f.svg, tx, ty + 4 * dy, '⟨ε₁, ε₂⟩ = ' + nb(Math.abs(dot(eps1, eps2)) < 1e-12 ? 0 : dot(eps1, eps2), 3), { class: 'lab-b' });
      return {};
    }
  });

  /* ---------- §7 : projection orthogonale sur un plan ---------- */
  I.figure('phb-projection', {
    titre: 'Projection orthogonale sur un plan F : le projeté est le point de F le plus proche de x',
    vue: [560, 320], vueEtroite: [360, 420],
    troisD: { az: 28, el: 22, f: 84, D: 12, dy: 30, fEtroit: 70 },
    reglages: [
      { id: 'ty', lib: 'Point y du plan F (angle autour de p(x))', min: 0, max: 360, pas: 2, val: 210, fmt: v => nb(v, 0) + '°' },
      { id: 'hx', lib: 'Hauteur de x au-dessus de F', min: 0.2, max: 1.8, pas: 0.05, val: 1.2, fmt: v => nb(v, 2) },
      { id: 'dy', lib: 'Distance de y à p(x)', min: 0, max: 1.4, pas: 0.05, val: 0.9, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, px = [0.5, 0.3, 0], x = [0.5, 0.3, P.hx], a = P.ty * PI / 180, y = [px[0] + P.dy * Math.cos(a), px[1] + P.dy * Math.sin(a), 0];
      const L = 1.7, prims = [{ k: 'poly', pts: [[-L, -L, 0], [L, -L, 0], [L, L, 0], [-L, L, 0]].map(W3), c: 'accent2', a: 0.14 }];
      for(let k = -2; k <= 2; k++) prims.push({ k: 'seg', a: W3([k * L / 2, -L, 0]), b: W3([k * L / 2, L, 0]), c: 'axis', l: 0.6 }, { k: 'seg', a: W3([-L, k * L / 2, 0]), b: W3([L, k * L / 2, 0]), c: 'axis', l: 0.6 });
      prims.push({ k: 'seg', a: W3(x), b: W3(px), c: 'green', l: 2.4, opac: true }, { k: 'seg', a: W3(x), b: W3(y), c: 'accent', l: 2, opac: true }, { k: 'seg', a: W3(px), b: W3(y), c: 'amber', l: 2, opac: true });
      prims.push({ k: 'seg', a: [0, 0, 0], b: W3(x), c: 'ink', l: 2.2, fleche: true, opac: true }, { k: 'seg', a: [0, 0, 0], b: W3(px), c: 'chap', l: 2.4, fleche: true, opac: true });
      prims.push({ k: 'pt', p: W3(y), r: 4.5, c: 'accent', opac: true }, { k: 'txt', p: W3(x), t: 'x', c: 'ink', gras: true, it: true, dx: 6 }, { k: 'txt', p: W3(px), t: 'p(x)', c: 'chap', gras: true, it: true, dx: 6, dy: 14 }, { k: 'txt', p: W3(y), t: 'y', c: 'accent', gras: true, it: true, dx: 6, dy: 14 }, { k: 'txt', p: W3([L, L, 0]), t: 'F', c: 'accent2', gras: true, it: true });
      f.scene(prims);
      const d = P.hx, xy = Math.hypot(d, P.dy);
      texte(f.svg, 14, 24, 'd(x, F) = ‖x − p(x)‖ = ' + nb(d, 2) + ' (vert)', { class: 'lab-b lab-green' });
      texte(f.svg, 14, 44, '‖x − y‖² = ' + nb(d * d, 2) + ' + ' + nb(P.dy * P.dy, 2) + ' = ' + nb(xy * xy, 2) + ' (Pythagore)', { class: 'lab-accent' });
      if(!Nn) texte(f.svg, 14, 64, 'tout autre point y de F est plus loin de x que p(x)', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §8 : meilleure approximation affine de t² ---------- */
  I.figure('phb-approx', {
    titre: 'Meilleure approximation affine de t² sur [0, 1] pour ⟨f, g⟩ = ∫ fg : t − 1/6, écart quadratique 1/180',
    vue: [560, 270], vueEtroite: [360, 440],
    reglages: [
      { id: 'a', lib: 'Pente a de la fonction affine', min: 0, max: 2, pas: 0.01, val: 0.6, fmt: v => nb(v, 2) },
      { id: 'b', lib: 'Ordonnée b à l\'origine', min: -0.6, max: 0.4, pas: 0.01, val: 0, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, a = P.a, b = P.b;
      const g = Nn ? { x: 40, y: 24, l: 300, h: 250 } : { x: 40, y: 24, l: 320, h: 214 };
      const R = M.repere(f, g, { xmin: 0, xmax: 1.05, ymin: -0.4, ymax: 1.15, gx: [0.25, 0.5, 0.75, 1], gy: [0.5, 1], fx: fm, fy: fm, nomX: 't' });
      const q = []; for(let i = 0; i <= 100; i++){ const t = i / 100; q.push([t, t * t]); } for(let i = 100; i >= 0; i--){ const t = i / 100; q.push([t, a * t + b]); }
      el('polygon', M.coupe(R, { points: I.pts(q.map(p => [R.X(p[0]), R.Y(p[1])])), class: 'fl-accent-soft' }));
      M.trace(f, R, t => t - 1 / 6, 0, 1, { cls: 'sk-green', w: 1.4, tiret: '6 4' });
      M.trace(f, R, t => t * t, 0, 1, { cls: 'sk-ink', w: 2.2 });
      M.trace(f, R, t => a * t + b, 0, 1, { cls: 'sk-chap', w: 2.4 });
      const S = 1 / 5 - a / 2 - 2 * b / 3 + a * a / 3 + a * b + b * b;
      const tx = Nn ? 14 : 382, ty = Nn ? 316 : 50, dy = 21;
      texte(f.svg, tx, ty, 'g(t) = ' + nb(a, 2) + ' t ' + (b < 0 ? '− ' : '+ ') + nb(Math.abs(b), 2), { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + dy, '∫ (t² − g)² = ' + nb(S, 5), { class: 'lab-accent' });
      texte(f.svg, tx, ty + 2 * dy, 'minimum 1/180 ≈ ' + nb(1 / 180, 5), { class: 'lab-green' });
      texte(f.svg, tx, ty + 3 * dy, 'atteint pour t − 1/6 (tirets)', { class: 'lab-green' });
      texte(f.svg, tx, ty + 4 * dy, '= projeté orthogonal de t²', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §8 : moindres carrés ---------- */
  const PTS = [[0, 1], [1, 2], [2, 2], [3, 4]];
  I.figure('phb-moindres', {
    titre: 'Droite des moindres carrés : elle rend minimale la somme des carrés des résidus verticaux',
    vue: [560, 270], vueEtroite: [360, 440],
    reglages: [
      { id: 'a', lib: 'Pente a de la droite', min: 0, max: 2, pas: 0.01, val: 0.5, fmt: v => nb(v, 2) },
      { id: 'b', lib: 'Ordonnée b à l\'origine', min: -0.5, max: 2, pas: 0.01, val: 1.5, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, a = P.a, b = P.b;
      const g = Nn ? { x: 30, y: 24, l: 310, h: 250 } : { x: 30, y: 24, l: 330, h: 214 };
      const R = M.repere(f, g, { xmin: -0.3, xmax: 3.5, ymin: 0, ymax: 4.6, gx: [1, 2, 3], gy: [1, 2, 3, 4], nomX: 'x', nomY: 'y', axeY: 0, axeX: 0 });
      M.trace(f, R, x => 0.9 * x + 0.9, -0.3, 3.5, { cls: 'sk-green', w: 1.4, tiret: '6 4' });
      M.trace(f, R, x => a * x + b, -0.3, 3.5, { cls: 'sk-chap', w: 2.4 });
      let S = 0; PTS.forEach(([x, y]) => { const r = y - a * x - b; S += r * r; el('line', { x1: R.X(x), y1: R.Y(y), x2: R.X(x), y2: R.Y(a * x + b), class: 'sk-accent', 'stroke-width': 2 }); M.point(f, R, x, y, 'fl-ink', 4.5); });
      const tx = Nn ? 14 : 382, ty = Nn ? 316 : 50, dy = 21;
      texte(f.svg, tx, ty, 'y = ' + nb(a, 2) + ' x ' + (b < 0 ? '− ' : '+ ') + nb(Math.abs(b), 2), { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + dy, 'S(a, b) = Σ rᵢ² = ' + nb(S, 3), { class: 'lab-accent' });
      texte(f.svg, tx, ty + 2 * dy, 'minimum 0,7 pour a = b = 0,9', { class: 'lab-green' });
      texte(f.svg, tx, ty + 3 * dy, '(tirets) : équations normales', { class: 'lab-green' });
      texte(f.svg, tx, ty + 4 * dy, 'résidus verticaux (rouge)', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const legendre = (n, t) => { let p0 = 1, p1 = t; if(n === 0) return 1; for(let k = 1; k < n; k++){ const p2 = ((2 * k + 1) * t * p1 - k * p0) / (k + 1); p0 = p1; p1 = p2; } return p1; };
  const FONCS = { exp: { f: Math.exp, nom: 'eᵗ' }, abs: { f: Math.abs, nom: '|t|' }, sin: { f: t => Math.sin(PI * t), nom: 'sin(πt)' }, sgn: { f: t => t < 0 ? -1 : t > 0 ? 1 : 0, nom: 'signe de t' }, runge: { f: t => 1 / (1 + 25 * t * t), nom: '1/(1 + 25t²)' } };
  const vue = I.vue3D({ az: 30, el: 22, f: 120, D: 10 });
  let attache = false;
  // pseudo-aléatoire reproductible (mêmes points à chaque dessin)
  const alea = k => { const s = Math.sin(k * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s) - 0.5; };

  const dessiner = M.simulateur('phb', {
    mode: 'gram',
    modes: { gram: ['g2', 'g3'], approx: ['fn', 'deg'], regression: ['np', 'pente', 'bruit', 'decal'] },
    fmt: { g2: v => nb(v, 0) + '°', g3: v => nb(v, 0) + '°', deg: v => nb(v, 0), np: v => nb(v, 0), pente: v => nb(v, 2), bruit: v => nb(v, 2), decal: v => nb(v, 2) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T;
      if(!attache && S.$('canvas')){ attache = true; vue.attacher(S.$('canvas'), () => { if(window.drawPhb) window.drawPhb(); }, { horizontalSeul: true }); }

      if(mode === 'gram'){
        const a2 = P.g2 * PI / 180, a3 = P.g3 * PI / 180;
        const e = [[1.3, 0.2, 0.1], [Math.cos(a2), Math.sin(a2), 0.3], [0.4 * Math.cos(a3), 0.5, 0.4 + Math.sin(a3)]];
        const eps = [], vs = [];
        e.forEach((x, i) => { let v = x.slice(); eps.forEach(u => { v = comb(v, u, -dot(x, u)); }); vs.push(v); const n = nrm(v); eps.push(n > 1e-9 ? v.map(t => t / n) : [0, 0, 0]); });
        vue.cx = W / 2; vue.cy = H / 2 + 20; vue.f = Math.min(W, H) * 0.3;
        const prims = [];
        [[1.6, 0, 0], [0, 1.6, 0], [0, 0, 1.6]].forEach((d, i) => prims.push({ k: 'seg', a: [0, 0, 0], b: W3(d), c: 'axis', l: 0.8 }, { k: 'txt', p: W3(d.map(v => v * 1.08)), t: ['x', 'y', 'z'][i], c: 'muted', it: true }));
        const coul = ['accent2', 'green', 'accent'];
        e.forEach((x, i) => prims.push({ k: 'seg', a: [0, 0, 0], b: W3(x), c: 'ink', l: 1.6, fleche: true, tiret: true }, { k: 'txt', p: W3(x), t: 'e' + M.ind(i + 1), c: 'ink', gras: true, it: true, dx: 6 }));
        eps.forEach((u, i) => prims.push({ k: 'seg', a: [0, 0, 0], b: W3(u), c: coul[i], l: 2.8, fleche: true, opac: true }, { k: 'txt', p: W3(u.map(v => v * 1.12)), t: 'ε' + M.ind(i + 1), c: coul[i], gras: true, it: true }));
        // plan Vect(ε₁, ε₂)
        const pl = (s, t) => W3(comb(eps[0].map(v => v * s), eps[1], t));
        prims.push({ k: 'poly', pts: [pl(-1.2, -1.2), pl(1.2, -1.2), pl(1.2, 1.2), pl(-1.2, 1.2)], c: 'accent2', a: 0.1 });
        I.scene3D(vue, prims, T);
        M.txt(ctx, 'Gram-Schmidt : e₁, e₂, e₃ (tirets) → ε₁, ε₂, ε₃ orthonormés', 16, 22, C.ink, 'left', 13, true);
        M.txt(ctx, 'plan bleuté : Vect(e₁, e₂) = Vect(ε₁, ε₂) ; glisser pour tourner', 16, 42, C.muted, 'left', 13);
        const G = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => dot(eps[i], eps[j]));
        S.badge('εₖ = vₖ/‖vₖ‖ avec vₖ = eₖ − Σ ⟨eₖ, εⱼ⟩ εⱼ : Vect(ε₁, …, εₖ) = Vect(e₁, …, eₖ) à chaque étape');
        S.info([['ε₁', '(' + eps[0].map(v => nb(v, 3)).join(' ; ') + ')'], ['ε₂', '(' + eps[1].map(v => nb(v, 3)).join(' ; ') + ')'], ['ε₃', '(' + eps[2].map(v => nb(v, 3)).join(' ; ') + ')'], ['Produits scalaires ⟨εᵢ, εⱼ⟩, i ≠ j', G.map(v => nb(Math.abs(v) < 1e-12 ? 0 : v, 4)).join(' ; ')], ['Normes ‖vₖ‖', vs.map(v => nb(nrm(v), 3)).join(' ; ')]]);
        return {};
      }

      if(mode === 'approx'){
        const F = FONCS[P.fn], n = P.deg, c = [];
        for(let k = 0; k <= n; k++) c.push((2 * k + 1) / 2 * simp(t => F.f(t) * legendre(k, t), -1, 1, 800));
        const pf = t => c.reduce((s, ck, k) => s + ck * legendre(k, t), 0);
        const err = Math.sqrt(simp(t => (F.f(t) - pf(t)) ** 2, -1, 1, 800));
        const vals = []; for(let i = 0; i <= 200; i++){ const t = -1 + 2 * i / 200; vals.push(F.f(t), pf(t)); }
        const lo = Math.min(...vals), hi = Math.max(...vals), pad = (hi - lo) * 0.1 + 0.1;
        const g = { x: 50, y: 44, l: W - 76, h: (H - 120) * 0.65 }, g2 = { x: 50, y: g.y + g.h + 58, l: W - 76, h: (H - 120) * 0.35 };
        const R = M.repereToile(T, g, { xmin: -1, xmax: 1, ymin: lo - pad, ymax: hi + pad, gx: [-1, -0.5, 0, 0.5, 1], gy: [Math.ceil(lo), 0, Math.floor(hi + pad)].filter((v, i, t) => t.indexOf(v) === i), fx: fm, fy: v => nb(v, 0), nomX: 't', titre: 'f = ' + F.nom + ' (noir) et son projeté orthogonal sur ℝ' + M.ind(n) + '[X] (couleur), pour ∫ de −1 à 1 de fg' });
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        M.courbe(T, R, F.f, -1, 1, C.ink, 2); M.courbe(T, R, pf, -1, 1, T.chap, 2.6);
        ctx.restore();
        const errs = []; for(let k = 0; k <= 12; k++){ const cc = []; for(let j = 0; j <= k; j++) cc.push(j < c.length ? c[j] : (2 * j + 1) / 2 * simp(t => F.f(t) * legendre(j, t), -1, 1, 600)); const pk = t => cc.reduce((s, ck, j) => s + ck * legendre(j, t), 0); errs.push(Math.log10(Math.max(1e-8, Math.sqrt(simp(t => (F.f(t) - pk(t)) ** 2, -1, 1, 600))))); }
        const R2 = M.repereToile(T, g2, { xmin: 0, xmax: 12, ymin: -6, ymax: 1, gx: [0, 2, 4, 6, 8, 10, 12], gy: [-6, -4, -2, 0], fx: v => nb(v, 0), fy: v => '10' + M.exp(v), axeY: 0, axeX: -6, nomX: 'n', titre: 'distance ‖f − p(f)‖ en fonction du degré (échelle logarithmique)' });
        M.trait(ctx, errs.map((v, k) => [R2.X(k), R2.Y(Math.max(-6, v))]), C.accent, 2); errs.forEach((v, k) => M.disque(ctx, R2.X(k), R2.Y(Math.max(-6, v)), k === n ? 5.5 : 3, k === n ? C.accent : C.muted));
        S.badge('p(f) = Σ ⟨f, Pₖ⟩/‖Pₖ‖² Pₖ (polynômes de Legendre orthogonaux) : le polynôme de degré ≤ n le plus proche de f en moyenne quadratique');
        S.info([['Fonction', F.nom], ['Degré n', nb(n, 0)], ['Distance ‖f − p(f)‖', nb(err, 6)], ['Premiers coefficients sur P₀, P₁, P₂', c.slice(0, 3).map(v => nb(v, 4)).join(' ; ')], ['Pythagore : ‖f‖² − ‖p(f)‖²', nb(simp(t => F.f(t) ** 2, -1, 1, 800) - c.reduce((s, ck, k) => s + ck * ck * 2 / (2 * k + 1), 0), 6)]]);
        return { err };
      }

      if(mode === 'regression'){
        const n = P.np, pts = []; for(let k = 0; k < n; k++){ const x = k / (n - 1) * 10; pts.push([x, P.pente * x + 2 + P.bruit * 4 * alea(k + 1)]); }
        const sx = pts.reduce((s, p) => s + p[0], 0), sy = pts.reduce((s, p) => s + p[1], 0), sxx = pts.reduce((s, p) => s + p[0] * p[0], 0), sxy = pts.reduce((s, p) => s + p[0] * p[1], 0);
        const a = (n * sxy - sx * sy) / (n * sxx - sx * sx), b = (sy - a * sx) / n, Sm = pts.reduce((s, p) => s + (p[1] - a * p[0] - b) ** 2, 0);
        const a2 = a + P.decal, b2 = b - P.decal * sx / n, S2 = pts.reduce((s, p) => s + (p[1] - a2 * p[0] - b2) ** 2, 0);
        const ys = pts.map(p => p[1]), lo = Math.min(0, ...ys) - 1, hi = Math.max(...ys) + 1;
        const g = { x: 50, y: 44, l: W - 76, h: H - 80 };
        const R = M.repereToile(T, g, { xmin: -0.5, xmax: 10.5, ymin: lo, ymax: hi, gx: [0, 2, 4, 6, 8, 10], gy: [Math.ceil(lo), 0, Math.floor(hi / 2) * 2].filter((v, i, t) => t.indexOf(v) === i), fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'x', nomY: 'y', titre: 'droite des moindres carrés (couleur) et droite décalée (tirets)' });
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        M.courbe(T, R, x => a2 * x + b2, -0.5, 10.5, C.muted, 1.6, [6, 4]);
        M.courbe(T, R, x => a * x + b, -0.5, 10.5, T.chap, 2.6);
        pts.forEach(p => { M.trait(ctx, [[R.X(p[0]), R.Y(p[1])], [R.X(p[0]), R.Y(a * p[0] + b)]], C.accent, 1.6); M.disque(ctx, R.X(p[0]), R.Y(p[1]), 4, C.ink); });
        ctx.restore();
        const r = pts.map(p => p[1] - a * p[0] - b), so = r.reduce((s, v) => s + v, 0), sxo = pts.reduce((s, p, i) => s + p[0] * r[i], 0);
        S.badge('Équations normales : Σ rᵢ = 0 et Σ xᵢ rᵢ = 0 ; toute autre droite donne une somme des carrés plus grande');
        S.info([['Droite des moindres carrés', 'y = ' + nb(a, 4) + ' x ' + (b < 0 ? '− ' : '+ ') + nb(Math.abs(b), 4)], ['Somme des carrés des résidus', nb(Sm, 4)], ['Droite décalée : somme des carrés', nb(S2, 4)], ['Σ rᵢ et Σ xᵢ rᵢ', nb(Math.abs(so) < 1e-10 ? 0 : so, 6) + ' ; ' + nb(Math.abs(sxo) < 1e-9 ? 0 : sxo, 6)], ['Nombre de points', nb(n, 0)]]);
        return { a, b };
      }
    }
  });
  if(dessiner) window.drawPhb = dessiner;
})();
