/* ===== Intelligence artificielle — apprentissage automatique, 2ᵉ année (ia, préfixe ia) =====
   Schémas interactifs du cours (§3 : complexité d'un modèle, erreurs d'entraînement et de validation, sous- et
   surapprentissage ; §6 : descente de gradient sur la perte d'une régression linéaire, taux d'apprentissage et
   standardisation ; §7 : k plus proches voisins, frontière de décision ; §8 : fonctions d'activation et leurs
   dérivées) et simulateur « Apprentissage » (drawIa) : régression (caractéristiques choisies, MSE, RMSE, R² sur
   l'entraînement et le test), classification par k plus proches voisins (matrice de confusion, exactitude,
   précision, rappel, spécificité), petit réseau de neurones entraîné dans la page par descente de gradient
   (couche cachée, activation, taux d'apprentissage, époques). Données inventées, tirées par un générateur à
   graine fixe (résultats reproductibles). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, sci = I.sci;
  const moins = t => String(t).replace(/-/g, '−');
  const courbe = (f, pts, cls, w, tiret) => f.el('polyline', Object.assign({ points: I.pts(pts), class: cls, fill: 'none', 'stroke-width': w || 2.2 }, tiret ? { 'stroke-dasharray': tiret } : {}));
  function alea(graine){ let s = graine >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  const gauss = r => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(TAU * r());
  function cadre(f, g, o){
    const { el, texte } = f, X = v => g.x + (v - o.xmin) / (o.xmax - o.xmin) * g.l, Y = v => g.y + g.h - (v - o.ymin) / (o.ymax - o.ymin) * g.h;
    (o.gx || []).forEach((v, i, t) => { el('line', { x1: X(v), y1: g.y, x2: X(v), y2: g.y + g.h, class: 'sk-grid' }); if(o.fx) texte(f.svg, X(v), g.y + g.h + 15, o.fx(v), { class: 'lab-muted', 'text-anchor': i > 0 && i === t.length - 1 ? 'end' : 'middle' }); });
    (o.gy || []).forEach(v => { el('line', { x1: g.x, y1: Y(v), x2: g.x + g.l, y2: Y(v), class: 'sk-grid' }); if(o.fy) texte(f.svg, g.x - 5, Y(v) + 4, o.fy(v), { class: 'lab-muted', 'text-anchor': 'end' }); });
    el('rect', { x: g.x, y: g.y, width: g.l, height: g.h, class: 'sk-axis', fill: 'none' });
    if(o.ty) texte(f.svg, g.x + 4, g.y - 6, o.ty, { class: 'lab-muted' });
    if(o.tx) texte(f.svg, g.x + g.l, g.y + g.h + (o.fx ? 30 : 15), o.tx, { class: 'lab-muted', 'text-anchor': 'end' });
    return { X, Y, Yc: v => Y(Math.max(o.ymin, Math.min(o.ymax, v))) };
  }

  /* ---------- moindres carrés par QR (Householder) : minimise ‖A w − y‖ ---------- */
  function moindresCarres(A, y){
    const m = A.length, n = A[0].length, R = A.map(r => r.slice()), b = y.slice();
    for(let k = 0; k < n; k++){
      let nrm = 0; for(let i = k; i < m; i++) nrm += R[i][k] * R[i][k]; nrm = Math.sqrt(nrm); if(nrm < 1e-14) continue;
      const a = R[k][k] > 0 ? -nrm : nrm, v = []; for(let i = 0; i < m; i++) v.push(i < k ? 0 : R[i][k]); v[k] -= a;
      const vv = v.reduce((s, x) => s + x * x, 0); if(vv < 1e-300) continue;
      for(let j = k; j < n; j++){ let s = 0; for(let i = k; i < m; i++) s += v[i] * R[i][j]; s *= 2 / vv; for(let i = k; i < m; i++) R[i][j] -= s * v[i]; }
      let s = 0; for(let i = k; i < m; i++) s += v[i] * b[i]; s *= 2 / vv; for(let i = k; i < m; i++) b[i] -= s * v[i];
    }
    const w = new Array(n).fill(0); for(let i = n - 1; i >= 0; i--){ let s = b[i]; for(let j = i + 1; j < n; j++) s -= R[i][j] * w[j]; w[i] = Math.abs(R[i][i]) > 1e-12 ? s / R[i][i] : 0; }
    return w;
  }
  const poly = (w, x) => w.reduce((s, c, k) => s + c * Math.pow(x, k), 0);
  const rmse = (xs, ys, fn) => Math.sqrt(xs.reduce((s, x, i) => s + (ys[i] - fn(x)) ** 2, 0) / xs.length);

  /* §3 — complexité : régression polynomiale d'un signal bruité, erreurs d'entraînement et de validation */
  const vrai = x => Math.sin(Math.PI * x) + 0.3 * x;
  const DONNEES = (() => { const r = alea(2027), tr = [], va = []; for(let i = 0; i < 12; i++){ const x = -1 + 2 * (i + 0.5) / 12 + 0.05 * gauss(r); tr.push([x, vrai(x) + 0.18 * gauss(r)]); } for(let i = 0; i < 40; i++){ const x = -1 + 2 * r(); va.push([x, vrai(x) + 0.18 * gauss(r)]); } return { tr, va }; })();
  const ajuste = d => moindresCarres(DONNEES.tr.map(([x]) => Array.from({ length: d + 1 }, (_, k) => Math.pow(x, k))), DONNEES.tr.map(p => p[1]));
  I.figure('ia-complexite', {
    titre: 'Complexité d\'un modèle : l\'erreur d\'entraînement baisse toujours, l\'erreur de validation remonte',
    vue: [560, 300], vueEtroite: [360, 460],
    reglages: [{ id: 'd', lib: 'Degré du polynôme (complexité)', min: 0, max: 11, pas: 1, val: 3, fmt: v => nb(v, 0) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, w = ajuste(P.d);
      const g = N ? { x: 36, y: 78, l: 310, h: 190 } : { x: 36, y: 62, l: 290, h: 200 };
      const G = cadre(f, g, { xmin: -1.05, xmax: 1.05, ymin: -1.8, ymax: 1.8, gy: [0], fy: () => '0', ty: 'données et modèle' });
      DONNEES.va.forEach(([x, y]) => el('circle', { cx: G.X(x), cy: G.Yc(y), r: 3, class: 'fl-muted-soft sk-muted' }));
      DONNEES.tr.forEach(([x, y]) => el('circle', { cx: G.X(x), cy: G.Yc(y), r: 4.5, class: 'fl-chap' }));
      const q = []; for(let i = 0; i <= 300; i++){ const x = -1.05 + 2.1 * i / 300; q.push([G.X(x), G.Yc(poly(w, x))]); } courbe(f, q, 'sk-accent', 2.2);
      // erreurs en fonction du degré
      const ge = N ? { x: 50, y: 310, l: 296, h: 116 } : { x: 380, y: 62, l: 166, h: 200 };
      const E = cadre(f, ge, { xmin: 0, xmax: 11, ymin: 0, ymax: 0.8, gx: [0, 3, 6, 9], fx: v => nb(v, 0), gy: [0, 0.4, 0.8], fy: v => nb(v, 1), ty: 'RMSE', tx: 'degré' });
      const et = [], ev = []; for(let d = 0; d <= 11; d++){ const wd = ajuste(d); et.push([E.X(d), E.Yc(rmse(DONNEES.tr.map(p => p[0]), DONNEES.tr.map(p => p[1]), x => poly(wd, x)))]); ev.push([E.X(d), E.Yc(rmse(DONNEES.va.map(p => p[0]), DONNEES.va.map(p => p[1]), x => poly(wd, x)))]); }
      courbe(f, et, 'sk-chap', 2); courbe(f, ev, 'sk-accent2', 2);
      el('circle', { cx: et[P.d][0], cy: et[P.d][1], r: 5, class: 'fl-chap' }); el('circle', { cx: ev[P.d][0], cy: ev[P.d][1], r: 5, class: 'fl-accent2' });
      texte(f.svg, ge.x + ge.l - 4, ge.y + 14, 'validation', { class: 'lab-accent2', 'text-anchor': 'end' }); texte(f.svg, ge.x + ge.l - 4, ge.y + 30, 'entraînement', { class: 'lab-chap', 'text-anchor': 'end' });
      const rt = rmse(DONNEES.tr.map(p => p[0]), DONNEES.tr.map(p => p[1]), x => poly(w, x)), rv = rmse(DONNEES.va.map(p => p[0]), DONNEES.va.map(p => p[1]), x => poly(w, x));
      const etat = P.d <= 2 ? 'sous-apprentissage : modèle trop simple, les deux erreurs sont grandes' : P.d >= 6 ? 'surapprentissage : le modèle apprend le bruit, la validation se dégrade' : 'bon compromis : erreur de validation minimale';
      texte(f.svg, 12, 22, 'degré ' + P.d + ' : RMSE entraînement ' + nb(rt, 3) + ', validation ' + nb(Math.min(rv, 99), 3), { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? etat.split(' : ')[0] : etat, { class: P.d <= 2 || P.d >= 6 ? 'lab-accent2' : 'lab-green' });
      if(N) texte(f.svg, 12, 58, 'points pleins : entraînement (12) ; gris : validation', { class: 'lab-muted' });
      return {};
    }
  });

  /* §6 — descente de gradient sur la MSE d'une régression affine (w₀, w₁) */
  const REG = (() => { const r = alea(77), x = [], y = []; for(let i = 0; i < 30; i++){ const xi = 10 * r(); x.push(xi); y.push(2 + 0.8 * xi + 0.8 * gauss(r)); } return { x, y }; })();
  function descente(xs, ys, eta, n, w0){ let w = w0.slice(); const chemin = [w.slice()], N = xs.length;
    for(let p = 0; p < n; p++){ let g0 = 0, g1 = 0; for(let i = 0; i < N; i++){ const e = ys[i] - (w[0] + w[1] * xs[i]); g0 += -2 / N * e; g1 += -2 / N * e * xs[i]; } w = [w[0] - eta * g0, w[1] - eta * g1]; chemin.push(w.slice()); if(!isFinite(w[0]) || Math.abs(w[0]) > 1e6) break; }
    return chemin; }
  const mse = (xs, ys, w) => xs.reduce((s, x, i) => s + (ys[i] - w[0] - w[1] * x) ** 2, 0) / xs.length;
  I.figure('ia-gradient', {
    titre: 'Descente de gradient sur la perte d\'une régression affine : taux d\'apprentissage et standardisation',
    vue: [560, 320], vueEtroite: [360, 470],
    reglages: [
      { id: 'eta', lib: 'Taux d\'apprentissage η (échelle logarithmique)', min: -3, max: 0.3, pas: 0.01, val: -1.3, fmt: v => nb(Math.pow(10, v), Math.pow(10, v) < 0.01 ? 4 : 3) },
      { id: 'n', lib: 'Itérations', min: 0, max: 200, pas: 1, val: 40, fmt: v => nb(v, 0) },
      { id: 'std', type: 'case', lib: 'Caractéristique standardisée', val: true }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, eta = Math.pow(10, P.eta);
      const mx = REG.x.reduce((a, b) => a + b, 0) / 30, sx = Math.sqrt(REG.x.reduce((a, b) => a + (b - mx) ** 2, 0) / 30), xs = P.std ? REG.x.map(x => (x - mx) / sx) : REG.x;
      const opt = moindresCarres(xs.map(x => [1, x]), REG.y), ch = descente(xs, REG.y, eta, P.n, [0, 0]);
      // fenêtre autour de l'optimum
      const s0 = P.std ? 6 : 8, s1 = P.std ? 6 : 1.6, w0a = opt[0] - s0, w0b = opt[0] + s0, w1a = opt[1] - s1, w1b = opt[1] + s1;
      const g = N ? { x: 44, y: 80, l: 300, h: 260 } : { x: 48, y: 60, l: 300, h: 236 };
      const G = cadre(f, g, { xmin: w0a, xmax: w0b, ymin: w1a, ymax: w1b, ty: 'w₁', tx: 'w₀' });
      // lignes de niveau de la MSE
      const Jopt = mse(xs, REG.y, opt), cid = f.id + '-clip', defs = el('defs', {}), cp = el('clipPath', { id: cid }, defs);
      el('rect', { x: g.x, y: g.y, width: g.l, height: g.h }, cp);
      const grp = el('g', { 'clip-path': 'url(#' + cid + ')' });
      [1.5, 3, 6, 12, 25, 50, 100].forEach(k => {
        const q = []; // ellipse : recherche par rayons depuis l'optimum
        for(let a = 0; a <= 120; a++){ const t = TAU * a / 120, u = [Math.cos(t) * s0, Math.sin(t) * s1]; let lo = 0, hi = 1;
          const val = r => mse(xs, REG.y, [opt[0] + r * u[0], opt[1] + r * u[1]]) - Jopt * k;
          while(val(hi) < 0 && hi < 64) hi *= 2; for(let it = 0; it < 30; it++){ const m = (lo + hi) / 2; if(val(m) < 0) lo = m; else hi = m; }
          q.push([G.X(opt[0] + lo * u[0]), G.Y(opt[1] + lo * u[1])]); }
        el('polyline', { points: I.pts(q), class: 'sk-grid', fill: 'none', 'stroke-width': 1.2 }, grp);
      });
      const clip = p => [Math.max(g.x, Math.min(g.x + g.l, p[0])), Math.max(g.y, Math.min(g.y + g.h, p[1]))];
      const pts = ch.map(w => clip([G.X(w[0]), G.Y(w[1])]));
      courbe(f, pts, 'sk-accent', 1.6); pts.forEach((p, i) => { if(i < 60 || i === pts.length - 1) el('circle', { cx: p[0], cy: p[1], r: i === pts.length - 1 ? 5 : 2.5, class: i === pts.length - 1 ? 'fl-accent' : 'fl-accent' }); });
      el('circle', { cx: G.X(opt[0]), cy: G.Y(opt[1]), r: 5, class: 'fl-green' });
      const wf = ch[ch.length - 1], J = mse(xs, REG.y, wf), diverge = !isFinite(J) || J > 1e4 * Jopt + 1e3;
      // condition η < 2/λmax (hessienne 2/N XᵀX)
      const a = 2, b = 2 * xs.reduce((s, x) => s + x, 0) / 30, c = 2 * xs.reduce((s, x) => s + x * x, 0) / 30, lmax = (a + c) / 2 + Math.sqrt(((a - c) / 2) ** 2 + b * b);
      texte(f.svg, 12, 22, 'après ' + P.n + ' itérations : MSE = ' + (diverge ? 'divergence' : nb(J, 3)) + ' (minimum ' + nb(Jopt, 3) + ')', { class: 'lab-b' + (diverge ? ' lab-accent2' : '') });
      texte(f.svg, 12, 40, 'convergence si η < 2/λmax = ' + nb(2 / lmax, 3) + (P.std ? ' ; ellipses rondes : descente directe' : ' ; ellipses étirées : zigzags et lenteur'), { class: 'lab-muted' });
      if(!N){ const gx = 380, yy = 80; texte(f.svg, gx, yy, 'point vert : moindres carrés', { class: 'lab-green' }); texte(f.svg, gx, yy + 20, 'points bleus : itérés w⁽ᵖ⁾', { class: 'lab-accent' }); texte(f.svg, gx, yy + 40, 'courbes : lignes de niveau', { class: 'lab-muted' }); texte(f.svg, gx, yy + 70, 'w⁽ᵖ⁺¹⁾ = w⁽ᵖ⁾ − η ∇J', { class: 'lab-b' }); }
      return {};
    }
  });

  /* §7 — k plus proches voisins : vote des k voisins, frontière de décision */
  const KNN = (() => { const r = alea(31), pts = []; for(let i = 0; i < 40; i++){ const c = i % 2, cx = c ? 0.62 : 0.38, cy = c ? 0.42 : 0.58; pts.push([cx + 0.17 * gauss(r), cy + 0.17 * gauss(r), c]); } return pts; })();
  const vote = (pts, x, y, k) => { const d = pts.map(p => [Math.hypot(p[0] - x, p[1] - y), p[2]]).sort((a, b) => a[0] - b[0]).slice(0, k); const s = d.reduce((a, b) => a + b[1], 0); return { c: s * 2 > k ? 1 : 0, voisins: d }; };
  I.figure('ia-knn', {
    titre: 'k plus proches voisins : une donnée prend la classe majoritaire de ses k voisins',
    vue: [560, 320], vueEtroite: [360, 430],
    reglages: [
      { id: 'k', lib: 'Nombre de voisins k', min: 1, max: 21, pas: 2, val: 5, fmt: v => nb(v, 0) },
      { id: 'qx', lib: 'Position de la donnée nouvelle (abscisse)', min: 0.05, max: 0.95, pas: 0.01, val: 0.5, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, S = N ? 300 : 260, ox = N ? 30 : 30, oy = N ? 90 : 52, X = x => ox + S * x, Y = y => oy + S * (1 - y), qy = 0.5;
      // carte de décision (cases)
      const n = 26; for(let i = 0; i < n; i++) for(let j = 0; j < n; j++){ const x = (i + 0.5) / n, y = (j + 0.5) / n, c = vote(KNN, x, y, P.k).c; el('rect', { x: X(i / n), y: Y((j + 1) / n), width: S / n + 0.5, height: S / n + 0.5, class: c ? 'fl-accent-soft' : 'fl-green-soft' }); }
      el('rect', { x: ox, y: oy, width: S, height: S, class: 'sk-axis', fill: 'none' });
      const v = vote(KNN, P.qx, qy, P.k), R = v.voisins[v.voisins.length - 1][0];
      el('circle', { cx: X(P.qx), cy: Y(qy), r: R * S, class: 'sk-ink', fill: 'none', 'stroke-dasharray': '4 3', 'stroke-width': 1.2 });
      KNN.forEach(p => { const vois = v.voisins.some(q => Math.abs(q[0] - Math.hypot(p[0] - P.qx, p[1] - qy)) < 1e-12); el(p[2] ? 'rect' : 'circle', p[2] ? { x: X(p[0]) - 4.5, y: Y(p[1]) - 4.5, width: 9, height: 9, class: 'fl-accent', opacity: vois ? 1 : 0.55 } : { cx: X(p[0]), cy: Y(p[1]), r: 5, class: 'fl-green', opacity: vois ? 1 : 0.55 }); });
      el('path', { d: `M ${X(P.qx) - 8} ${Y(qy)} L ${X(P.qx)} ${Y(qy) - 8} L ${X(P.qx) + 8} ${Y(qy)} L ${X(P.qx)} ${Y(qy) + 8} Z`, class: v.c ? 'fl-accent sk-ink' : 'fl-green sk-ink' });
      const n1 = v.voisins.filter(q => q[1] === 1).length;
      texte(f.svg, 12, 22, 'k = ' + P.k + ' : ' + (P.k - n1) + ' rond(s), ' + n1 + ' carré(s) → classe « ' + (v.c ? 'carré' : 'rond') + ' »', { class: 'lab-b' });
      texte(f.svg, 12, 40, P.k === 1 ? 'k = 1 : frontière très découpée, sensible au bruit (surapprentissage)' : P.k >= 15 ? 'k grand : frontière lissée, les détails se perdent' : 'fond coloré : classe prédite en chaque point', { class: 'lab-muted' });
      if(!N){ const gx = 320; texte(f.svg, gx, 90, 'cercle en tirets : les k voisins', { class: 'lab-muted' }); texte(f.svg, gx, 110, 'losange : donnée à classer', { class: 'lab-muted' }); texte(f.svg, gx, 140, 'k impair : pas d\'égalité de vote', { class: 'lab-muted' }); texte(f.svg, gx, 160, 'aucun apprentissage : le jeu', { class: 'lab-muted' }); texte(f.svg, gx, 176, 'd\'entraînement est consulté', { class: 'lab-muted' }); texte(f.svg, gx, 192, 'à chaque prédiction', { class: 'lab-muted' }); }
      return {};
    }
  });

  /* §8 — fonctions d'activation et dérivées */
  const ACT = {
    sig: { f: z => 1 / (1 + Math.exp(-z)), d: z => { const s = 1 / (1 + Math.exp(-z)); return s * (1 - s); }, nom: 'sigmoïde σ' },
    tanh: { f: z => Math.tanh(z), d: z => 1 - Math.tanh(z) ** 2, nom: 'tanh' },
    relu: { f: z => Math.max(0, z), d: z => z > 0 ? 1 : 0, nom: 'ReLU' }
  };
  I.figure('ia-activation', {
    titre: 'Fonctions d\'activation : sigmoïde, tangente hyperbolique, ReLU, et leurs dérivées',
    vue: [560, 290], vueEtroite: [360, 380],
    reglages: [
      { id: 'z', lib: 'Entrée du neurone z', min: -6, max: 6, pas: 0.1, val: 1, fmt: v => moins(nb(v, 1)) },
      { id: 'der', type: 'case', lib: 'Dérivées (tirets)', val: true }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, g = N ? { x: 40, y: 80, l: 306, h: 250 } : { x: 44, y: 60, l: 502, h: 196 };
      const G = cadre(f, g, { xmin: -6, xmax: 6, ymin: -1.2, ymax: 2, gx: [-6, -3, 0, 3, 6], fx: v => moins(nb(v, 0)), gy: [-1, 0, 1, 2], fy: v => moins(nb(v, 0)), tx: 'z' });
      const C = { sig: 'chap', tanh: 'accent', relu: 'green' };
      Object.keys(ACT).forEach(k => { const q = [], qd = []; for(let i = 0; i <= 240; i++){ const z = -6 + 12 * i / 240; q.push([G.X(z), G.Yc(ACT[k].f(z))]); qd.push([G.X(z), G.Yc(ACT[k].d(z))]); } courbe(f, q, 'sk-' + C[k], 2.4); if(P.der) courbe(f, qd, 'sk-' + C[k], 1.4, '5 4'); el('circle', { cx: G.X(P.z), cy: G.Yc(ACT[k].f(P.z)), r: 5, class: 'fl-' + C[k] }); });
      el('line', { x1: G.X(P.z), y1: g.y, x2: G.X(P.z), y2: g.y + g.h, class: 'sk-ink', 'stroke-width': 1, 'stroke-dasharray': '3 3' });
      [['sig', -5.5, 'σ'], ['tanh', -5.5, 'tanh'], ['relu', 1.2, 'ReLU']].forEach(([k, z, l]) => texte(f.svg, G.X(z), G.Yc(ACT[k].f(z)) - 8, l, { class: 'lab-b lab-' + C[k] }));
      const v = k => nb(ACT[k].f(P.z), 3) + (P.der ? ' (dérivée ' + nb(ACT[k].d(P.z), 3) + ')' : '');
      texte(f.svg, 12, 22, 'σ(z) = ' + v('sig') + (N ? '' : ' ; tanh z = ' + v('tanh')), { class: 'lab-b' });
      texte(f.svg, 12, 40, (N ? 'tanh z = ' + v('tanh') : 'ReLU(z) = ' + v('relu') + (Math.abs(P.z) > 3 ? ' ; saturation : la dérivée de σ et de tanh est presque nulle' : '')), { class: 'lab-muted' });
      if(N) texte(f.svg, 12, 58, 'ReLU(z) = ' + v('relu'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('ia-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'reg';
    const P = {};
    const CTRL = { reg: ['mod', 'deg', 'br'], knn: ['jeu', 'kv', 'dist', 'br'], nn: ['jeu', 'H', 'act', 'eta', 'ep'] };
    const TOUS = ['mod', 'deg', 'br', 'jeu', 'kv', 'dist', 'H', 'act', 'eta', 'ep'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      $('deg-val').textContent = nb(P.deg, 0); $('br-val').textContent = nb(P.br, 2); $('kv-val').textContent = nb(P.kv, 0); $('H-val').textContent = nb(P.H, 0) + ' neurones';
      $('eta-val').textContent = nb(Math.pow(10, P.eta), 3); $('ep-val').textContent = nb(P.ep, 0);
    }
    function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) && !(c === 'deg' && P.mod !== 'poly') ? '' : 'none'; }); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
    function legende(ctx, C, x, y, items){ items.forEach(([lib, c, tiret], i) => { ctx.font = '12px ' + POL; const tw = ctx.measureText(lib).width, yy = y + 18 * i; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, yy - 8, tw + 34, 16); ctx.globalAlpha = 1; ligne(ctx, [[x, yy], [x + 22, yy]], c, 2, tiret ? [5, 3] : null); txt(ctx, lib, x + 28, yy, C.ink, 'left', 12); }); }
    const point = (ctx, x, y, c, r, carre) => { ctx.fillStyle = c; ctx.beginPath(); if(carre) ctx.rect(x - r, y - r, 2 * r, 2 * r); else ctx.arc(x, y, r || 4, 0, TAU); ctx.fill(); };

    // jeux de données de classification (2 classes, coordonnées dans [−1, 1]²), entraînement et test
    function jeu(nom, bruit, graine){
      const r = alea(graine), pts = [];
      for(let i = 0; i < 200; i++){
        let x, y, c;
        if(nom === 'nuages'){ c = i % 2; x = (c ? 0.35 : -0.35) + 0.35 * gauss(r) * (0.5 + bruit); y = (c ? -0.2 : 0.2) + 0.35 * gauss(r) * (0.5 + bruit); }
        else if(nom === 'cercle'){ const rr = i % 2 ? 0.25 + 0.25 * r() : 0.65 + 0.3 * r(), a = TAU * r(); c = i % 2; x = rr * Math.cos(a) + 0.12 * bruit * gauss(r); y = rr * Math.sin(a) + 0.12 * bruit * gauss(r); }
        else if(nom === 'xor'){ x = 2 * r() - 1; y = 2 * r() - 1; c = (x > 0) !== (y > 0) ? 1 : 0; x += 0.1 * bruit * gauss(r); y += 0.1 * bruit * gauss(r); }
        else { c = i % 2; const t = Math.PI * r(); x = c ? 1 - Math.cos(t) - 0.5 : Math.cos(t) - 0.5; y = c ? 0.25 - Math.sin(t) * 0.8 + 0.1 : Math.sin(t) * 0.8 - 0.15; x = x * 0.75 + 0.12 * bruit * gauss(r); y = y * 0.9 + 0.12 * bruit * gauss(r); }
        pts.push([Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y)), c]);
      }
      return { tr: pts.slice(0, 140), te: pts.slice(140) };
    }
    // réseau 2 → H → 1 (sortie sigmoïde, perte d'entropie croisée), descente de gradient par lots ; instantanés
    let cacheNN = { cle: '', snaps: null };
    function entrainer(data, H, act, eta, epMax){
      const cle = [P.jeu, H, act, eta, epMax].join('|'); if(cacheNN.cle === cle) return cacheNN.snaps;
      const r = alea(99 + H), A = ACT[act], W1 = [], b1 = [], W2 = []; let b2 = 0;
      for(let h = 0; h < H; h++){ W1.push([gauss(r) * 1.2, gauss(r) * 1.2]); b1.push(0.1 * gauss(r)); W2.push(gauss(r) * 0.8); }
      const snaps = [], copie = () => ({ W1: W1.map(w => w.slice()), b1: b1.slice(), W2: W2.slice(), b2 }), tr = data.tr, n = tr.length;
      const perte = (pts, M) => { let s = 0, err = 0; pts.forEach(([x, y, c]) => { const p = sortie(M, x, y, act); s -= c ? Math.log(p + 1e-12) : Math.log(1 - p + 1e-12); if((p > 0.5 ? 1 : 0) !== c) err++; }); return [s / pts.length, err / pts.length]; };
      for(let ep = 0; ep <= epMax; ep++){
        if(ep % 25 === 0){ const M = copie(); M.ep = ep; M.ltr = perte(tr, M); M.lte = perte(data.te, M); snaps.push(M); }
        if(ep === epMax) break;
        const g1 = W1.map(() => [0, 0]), gb1 = new Array(H).fill(0), g2 = new Array(H).fill(0); let gb2 = 0;
        for(let i = 0; i < n; i++){
          const [x, y, c] = tr[i], z = [], a = [];
          for(let h = 0; h < H; h++){ z.push(W1[h][0] * x + W1[h][1] * y + b1[h]); a.push(A.f(z[h])); }
          let s = b2; for(let h = 0; h < H; h++) s += W2[h] * a[h]; const p = 1 / (1 + Math.exp(-s)), d = p - c;
          gb2 += d; for(let h = 0; h < H; h++){ g2[h] += d * a[h]; const dh = d * W2[h] * A.d(z[h]); g1[h][0] += dh * x; g1[h][1] += dh * y; gb1[h] += dh; }
        }
        for(let h = 0; h < H; h++){ W1[h][0] -= eta * g1[h][0] / n; W1[h][1] -= eta * g1[h][1] / n; b1[h] -= eta * gb1[h] / n; W2[h] -= eta * g2[h] / n; } b2 -= eta * gb2 / n;
      }
      cacheNN = { cle, snaps }; return snaps;
    }
    function sortie(M, x, y, act){ const A = ACT[act]; let s = M.b2; for(let h = 0; h < M.W1.length; h++) s += M.W2[h] * A.f(M.W1[h][0] * x + M.W1[h][1] * y + M.b1[h]); return 1 / (1 + Math.exp(-s)); }
    // matrice de confusion (classe 1 = positive)
    function confusion(pts, pred){ let vp = 0, fn = 0, fp = 0, vn = 0; pts.forEach(p => { const q = pred(p[0], p[1]); if(p[2] === 1){ if(q === 1) vp++; else fn++; } else { if(q === 1) fp++; else vn++; } }); return { vp, fn, fp, vn }; }
    function carte(T, g, pred){ const { ctx, C } = T, n = 48; for(let i = 0; i < n; i++) for(let j = 0; j < n; j++){ const x = -1 + 2 * (i + 0.5) / n, y = -1 + 2 * (j + 0.5) / n, c = pred(x, y); ctx.fillStyle = c ? C.accent : C.green; ctx.globalAlpha = 0.13; ctx.fillRect(g.x + g.l * i / n, g.y + g.h * (1 - (j + 1) / n), g.l / n + 0.6, g.h / n + 0.6); } ctx.globalAlpha = 1; }
    function dessinMatrice(T, x, y, m){
      const { ctx, C } = T, c = 54;
      txt(ctx, 'matrice de confusion (test)', x, y - 14, C.ink, 'left', 13, true);
      txt(ctx, 'prédit +', x + 70 + c / 2, y + 6, C.muted, 'center', 12); txt(ctx, 'prédit −', x + 70 + 1.5 * c, y + 6, C.muted, 'center', 12);
      txt(ctx, 'réel +', x, y + 20 + c / 2, C.muted, 'left', 12); txt(ctx, 'réel −', x, y + 20 + 1.5 * c, C.muted, 'left', 12);
      [[m.vp, 0, 0, 'VP'], [m.fn, 1, 0, 'FN'], [m.fp, 0, 1, 'FP'], [m.vn, 1, 1, 'VN']].forEach(([v, i, j, l]) => { const bx = x + 70 + i * c, by = y + 20 + j * c; ctx.fillStyle = i === j ? C.green : C.accent2; ctx.globalAlpha = 0.15; ctx.fillRect(bx, by, c - 4, c - 4); ctx.globalAlpha = 1; txt(ctx, String(v), bx + (c - 4) / 2, by + 18, C.ink, 'center', 16, true); txt(ctx, l, bx + (c - 4) / 2, by + 38, C.muted, 'center', 12); });
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 62;

      if(mode === 'reg'){
        // puissance d'un ventilateur P = 1,5 + 120 (N/1000)³ W (données inventées), N de 400 à 2 000 tr/min, bruit relatif
        const r = alea(5), pts = []; for(let i = 0; i < 40; i++){ const n = 400 + 1600 * r(), Pv = 1.5 + 120 * Math.pow(n / 1000, 3); pts.push([n, Pv * (1 + 0.25 * P.br * gauss(r))]); }
        const tr = pts.slice(0, 28), te = pts.slice(28), u = n => n / 1000;
        const carac = n => P.mod === 'aff' ? [1, u(n)] : P.mod === 'cube' ? [1, Math.pow(u(n), 3)] : Array.from({ length: P.deg + 1 }, (_, k) => Math.pow(u(n) - 1.2, k));
        const w = moindresCarres(tr.map(p => carac(p[0])), tr.map(p => p[1])), pred = n => carac(n).reduce((s, c, k) => s + c * w[k], 0);
        const met = s => { const m = s.reduce((a, p) => a + p[1], 0) / s.length, ss = s.reduce((a, p) => a + (p[1] - pred(p[0])) ** 2, 0), st = s.reduce((a, p) => a + (p[1] - m) ** 2, 0); return { mse: ss / s.length, rmse: Math.sqrt(ss / s.length), r2: 1 - ss / st }; };
        const mt = met(tr), mte = met(te);
        const g1 = compact ? { x: gx, y: 30, l: W - gx - 18, h: (H - 130) * 0.62 } : { x: gx, y: 30, l: W * 0.6 - gx, h: H - 84 };
        const G = I.graphe(T, g1, { xmin: 0, xmax: 2200, ymin: -100, ymax: 1100, nx: 4, ny: 4, fmtX: v => nb(v, 0), fmtY: v => moins(nb(v, 0)), titreY: 'puissance absorbée (W)', titreX: 'N (tr/min)' });
        ctx.save(); ctx.beginPath(); ctx.rect(g1.x, g1.y, g1.l, g1.h); ctx.clip();
        ligne(ctx, [[g1.x, G.Y(0)], [g1.x + g1.l, G.Y(0)]], C.muted, 1);
        const q = []; for(let i = 0; i <= 300; i++){ const n = 2200 * i / 300; q.push([G.X(n), G.Y(pred(n))]); } ligne(ctx, q, C.accent, 2.4);
        tr.forEach(p => point(ctx, G.X(p[0]), G.Y(p[1]), T.chap, 4)); te.forEach(p => point(ctx, G.X(p[0]), G.Y(p[1]), C.amber, 4.5, true));
        ctx.restore();
        legende(ctx, C, g1.x + 12, g1.y + 14, [['modèle ajusté (moindres carrés)', C.accent], ['entraînement (ronds) ; test (carrés)', T.chap]]);
        // résidus
        const g2 = compact ? { x: gx, y: g1.y + g1.h + 44, l: W - gx - 18, h: (H - 130) * 0.38 } : { x: W * 0.6 + 50, y: 30, l: W * 0.4 - 68, h: (H - 84) * 0.55 };
        const rm = Math.max(10, ...pts.map(p => Math.abs(p[1] - pred(p[0])))) * 1.1;
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 2200, ymin: -rm, ymax: rm, nx: 2, ny: 2, fmtX: v => nb(v, 0), fmtY: v => moins(nb(v, 0)), titreY: 'résidus y − ŷ (W)' });
        ligne(ctx, [[g2.x, G2.Y(0)], [g2.x + g2.l, G2.Y(0)]], C.muted, 1);
        tr.forEach(p => point(ctx, G2.X(p[0]), G2.Y(p[1] - pred(p[0])), T.chap, 3.5)); te.forEach(p => point(ctx, G2.X(p[0]), G2.Y(p[1] - pred(p[0])), C.amber, 4, true));
        const neg = pred(500) < 0;
        badge(neg ? 'Modèle physiquement absurde : puissance négative prédite à 500 tr/min, malgré un R² correct' : P.mod === 'poly' && P.deg >= 8 ? 'Polynôme de haut degré : surapprentissage, le test se dégrade' : 'Le choix des caractéristiques (guidé par la physique : P ∝ N³) compte plus que leur nombre', neg || (P.mod === 'poly' && P.deg >= 8) ? 'critique' : '');
        info([['Poids w', w.slice(0, 4).map(v => moins(nb(v, Math.abs(v) < 10 ? 2 : 0))).join(' ; ') + (w.length > 4 ? ' …' : '')], ['RMSE entraînement / test', nb(mt.rmse, 1) + ' W / ' + nb(mte.rmse, 1) + ' W'], ['R² entraînement / test', nb(mt.r2, 4) + ' / ' + moins(nb(mte.r2, 4))], ['Puissance prédite à 500 tr/min', moins(nb(pred(500), 1)) + ' W']]);
        dessiner.etat = { mode, r2: mte.r2 };
      }

      if(mode === 'knn' || mode === 'nn'){
        const data = jeu(P.jeu, mode === 'knn' ? P.br : 0.4, 11);
        const g1 = compact ? { x: 20, y: 30, l: W - 40, h: Math.min(W - 40, (H - 60) * 0.62) } : { x: 30, y: 30, l: Math.min(W * 0.55, H - 60), h: Math.min(W * 0.55, H - 60) };
        const X = x => g1.x + g1.l * (x + 1) / 2, Y = y => g1.y + g1.h * (1 - (y + 1) / 2);
        let pred, extra = [];
        if(mode === 'knn'){
          const dist = P.dist === 'man' ? (a, b, x, y) => Math.abs(a - x) + Math.abs(b - y) : (a, b, x, y) => Math.hypot(a - x, b - y);
          pred = (x, y) => { const d = data.tr.map(p => [dist(p[0], p[1], x, y), p[2]]).sort((a, b) => a[0] - b[0]).slice(0, P.kv); return d.reduce((s, q) => s + q[1], 0) * 2 > P.kv ? 1 : 0; };
        } else {
          const snaps = entrainer(data, P.H, P.act, Math.pow(10, P.eta), 3000), M = snaps[Math.min(snaps.length - 1, Math.round(P.ep / 25))];
          pred = (x, y) => sortie(M, x, y, P.act) > 0.5 ? 1 : 0;
          extra = [snaps, M];
        }
        carte(T, g1, pred);
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.strokeRect(g1.x + 0.5, g1.y + 0.5, g1.l, g1.h);
        data.tr.forEach(p => point(ctx, X(p[0]), Y(p[1]), p[2] ? C.accent : C.green, 3.5, p[2] === 1));
        data.te.forEach(p => { const ok = pred(p[0], p[1]) === p[2]; ctx.strokeStyle = ok ? C.ink : C.accent2; ctx.lineWidth = ok ? 1.2 : 2.4; ctx.beginPath(); if(p[2]) ctx.rect(X(p[0]) - 5, Y(p[1]) - 5, 10, 10); else ctx.arc(X(p[0]), Y(p[1]), 5.5, 0, TAU); ctx.stroke(); });
        const m = confusion(data.te, pred), n = data.te.length, ex = (m.vp + m.vn) / n, pr = m.vp + m.fp ? m.vp / (m.vp + m.fp) : 0, rap = m.vp + m.fn ? m.vp / (m.vp + m.fn) : 0, spe = m.vn + m.fp ? m.vn / (m.vn + m.fp) : 0;
        const bx = compact ? 20 : g1.x + g1.l + 40, by = compact ? g1.y + g1.h + 40 : 50;
        if(mode === 'knn' || !compact) dessinMatrice(T, bx, by, m);
        if(mode === 'nn'){
          const [snaps, M] = extra, gl = compact ? { x: gx, y: g1.y + g1.h + 40, l: W - gx - 18, h: H - g1.y - g1.h - 70 } : { x: bx + 10, y: by + 170, l: W - bx - 30, h: H - by - 210 };
          const lmax = Math.max(0.8, ...snaps.map(s => Math.max(s.ltr[0], s.lte[0])));
          const G = I.graphe(T, gl, { xmin: 0, xmax: 3000, ymin: 0, ymax: Math.min(3, lmax), nx: 3, ny: 2, fmtX: v => nb(v, 0), fmtY: v => nb(v, 1), titreY: 'perte (entropie croisée)', titreX: 'époques' });
          ligne(ctx, snaps.map(s => [G.X(s.ep), G.Y(Math.min(3, s.ltr[0]))]), T.chap, 2); ligne(ctx, snaps.map(s => [G.X(s.ep), G.Y(Math.min(3, s.lte[0]))]), C.accent2, 2, [5, 4]);
          ligne(ctx, [[G.X(M.ep), gl.y], [G.X(M.ep), gl.y + gl.h]], C.ink, 1, [3, 3]);
          legende(ctx, C, gl.x + gl.l - 130, gl.y + 14, [['entraînement', T.chap], ['test', C.accent2, true]]);
          badge(M.ep === 0 ? 'Poids tirés au hasard : avant tout apprentissage, la frontière n\'a aucun sens' : P.H === 1 && P.jeu !== 'nuages' ? 'Un seul neurone caché : frontière presque droite, insuffisante pour ce jeu' : 'Rétropropagation : chaque époque corrige tous les poids dans le sens opposé au gradient de la perte');
          info([['Époques effectuées', nb(M.ep, 0)], ['Perte entraînement / test', nb(M.ltr[0], 3) + ' / ' + nb(M.lte[0], 3)], ['Exactitude test', nb(100 * ex, 1) + ' %'], ['Paramètres du réseau', nb(4 * P.H + 1, 0) + ' (poids et biais)']]);
          dessiner.etat = { mode, ex };
        } else {
          badge(P.kv === 1 ? 'k = 1 : chaque point d\'entraînement impose sa classe autour de lui (frontière découpée)' : 'Classe majoritaire parmi les k voisins ; points de test cerclés de rouge : mal classés');
          info([['Exactitude (VP + VN)/total', nb(100 * ex, 1) + ' %'], ['Précision VP/(VP + FP)', nb(100 * pr, 1) + ' %'], ['Rappel VP/(VP + FN)', nb(100 * rap, 1) + ' %'], ['Spécificité VN/(VN + FP)', nb(100 * spe, 1) + ' %'], ['Données', '140 entraînement, 60 test']]);
          dessiner.etat = { mode, ex };
        }
      }
    }
    window.drawIa = dessiner;

    document.querySelectorAll('#ia-simu [data-ia-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.iaMode;
      document.querySelectorAll('#ia-simu [data-ia-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#ia-simu .sim-controls input, #ia-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
    lire();
  })();
})();
