/* ===== Suites, 2ᵉ année (suites2a, préfixe s2a) =====
   dépend : trace-maths
   Schémas interactifs du cours (§4 : solutions xₙ de tan x = x et leur développement asymptotique ;
   §5 : escalier ou spirale d'une suite récurrente uₙ₊₁ = f(uₙ) ; §6 : vitesse de convergence, logarithme
   de l'erreur pour une convergence géométrique, quadratique (Newton) ou lente) et simulateur « Suites »
   (drawS2a) : suites récurrentes du premier ordre (points fixes attractifs ou répulsifs, cycles de la suite
   logistique), récurrences linéaires d'ordre 2 et racines de l'équation caractéristique, comparaison
   somme-intégrale (§8). Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, ind = M.ind, TAU = M.TAU;
  const dec = v => v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2;
  const fm = v => nb(v, dec(v));
  const PI = Math.PI;

  /* ---------- §4 : solutions de tan x = x ---------- */
  const xn = n => { let x = n * PI + PI / 2 - 0.01; for(let k = 0; k < 60; k++) x = n * PI + Math.atan(x); return x; };
  I.figure('s2a-tangente', {
    titre: 'Solutions de tan x = x : xₙ se rapproche de l\'asymptote nπ + π/2, à environ 1/(nπ) près',
    vue: [560, 300], vueEtroite: [360, 460],
    reglages: [{ id: 'n', lib: 'Rang n', min: 1, max: 6, pas: 1, val: 2, fmt: v => nb(v, 0) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, n = P.n;
      const g = Nn ? { x: 36, y: 40, l: 300, h: 260 } : { x: 36, y: 30, l: 330, h: 236 };
      const R = M.repere(f, g, { xmin: 0, xmax: 20.6, ymin: -4, ymax: 22, gx: [1, 2, 3, 4, 5, 6].map(k => k * PI), gy: [5, 10, 15, 20], fx: v => { const k = Math.round(v / PI); return k === 1 ? 'π' : k + 'π'; }, nomX: 'x', nomY: 'y' });
      for(let k = 0; k <= 6; k++){ const a = k * PI + PI / 2; if(a < 20.6) el('line', { x1: R.X(a), y1: g.y, x2: R.X(a), y2: g.y + g.h, class: k === n ? 'sk-accent2' : 'sk-dash', 'stroke-width': k === n ? 1.4 : 1, 'stroke-dasharray': '4 4' }); }
      M.trace(f, R, Math.tan, 0, 20.6, { cls: 'sk-accent2', w: 2, n: 1400 });
      M.trace(f, R, x => x, 0, 20.6, { cls: 'sk-accent', w: 2 });
      const x = xn(n);
      el('line', { x1: R.X(x), y1: R.Y(0), x2: R.X(x), y2: R.Y(x), class: 'sk-ink', 'stroke-width': 1.2, 'stroke-dasharray': '3 3' });
      M.point(f, R, x, x, 'fl-chap', 5.5);
      const ap = n * PI + PI / 2 - 1 / (n * PI);
      const tx = Nn ? 14 : 384, ty = Nn ? 340 : 60, dy = 21;
      texte(f.svg, tx, ty, 'x' + ind(n) + ' ≈ ' + nb(x, 5), { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + dy, 'nπ + π/2 = ' + nb(n * PI + PI / 2, 5), { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 2 * dy, 'nπ + π/2 − 1/(nπ) = ' + nb(ap, 5), { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, 'écart à ce développement :', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, sci(Math.abs(x - ap), 1) + ' = o(1/n)', { class: 'lab-b' });
      return {};
    }
  });

  /* ---------- §5 : escalier et spirale ---------- */
  const REC = {
    rac: { f: x => Math.sqrt(2 + x), v: [0, 3.2], l: 2, nom: '√(2 + x)', sens: 'croissante : suite monotone' },
    cos: { f: Math.cos, v: [-0.1, 1.6], l: 0.7390851332, nom: 'cos x', sens: 'décroissante : termes alternés' },
    inv: { f: x => 1 + 1 / x, v: [0.5, 3], l: (1 + Math.sqrt(5)) / 2, nom: '1 + 1/x', sens: 'décroissante : termes alternés' },
    logi: { f: null, v: [0, 1], l: null, nom: 'r x (1 − x)', sens: '' }
  };
  const escalier = (f, R, F, u0, n, el) => {
    const pts = [[u0, R.o.ymin]]; let u = u0;
    for(let k = 0; k < n; k++){ const v = F(u); if(!isFinite(v)) break; pts.push([u, v], [v, v]); u = v; }
    M.ligne(f, R, pts.map(([a, b]) => [M.clamp(a, R.o.xmin, R.o.xmax), M.clamp(b, R.o.ymin, R.o.ymax)]), 'sk-chap', 1.6);
  };
  I.figure('s2a-escalier', {
    titre: 'Suite récurrente uₙ₊₁ = f(uₙ) : on monte à la courbe, on revient sur la droite y = x',
    vue: [560, 300], vueEtroite: [360, 590],
    reglages: [
      { id: 'u', lib: 'Premier terme u₀', min: 0, max: 1, pas: 0.01, val: 0.15, fmt: v => v },
      { id: 'r', lib: 'Paramètre r de la suite logistique', min: 2.5, max: 4, pas: 0.01, val: 3.2, fmt: v => nb(v, 2) },
      { id: 'fn', type: 'choix', lib: 'Fonction f', options: [['rac', '√(2 + x)'], ['cos', 'cos x'], ['inv', '1 + 1/x'], ['logi', 'r x (1 − x)']], val: 'rac' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, E = REC[P.fn], logi = P.fn === 'logi';
      if(f.reglage.r) f.reglage.r.el.style.display = logi ? '' : 'none';
      const F = logi ? (x => P.r * x * (1 - x)) : E.f, [a, b] = E.v, u0 = a + (b - a) * P.u;
      const l = logi ? 1 - 1 / P.r : E.l;
      const g = Nn ? { x: 40, y: 30, l: 290, h: 290 } : { x: 36, y: 24, l: 250, h: 250 };
      const grad = []; const p = I.pasRond((b - a) / 4); for(let v = Math.ceil(a / p) * p; v <= b + 1e-9; v += p) grad.push(+v.toFixed(10));
      const R = M.repere(f, g, { xmin: a, xmax: b, ymin: a, ymax: b, gx: grad, gy: grad, fx: fm, fy: fm, nomX: 'x', axeY: a, axeX: a, origine: false });
      M.trace(f, R, x => x, a, b, { cls: 'sk-muted', w: 1.4 });
      M.trace(f, R, F, a, b, { cls: 'sk-accent2', w: 2.2 });
      escalier(f, R, F, u0, 14, el);
      M.point(f, R, u0, a, 'fl-chap', 4.5);
      M.point(f, R, l, l, 'fl-green', 4.5);
      // uₙ en fonction de n
      const g2 = Nn ? { x: 40, y: 370, l: 290, h: 150 } : { x: 330, y: 24, l: 210, h: 186 };
      const R2 = M.repere(f, g2, { xmin: 0, xmax: 20.5, ymin: a, ymax: b, gx: [5, 10, 15, 20], gy: grad, fx: v => nb(v, 0), fy: fm, nomX: 'n', axeY: 0, axeX: a, origine: false });
      el('line', { x1: g2.x, y1: R2.Y(l), x2: g2.x + g2.l, y2: R2.Y(l), class: 'sk-green', 'stroke-width': 1.4, 'stroke-dasharray': '6 4' });
      let u = u0; const pts = [];
      for(let k = 0; k <= 20; k++){ pts.push([k, M.clamp(u, a, b)]); u = F(u); }
      M.ligne(f, R2, pts, 'sk-muted', 1.2);
      pts.forEach(([k, v]) => M.point(f, R2, k, v, 'fl-chap', 3.2));
      const dl = logi ? 2 - P.r : P.fn === 'rac' ? 1 / (2 * Math.sqrt(2 + l)) : P.fn === 'cos' ? -Math.sin(l) : -1 / (l * l);
      const tx = Nn ? 14 : 330, ty = Nn ? 550 : 256, dy = 20;
      texte(f.svg, tx, ty, 'f(x) = ' + (logi ? nb(P.r, 2) + ' x (1 − x)' : E.nom) + ', u₀ = ' + nb(u0, 2), { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, logi ? (Math.abs(dl) < 1 ? 'ℓ = ' + nb(l, 3) + ' attractif, f\'(ℓ) = ' + nb(dl, 2) : '|f\'(ℓ)| = ' + nb(Math.abs(dl), 2) + ' > 1 : ℓ répulsif') : 'f ' + E.sens, { class: logi && Math.abs(dl) >= 1 ? 'lab-accent' : 'lab-muted' });
      return { valeurs: { u: nb(u0, 2) } };
    }
  });

  /* ---------- §6 : vitesse de convergence ---------- */
  const ERR = (() => {
    const L = 0.7390851332151607, out = { cos: [], newton: [], sin: [] };
    let c = 1, w = 1, s = 1;
    for(let n = 0; n <= 40; n++){
      out.cos.push(Math.abs(c - L)); out.newton.push(Math.abs(w - Math.SQRT2)); out.sin.push(Math.abs(s));
      c = Math.cos(c); w = (w + 2 / w) / 2; s = Math.sin(s);
    }
    return out;
  })();
  I.figure('s2a-vitesse', {
    titre: 'Vitesse de convergence : logarithme décimal de l\'erreur en fonction du rang',
    vue: [560, 280], vueEtroite: [360, 460],
    reglages: [{ id: 'n', lib: 'Rang n', min: 1, max: 40, pas: 1, val: 6, fmt: v => nb(v, 0) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, n = P.n;
      const g = Nn ? { x: 46, y: 36, l: 290, h: 250 } : { x: 50, y: 30, l: 316, h: 220 };
      const R = M.repere(f, g, { xmin: 0, xmax: 41, ymin: -16, ymax: 0.5, gx: [10, 20, 30, 40], gy: [-15, -10, -5, 0], fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'n', axeY: 0, axeX: -16, origine: false });
      const lg = e => Math.max(-16, Math.log10(Math.max(e, 1e-17)));
      [['cos', 'fl-accent2', 'sk-accent2'], ['newton', 'fl-accent', 'sk-accent'], ['sin', 'fl-green', 'sk-green']].forEach(([k, fl, sk]) => {
        const pts = []; for(let i = 0; i <= n; i++){ const v = lg(ERR[k][i]); pts.push([i, v]); if(k === 'newton' && v <= -16) break; }
        M.ligne(f, R, pts, sk, 1.4);
        pts.forEach(([i, v]) => M.point(f, R, i, v, fl, i === n ? 5 : 3));
      });
      const d = e => e < 1e-15 ? '15 et plus' : nb(Math.max(0, Math.floor(-Math.log10(e))), 0);
      const tx = Nn ? 14 : 384, ty = Nn ? 330 : 60, dy = 21;
      texte(f.svg, tx, ty, 'décimales exactes au rang ' + n + ' :', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'cos (géométrique) : ' + d(ERR.cos[n]), { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 2 * dy, 'Newton pour √2 : ' + d(ERR.newton[n]), { class: 'lab-accent' });
      texte(f.svg, tx, ty + 3 * dy, 'uₙ₊₁ = sin uₙ (lente) : ' + d(ERR.sin[n]), { class: 'lab-green' });
      texte(f.svg, tx, ty + 4 * dy, 'pente du cos : log|f\'(ℓ)| ≈ −0,17', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const SREC = {
    cos: { f: x => Math.cos(x), d: x => -Math.sin(x), v: [-0.2, 1.6], nom: 'cos x' },
    rac: { f: x => Math.sqrt(2 + x), d: x => 0.5 / Math.sqrt(2 + x), v: [-2, 3.5], nom: '√(2 + x)' },
    inv: { f: x => 1 + 1 / x, d: x => -1 / (x * x), v: [0.4, 3], nom: '1 + 1/x' },
    newton: { f: x => (x + 2 / x) / 2, d: x => (1 - 2 / (x * x)) / 2, v: [0.4, 3], nom: '(x + 2/x)/2 (Newton)' },
    sin: { f: Math.sin, d: Math.cos, v: [-0.2, 1.7], nom: 'sin x' },
    logi: { f: null, d: null, v: [0, 1], nom: 'r x (1 − x)' },
    exp: { f: x => Math.exp(x) - 2, d: Math.exp, v: [-2.5, 2], nom: 'eˣ − 2' }
  };
  const pointsFixes = (F, a, b) => { const out = []; const n = 600; let p = F(a) - a; for(let i = 1; i <= n; i++){ const x = a + (b - a) * i / n, q = F(x) - x; if(isFinite(p) && isFinite(q) && p * q <= 0){ let lo = x - (b - a) / n, hi = x; for(let k = 0; k < 60; k++){ const m = (lo + hi) / 2; ((F(lo) - lo) * (F(m) - m) <= 0) ? hi = m : lo = m; } const r = (lo + hi) / 2; if(!out.length || Math.abs(r - out[out.length - 1]) > 1e-6) out.push(r); } p = q; } return out; };
  const SOM = {
    ln: { f: Math.log, I: n => n * Math.log(n) - n + 1, nom: 'Σ ln k = ln(n!)', Is: 'n ln n − n + 1', eq: 'n ln n' },
    rac: { f: k => 1 / Math.sqrt(k), I: n => 2 * Math.sqrt(n) - 2, nom: 'Σ 1/√k', Is: '2√n − 2', eq: '2√n' },
    harm: { f: k => 1 / k, I: n => Math.log(n), nom: 'Σ 1/k = Hₙ', Is: 'ln n', eq: 'ln n' },
    carre: { f: k => k * k, I: n => (n * n * n - 1) / 3, nom: 'Σ k²', Is: '(n³ − 1)/3', eq: 'n³/3' }
  };

  const dessiner = M.simulateur('s2a', {
    mode: 'recurrente',
    modes: { recurrente: ['fn', 'u0', 'r', 'N'], lineaire: ['a', 'b', 'v0', 'v1', 'N'], somme: ['sf', 'n'] },
    fmt: { u0: v => nb(v, 2), r: v => nb(v, 2), N: v => nb(v, 0), a: v => nb(v, 2), b: v => nb(v, 2), v0: v => nb(v, 1), v1: v => nb(v, 1), n: v => nb(Math.round(Math.pow(10, v)), 0) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T, compact = W < 600;
      const clip = g => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y - 3, g.l, g.h + 6); ctx.clip(); };

      if(mode === 'recurrente'){
        const E = SREC[P.fn], logi = P.fn === 'logi';
        const rc = S.$('r-ctrl'); if(rc) rc.style.display = logi ? '' : 'none';
        const F = logi ? (x => P.r * x * (1 - x)) : E.f, dF = logi ? (x => P.r * (1 - 2 * x)) : E.d, [a, b] = E.v;
        const u0 = M.clamp(P.u0, a, b), N = P.N;
        S.$('u0-val').textContent = nb(u0, 2);
        const sz = compact ? Math.min(W - 70, H * 0.48) : Math.min(H - 90, W * 0.42);
        const g1 = { x: 46, y: 40, l: sz, h: sz };
        const g2 = compact ? { x: 46, y: g1.y + sz + 52, l: W - 70, h: H - (g1.y + sz + 52) - 30 } : { x: g1.x + sz + 70, y: 40, l: W - (g1.x + sz + 70) - 24, h: sz };
        const p = I.pasRond((b - a) / 4), gr = []; for(let v = Math.ceil(a / p) * p; v <= b + 1e-9; v += p) gr.push(+v.toFixed(10));
        const R1 = M.repereToile(T, g1, { xmin: a, xmax: b, ymin: a, ymax: b, gx: gr, gy: gr, fx: fm, fy: fm, axeY: a, axeX: a, nomX: 'x', titre: 'escalier de uₙ₊₁ = f(uₙ)' });
        clip(g1);
        M.courbe(T, R1, x => x, a, b, C.muted, 1.4); M.courbe(T, R1, F, a, b, C.accent2, 2.4);
        const pts = [[u0, a]]; let u = u0; const suite = [u0];
        for(let k = 0; k < N; k++){ const v = F(u); if(!isFinite(v)) break; pts.push([u, v], [v, v]); u = v; suite.push(v); }
        M.trait(ctx, pts.slice(0, 2 * Math.min(N, 40) + 1).map(([x, y]) => [R1.X(M.clamp(x, a - 1, b + 1)), R1.Y(M.clamp(y, a - 1, b + 1))]), T.chap, 1.4);
        ctx.restore();
        M.disque(ctx, R1.X(u0), R1.Y(a), 5, T.chap);
        const fixes = pointsFixes(F, a, b);
        fixes.forEach(l => { const att = Math.abs(dF(l)) < 1; ctx.strokeStyle = att ? C.green : C.accent; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(R1.X(l), R1.Y(l), 6, 0, TAU); ctx.stroke(); });
        // uₙ en fonction de n
        const R2 = M.repereToile(T, g2, { xmin: 0, xmax: N, ymin: a, ymax: b, gx: [0, Math.round(N / 4), Math.round(N / 2), Math.round(3 * N / 4), N], gy: gr, fx: v => nb(v, 0), fy: fm, axeY: 0, axeX: a, nomX: 'n', titre: 'termes uₙ' });
        clip(g2);
        fixes.forEach(l => M.trait(ctx, [[g2.x, R2.Y(l)], [g2.x + g2.l, R2.Y(l)]], Math.abs(dF(l)) < 1 ? C.green : C.accent, 1.2, [6, 4]));
        M.trait(ctx, suite.map((v, i) => [R2.X(i), R2.Y(M.clamp(v, a - 1, b + 1))]), C.muted, 1);
        suite.forEach((v, i) => M.disque(ctx, R2.X(i), R2.Y(M.clamp(v, a - 1, b + 1)), N > 40 ? 2 : 3, T.chap));
        ctx.restore();
        const uN = suite[suite.length - 1], proche = fixes.reduce((m, l) => Math.abs(uN - l) < Math.abs(uN - m) ? l : m, fixes[0] === undefined ? NaN : fixes[0]);
        const cv = isFinite(proche) && Math.abs(uN - proche) < 1e-3, dl = isFinite(proche) ? dF(proche) : NaN;
        const sortie = !isFinite(uN) || uN < a - 1e-9 || uN > b + 1e-9;
        if(sortie) S.badge('La suite sort de la fenêtre : point fixe répulsif ou divergence', 'critique');
        else if(cv) S.badge(Math.abs(dl) < 1e-6 ? 'f\'(ℓ) = 0 : convergence quadratique vers ℓ' : '|f\'(ℓ)| = ' + nb(Math.abs(dl), 3) + ' < 1 : convergence géométrique vers ℓ');
        else if(logi && P.r > 3) S.badge(P.r < 3.449 ? 'r > 3 : ℓ devient répulsif, la suite oscille sur un cycle de période 2' : P.r < 3.57 ? 'Cycles de période 4, 8… : doublements de période' : 'Régime chaotique : aucune régularité visible', 'critique');
        else S.badge('Convergence lente : |f\'(ℓ)| proche de 1, ou pas encore assez d\'itérations');
        S.info([['f(x)', logi ? nb(P.r, 2) + ' x (1 − x)' : E.nom], ['Points fixes dans la fenêtre', fixes.map(l => nb(l, 4)).join(' ; ') || 'aucun'], ['f\'(ℓ) au point fixe le plus proche', isFinite(dl) ? nb(dl, 4) : '—'],
          ['u' + ind(Math.min(N, suite.length - 1)), nb(uN, 8)], ['Erreur |uₙ − ℓ|', isFinite(proche) ? sci(Math.abs(uN - proche), 2) : '—']]);
        return { cv };
      }

      if(mode === 'lineaire'){
        const a = P.a, b = P.b, N = P.N, u = [P.v0, P.v1];
        for(let k = 2; k <= N; k++) u.push(a * u[k - 1] + b * u[k - 2]);
        const D = a * a + 4 * b;
        const r = D >= 0 ? [(a + Math.sqrt(D)) / 2, (a - Math.sqrt(D)) / 2] : null, rho = D < 0 ? Math.sqrt(-b) : Math.max(...r.map(Math.abs)), th = D < 0 ? Math.atan2(Math.sqrt(-D) / 2, a / 2) : 0;
        const big = Math.max(1, ...u.map(Math.abs)), lim = Math.min(big, 1e6) * 1.1;
        const gA = compact ? { x: 58, y: 40, l: W - 82, h: H * 0.5 } : { x: 58, y: 40, l: W - 82 - H * 0.42, h: H - 100 };
        const gR = compact ? { x: W / 2 - H * 0.17, y: gA.y + gA.h + 56, l: H * 0.34, h: H * 0.34 } : { x: gA.x + gA.l + 40, y: 60, l: H * 0.34, h: H * 0.34 };
        const pas = I.pasRond(lim / 2), gy = []; for(let v = -Math.floor(lim / pas) * pas; v <= lim + 1e-9; v += pas) gy.push(+v.toFixed(10));
        const RA = M.repereToile(T, gA, { xmin: 0, xmax: N + 0.5, ymin: -lim, ymax: lim, gx: [0, 5, 10, 15, 20, 25, 30].filter(v => v <= N), gy, fx: v => nb(v, 0), fy: v => Math.abs(v) >= 1e4 ? sci(v, 0) : nb(v, dec(pas)), nomX: 'n', titre: 'uₙ₊₂ = a uₙ₊₁ + b uₙ' });
        clip(gA);
        u.forEach((v, k) => { const y = M.clamp(v, -lim, lim); M.trait(ctx, [[RA.X(k), RA.Y(0)], [RA.X(k), RA.Y(y)]], T.chap, 2); M.disque(ctx, RA.X(k), RA.Y(y), 3.2, T.chap); });
        if(D < 0 && rho > 0){ const env = n => P.v0 === 0 && P.v1 === 0 ? 0 : Math.pow(rho, n); const C0 = Math.max(Math.abs(P.v0), Math.abs(P.v1) / Math.max(rho, 1e-9)) * 1.6; M.courbe(T, RA, n => C0 * env(n), 0, N, C.muted, 1.2, [5, 4]); M.courbe(T, RA, n => -C0 * env(n), 0, N, C.muted, 1.2, [5, 4]); }
        ctx.restore();
        // racines de r² = a r + b dans le plan complexe
        const RR = M.repereToile(T, gR, { xmin: -2, xmax: 2, ymin: -2, ymax: 2, gx: [-2, -1, 1, 2], gy: [-1, 1], fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'Re', titre: 'racines caractéristiques' });
        ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(RR.X(0), RR.Y(0), RR.X(1) - RR.X(0), 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        const racines = D >= 0 ? r.map(x => [x, 0]) : [[a / 2, Math.sqrt(-D) / 2], [a / 2, -Math.sqrt(-D) / 2]];
        racines.forEach(([x, y]) => M.disque(ctx, RR.X(M.clamp(x, -2.2, 2.2)), RR.Y(M.clamp(y, -2.2, 2.2)), 5.5, rho < 1 ? C.green : C.accent));
        const forme = D > 1e-12 ? 'λ (' + nb(r[0], 3) + ')ⁿ + μ (' + nb(r[1], 3) + ')ⁿ' : Math.abs(D) <= 1e-12 ? '(λ + μn)(' + nb(a / 2, 3) + ')ⁿ' : nb(rho, 3) + 'ⁿ (λ cos nθ + μ sin nθ), θ = ' + nb(th, 3);
        S.badge(rho < 1 - 1e-9 ? 'Racines de module < 1 : uₙ → 0 pour tous u₀, u₁' : rho > 1 + 1e-9 ? 'Une racine de module > 1 : uₙ n\'est pas bornée en général' : 'Racine de module 1 : suite bornée ou croissance lente', rho > 1 + 1e-9 ? 'critique' : '');
        S.info([['Équation caractéristique', 'r² − ' + nb(a, 2) + ' r − ' + nb(b, 2) + ' = 0'], ['Discriminant a² + 4b', nb(D, 3)], ['Racines', D >= 0 ? nb(r[0], 4) + ' ; ' + nb(r[1], 4) : nb(a / 2, 3) + ' ± ' + nb(Math.sqrt(-D) / 2, 3) + ' i'], ['Forme générale', forme], ['u' + ind(N), Math.abs(u[N]) >= 1e5 ? sci(u[N], 3) : nb(u[N], 4)]]);
        return { rho };
      }

      if(mode === 'somme'){
        const E = SOM[P.sf], n = Math.round(Math.pow(10, P.n));
        const gA = { x: 62, y: 44, l: W - 94, h: (H - 120) * 0.55 }, gB = { x: 62, y: gA.y + gA.h + 58, l: W - 94, h: (H - 120) * 0.45 };
        // somme et intégrale, échelle logarithmique en n
        const Sn = []; let s = 0; const nmax = 10000; for(let k = 1; k <= nmax; k++){ s += E.f(k); Sn.push(s); }
        const ns = []; for(let i = 0; i <= 200; i++) ns.push(Math.max(1, Math.round(Math.pow(10, 4 * i / 200))));
        const vS = ns.map(k => Sn[k - 1]), vI = ns.map(k => E.I(k));
        const lgS = v => v > 0 ? Math.log10(v) : -2;
        const ya = Math.floor(Math.min(...vS.concat(vI).filter(v => v > 0).map(Math.log10))) , yb = Math.ceil(Math.max(...vS.map(lgS)));
        const y0 = Math.max(-2, ya), pg = yb - y0 > 8 ? 4 : yb - y0 > 4 ? 2 : 1, gyl = []; for(let v = Math.ceil(y0 / pg) * pg; v <= yb; v += pg) gyl.push(v);
        const RA = M.repereToile(T, gA, { xmin: 0, xmax: 4, ymin: y0, ymax: yb, gx: [0, 1, 2, 3, 4], gy: gyl, fx: v => nb(Math.pow(10, v), 0), fy: v => '10' + M.exp(v), axeY: 0, axeX: Math.max(-2, ya), nomX: 'n', titre: 'somme ' + E.nom + ' (couleur) et intégrale ' + E.Is + ' (tirets), échelles logarithmiques' });
        clip(gA);
        M.trait(ctx, ns.map((k, i) => [RA.X(Math.log10(k)), RA.Y(lgS(vI[i]))]), C.ink, 1.8, [6, 4]);
        M.trait(ctx, ns.map((k, i) => [RA.X(Math.log10(k)), RA.Y(lgS(vS[i]))]), T.chap, 2.4);
        M.trait(ctx, [[RA.X(P.n), gA.y], [RA.X(P.n), gA.y + gA.h]], C.muted, 1, [3, 3]);
        ctx.restore();
        const RB = M.repereToile(T, gB, { xmin: 0, xmax: 4, ymin: 0.6, ymax: 1.6, gx: [0, 1, 2, 3, 4], gy: [0.6, 0.8, 1, 1.2, 1.4, 1.6], fx: v => nb(Math.pow(10, v), 0), fy: v => nb(v, 1), axeY: 0, axeX: 0.6, nomX: 'n', titre: 'rapport somme / équivalent ' + E.eq + ' : il tend vers 1' });
        clip(gB);
        const eqv = { ln: k => k * Math.log(k), rac: k => 2 * Math.sqrt(k), harm: k => Math.log(k), carre: k => k * k * k / 3 }[P.sf];
        M.trait(ctx, [[gB.x, RB.Y(1)], [gB.x + gB.l, RB.Y(1)]], C.green, 1.4, [6, 4]);
        M.trait(ctx, ns.filter(k => k > 1).map(k => [RB.X(Math.log10(k)), RB.Y(M.clamp(Sn[k - 1] / eqv(k), 0.55, 1.65))]), C.accent, 2.4);
        M.disque(ctx, RB.X(P.n), RB.Y(M.clamp(Sn[n - 1] / eqv(n), 0.55, 1.65)), 5, C.accent);
        ctx.restore();
        S.badge('f monotone : la somme est encadrée par des intégrales, d\'où l\'équivalent ' + E.eq);
        S.info([['Somme', E.nom], ['Valeur pour n = ' + nb(n, 0), nb(Sn[n - 1], 4)], ['Intégrale ' + E.Is, nb(E.I(n), 4)], ['Équivalent ' + E.eq, nb(eqv(n), 4)], ['Rapport somme / équivalent', nb(Sn[n - 1] / eqv(n), 5)]]);
        return { n };
      }
    }
  });
  if(dessiner) window.drawS2a = dessiner;
})();
