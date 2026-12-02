/* ===== Séries entières, 2ᵉ année (serient, préfixe sen) =====
   dépend : trace-maths
   Schémas interactifs du cours (§1-§2 : lemme d'Abel, disque de convergence et termes |aₙzⁿ| bornés ou
   non ; §3 : règle de d'Alembert sur les exemples du cours ; §7 : sommes partielles des développements
   usuels et intervalle de convergence) et simulateur « Séries entières » (drawSen) : sommes partielles dans
   le plan complexe (série géométrique, exponentielle, Σ zⁿ/n, Σ zⁿ/n²), développements usuels et erreur
   commise, développement par une équation différentielle (§8 : (1+x)y' = αy, y'' − 2xy' − 2y = 0, et
   x²y' − y = −x dont la série formelle a un rayon nul). Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, TAU = M.TAU, ind = M.ind, fact = M.fact;

  /* ---------- §1-§2 : lemme d'Abel, disque de convergence ---------- */
  const ABEL = {
    geo: { R: 1, a: n => 1, nom: 'Σ zⁿ', bord: () => '|zⁿ| = 1 ne tend pas vers 0 : divergence' },
    n1: { R: 1, a: n => 1 / n, nom: 'Σ zⁿ/n', bord: th => th % 360 === 0 ? 'z = 1 : série harmonique, divergence' : th === 180 ? 'z = −1 : série alternée, convergence' : 'convergence non absolue (hors programme)' },
    n2: { R: 1, a: n => 1 / (n * n), nom: 'Σ zⁿ/n²', bord: () => '|zⁿ/n²| = 1/n² : convergence absolue' },
    moitie: { R: 2, a: n => Math.pow(2, -n), nom: 'Σ zⁿ/2ⁿ', bord: () => '|zⁿ/2ⁿ| = 1 : divergence grossière' }
  };
  I.figure('sen-abel', {
    titre: 'Lemme d\'Abel : la série converge absolument dans le disque |z| < R et diverge grossièrement à l\'extérieur',
    vue: [560, 300], vueEtroite: [360, 560],
    reglages: [
      { id: 'r', lib: 'Module |z|', min: 0, max: 2.6, pas: 0.01, val: 0.7, fmt: v => nb(v, 2) },
      { id: 'th', lib: 'Argument de z', min: 0, max: 360, pas: 5, val: 40, fmt: v => nb(v, 0) + '°' },
      { id: 's', type: 'choix', lib: 'Série', options: [['geo', 'Σ zⁿ'], ['n1', 'Σ zⁿ/n'], ['n2', 'Σ zⁿ/n²'], ['moitie', 'Σ zⁿ/2ⁿ']], val: 'geo' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, S = ABEL[P.s], R = S.R, r = P.r, th = P.th * Math.PI / 180;
      const cx = N ? 180 : 150, cy = N ? 165 : 158, s = N ? 50 : 48, L = 2.6 * s;
      const st = r < R - 0.004 ? 'in' : r > R + 0.004 ? 'out' : 'bord';
      // plan complexe : axes, disque de convergence, cercle de rayon |z|
      el('line', { x1: cx - L, y1: cy, x2: cx + L + 6, y2: cy, class: 'sk-axis', 'marker-end': 'url(#sk-arrow-ink)' });
      el('line', { x1: cx, y1: cy + L, x2: cx, y2: cy - L - 6, class: 'sk-axis', 'marker-end': 'url(#sk-arrow-ink)' });
      texte(f.svg, cx + L + 4, cy + 18, 'Re', { class: 'lab-muted', 'text-anchor': 'end' });
      texte(f.svg, cx + 8, cy - L + 6, 'Im', { class: 'lab-muted' });
      el('circle', { cx, cy, r: R * s, class: 'fl-green-soft' });
      el('circle', { cx, cy, r: R * s, class: 'sk-green', 'stroke-width': 2 });
      texte(f.svg, cx - R * s * 0.71 - 6, cy + R * s * 0.71 + 16, 'R = ' + nb(R, 0), { class: 'lab-green', 'text-anchor': 'end' });
      if(r > 0.02) el('circle', { cx, cy, r: r * s, class: 'sk-dash' });
      const zx = cx + r * s * Math.cos(th), zy = cy - r * s * Math.sin(th);
      el('line', { x1: cx, y1: cy, x2: zx, y2: zy, class: 'sk-ink', 'stroke-width': 1.4 });
      const coul = st === 'in' ? 'green' : st === 'out' ? 'accent' : 'amber';
      el('circle', { cx: zx, cy: zy, r: 6, class: 'fl-' + coul });
      texte(f.svg, zx + 9 * Math.cos(th) + (Math.cos(th) < 0 ? -4 : 4), zy - 9 * Math.sin(th) + 5, 'z', { class: 'lab-it lab-b', 'text-anchor': Math.cos(th) < 0 ? 'end' : 'start' });
      // termes |aₙ zⁿ|, n = 1 … 20 (coupés à 2)
      const g = N ? { x: 44, y: 345, l: 296, h: 120 } : { x: 330, y: 64, l: 210, h: 150 };
      const Y = v => g.y + g.h - Math.min(v, 2) / 2 * g.h;
      el('line', { x1: g.x, y1: g.y + g.h, x2: g.x + g.l + 6, y2: g.y + g.h, class: 'sk-axis', 'marker-end': 'url(#sk-arrow-ink)' });
      el('line', { x1: g.x, y1: g.y + g.h, x2: g.x, y2: g.y - 8, class: 'sk-axis', 'marker-end': 'url(#sk-arrow-ink)' });
      [1, 2].forEach(v => { el('line', { x1: g.x, y1: Y(v), x2: g.x + g.l, y2: Y(v), class: 'sk-grid' }); texte(f.svg, g.x - 6, Y(v) + 4, nb(v, 0), { class: 'lab-muted', 'text-anchor': 'end' }); });
      texte(f.svg, g.x + 8, g.y - 10, 'termes |aₙ zⁿ| pour n = 1 à 20', { class: 'lab-muted' });
      const bw = g.l / 20;
      let maxi = 0;
      for(let n = 1; n <= 20; n++){
        const v = S.a(n) * Math.pow(r, n), x = g.x + (n - 0.8) * bw; maxi = Math.max(maxi, v);
        el('rect', { x, y: Y(v), width: bw * 0.62, height: g.y + g.h - Y(v), class: 'fl-' + coul });
        if(v > 2) el('polygon', { points: I.pts([[x - 1, g.y + 2], [x + bw * 0.31, g.y - 7], [x + bw * 0.62 + 1, g.y + 2]]), class: 'fl-' + coul });
        if(n % 5 === 0) texte(f.svg, x + bw * 0.31, g.y + g.h + 15, nb(n, 0), { class: 'lab-muted', 'text-anchor': 'middle' });
      }
      const ty = N ? 500 : 252, tx = N ? 14 : 290;
      const l1 = st === 'in' ? '|z| = ' + nb(r, 2) + ' < R : convergence absolue' : st === 'out' ? '|z| = ' + nb(r, 2) + ' > R : divergence grossière' : '|z| = R : point du cercle, étude à part';
      const l2 = st === 'in' ? '|aₙzⁿ| ≤ M qⁿ avec q < 1 (lemme d\'Abel)' : st === 'out' ? 'la suite (aₙzⁿ) n\'est pas bornée' : S.bord(P.th);
      texte(f.svg, tx, ty, l1, { class: 'lab-b lab-' + coul });
      texte(f.svg, tx, ty + 19, l2, { class: 'lab-muted' });
      texte(f.svg, tx, ty + 38, S.nom + ' : rayon R = ' + nb(R, 0), { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §3 : règle de d'Alembert sur les exemples du cours ---------- */
  const DAL = {
    fact: { r: n => Math.pow(n / (n + 1), n), l: 1 / Math.E, ymax: 0.6, gy: [0.2, 0.4, 0.6], an: 'aₙ = n!/nⁿ', ls: '1/e', Rs: 'e' },
    cent: { r: n => (2 * n + 2) * (2 * n + 1) / ((n + 1) * (n + 1)), l: 4, ymax: 4.6, gy: [1, 2, 3, 4], an: 'aₙ = (2n)!/(n!)²', ls: '4', Rs: '1/4' },
    deux: { r: n => (Math.pow(2, n) + Math.pow(3, n)) / (Math.pow(2, n + 1) + Math.pow(3, n + 1)), l: 1 / 3, ymax: 0.5, gy: [0.1, 0.2, 0.3, 0.4, 0.5], an: 'aₙ = 1/(2ⁿ + 3ⁿ)', ls: '1/3', Rs: '3' },
    sin: { r: n => Math.sin(1 / (n + 1)) / Math.sin(1 / n), l: 1, ymax: 1.2, gy: [0.4, 0.8, 1.2], an: 'aₙ = sin(1/n)', ls: '1', Rs: '1' }
  };
  I.figure('sen-rayon', {
    titre: 'Règle de d\'Alembert : le rapport |aₙ₊₁/aₙ| tend vers ℓ, et le rayon vaut R = 1/ℓ',
    vue: [560, 280], vueEtroite: [360, 420],
    reglages: [
      { id: 'n', lib: 'Nombre de rapports calculés', min: 3, max: 40, pas: 1, val: 10, fmt: v => nb(v, 0) },
      { id: 's', type: 'choix', lib: 'Coefficients', options: [['fact', 'n!/nⁿ'], ['cent', '(2n)!/(n!)²'], ['deux', '1/(2ⁿ + 3ⁿ)'], ['sin', 'sin(1/n)']], val: 'fact' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, D = DAL[P.s], n = P.n;
      const g = Nn ? { x: 46, y: 50, l: 290, h: 230 } : { x: 50, y: 40, l: 320, h: 200 };
      const R = M.repere(f, g, { xmin: 0, xmax: 41, ymin: 0, ymax: D.ymax, gx: [10, 20, 30, 40], gy: D.gy, fx: v => nb(v, 0), fy: v => nb(v, v < 1 && v > 0 && v * 10 % 1 ? 2 : 1), nomX: 'n' });
      el('line', { x1: g.x, y1: R.Y(D.l), x2: g.x + g.l, y2: R.Y(D.l), class: 'sk-accent2', 'stroke-width': 1.8, 'stroke-dasharray': '7 4' });
      texte(f.svg, g.x + g.l - 4, R.Y(D.l) - 7, 'ℓ = ' + D.ls, { class: 'lab-accent2 lab-b', 'text-anchor': 'end' });
      let last = 0;
      for(let k = 1; k <= n; k++){ last = D.r(k); M.point(f, R, k, last, 'fl-chap', k === n ? 5.5 : 3.6); }
      const tx = Nn ? 14 : 388, ty = Nn ? 320 : 70, dy = 21;
      texte(f.svg, tx, ty, D.an, { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'rapport → ℓ = ' + D.ls + ' ≈ ' + nb(D.l, 3), { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 2 * dy, 'R = 1/ℓ = ' + D.Rs + (D.Rs.length > 1 || D.Rs === 'e' ? ' ≈ ' + nb(1 / D.l, 3) : ''), { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + 3 * dy, 'n = ' + n + ' : rapport ' + nb(last, 4), { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'écart à ℓ : ' + sci(Math.abs(last - D.l), 1), { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §7 : développements usuels ---------- */
  const binom = al => n => { let a = 1; for(let k = 0; k < n; k++) a *= (al - k) / (k + 1); return a; };
  const USU = {
    exp: { f: Math.exp, a: n => 1 / fact(n), R: Infinity, v: [-4, 3, -2, 12], gx: [-4, -2, 2], gy: [4, 8, 12], xe: 2, nom: 'eˣ' },
    cos: { f: Math.cos, a: n => n % 2 ? 0 : (n / 2 % 2 ? -1 : 1) / fact(n), R: Infinity, v: [-8, 8, -2.5, 2.5], gx: [-8, -4, 4, 8], gy: [-2, -1, 1, 2], xe: 4, nom: 'cos x' },
    ln: { f: x => x > -1 ? Math.log(1 + x) : NaN, a: n => n ? (n % 2 ? 1 : -1) / n : 0, R: 1, v: [-1.5, 2.5, -3, 2], gx: [-1, 1, 2], gy: [-2, -1, 1, 2], xe: 0.5, nom: 'ln(1 + x)' },
    atan: { f: Math.atan, a: n => n % 2 ? ((n - 1) / 2 % 2 ? -1 : 1) / n : 0, R: 1, v: [-2.5, 2.5, -2.5, 2.5], gx: [-2, -1, 1, 2], gy: [-2, -1, 1, 2], xe: 0.5, nom: 'Arctan x' },
    inv: { f: x => 1 / (1 + x * x), a: n => n % 2 ? 0 : (n / 2 % 2 ? -1 : 1), R: 1, v: [-2.5, 2.5, -1.5, 2], gx: [-2, -1, 1, 2], gy: [-1, 1, 2], xe: 0.5, nom: '1/(1 + x²)' },
    rac: { f: x => x >= -1 ? Math.sqrt(1 + x) : NaN, a: binom(0.5), R: 1, v: [-1.5, 3, -1, 3], gx: [-1, 1, 2, 3], gy: [1, 2, 3], xe: 0.5, nom: '√(1 + x)' }
  };
  const somme = (a, N, x) => { let s = 0; for(let n = N; n >= 0; n--) s = s * x + a(n); return s; };
  I.figure('sen-usuels', {
    titre: 'Sommes partielles des développements usuels : convergence sur ]−R, R[ seulement',
    vue: [560, 300], vueEtroite: [360, 440],
    reglages: [
      { id: 'N', lib: 'Degré de la somme partielle N', min: 0, max: 24, pas: 1, val: 5, fmt: v => nb(v, 0) },
      { id: 'fn', type: 'choix', lib: 'Fonction', options: [['exp', 'eˣ'], ['cos', 'cos'], ['ln', 'ln(1+x)'], ['atan', 'Arctan'], ['inv', '1/(1+x²)'], ['rac', '√(1+x)']], val: 'exp' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, U = USU[P.fn], N = P.N, [x0, x1, y0, y1] = U.v;
      const g = Nn ? { x: 36, y: 54, l: 300, h: 250 } : { x: 40, y: 46, l: 306, h: 224 };
      const R = M.repere(f, g, { xmin: x0, xmax: x1, ymin: y0, ymax: y1, gx: U.gx, gy: U.gy, nomX: 'x', nomY: 'y' });
      if(isFinite(U.R)) el('rect', { x: R.X(Math.max(x0, -U.R)), y: g.y, width: R.X(Math.min(x1, U.R)) - R.X(Math.max(x0, -U.R)), height: g.h, class: 'fl-green-soft' });
      M.trace(f, R, U.f, x0, x1, { cls: 'sk-ink', w: 2 });
      const SN = x => somme(U.a, N, x);
      M.trace(f, R, SN, x0, x1, { cls: 'sk-chap', w: 2.4 });
      const fe = U.f(U.xe), se = SN(U.xe);
      if(se >= y0 && se <= y1) M.point(f, R, U.xe, se, 'fl-chap', 4.5);
      M.point(f, R, U.xe, fe, 'fl-ink', 3.5);
      const tx = Nn ? 14 : 374, ty = Nn ? 340 : 64, dy = 21;
      texte(f.svg, Nn ? 14 : 12, 22, Nn ? 'f (noir) et S' + ind(N) + ' (couleur)' : 'f (noir) et sa somme partielle S' + ind(N) + ' de degré ' + N + ' (couleur)', { class: 'lab-b' });
      texte(f.svg, tx, ty, 'f(x) = ' + U.nom, { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, isFinite(U.R) ? 'rayon R = 1 (bande verte)' : 'rayon R = +∞', { class: 'lab-green' });
      texte(f.svg, tx, ty + 2 * dy, 'erreur en x = ' + nb(U.xe, U.xe % 1 ? 1 : 0) + ' (points) :', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, '|f − S' + ind(N) + '| ≈ ' + sci(Math.abs(fe - se), 1), { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, isFinite(U.R) ? 'si |x| > 1 : Sₙ(x) diverge' : 'Sₙ(x) → f(x) pour tout x', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const cx = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1]], mul: (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]],
    div: (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; },
    exp: a => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; },
    log: a => [Math.log(Math.hypot(a[0], a[1])), Math.atan2(a[1], a[0])], mod: a => Math.hypot(a[0], a[1])
  };
  const fc = (z, d) => { d = d === undefined ? 3 : d; const f = v => Math.abs(v) >= 1e5 ? sci(v, 2) : nb(v, d); return f(z[0]) + (z[1] < 0 ? ' − ' : ' + ') + f(Math.abs(z[1])) + ' i'; };
  // séries du plan complexe : terme d'indice n, somme si elle existe
  const PLAN = {
    geo: { R: 1, deb: 0, t: (n, zn) => zn, S: z => cx.div([1, 0], [1 - z[0], -z[1]]), nom: 'Σ zⁿ', bord: () => 'divergence grossière en tout point du cercle (|zⁿ| = 1)' },
    exp: { R: Infinity, deb: 0, t: (n, zn) => [zn[0] / fact(n), zn[1] / fact(n)], S: z => cx.exp(z), nom: 'Σ zⁿ/n!', bord: null },
    log: { R: 1, deb: 1, t: (n, zn) => [zn[0] / n, zn[1] / n], S: z => { const l = cx.log([1 - z[0], -z[1]]); return [-l[0], -l[1]]; }, nom: 'Σ zⁿ/n', bord: (z) => Math.abs(z[0] - 1) < 1e-9 && Math.abs(z[1]) < 1e-9 ? 'z = 1 : série harmonique, divergente' : 'converge sans converger absolument (hors programme), vers −ln(1 − z)' },
    n2: { R: 1, deb: 1, t: (n, zn) => [zn[0] / (n * n), zn[1] / (n * n)], S: null, nom: 'Σ zⁿ/n²', bord: () => 'convergence absolue sur tout le cercle (Σ 1/n² converge)' }
  };
  const somN = (Sx, z, N) => { const pts = []; let zn = [1, 0], s = [0, 0]; for(let n = 0; n <= N; n++){ if(n >= Sx.deb) s = cx.add(s, Sx.t(n, zn)); pts.push(s); zn = cx.mul(zn, z); } return pts; };
  // développements usuels du mode « dse »
  const DSE = {
    exp: { f: Math.exp, a: n => 1 / fact(n), R: Infinity, x: [-4, 4], y: [-4, 16], nom: 'eˣ' },
    sin: { f: Math.sin, a: n => n % 2 ? ((n - 1) / 2 % 2 ? -1 : 1) / fact(n) : 0, R: Infinity, x: [-8, 8], y: [-2.5, 2.5], nom: 'sin x' },
    cos: { f: Math.cos, a: n => n % 2 ? 0 : (n / 2 % 2 ? -1 : 1) / fact(n), R: Infinity, x: [-8, 8], y: [-2.5, 2.5], nom: 'cos x' },
    ch: { f: Math.cosh, a: n => n % 2 ? 0 : 1 / fact(n), R: Infinity, x: [-4, 4], y: [-1, 12], nom: 'ch x' },
    ln: { f: x => x > -1 ? Math.log(1 + x) : NaN, a: n => n ? (n % 2 ? 1 : -1) / n : 0, R: 1, x: [-1.5, 2.5], y: [-3, 2], nom: 'ln(1 + x)', bords: x => x > 0 ? 'converge (série alternée)' : 'diverge (série harmonique)' },
    atan: { f: Math.atan, a: n => n % 2 ? ((n - 1) / 2 % 2 ? -1 : 1) / n : 0, R: 1, x: [-2.5, 2.5], y: [-2.5, 2.5], nom: 'Arctan x', bords: () => 'converge (série alternée), lentement' },
    bin: { f: null, a: null, R: 1, x: [-1.5, 2.5], y: [-1, 4], nom: '(1 + x)ᵅ' },
    geo: { f: x => 1 / (1 - x), a: n => 1, R: 1, x: [-2, 2], y: [-4, 6], nom: '1/(1 − x)', bords: () => 'diverge grossièrement' }
  };

  const POL = M.POL;
  const dessiner = M.simulateur('sen', {
    mode: 'plan',
    modes: { plan: ['serie', 'r', 'th', 'nt'], dse: ['fn', 'al', 'deg', 'x0'], edo: ['eq', 'al', 'a0', 'a1', 'deg', 'x0'] },
    fmt: { r: v => nb(v, 2), th: v => nb(v, 0) + '°', nt: v => nb(v, 0), al: v => nb(v, 1), deg: v => nb(v, 0), x0: v => nb(v, 2), a0: v => nb(v, 1), a1: v => nb(v, 1) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T, compact = W < 600;
      const visible = (id, oui) => { const e = S.$(id + '-ctrl'); if(e && !oui) e.style.display = 'none'; };

      if(mode === 'plan'){
        const Sx = PLAN[P.serie], th = P.th * Math.PI / 180, z = [P.r * Math.cos(th), P.r * Math.sin(th)], r = P.r, N = P.nt;
        const st = !isFinite(Sx.R) || r < Sx.R - 0.004 ? 'in' : r > Sx.R + 0.004 ? 'out' : 'bord';
        const pts = somN(Sx, z, N);
        let somme = null;
        if(st === 'in' || (st === 'bord' && P.serie !== 'geo' && !(P.serie === 'log' && Math.abs(th % TAU) < 1e-9))){
          if(Sx.S) somme = Sx.S(z);
          else { const q = somN(Sx, z, 20000); somme = q[q.length - 1]; }
        }
        // plan de z
        const sz = compact ? Math.min(H * 0.32, 150) : Math.min(W * 0.36, H - 120), cz = compact ? [16 + sz / 2, 30 + sz / 2] : [26 + sz / 2, 56 + sz / 2], sc = sz / 2 / 2.2;
        ctx.save(); ctx.beginPath(); ctx.rect(cz[0] - sz / 2, cz[1] - sz / 2, sz, sz); ctx.clip();
        ctx.fillStyle = C.green; ctx.globalAlpha = 0.12;
        if(isFinite(Sx.R)){ ctx.beginPath(); ctx.arc(cz[0], cz[1], Sx.R * sc, 0, TAU); ctx.fill(); } else ctx.fillRect(cz[0] - sz / 2, cz[1] - sz / 2, sz, sz);
        ctx.globalAlpha = 1; ctx.restore();
        M.pointe(ctx, cz[0] - sz / 2, cz[1], cz[0] + sz / 2 + 6, cz[1], C.muted, 1.2); M.pointe(ctx, cz[0], cz[1] + sz / 2, cz[0], cz[1] - sz / 2 - 6, C.muted, 1.2);
        if(isFinite(Sx.R)){ ctx.strokeStyle = C.green; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cz[0], cz[1], Sx.R * sc, 0, TAU); ctx.stroke(); }
        else { ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cz[0], cz[1], sc, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
        const zc = st === 'in' ? C.green : st === 'out' ? C.accent : C.amber, zp = [cz[0] + z[0] * sc, cz[1] - z[1] * sc];
        M.trait(ctx, [cz, zp], C.ink, 1.4); M.disque(ctx, zp[0], zp[1], 6, zc);
        M.txt(ctx, 'z', zp[0] + 10, zp[1] - 8, C.ink, 'left', 15, true, true);
        if(compact){ M.txt(ctx, 'plan de z', cz[0] + sz / 2 + 14, cz[1] - 20, C.ink, 'left', 13, true); M.txt(ctx, isFinite(Sx.R) ? 'disque de convergence' : 'rayon infini :', cz[0] + sz / 2 + 14, cz[1], C.green, 'left', 13); M.txt(ctx, isFinite(Sx.R) ? 'de rayon R = 1' : 'tout le plan', cz[0] + sz / 2 + 14, cz[1] + 18, C.green, 'left', 13); }
        else { M.txt(ctx, 'plan de la variable z', cz[0] - sz / 2, 24, C.ink, 'left', 13, true); M.txt(ctx, isFinite(Sx.R) ? 'disque de convergence : R = 1' : 'rayon infini : tout le plan', cz[0] - sz / 2, cz[1] + sz / 2 + 18, C.green, 'left', 13); }
        // sommes partielles : même échelle sur les deux axes
        const gp = compact ? { x: 50, y: 30 + sz + 46, l: W - 70, h: H - (30 + sz + 46) - 30 } : { x: 26 + sz + 70, y: 56, l: W - (26 + sz + 70) - 24, h: H - 96 };
        const tous = pts.concat(somme ? [somme] : [], [[0, 0]]);
        let ax = Math.min(...tous.map(p => p[0])), bx = Math.max(...tous.map(p => p[0])), ay = Math.min(...tous.map(p => p[1])), by = Math.max(...tous.map(p => p[1]));
        const sp = Math.max(bx - ax, by - ay, 0.5) * 1.12, mx = (ax + bx) / 2, my = (ay + by) / 2, k = Math.min(gp.l, gp.h) / sp;
        const o = { xmin: mx - gp.l / 2 / k, xmax: mx + gp.l / 2 / k, ymin: my - gp.h / 2 / k, ymax: my + gp.h / 2 / k };
        const pas = I.pasRond((o.xmax - o.xmin) / 5), dec = Math.max(0, -Math.floor(Math.log10(pas) + 1e-9));
        const gr = (a, b) => { const t = []; for(let v = Math.ceil(a / pas) * pas; v <= b + 1e-12; v += pas) t.push(+v.toFixed(12)); return t; };
        const ft = v => Math.abs(v) >= 1e5 ? sci(v, 0) : nb(v, dec);
        const Rp = M.repereToile(T, gp, Object.assign(o, { gx: gr(o.xmin, o.xmax), gy: gr(o.ymin, o.ymax), fx: ft, fy: ft, nomX: 'Re', nomY: 'Im', titre: 'sommes partielles S₀, S₁, …, S' + ind(N) }));
        ctx.save(); ctx.beginPath(); ctx.rect(gp.x, gp.y, gp.l, gp.h); ctx.clip();
        M.trait(ctx, pts.map(p => [Rp.X(p[0]), Rp.Y(p[1])]), T.chap, 1.5);
        pts.forEach((p, i) => M.disque(ctx, Rp.X(p[0]), Rp.Y(p[1]), i === N ? 5.5 : 2.6, T.chap));
        if(somme){ ctx.strokeStyle = C.green; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(Rp.X(somme[0]), Rp.Y(somme[1]), 8, 0, TAU); ctx.stroke(); M.txt(ctx, 'somme', Rp.X(somme[0]) + 12, Rp.Y(somme[1]) - 12, C.green, 'left', 13, true); }
        ctx.restore();
        const SN = pts[N];
        if(st === 'in') S.badge(isFinite(Sx.R) ? '|z| < R : convergence absolue, Sₙ tend vers la somme' : 'Rayon infini : convergence absolue pour tout z');
        else if(st === 'out') S.badge('|z| > R : les termes ne tendent pas vers 0, divergence grossière', 'critique');
        else S.badge('|z| = R : ' + Sx.bord(z));
        S.info([['Série, rayon', Sx.nom + ', R = ' + (isFinite(Sx.R) ? '1' : '+∞')], ['Point z', fc(z, 3)], ['Somme partielle S' + ind(N), fc(SN, 4)],
          ['Somme S(z)', somme ? fc(somme, 4) + (Sx.S ? '' : ' (valeur approchée)') : 'aucune : série divergente'],
          somme ? ['Écart |S(z) − S' + ind(N) + '|', sci(cx.mod([somme[0] - SN[0], somme[1] - SN[1]]), 1)] : ['Module |S' + ind(N) + '|', Math.abs(cx.mod(SN)) >= 1e5 ? sci(cx.mod(SN), 2) : nb(cx.mod(SN), 3)]]);
        return { st, R: Sx.R };
      }

      const gA = { x: 52, y: 44, l: W - 82, h: (H - 122) * 0.6 }, gB = { x: 52, y: gA.y + gA.h + 58, l: W - 82, h: (H - 122) * 0.4 };
      const grad = (a, b, n) => { const p = I.pasRond((b - a) / n), t = []; for(let v = Math.ceil(a / p) * p; v <= b + 1e-9; v += p) t.push(+v.toFixed(10)); return t; };
      const fmt = v => nb(v, v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2);

      if(mode === 'dse'){
        visible('al', P.fn === 'bin');
        const D = Object.assign({}, DSE[P.fn]);
        if(P.fn === 'bin'){ D.a = binom(P.al); D.f = x => x > -1 || (x === -1 && P.al > 0) ? Math.pow(1 + x, P.al) : NaN; D.nom = '(1 + x)ᵅ avec α = ' + nb(P.al, 1); if(Math.abs(P.al - Math.round(P.al)) < 1e-9 && P.al >= 0) D.R = Infinity; D.bords = x => x > 0 ? (P.al > -1 ? 'converge' : 'diverge') : (P.al > 0 ? 'converge' : 'diverge'); }
        const N = P.deg, x0 = P.x0, SN = x => somme(D.a, N, x);
        const [xa, xb] = D.x, [ya, yb] = D.y;
        const RA = M.repereToile(T, gA, { xmin: xa, xmax: xb, ymin: ya, ymax: yb, gx: grad(xa, xb, 6), gy: grad(ya, yb, 4), fx: fmt, fy: fmt, nomX: 'x', titre: 'f = ' + D.nom + ' (noir) et sa somme partielle S' + ind(N) + ' (couleur)' });
        ctx.save(); ctx.beginPath(); ctx.rect(gA.x, gA.y, gA.l, gA.h); ctx.clip();
        if(isFinite(D.R)){ ctx.fillStyle = C.green; ctx.globalAlpha = 0.1; ctx.fillRect(RA.X(Math.max(xa, -D.R)), gA.y, RA.X(Math.min(xb, D.R)) - RA.X(Math.max(xa, -D.R)), gA.h); ctx.globalAlpha = 1; }
        M.courbe(T, RA, D.f, xa, xb, C.ink, 2); M.courbe(T, RA, SN, xa, xb, T.chap, 2.4);
        if(x0 >= xa && x0 <= xb){ M.trait(ctx, [[RA.X(x0), gA.y], [RA.X(x0), gA.y + gA.h]], C.muted, 1, [3, 3]); const v = SN(x0); if(v >= ya && v <= yb) M.disque(ctx, RA.X(x0), RA.Y(v), 5, T.chap); }
        ctx.restore();
        // erreur en échelle logarithmique
        const RB = M.repereToile(T, gB, { xmin: xa, xmax: xb, ymin: -12, ymax: 4, gx: grad(xa, xb, 6), gy: [-12, -8, -4, 0, 4], fx: fmt, fy: v => '10' + M.exp(v), axeY: xa, axeX: -12, nomX: 'x', titre: 'erreur |f(x) − S' + ind(N) + '(x)| (échelle logarithmique)' });
        ctx.save(); ctx.beginPath(); ctx.rect(gB.x, gB.y, gB.l, gB.h); ctx.clip();
        if(isFinite(D.R)){ ctx.fillStyle = C.green; ctx.globalAlpha = 0.1; ctx.fillRect(RB.X(Math.max(xa, -D.R)), gB.y, RB.X(Math.min(xb, D.R)) - RB.X(Math.max(xa, -D.R)), gB.h); ctx.globalAlpha = 1; }
        M.courbe(T, RB, x => { const e = Math.abs(D.f(x) - SN(x)); return isFinite(e) ? Math.log10(Math.max(e, 1e-16)) : NaN; }, xa, xb, C.accent, 2);
        if(x0 >= xa && x0 <= xb) M.trait(ctx, [[RB.X(x0), gB.y], [RB.X(x0), gB.y + gB.h]], C.muted, 1, [3, 3]);
        ctx.restore();
        const fx0 = D.f(x0), sx0 = SN(x0), err = Math.abs(fx0 - sx0), suiv = D.a(N + 1) * Math.pow(x0, N + 1);
        const ab = Math.abs(x0), dedans = !isFinite(D.R) || ab < D.R - 1e-9, bord = isFinite(D.R) && Math.abs(ab - D.R) < 1e-9;
        if(!isFinite(fx0)) S.badge('x₀ hors du domaine de définition de f', 'critique');
        else if(!isFinite(D.R)) S.badge('Rayon infini : Sₙ(x₀) → f(x₀) pour tout x₀, plus lentement quand |x₀| grandit');
        else if(dedans) S.badge('|x₀| < R = 1 : Sₙ(x₀) → f(x₀) quand N augmente');
        else if(bord) S.badge('|x₀| = R : au bord, ' + (D.bords ? D.bords(x0) : 'étude à part'));
        else S.badge('|x₀| > R = 1 : la série diverge, Sₙ(x₀) s\'éloigne de f(x₀)', 'critique');
        S.info([['Rayon de convergence', isFinite(D.R) ? '1' : '+∞'], ['f(x₀)', isFinite(fx0) ? nb(fx0, 6) : 'non définie'], ['S' + ind(N) + '(x₀)', Math.abs(sx0) >= 1e5 ? sci(sx0, 3) : nb(sx0, 6)],
          ['Erreur |f(x₀) − S' + ind(N) + '(x₀)|', isFinite(err) ? sci(err, 2) : '—'], ['Terme suivant a' + ind(N + 1) + ' x₀' + M.exp(N + 1), sci(suiv, 2)]]);
        return { err };
      }

      if(mode === 'edo'){
        const eq = P.eq, N = P.deg;
        visible('al', eq === 'binome'); visible('a0', eq === 'ordre2'); visible('a1', eq === 'ordre2'); visible('x0', eq === 'nul');
        // coefficients par la relation de récurrence
        const a = [];
        if(eq === 'binome'){ a[0] = 1; for(let n = 0; n < 60; n++) a[n + 1] = (P.al - n) / (n + 1) * a[n]; }
        else if(eq === 'ordre2'){ a[0] = P.a0; a[1] = P.a1; for(let n = 0; n < 60; n++) a[n + 2] = 2 * a[n] / (n + 2); }
        else { a[0] = 0; a[1] = 1; for(let n = 1; n < 60; n++) a[n + 1] = n * a[n]; }
        const SN = x => { let s = 0; for(let n = N; n >= 0; n--) s = s * x + a[n]; return s; };
        // solution exacte : (1+x)^α, ou a₀e^{x²} + a₁e^{x²}∫₀ˣe^{−t²}dt (Simpson)
        const gauss = x => { const m = 200, h = x / m; let s = 1 + Math.exp(-x * x); for(let i = 1; i < m; i++) s += (i % 2 ? 4 : 2) * Math.exp(-(i * h) * (i * h)); return s * h / 3; };
        const exact = eq === 'binome' ? (x => x > -1 ? Math.pow(1 + x, P.al) : NaN) : (x => Math.exp(x * x) * (P.a0 + P.a1 * gauss(x)));
        if(eq !== 'nul'){
          const xa = eq === 'binome' ? -1.5 : -2, xb = 2, ya = eq === 'binome' ? -1 : -6, yb = eq === 'binome' ? 4 : 12;
          const RA = M.repereToile(T, gA, { xmin: xa, xmax: xb, ymin: ya, ymax: yb, gx: grad(xa, xb, 6), gy: grad(ya, yb, 4), fx: fmt, fy: fmt, nomX: 'x', titre: 'solution (noir) et somme partielle S' + ind(N) + ' de la série (couleur)' });
          ctx.save(); ctx.beginPath(); ctx.rect(gA.x, gA.y, gA.l, gA.h); ctx.clip();
          if(eq === 'binome' && !(Math.abs(P.al - Math.round(P.al)) < 1e-9 && P.al >= 0)){ ctx.fillStyle = C.green; ctx.globalAlpha = 0.1; ctx.fillRect(RA.X(-1), gA.y, RA.X(1) - RA.X(-1), gA.h); ctx.globalAlpha = 1; }
          M.courbe(T, RA, exact, xa, xb, C.ink, 2); M.courbe(T, RA, SN, xa, xb, T.chap, 2.4);
          ctx.restore();
        } else {
          // rayon nul : les termes |aₙ x₀ⁿ| = (n−1)!|x₀|ⁿ décroissent puis explosent
          const x0 = Math.max(0.02, Math.abs(P.x0));
          const RA = M.repereToile(T, gA, { xmin: 0, xmax: 41, ymin: -10, ymax: 10, gx: [10, 20, 30, 40], gy: [-10, -5, 0, 5, 10], fx: v => nb(v, 0), fy: v => '10' + M.exp(v), axeY: 0, axeX: -10, nomX: 'n', titre: 'termes |aₙ xⁿ| = (n − 1)! |x|ⁿ en x = ' + nb(x0, 2) + ' (échelle logarithmique)' });
          ctx.save(); ctx.beginPath(); ctx.rect(gA.x, gA.y - 4, gA.l, gA.h + 8); ctx.clip();
          for(let n = 1; n <= 40; n++){ const v = Math.log10(fact(n - 1)) + n * Math.log10(x0); M.disque(ctx, RA.X(n), RA.Y(Math.max(-10.5, Math.min(10.5, v))), n <= N ? 4 : 2.5, n <= N ? T.chap : C.muted); }
          ctx.restore();
        }
        // coefficients |aₙ| (échelle logarithmique)
        const lg = a.slice(0, 31).map(v => v ? Math.log10(Math.abs(v)) : null), ok = lg.filter(v => v !== null);
        const lo = Math.floor(Math.min(-2, ...ok)), hi = Math.ceil(Math.max(1, ...ok));
        const RB = M.repereToile(T, gB, { xmin: -0.5, xmax: 30.5, ymin: lo, ymax: hi, gx: [0, 10, 20, 30], gy: grad(lo, hi, 4).filter(v => v % 1 === 0), fx: v => nb(v, 0), fy: v => '10' + M.exp(v), axeY: -0.5, axeX: lo, nomX: 'n', titre: 'coefficients |aₙ| donnés par la récurrence (échelle logarithmique)' });
        const bw = gB.l / 31 * 0.6;
        lg.forEach((v, n) => { if(v === null) return; ctx.fillStyle = n <= N ? T.chap : C.muted; ctx.globalAlpha = n <= N ? 0.85 : 0.45; ctx.fillRect(RB.X(n) - bw / 2, RB.Y(v), bw, RB.Y(lo) - RB.Y(v)); ctx.globalAlpha = 1; });
        if(eq === 'binome'){
          const ent = Math.abs(P.al - Math.round(P.al)) < 1e-9 && P.al >= 0;
          S.badge(ent ? 'α entier naturel : la série s\'arrête, polynôme, rayon infini' : 'Rapport |aₙ₊₁/aₙ| = |α − n|/(n + 1) → 1 : rayon R = 1');
          S.info([['Équation', '(1 + x)y\' = αy, y(0) = 1'], ['Récurrence', 'aₙ₊₁ = (α − n) aₙ/(n + 1)'], ['Premiers coefficients', a.slice(0, 5).map(v => nb(v, 3)).join(' ; ')], ['Rayon', ent ? '+∞ (polynôme)' : '1'], ['S' + ind(N) + '(0,5) et (1,5)ᵅ', nb(SN(0.5), 5) + ' et ' + nb(Math.pow(1.5, P.al), 5)]]);
        } else if(eq === 'ordre2'){
          S.badge('aₙ₊₂ = 2aₙ/(n + 2) : rayon infini, solutions DSE sur ℝ (espace de dimension 2)');
          S.info([['Équation', 'y\'\' − 2xy\' − 2y = 0'], ['Récurrence', 'aₙ₊₂ = 2aₙ/(n + 2)'], ['Indices pairs', 'a₂ₚ = a₀/p! : somme a₀ exp(x²)'], ['Indices impairs', 'a₂ₚ₊₁ = 4ᵖ p! a₁/(2p + 1)!'], ['S' + ind(N) + '(1) et solution en 1', nb(SN(1), 5) + ' et ' + nb(exact(1), 5)]]);
        } else {
          const x0 = Math.max(0.02, Math.abs(P.x0)), nmin = Math.max(1, Math.round(1 / x0));
          S.badge('aₙ = (n − 1)! : rayon nul, aucune solution développable en série entière', 'critique');
          S.info([['Équation', 'x²y\' − y = −x'], ['Récurrence', 'a₀ = 0, a₁ = 1, aₙ₊₁ = n aₙ'], ['Rapport des termes', '|aₙ₊₁xⁿ⁺¹/(aₙxⁿ)| = n|x| → +∞'], ['Plus petit terme en x = ' + nb(x0, 2), 'vers n ≈ 1/|x| ≈ ' + nmin], ['Conclusion', 'synthèse impossible : R = 0']]);
        }
        return { eq };
      }
    }
  });
  if(dessiner) window.drawSen = dessiner;
})();
