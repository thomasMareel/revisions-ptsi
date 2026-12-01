/* ===== Résolution numérique en sciences de l'ingénieur, 2ᵉ année (resnum, préfixe rnum) =====
   Schémas interactifs du cours (§4 : dichotomie et méthode de Newton pas à pas sur la loi de l'essuie-glace,
   erreur en fonction du nombre d'itérations ; §4 : loi entrée-sortie φ(θ) et mécanisme dessiné à l'échelle,
   deux modes d'assemblage ; §6 : Euler explicite sur l'ouverture d'une barrière levante, influence du pas) et
   simulateur « Méthodes numériques » (drawRnum) : résoudre f(φ) = 0 (dichotomie ou Newton, dérivée exacte ou
   approchée, critère d'arrêt, tableau des itérations), intégrer un problème de Cauchy par Euler explicite
   (barrière levante, moteur à courant continu raide : stabilité selon le pas), balayer un paramètre et le
   régler par dichotomie sur des simulations. Données du cours (essuie-glace : r₁ = 25, L = 120, r₃ = 50,
   d = 110 mm ; barrière : J = 15 kg·m², C₀ = 30 N·m, Cd = 80 N·m, ω₀ = 1,2 rad/s). Socle : commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, DEG = 180 / Math.PI, sci = I.sci;
  const moins = t => String(t).replace(/-/g, '−');
  const courbe = (f, pts, cls, w, tiret) => f.el('polyline', Object.assign({ points: I.pts(pts), class: cls, fill: 'none', 'stroke-width': w || 2.2 }, tiret ? { 'stroke-dasharray': tiret } : {}));
  function cadre(f, g, o){
    const { el, texte } = f, X = v => g.x + (v - o.xmin) / (o.xmax - o.xmin) * g.l, Y = v => g.y + g.h - (v - o.ymin) / (o.ymax - o.ymin) * g.h;
    (o.gx || []).forEach((v, i, t) => { el('line', { x1: X(v), y1: g.y, x2: X(v), y2: g.y + g.h, class: 'sk-grid' }); if(o.fx) texte(f.svg, X(v), g.y + g.h + 15, o.fx(v), { class: 'lab-muted', 'text-anchor': i > 0 && i === t.length - 1 ? 'end' : 'middle' }); });
    (o.gy || []).forEach(v => { el('line', { x1: g.x, y1: Y(v), x2: g.x + g.l, y2: Y(v), class: 'sk-grid' }); texte(f.svg, g.x - 5, Y(v) + 4, o.fy ? o.fy(v) : moins(nb(v, 0)), { class: 'lab-muted', 'text-anchor': 'end' }); });
    el('rect', { x: g.x, y: g.y, width: g.l, height: g.h, class: 'sk-axis', fill: 'none' });
    if(o.ty) texte(f.svg, g.x + 4, g.y - 6, o.ty, { class: 'lab-muted' });
    if(o.tx) texte(f.svg, g.x + g.l, g.y + g.h + (o.fx ? 30 : 15), o.tx, { class: 'lab-muted', 'text-anchor': 'end' });
    return { X, Y, Yc: v => Y(Math.max(o.ymin, Math.min(o.ymax, v))) };
  }

  /* ---------- essuie-glace : fermeture f(φ) = 0 ---------- */
  const EG = { r1: 25, L: 120, r3: 50, d: 110 };
  const fEG = (ph, th) => (EG.d + EG.r3 * Math.cos(ph) - EG.r1 * Math.cos(th)) ** 2 + (EG.r3 * Math.sin(ph) - EG.r1 * Math.sin(th)) ** 2 - EG.L ** 2;
  const dfEG = (ph, th) => -2 * EG.r3 * Math.sin(ph) * (EG.d + EG.r3 * Math.cos(ph) - EG.r1 * Math.cos(th)) + 2 * EG.r3 * Math.cos(ph) * (EG.r3 * Math.sin(ph) - EG.r1 * Math.sin(th));
  // les deux positions de B (intersection des cercles (A, L) et (D, r₃)) ; mode 1 : B au-dessus de la droite AD
  function positions(th){
    const A = [EG.r1 * Math.cos(th), EG.r1 * Math.sin(th)], D = [EG.d, 0], dx = D[0] - A[0], dy = D[1] - A[1], dd = Math.hypot(dx, dy);
    if(dd > EG.L + EG.r3 || dd < Math.abs(EG.L - EG.r3)) return null;
    const a = (EG.L * EG.L - EG.r3 * EG.r3 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, EG.L * EG.L - a * a)), mx = A[0] + a * dx / dd, my = A[1] + a * dy / dd;
    const B1 = [mx - h * dy / dd, my + h * dx / dd], B2 = [mx + h * dy / dd, my - h * dx / dd];
    const ang = B => Math.atan2(B[1], B[0] - EG.d);
    return { A, D, B1, B2, ph1: ang(B1), ph2: ang(B2) };
  }
  function dichotomie(fn, a, b, n){
    const it = []; let fa = fn(a);
    for(let k = 0; k < n; k++){ const m = (a + b) / 2, fm = fn(m); it.push({ a, b, m }); if((fm > 0) === (fa > 0)){ a = m; fa = fm; } else b = m; }
    it.push({ a, b, m: (a + b) / 2 }); return it;
  }
  function newton(fn, dfn, x0, n){ const it = [x0]; let x = x0; for(let k = 0; k < n; k++){ const d = dfn(x); if(Math.abs(d) < 1e-12) break; x = x - fn(x) / d; it.push(x); } return it; }
  const ref90 = positions(Math.PI / 2).ph1;          // 81,3898°

  /* §4 — dichotomie et Newton pas à pas, à θ = 90° */
  I.figure('rnum-methodes', {
    titre: 'Dichotomie et méthode de Newton pas à pas sur l\'équation de fermeture de l\'essuie-glace (θ = 90°)',
    vue: [560, 330], vueEtroite: [360, 480],
    reglages: [
      { id: 'meth', type: 'choix', lib: 'Méthode', options: [['dicho', 'dichotomie sur [0 ; π]'], ['newton', 'Newton']], val: 'newton' },
      { id: 'k', lib: 'Itérations effectuées', min: 0, max: 8, pas: 1, val: 1, fmt: v => nb(v, 0) },
      { id: 'p0', lib: 'Départ de Newton φ₀', min: -150, max: 180, pas: 1, val: 90, fmt: v => moins(nb(v, 0)) + '°' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, th = Math.PI / 2, fn = p => fEG(p, th), dfn = p => dfEG(p, th), k = P.k;
      if(f.reglage && f.reglage.p0) f.reglage.p0.el.style.display = P.meth === 'newton' ? '' : 'none';
      const g = N ? { x: 52, y: 80, l: 294, h: 200 } : { x: 56, y: 64, l: 300, h: 228 };
      const G = cadre(f, g, { xmin: -180, xmax: 180, ymin: -15000, ymax: 30000, gx: [-180, -90, 0, 90, 180], fx: v => moins(nb(v, 0)) + '°', gy: [-10000, 0, 10000, 20000, 30000], fy: v => moins(nb(v / 1000, 0)) + ' k', ty: 'f(φ) (mm²)' });
      el('line', { x1: g.x, y1: G.Y(0), x2: g.x + g.l, y2: G.Y(0), class: 'sk-ink', 'stroke-width': 1 });
      const q = []; for(let i = 0; i <= 300; i++){ const p = -180 + 360 * i / 300; q.push([G.X(p), G.Yc(fn(p / DEG))]); } courbe(f, q, 'sk-chap', 2.4);
      let x, err = [];
      if(P.meth === 'dicho'){
        const it = dichotomie(fn, 0, Math.PI, 25), c = it[Math.min(k, it.length - 1)];
        f.el('rect', { x: G.X(c.a * DEG), y: g.y, width: G.X(c.b * DEG) - G.X(c.a * DEG), height: g.h, class: 'fl-accent-soft' });
        for(let i = 0; i < Math.min(k, it.length - 1); i++) el('circle', { cx: G.X(it[i].m * DEG), cy: G.Y(fn(it[i].m)), r: 3.5, class: 'fl-accent' });
        x = c.m; err = it.map(z => Math.abs(z.m - ref90));
      } else {
        const it = newton(fn, dfn, P.p0 / DEG, 25);
        for(let i = 0; i < Math.min(k, it.length - 1); i++){
          const a = it[i], b = it[i + 1];
          el('line', { x1: G.X(a * DEG), y1: G.Yc(fn(a)), x2: G.X(Math.max(-180, Math.min(180, b * DEG))), y2: G.Y(0), class: 'sk-accent', 'stroke-width': 1.4 });
          el('line', { x1: G.X(a * DEG), y1: G.Y(0), x2: G.X(a * DEG), y2: G.Yc(fn(a)), class: 'sk-dash', 'stroke-width': 1 });
          el('circle', { cx: G.X(a * DEG), cy: G.Yc(fn(a)), r: 3.5, class: 'fl-accent' });
        }
        x = it[Math.min(k, it.length - 1)];
        const fin = it[it.length - 1], cible = Math.abs(((fin - ref90 + Math.PI) % TAU + TAU) % TAU - Math.PI) < 1e-3 ? ref90 : fin;
        err = it.map(z => Math.abs(z - cible));
      }
      el('circle', { cx: G.X(Math.max(-180, Math.min(180, x * DEG))), cy: G.Y(0), r: 5, class: 'fl-green' });
      // erreur en fonction des itérations (échelle logarithmique)
      const ge = N ? { x: 52, y: 320, l: 294, h: 116 } : { x: 406, y: 64, l: 140, h: 228 };
      const E = cadre(f, ge, { xmin: 0, xmax: 8, ymin: -16, ymax: 1, gx: [0, 4, 8], fx: v => nb(v, 0), gy: [-15, -10, -5, 0], fy: v => '10' + ['⁻¹⁵', '⁻¹⁰', '⁻⁵', '⁰'][[-15, -10, -5, 0].indexOf(v)], ty: 'erreur (rad)', tx: 'itérations' });
      const qe = err.slice(0, 9).map((e, i) => [E.X(i), E.Yc(Math.log10(Math.max(e, 1e-16)))]); courbe(f, qe, 'sk-accent', 1.8);
      qe.forEach((p, i) => el('circle', { cx: p[0], cy: p[1], r: i === k ? 5 : 2.5, class: i === k ? 'fl-green' : 'fl-accent' }));
      const fx = fn(x), l1 = 'φ' + (k ? '' : '₀') + ' = ' + moins(nb(x * DEG, 4)) + '° ; f = ' + moins(Math.abs(fx) < 0.01 ? sci(fx, 1) : nb(fx, 1)) + ' mm² ; erreur ' + sci(Math.max(err[Math.min(k, err.length - 1)], 1e-16), 1) + ' rad';
      texte(f.svg, 12, 22, l1, { class: 'lab-b' });
      const fin = P.meth === 'newton' ? newton(fn, dfn, P.p0 / DEG, 30).pop() : null, autreMode = fin !== null && Math.abs(Math.sin((fin - ref90) / 2)) > 1e-3;
      texte(f.svg, 12, 40, P.meth === 'dicho' ? 'l\'intervalle (en bleu) est divisé par 2 à chaque itération' : autreMode ? 'ce départ converge vers ' + moins(nb(((fin * DEG + 540) % 360) - 180, 1)) + '° : l\'autre mode d\'assemblage' : 'tangente → axe : le nombre de chiffres exacts double à chaque pas', { class: autreMode ? 'lab-accent2' : 'lab-muted' });
      return {};
    }
  });

  /* §4 — loi entrée-sortie et mécanisme à l'échelle */
  I.figure('rnum-loi', {
    titre: 'Loi entrée-sortie de l\'essuie-glace : deux solutions de l\'équation de fermeture, deux montages',
    vue: [560, 300], vueEtroite: [360, 486],
    anim: { auto: false, vitesse: 1 },
    reglages: [{ id: 'th', lib: 'Angle de la manivelle θ', min: 0, max: 360, pas: 1, val: 90, fmt: v => nb(v, 0) + '°' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, th = ((P.th + (f.t ? 60 * f.t : 0)) % 360) / DEG, pos = positions(th);
      // mécanisme
      const ox = N ? 70 : 60, oy = N ? 190 : 170, k = N ? 1.6 : 1.35, X = x => ox + k * x, Y = y => oy - k * y;
      el('line', { x1: X(-30), y1: Y(0), x2: X(170), y2: Y(0), class: 'sk-dash', 'stroke-width': 1 });
      if(pos){
        const { A, D, B1, B2 } = pos;
        el('line', { x1: X(A[0]), y1: Y(A[1]), x2: X(B2[0]), y2: Y(B2[1]), class: 'sk-muted', 'stroke-dasharray': '4 3' }); el('line', { x1: X(D[0]), y1: Y(D[1]), x2: X(B2[0]), y2: Y(B2[1]), class: 'sk-muted', 'stroke-dasharray': '4 3' });
        el('line', { x1: X(0), y1: Y(0), x2: X(A[0]), y2: Y(A[1]), class: 'sk-accent', 'stroke-width': 4 });
        el('line', { x1: X(A[0]), y1: Y(A[1]), x2: X(B1[0]), y2: Y(B1[1]), class: 'sk-ink', 'stroke-width': 3 });
        el('line', { x1: X(D[0]), y1: Y(D[1]), x2: X(B1[0]), y2: Y(B1[1]), class: 'sk-chap', 'stroke-width': 4 });
        [[0, 0, 'O'], [A[0], A[1], 'A'], [B1[0], B1[1], 'B'], [D[0], D[1], 'D']].forEach(([x, y, l]) => { el('circle', { cx: X(x), cy: Y(y), r: 4.5, class: 'fl-paper sk-ink' }); texte(f.svg, X(x) + 8, Y(y) - 8, l, { class: 'lab-b' }); });
      }
      // loi φ(θ)
      const g = N ? { x: 50, y: 300, l: 296, h: 140 } : { x: 290, y: 60, l: 256, h: 200 };
      const G = cadre(f, g, { xmin: 0, xmax: 360, ymin: -180, ymax: 180, gx: [0, 90, 180, 270, 360], fx: v => nb(v, 0) + '°', gy: [-180, -90, 0, 90, 180], fy: v => moins(nb(v, 0)) + '°', ty: 'φ (°)', tx: 'θ' });
      const q1 = [], q2 = []; for(let i = 0; i <= 180; i++){ const t = 2 * i; const p = positions(t / DEG); if(p){ q1.push([G.X(t), G.Y(p.ph1 * DEG)]); q2.push([G.X(t), G.Y(p.ph2 * DEG)]); } }
      courbe(f, q1, 'sk-chap', 2.4); courbe(f, q2, 'sk-muted', 1.4, '4 3');
      if(pos){ el('circle', { cx: G.X(th * DEG), cy: G.Y(pos.ph1 * DEG), r: 5, class: 'fl-chap' }); el('circle', { cx: G.X(th * DEG), cy: G.Y(pos.ph2 * DEG), r: 4, class: 'fl-muted-soft sk-muted' }); }
      const phs = []; for(let i = 0; i <= 360; i++){ const p = positions(i / DEG); if(p) phs.push(p.ph1 * DEG); } const mn = Math.min(...phs), mx = Math.max(...phs);
      texte(f.svg, 12, 22, pos ? 'θ = ' + nb(th * DEG, 0) + '° : φ = ' + moins(nb(pos.ph1 * DEG, 2)) + '° (montage dessiné) ou ' + moins(nb(pos.ph2 * DEG, 1)) + '° (tirets)' : 'position impossible', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'balancier entre ' + nb(mn, 0) + '° et ' + nb(mx, 0) + '°' : 'le balancier oscille entre ' + nb(mn, 0) + '° et ' + nb(mx, 0) + '° ; Newton suit une branche en partant de la position précédente', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- barrière levante : J θ'' = Cd (1 − ω/ω₀) − C₀ cos θ ---------- */
  const BL = { J: 15, Cd: 80, w0: 1.2 };
  const Fbl = (X, C0, Cd) => [X[1], ((Cd || BL.Cd) * (1 - X[1] / BL.w0) - C0 * Math.cos(X[0])) / BL.J];
  function euler(F, X0, h, tf){ const S = [[0, X0.slice()]]; let X = X0.slice(); for(let t = h; t <= tf + 1e-12; t += h){ const d = F(X); X = X.map((v, i) => v + h * d[i]); S.push([t, X.slice()]); if(X.some(v => !isFinite(v) || Math.abs(v) > 1e6)) break; } return S; }
  function rk4(F, X0, h, tf){ const S = [[0, X0.slice()]]; let X = X0.slice(); const n = Math.round(tf / h);
    for(let k = 1; k <= n; k++){ const a = F(X), b = F(X.map((v, i) => v + h / 2 * a[i])), c = F(X.map((v, i) => v + h / 2 * b[i])), d = F(X.map((v, i) => v + h * c[i])); X = X.map((v, i) => v + h / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i])); S.push([k * h, X.slice()]); } return S; }
  // durée d'ouverture (θ atteint π/2), interpolée entre deux pas
  function ouverture(S){ for(let i = 1; i < S.length; i++){ if(S[i][1][0] >= Math.PI / 2){ const [t0, X0] = S[i - 1], [t1, X1] = S[i]; return t0 + (t1 - t0) * (Math.PI / 2 - X0[0]) / (X1[0] - X0[0]); } } return null; }

  /* §6 — Euler explicite, trois pas au choix, solution de référence */
  I.figure('rnum-euler', {
    titre: 'Euler explicite sur l\'ouverture de la barrière : le pas décide de la précision',
    vue: [560, 300], vueEtroite: [360, 400],
    reglages: [{ id: 'h', lib: 'Pas de calcul h', min: 0.01, max: 0.5, pas: 0.01, val: 0.2, fmt: v => nb(v, 2) + ' s' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, ref = rk4(X => Fbl(X, 30), [0, 0], 1e-3, 4), eu = euler(X => Fbl(X, 30), [0, 0], P.h, 4);
      const g = N ? { x: 44, y: 78, l: 302, h: 280 } : { x: 48, y: 62, l: 498, h: 200 };
      const G = cadre(f, g, { xmin: 0, xmax: 4, ymin: 0, ymax: 1.2, gx: [0, 1, 2, 3, 4], fx: v => nb(v, 0) + ' s', gy: [0, 0.4, 0.8, 1.2], fy: v => nb(v, 1), ty: 'ω (rad/s)' });
      courbe(f, ref.filter((_, i) => i % 10 === 0).map(([t, X]) => [G.X(t), G.Y(X[1])]), 'sk-muted', 1.4);
      courbe(f, eu.map(([t, X]) => [G.X(t), G.Yc(X[1])]), 'sk-chap', 2.2);
      eu.forEach(([t, X]) => { if(t <= 4) el('circle', { cx: G.X(t), cy: G.Yc(X[1]), r: 3.5, class: 'fl-chap' }); });
      const tr = ouverture(ref), te = ouverture(eu);
      const tOuv = ref.find(s => s[0] >= tr); if(tOuv) el('line', { x1: G.X(tr), y1: g.y, x2: G.X(tr), y2: g.y + g.h, class: 'sk-green', 'stroke-width': 1, 'stroke-dasharray': '3 3' });
      texte(f.svg, 12, 22, 'h = ' + nb(P.h, 2) + ' s : ouverture en ' + (te ? nb(te, 3) : '—') + ' s, référence ' + nb(tr, 3) + ' s (écart ' + (te ? nb(100 * Math.abs(te - tr) / tr, 1) : '—') + ' %)', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'gris : solution de référence' : 'gris : solution de référence (pas très fin) ; l\'erreur d\'Euler est proportionnelle au pas', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('rnum-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif', MONO = '"JetBrains Mono", ui-monospace, monospace';
    let mode = 'equation';
    const P = {};
    const CTRL = { equation: ['th', 'met', 'p0', 'eps', 'der'], euler: ['mod', 'h', 'C0'], balayage: ['tc', 'Cd', 'hb'] };
    const TOUS = ['th', 'met', 'p0', 'eps', 'der', 'mod', 'h', 'C0', 'tc', 'Cd', 'hb'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      $('th-val').textContent = nb(P.th, 0) + '°'; $('p0-val').textContent = moins(nb(P.p0, 0)) + '°'; $('eps-val').textContent = sci(Math.pow(10, P.eps), 0) + ' rad';
      const h = Math.pow(10, P.h); $('h-val').textContent = h < 0.01 ? nb(1000 * h, 2) + ' ms' : nb(h, 3) + ' s'; $('C0-val').textContent = nb(P.C0, 0) + ' N·m';
      $('tc-val').textContent = nb(P.tc, 2) + ' s'; $('Cd-val').textContent = nb(P.Cd, 0) + ' N·m'; $('hb-val').textContent = nb(P.hb, 0) + ' ms';
    }
    function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) && !(c === 'p0' && P.met !== 'newton') && !(c === 'der' && P.met !== 'newton') && !(c === 'C0' && P.mod !== 'barriere') ? '' : 'none'; }); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras, police) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + (police || POL); ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
    function legende(ctx, C, x, y, items){ items.forEach(([lib, c, tiret], i) => { ctx.font = '12px ' + POL; const tw = ctx.measureText(lib).width, yy = y + 18 * i; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, yy - 8, tw + 34, 16); ctx.globalAlpha = 1; ligne(ctx, [[x, yy], [x + 22, yy]], c, 2, tiret ? [5, 3] : null); txt(ctx, lib, x + 28, yy, C.ink, 'left', 12); }); }
    const point = (ctx, x, y, c, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r || 4, 0, TAU); ctx.fill(); };
    // moteur à courant continu (raide) : X = (i, ω), u = 24 V ; τe = L/R = 2 ms, τm ≈ 0,1 s
    const MCC = { R: 1, L: 2e-3, K: 0.1, J: 1e-3, fv: 1e-4, u: 24 };
    const Fmcc = X => [(MCC.u - MCC.R * X[0] - MCC.K * X[1]) / MCC.L, (MCC.K * X[0] - MCC.fv * X[1]) / MCC.J];

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 56 : 66;

      if(mode === 'equation'){
        const th = P.th / DEG, fn = p => fEG(p, th), eps = Math.pow(10, P.eps), pos = positions(th);
        const dfn = P.der === 'exacte' ? p => dfEG(p, th) : p => { const d = 1e-6 * Math.max(1, Math.abs(p)); return (fn(p + d) - fn(p)) / d; };
        // itérations jusqu'au critère d'arrêt (au plus 60)
        const lignes = []; let sol = null, nEval = 0, echec = '';
        if(P.met === 'dicho'){
          let a = 0, b = Math.PI, fa = fn(a); nEval++;
          if((fa > 0) === (fn(b) > 0)){ echec = 'pas de changement de signe sur [0 ; π]'; nEval++; }
          else { nEval++; let k = 0; while(b - a > eps && k < 60){ const m = (a + b) / 2, fm = fn(m); nEval++; lignes.push([k + 1, m, fm, b - a]); if((fm > 0) === (fa > 0)){ a = m; fa = fm; } else b = m; k++; } sol = (a + b) / 2; }
        } else {
          let x = P.p0 / DEG, k = 0; lignes.push([0, x, fn(x), NaN]);
          while(k < 60){ const fx = fn(x), d = dfn(x); nEval += P.der === 'exacte' ? 2 : 2; if(Math.abs(d) < 1e-9){ echec = 'tangente horizontale : f′ ≈ 0'; break; } const x2 = x - fx / d; k++; lignes.push([k, x2, fn(x2), Math.abs(x2 - x)]); if(Math.abs(x2 - x) <= eps){ x = x2; sol = x; break; } x = x2; if(Math.abs(x) > 100){ echec = 'divergence'; break; } }
          if(sol === null && !echec) echec = '60 itérations sans convergence';
        }
        // f(φ) et construction
        const g1 = compact ? { x: gx, y: 30, l: W - gx - 18, h: (H - 130) * 0.5 } : { x: gx, y: 30, l: W * 0.58 - gx, h: H - 84 };
        const G = I.graphe(T, g1, { xmin: -180, xmax: 180, ymin: -20000, ymax: 30000, nx: 4, ny: 5, fmtX: v => moins(nb(v, 0)) + '°', fmtY: v => moins(nb(v / 1000, 0)) + ' k', titreY: 'f(φ) (mm²)', titreX: 'φ' });
        ctx.save(); ctx.beginPath(); ctx.rect(g1.x, g1.y, g1.l, g1.h); ctx.clip();
        ligne(ctx, [[g1.x, G.Y(0)], [g1.x + g1.l, G.Y(0)]], C.ink, 1);
        const q = []; for(let i = 0; i <= 360; i++){ const p = -180 + i; q.push([G.X(p), G.Y(fn(p / DEG))]); } ligne(ctx, q, T.chap, 2.4);
        if(P.met === 'newton') for(let i = 0; i + 1 < lignes.length && i < 12; i++){ const a = lignes[i][1], b = lignes[i + 1][1]; ligne(ctx, [[G.X(a * DEG), G.Y(fn(a))], [G.X(b * DEG), G.Y(0)]], C.accent, 1.4); point(ctx, G.X(a * DEG), G.Y(fn(a)), C.accent, 3.5); }
        else lignes.slice(0, 12).forEach(l => point(ctx, G.X(l[1] * DEG), G.Y(l[2]), C.accent, 3.5));
        if(sol !== null) point(ctx, G.X(((sol * DEG + 540) % 360) - 180), G.Y(0), C.green, 6);
        ctx.restore();
        // tableau des itérations
        const tx = compact ? gx : W * 0.58 + 30, ty = compact ? g1.y + g1.h + 46 : 40, nl = compact ? 8 : Math.min(lignes.length, Math.floor((H - 70) / 20));
        txt(ctx, 'n    φn (°)          f(φn) (mm²)     ' + (P.met === 'dicho' ? 'largeur' : '|correction|'), tx, ty, C.ink, 'left', 12, true, MONO);
        lignes.slice(0, nl).forEach((l, i) => { const w = isNaN(l[3]) ? '' : sci(l[3], 1); txt(ctx, String(l[0]).padEnd(5) + moins(nb(l[1] * DEG, 6)).padEnd(16) + moins(sci(l[2], 2)).padEnd(16) + w, tx, ty + 20 * (i + 1), C.muted, 'left', 12, false, MONO); });
        if(lignes.length > nl) txt(ctx, '… (' + (lignes.length - nl) + ' lignes de plus)', tx, ty + 20 * (nl + 1), C.muted, 'left', 12);
        const mode1 = sol !== null && pos && Math.abs(Math.sin((sol - pos.ph1) / 2)) < 1e-4;
        badge(echec ? 'Échec : ' + echec + ' (signalé, jamais rendu comme un résultat)' : (P.met === 'dicho' ? 'Dichotomie : convergence garantie, une évaluation de f par itération' : 'Newton : convergence très rapide' + (mode1 ? '' : ', mais vers l\'autre mode d\'assemblage')), echec || (!mode1 && sol !== null) ? 'critique' : '');
        info([['Solution φ', sol === null ? '—' : moins(nb(((sol * DEG + 540) % 360) - 180, 6)) + '°'], ['Itérations', nb(lignes.length - (P.met === 'newton' ? 1 : 0), 0)], ['Évaluations de f (et f′)', nb(nEval, 0)], ['Mode d\'assemblage', sol === null ? '—' : mode1 ? 'montage dessiné (au-dessus)' : 'autre montage (en dessous)'], ['Critère d\'arrêt', 'largeur ou correction ≤ ' + sci(eps, 0) + ' rad']]);
        dessiner.etat = { mode, sol, it: lignes.length };
      }

      if(mode === 'euler'){
        const h = Math.pow(10, P.h), bar = P.mod === 'barriere';
        const F = bar ? X => Fbl(X, P.C0) : Fmcc, tf = bar ? 4 : 0.5, href = bar ? 1e-3 : 2e-5;
        const ref = rk4(F, [0, 0], href, tf), eu = euler(F, [0, 0], h, tf), diverge = eu.length < Math.round(tf / h) || eu.some(s => s[1].some(v => Math.abs(v) > 1e5));
        const g1 = { x: gx, y: 30, l: W - gx - 18, h: (H - 120) * 0.5 }, g2 = { x: gx, y: g1.y + g1.h + 44, l: W - gx - 18, h: (H - 120) * 0.5 };
        const v0 = bar ? s => s[1][0] * DEG : s => s[1][0], v1 = bar ? s => s[1][1] : s => s[1][1];
        const lim = (arr, f2) => { const r = arr.map(f2); return [Math.min(0, ...r), Math.max(...r)]; };
        const [a0, b0] = lim(ref, v0), [a1, b1] = lim(ref, v1);
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: tf, ymin: a0 - 0.1 * (b0 - a0), ymax: b0 + 0.25 * (b0 - a0), nx: 4, ny: 3, fmtX: null, fmtY: v => moins(nb(v, bar ? 0 : 1)), titreY: bar ? 'angle de la lisse θ (°)' : 'courant i (A)' });
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: tf, ymin: a1 - 0.1 * (b1 - a1), ymax: b1 + 0.25 * (b1 - a1), nx: 4, ny: 3, fmtX: v => nb(v, 2) + ' s', fmtY: v => moins(nb(v, bar ? 2 : 0)), titreY: bar ? 'vitesse ω (rad/s)' : 'vitesse ω (rad/s)', titreX: 't' });
        const trace = (G, g, arr, f2, c, w, pts) => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip(); ligne(ctx, arr.map(s => [G.X(s[0]), G.Y(f2(s))]), c, w); if(pts && arr.length < 120) arr.forEach(s => point(ctx, G.X(s[0]), G.Y(f2(s)), c, 3)); ctx.restore(); };
        const sref = ref.filter((_, i) => i % Math.max(1, Math.floor(ref.length / 600)) === 0);
        trace(G1, g1, sref, v0, C.muted, 1.4); trace(G1, g1, eu, v0, T.chap, 2.2, true); trace(G2, g2, sref, v1, C.muted, 1.4); trace(G2, g2, eu, v1, T.chap, 2.2, true);
        legende(ctx, C, g1.x + 12, g1.y + 14, [['référence (Runge-Kutta, pas fin)', C.muted], ['Euler explicite', T.chap]]);
        let l3;
        if(bar){ const tr = ouverture(ref), te = ouverture(eu); l3 = ['Durée d\'ouverture (Euler / référence)', (te ? nb(te, 3) : '—') + ' s / ' + (tr ? nb(tr, 3) + ' s' : '—')]; }
        else { const ifin = eu[eu.length - 1][1][1]; l3 = ['Vitesse finale (Euler / référence)', diverge ? 'divergence' : nb(ifin, 1) + ' / ' + nb(ref[ref.length - 1][1][1], 1) + ' rad/s']; }
        badge(diverge ? 'Euler diverge : le pas dépasse deux fois la plus petite constante de temps du modèle (τe = L/R = 2 ms)' : bar ? 'Euler converge : erreur proportionnelle au pas h' : (h > 2e-3 ? 'Euler à la limite de stabilité : oscillations numériques' : 'Pas petit devant τe = 2 ms : Euler suit la référence'), diverge || (!bar && h > 2e-3) ? 'critique' : '');
        info([['Pas h', h < 0.01 ? nb(1000 * h, 3) + ' ms' : nb(h, 3) + ' s'], ['Nombre de pas', nb(Math.round(tf / h), 0)], l3, ['Constantes de temps du modèle', bar ? 'J ω₀/Cd = ' + nb(BL.J * BL.w0 / BL.Cd, 2) + ' s' : 'τe = 2 ms, τm ≈ ' + nb(MCC.J * MCC.R / (MCC.K * MCC.K), 2) + ' s']]);
        dessiner.etat = { mode, diverge };
      }

      if(mode === 'balayage'){
        // durée d'ouverture to(C₀) pour C₀ de 0 à 0,9 Cd, puis dichotomie sur C₀ pour to = t cible
        const h = P.hb / 1000, to = C0 => ouverture(euler(X => Fbl(X, C0, P.Cd), [0, 0], h, 20));
        const pts = []; for(let i = 0; i <= 28; i++){ const C0 = 0.9 * P.Cd * i / 28; pts.push([C0, to(C0)]); }
        const tmax = Math.min(20, Math.max(...pts.filter(p => p[1] !== null).map(p => p[1])) * 1.1);
        const g1 = compact ? { x: gx, y: 30, l: W - gx - 18, h: (H - 130) * 0.6 } : { x: gx, y: 30, l: W * 0.6 - gx, h: H - 84 };
        const G = I.graphe(T, g1, { xmin: 0, xmax: 0.9 * P.Cd, ymin: 0, ymax: tmax, nx: 4, ny: 4, fmtX: v => nb(v, 0) + ' N·m', fmtY: v => nb(v, 1) + ' s', titreY: 'durée d\'ouverture simulée', titreX: 'C₀' });
        ligne(ctx, pts.filter(p => p[1] !== null).map(p => [G.X(p[0]), G.Y(p[1])]), T.chap, 2.2); pts.forEach(p => { if(p[1] !== null) point(ctx, G.X(p[0]), G.Y(p[1]), T.chap, 3); });
        ligne(ctx, [[g1.x, G.Y(P.tc)], [g1.x + g1.l, G.Y(P.tc)]], C.amber, 1.6, [6, 4]);
        // dichotomie sur C₀ : to(C₀) − tc croissante
        const g = C0 => { const t = to(C0); return (t === null ? 1e3 : t) - P.tc; };
        let a = 0, b = 0.9 * P.Cd, ga = g(a), gb = g(b), C0s = null; const pas = [];
        if(ga < 0 && gb > 0){ for(let k = 0; k < 20 && b - a > 0.01; k++){ const m = (a + b) / 2, gm = g(m); pas.push(m); if(gm > 0) b = m; else a = m; } C0s = (a + b) / 2; }
        pas.forEach((m, i) => { if(i < 10){ const t = to(m); if(t !== null) point(ctx, G.X(m), G.Y(t), C.accent, 4); } });
        if(C0s !== null){ point(ctx, G.X(C0s), G.Y(P.tc), C.green, 6); ligne(ctx, [[G.X(C0s), g1.y + g1.h], [G.X(C0s), G.Y(P.tc)]], C.green, 1, [3, 3]); }
        if(!compact){ const tx = W * 0.6 + 40; txt(ctx, 'dichotomie sur C₀', tx, 40, C.ink, 'left', 13, true); pas.slice(0, 14).forEach((m, i) => txt(ctx, String(i + 1).padStart(2) + '   C₀ = ' + nb(m, 3) + ' N·m', tx, 64 + 20 * i, C.muted, 'left', 12, false, MONO)); }
        const t30 = to(30);
        badge(C0s === null ? 'Durée cible hors d\'atteinte sur la plage balayée' : 'Chaque évaluation de la fonction est une simulation complète : la dichotomie n\'en demande qu\'une par itération');
        info([['Durée au réglage nominal C₀ = 30 N·m', t30 ? nb(t30, 3) + ' s' : '—'], ['C₀ maximal pour t ≤ ' + nb(P.tc, 2) + ' s', C0s === null ? '—' : nb(C0s, 2) + ' N·m'], ['Simulations du balayage', '29'], ['Simulations de la dichotomie', nb(pas.length + 2, 0)]]);
        dessiner.etat = { mode, C0s };
      }
    }
    window.drawRnum = dessiner;

    document.querySelectorAll('#rnum-simu [data-rnum-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.rnumMode;
      document.querySelectorAll('#rnum-simu [data-rnum-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#rnum-simu .sim-controls input, #rnum-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
    lire();
  })();
})();
