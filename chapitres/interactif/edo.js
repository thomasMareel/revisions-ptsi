/* ===== Équations différentielles linéaires, 1ʳᵉ année (edo, préfixe edo) =====
   dépend : trace-maths
   Simulateur « Équations différentielles linéaires » (drawEdo), quatre expériences sur les résultats du cours :
   – ordre 1 (§2 à §5) : champ de directions de y' + a(t) y = b(t), solutions y = y_p + K e^(−A(t)), et l'unique
     solution qui passe par un point (t₀, y₀), réglé aux curseurs ou choisi d'un clic sur la toile ;
   – ordre 2 homogène (§6, §7, §10) : racines de r² + a r + b = 0 dans le plan complexe, trois régimes selon Δ,
     carte des régimes dans le plan (a, b) et critère de stabilité a > 0 et b > 0 ;
   – ordre 2 avec second membre (§8 à §10) : constante, B t, A e^(λt), B cos(ωt), B sin(ωt) ; solution particulière
     du cours (racine simple ou double, résonance), constantes fixées par y(0) et y'(0), régime transitoire et
     régime permanent, amplitude du régime forcé en fonction de ω ;
   – méthode d'Euler (§11, non exigible en mathématiques) : solution approchée et erreur en fonction du pas.
   Toutes les solutions sont exactes (formules du cours), sauf e^(−t²) ∫₀ᵗ e^(s²) ds, tabulée par Simpson.
   Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, PI = Math.PI;

  /* ---------- écriture des nombres et des expressions ---------- */
  // nombre sans zéros inutiles : 2 ; 0,5 ; −1,25 (d décimales au plus)
  const fm = (v, d) => {
    const r = Math.round(v);
    if(Math.abs(v - r) < 5e-10) return nb(r, 0);
    const s = nb(v, d === undefined ? 2 : d);
    return s.indexOf(',') >= 0 ? s.replace(/0+$/, '').replace(/,$/, '') : s;
  };
  const fk = v => Math.abs(v) >= 1e4 ? sci(v, 2) : fm(v);
  const nul = v => Math.abs(v) < 1e-9;
  // somme de termes [coefficient, monôme] : « 2t − 0,5 », « cos(2t) + 0,5 sin(2t) » (monôme précédé d'une espace s'il en faut une)
  function somme(l){
    let s = '';
    l.forEach(([c, m]) => {
      const v = Math.abs(c);
      if(fm(v) === '0') return;                                     // terme négligeable à la précision affichée
      const cf = (m && Math.abs(v - 1) < 5e-10) ? '' : fm(v);
      s += (s ? (c < 0 ? ' − ' : ' + ') : (c < 0 ? '−' : '')) + (cf ? cf + m : m.replace(/^ /, ''));
    });
    return s || '0';
  }
  const coef = r => Math.abs(r - 1) < 5e-10 ? '' : Math.abs(r + 1) < 5e-10 ? '−' : fm(r);
  const ex = r => nul(r) ? '' : 'e^(' + coef(r) + 't)';          // e^(−0,2t) ; '' si r = 0
  const sp = s => s ? ' ' + s : '';
  const wt = w => coef(w) + 't';                                     // 2t, t, 0,98t
  // y'' + a y' + b y = second membre
  const eq2 = (a, b, f) => 'y\'\'' + (nul(a) ? '' : (a < 0 ? ' − ' : ' + ') + coef(Math.abs(a)) + 'y\'') + (nul(b) ? '' : (b < 0 ? ' − ' : ' + ') + coef(Math.abs(b)) + 'y') + ' = ' + f;
  // sur la toile, pas d'exposant : e^(−t) s'écrit exp(−t)
  const toile = s => s.replace(/e\^\(([^)]*)\)/g, 'exp($1)');
  const caract = (a, b) => 'r²' + (nul(a) ? '' : (a < 0 ? ' − ' : ' + ') + coef(Math.abs(a)) + 'r') + (nul(b) ? '' : (b < 0 ? ' − ' : ' + ') + fm(Math.abs(b))) + ' = 0';
  // graduations « jolies »
  function pasJoli(e){ const p = Math.pow(10, Math.floor(Math.log10(e))), m = e / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }
  function grad(lo, hi, n){
    const s = pasJoli((hi - lo) / (n || 4)), out = [];
    for(let v = Math.ceil(lo / s - 1e-9) * s; v <= hi + 1e-9; v += s) out.push(+v.toFixed(10));
    return { v: out, d: Math.max(0, -Math.floor(Math.log10(s) + 1e-9)) };
  }

  /* ---------- e^(−t²) ∫₀ᵗ e^(s²) ds, tabulée sur [−3, 5] (Simpson sur chaque pas de 0,005) ---------- */
  const daw = (function(){
    const a = -3, b = 5, n = 1600, h = (b - a) / n, i0 = Math.round(-a / h), G = new Float64Array(n + 1), D = new Float64Array(n + 1);
    const f = s => Math.exp(s * s), pas = (x, y) => (y - x) / 6 * (f(x) + 4 * f((x + y) / 2) + f(y));
    for(let i = i0 + 1; i <= n; i++) G[i] = G[i - 1] + pas(a + (i - 1) * h, a + i * h);
    for(let i = i0 - 1; i >= 0; i--) G[i] = G[i + 1] - pas(a + i * h, a + (i + 1) * h);
    for(let i = 0; i <= n; i++){ const x = a + i * h; D[i] = Math.exp(-x * x) * G[i]; }
    return t => {
      const u = M.clamp((t - a) / h, 0, n), i = Math.min(n - 1, Math.floor(u)), r = u - i;
      return D[i] + r * (D[i + 1] - D[i]);
    };
  })();

  /* ---------- ordre 1 : y' + a(t) y = b(t) ; solutions y_p + K h, h = e^(−A) ---------- */
  const E1 = {
    aff: { nom: 'y\' + y = t', a: () => 1, b: t => t, yp: t => t - 1, h: t => Math.exp(-t), gen: 'y = t − 1 + K e^(−t)', ypt: 't − 1' },
    gauss: { nom: 'y\' + 2t y = 0', a: t => 2 * t, b: () => 0, yp: () => 0, h: t => Math.exp(-t * t), gen: 'y = K e^(−t²)', ypt: '0 (équation homogène)' },
    rat: { nom: '(1 + t²) y\' + 2t y = 1', a: t => 2 * t / (1 + t * t), b: t => 1 / (1 + t * t), yp: t => t / (1 + t * t), h: t => 1 / (1 + t * t), gen: 'y = (t + K)/(1 + t²)', ypt: 't/(1 + t²)' },
    daw: { nom: 'y\' + 2t y = 1', a: t => 2 * t, b: () => 1, yp: daw, h: t => Math.exp(-t * t), gen: 'y = e^(−t²)(K + ∫₀ᵗ e^(s²) ds)', ypt: 'e^(−t²) ∫₀ᵗ e^(s²) ds' },
    sin: { nom: 'y\' + y = cos t', a: () => 1, b: t => Math.cos(t), yp: t => (Math.cos(t) + Math.sin(t)) / 2, h: t => Math.exp(-t), gen: 'y = (cos t + sin t)/2 + K e^(−t)', ypt: '(cos t + sin t)/2' },
    res: { nom: 'y\' + y = e^(−t)', a: () => 1, b: t => Math.exp(-t), yp: t => t * Math.exp(-t), h: t => Math.exp(-t), gen: 'y = (t + K) e^(−t)', ypt: 't e^(−t)' }
  };

  /* ---------- ordre 2 : base de solutions de y'' + a y' + b y = 0 ----------
     d1, d2 : valeur et dérivée en 0 des deux solutions de base (pour fixer λ, μ) */
  function base2(a, b){
    let D = a * a - 4 * b; if(Math.abs(D) < 1e-9) D = 0;
    if(D > 0){
      const s = Math.sqrt(D), r1 = (-a - s) / 2, r2 = (-a + s) / 2;
      return { D, cas: 'reel', r1, r2, h1: t => Math.exp(r1 * t), h2: t => Math.exp(r2 * t), d1: [1, r1], d2: [1, r2], re: [r1, r2] };
    }
    if(D === 0){
      const r = -a / 2;
      return { D, cas: 'double', r0: r, h1: t => Math.exp(r * t), h2: t => t * Math.exp(r * t), d1: [1, r], d2: [0, 1], re: [r] };
    }
    const al = -a / 2, be = Math.sqrt(-D) / 2;
    return { D, cas: 'complexe', al, be, h1: t => Math.exp(al * t) * Math.cos(be * t), h2: t => Math.exp(al * t) * Math.sin(be * t), d1: [1, al], d2: [0, be], re: [al] };
  }
  // λ h1 + μ h2 de valeur Y0 et de dérivée V0 en 0
  function constantes(Bh, Y0, V0){
    const det = Bh.d1[0] * Bh.d2[1] - Bh.d2[0] * Bh.d1[1];
    return [(Y0 * Bh.d2[1] - Bh.d2[0] * V0) / det, (Bh.d1[0] * V0 - Bh.d1[1] * Y0) / det];
  }
  function racinesTxt(Bh){
    if(Bh.cas === 'reel') return 'r_1 = ' + fm(Bh.r1) + ' ; r_2 = ' + fm(Bh.r2);
    if(Bh.cas === 'double') return 'r_0 = ' + fm(Bh.r0) + ' (racine double)';
    return 'r = ' + (nul(Bh.al) ? '±' : fm(Bh.al) + ' ± ') + coef(Bh.be) + 'i';
  }
  const regime = Bh => Bh.cas === 'reel' ? 'apériodique' : Bh.cas === 'double' ? 'critique' : 'pseudo-périodique';
  // solution homogène écrite avec les lettres λ, μ, ou avec leurs valeurs
  function homTxt(Bh, l, m){
    const L = l === undefined;
    if(Bh.cas === 'reel') return L ? 'λ' + sp(ex(Bh.r1)) + ' + μ' + sp(ex(Bh.r2)) : somme([[l, sp(ex(Bh.r1))], [m, sp(ex(Bh.r2))]]);
    if(Bh.cas === 'double'){
      const e = ex(Bh.r0), c = L ? 'λ + μt' : somme([[l, ''], [m, 't']]);
      return c === '0' ? c : e ? '(' + c + ') ' + e : c;
    }
    const e = ex(Bh.al), w = wt(Bh.be), c = L ? 'λ cos(' + w + ') + μ sin(' + w + ')' : somme([[l, ' cos(' + w + ')'], [m, ' sin(' + w + ')']]);
    return c === '0' ? c : e ? e + '(' + c + ')' : c;
  }
  function enLInfini(a, b){
    if(a > 0 && b > 0) return 'toutes les solutions tendent vers 0 (a > 0 et b > 0)';
    if(nul(a) && b > 0) return 'oscillations sans amortissement : bornées, sans limite (a = 0)';
    if(nul(b) && a > 0) return 'solutions bornées, de limite constante (b = 0 : 0 est racine)';
    if(nul(a) && nul(b)) return 'solutions affines λ + μt (a = b = 0)';
    return 'des solutions non bornées : instable (a < 0 ou b < 0)';
  }

  /* ---------- méthode d'Euler ---------- */
  const E3 = {
    daw: { nom: 'y\' = 1 − 2t y, y(0) = 0', F: (t, y) => 1 - 2 * t * y, y0: 0, exact: daw, T: 3, ts: 1, sch: 'y_(k+1) = y_k + h (1 − 2t_k y_k)' },
    aff: { nom: 'y\' = t − y, y(0) = 1', F: (t, y) => t - y, y0: 1, exact: t => t - 1 + 2 * Math.exp(-t), T: 3, ts: 1, sch: 'y_(k+1) = y_k + h (t_k − y_k)' },
    dec: { nom: 'y\' = −y, y(0) = 1', F: (t, y) => -y, y0: 1, exact: t => Math.exp(-t), T: 10, ts: 5, sch: 'y_(k+1) = (1 − h) y_k' }
  };
  function euler(E, h){
    const n = Math.floor(E.T / h + 1e-9), pts = [[0, E.y0]];
    let y = E.y0;
    for(let k = 0; k < n; k++){ y += h * E.F(k * h, y); pts.push([(k + 1) * h, y]); }
    return pts;
  }
  const erreurMax = (E, h) => euler(E, h).reduce((m, p) => Math.max(m, Math.abs(p[1] - E.exact(p[0]))), 0);

  const canvas = document.getElementById('edo-canvas');
  const dessiner = M.simulateur('edo', {
    mode: 'ordre1',
    modes: {
      ordre1: ['eq1', 't0', 'y0', 'champ', 'fam'],
      homogene: ['ah', 'bh', 'yh0', 'vh0'],
      complete: ['sm', 'ac', 'bc', 'B', 'om', 'lam', 'yc0', 'vc0'],
      euler: ['eqe', 'h']
    },
    fmt: {
      t0: v => nb(v, 1), y0: v => nb(v, 1), ah: v => nb(v, 1), bh: v => nb(v, 2), yh0: v => nb(v, 1), vh0: v => nb(v, 1),
      ac: v => nb(v, 1), bc: v => nb(v, 2), B: v => nb(v, 1), om: v => nb(v, 2), lam: v => nb(v, 2), yc0: v => nb(v, 1), vc0: v => nb(v, 1),
      h: v => nb(v, 2)
    },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T, compact = W < 600;
      const gA = { x: 54, y: 44, l: W - 84, h: (H - 120) * 0.55 }, gB = { x: 54, y: gA.y + gA.h + 58, l: W - 84, h: (H - 120) * 0.45 };
      const clip = g => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y - 3, g.l, g.h + 6); ctx.clip(); };
      const tr = (R, pts, c, lw, ti) => M.trait(ctx, pts.map(p => [R.X(p[0]), R.Y(p[1])]), c, lw, ti);
      const voile = (alpha, f) => { ctx.save(); ctx.globalAlpha = alpha; f(); ctx.restore(); };
      if(canvas) canvas.style.cursor = mode === 'ordre1' ? 'crosshair' : '';

      /* ===== ordre 1 : champ de directions et problème de Cauchy ===== */
      if(mode === 'ordre1'){
        const E = E1[P.eq1] || E1.aff, t0 = P.t0, y0 = P.y0;
        const g = { x: 46, y: 44, l: W - 70, h: H - 84 };
        const R = M.repereToile(T, g, { xmin: -3, xmax: 5, ymin: -2.5, ymax: 3.5, gx: [-3, -2, -1, 0, 1, 2, 3, 4, 5], gy: [-2, -1, 0, 1, 2, 3], fx: v => fm(v), fy: v => fm(v), nomX: 't', nomY: 'y', titre: toile(E.nom) + ' : champ de directions et courbes des solutions' });
        const pente = (t, y) => E.b(t) - E.a(t) * y;
        if(P.champ){
          const nx = compact ? 11 : 19, ny = compact ? 13 : 12, cx = g.l / nx, cy = g.h / ny, L = Math.min(cx, cy) * 0.3;
          const sx = g.l / 8, sy = g.h / 6;
          voile(0.6, () => {
            for(let i = 0; i < nx; i++) for(let j = 0; j < ny; j++){
              const px = g.x + (i + 0.5) * cx, py = g.y + (j + 0.5) * cy;
              const t = -3 + (px - g.x) / sx, y = 3.5 - (py - g.y) / sy, m = pente(t, y);
              let dx = sx, dy = -m * sy; const n = Math.hypot(dx, dy); dx *= L / n; dy *= L / n;
              M.trait(ctx, [[px - dx, py - dy], [px + dx, py + dy]], C.muted, 1.3);
            }
          });
        }
        if(P.fam) for(let c = -2; c <= 3.001; c += 0.5){
          const K = (c - E.yp(0)) / E.h(0);
          M.courbe(T, R, t => E.yp(t) + K * E.h(t), -3, 5, C.accent2, 1.1, null, 300);
        }
        M.courbe(T, R, E.yp, -3, 5, C.green, 2.4, [7, 4], 300);
        const K = (y0 - E.yp(t0)) / E.h(t0);
        M.courbe(T, R, t => E.yp(t) + K * E.h(t), -3, 5, T.chap, 3, null, 500);
        const m0 = pente(t0, y0), sx = g.l / 8, sy = g.h / 6;
        let dx = sx, dy = -m0 * sy; const n = Math.hypot(dx, dy); dx *= 34 / n; dy *= 34 / n;
        M.trait(ctx, [[R.X(t0) - dx, R.Y(y0) - dy], [R.X(t0) + dx, R.Y(y0) + dy]], C.ink, 2.2);
        M.disque(ctx, R.X(t0), R.Y(y0), 6, T.chap);
        M.disque(ctx, R.X(t0), R.Y(y0), 2.5, C.paper);
        const leg = [['solution telle que y(t₀) = y₀', T.chap], ['solution particulière', C.green, true]].concat(P.fam && !compact ? [['autres solutions', C.accent2]] : []);
        ctx.font = '13px ' + M.POL;
        const lw = Math.max(...leg.map(x => ctx.measureText(x[0]).width));
        M.legendeToile(T, g.x + g.l - lw - 40, g.y + g.h - 14 - 19 * (leg.length - 1), leg);
        S.badge('Problème de Cauchy : une seule solution vérifie y(t_0) = y_0, et deux solutions distinctes ne se coupent jamais');
        S.info([
          ['Équation', E.nom],
          ['Solutions (K constante)', E.gen],
          ['Condition y(t_0) = y_0', 'y(' + fm(t0) + ') = ' + fm(y0) + ' ⇒ K = ' + fk(K)],
          ['Solution particulière (vert)', 'y_p(t) = ' + E.ypt],
          ['Pente en (t_0 ; y_0)', 'y\'(t_0) = b(t_0) − a(t_0) y_0 = ' + fm(m0)]
        ]);
        return { R };
      }

      /* ===== ordre 2 homogène : trois régimes ===== */
      if(mode === 'homogene'){
        const a = P.ah, b = P.bh, y0 = P.yh0, v0 = P.vh0, Bh = base2(a, b), [l, m] = constantes(Bh, y0, v0);
        const y = t => l * Bh.h1(t) + m * Bh.h2(t), Tf = 16;
        let ym = 0; for(let i = 0; i <= 400; i++) ym = Math.max(ym, Math.abs(y(Tf * i / 400)));
        ym = M.clamp(ym * 1.15, 1, 8);
        const gy = grad(-ym, ym, 4);
        const RA = M.repereToile(T, gA, { xmin: 0, xmax: Tf, ymin: -ym, ymax: ym, gx: [0, 2, 4, 6, 8, 10, 12, 14, 16], gy: gy.v, fx: v => fm(v), fy: v => nb(v, gy.d), nomX: 't', titre: eq2(a, b, '0') + ', y(0) = ' + fm(y0) + ', y\'(0) = ' + fm(v0) + ' : régime ' + regime(Bh) });
        if(Bh.cas === 'complexe'){
          const Cm = Math.hypot(l, m);
          M.courbe(T, RA, t => Cm * Math.exp(Bh.al * t), 0, Tf, C.muted, 1.4, [5, 4], 200);
          M.courbe(T, RA, t => -Cm * Math.exp(Bh.al * t), 0, Tf, C.muted, 1.4, [5, 4], 200);
        }
        M.courbe(T, RA, y, 0, Tf, T.chap, 2.8, null, 600);
        M.disque(ctx, RA.X(0), RA.Y(y0), 5, T.chap);
        // racines dans le plan complexe (gauche), carte des régimes (droite)
        const demi = (W - (compact ? 60 : 84)) / 2, gR = { x: compact ? 34 : 54, y: gB.y, l: demi - (compact ? 14 : 34), h: gB.h };
        const gM = { x: gR.x + demi + (compact ? 16 : 34), y: gB.y, l: demi - (compact ? 14 : 34), h: gB.h };
        // même échelle sur les deux axes, assez large pour les parties réelles et imaginaires des racines
        const reM = Math.max(0.6, ...Bh.re.map(Math.abs)) * 1.35, imM = Math.max(0.6, Bh.cas === 'complexe' ? Bh.be : 0) * 1.35;
        const ech = Math.min(Math.max(reM / (gR.l / 2), imM / (gR.h / 2)), 9 / (gR.l / 2));
        const Rr = ech * gR.l / 2, ry = ech * gR.h / 2, sR = pasJoli(Math.min(Rr, ry) / 1.6);
        const RR = M.repereToile(T, gR, { xmin: -Rr, xmax: Rr, ymin: -ry, ymax: ry, gx: [-sR, sR], gy: [-sR, sR].filter(v => Math.abs(v) < ry), fx: v => fm(v), fy: v => coef(v) + 'i', nomX: 'Re', nomY: 'Im' });
        voile(0.12, () => { ctx.fillStyle = C.green; ctx.fillRect(gR.x, gR.y, RR.X(0) - gR.x, gR.h); });
        M.txt(ctx, 'Re r < 0', gR.x + 4, gR.y + 10, C.green, 'left', 12, true);
        M.txt(ctx, compact ? 'racines' : 'racines de ' + caract(a, b).replace(' = 0', ''), gR.x, gR.y - 16, C.ink, 'left', 13, true);
        const pts = Bh.cas === 'reel' ? [[Bh.r1, 0, 'r₁'], [Bh.r2, 0, 'r₂']] : Bh.cas === 'double' ? [[Bh.r0, 0, 'r₀ double']] : [[Bh.al, Bh.be, 'α + iβ'], [Bh.al, -Bh.be, 'α − iβ']];
        pts.forEach(([x, yy, lab], i) => {
          const px = RR.X(M.clamp(x, -Rr, Rr)), py = RR.Y(M.clamp(yy, -ry, ry));
          M.disque(ctx, px, py, 6, T.chap);
          if(Bh.cas === 'reel'){ M.txt(ctx, lab, M.clamp(px, gR.x + 12, gR.x + gR.l - 12), py + (i === 0 ? -16 : 18), T.chap, 'center', 13, true); return; }
          // racines non réelles : étiquette à côté du point, du côté où il y a de la place
          ctx.font = '600 13px ' + M.POL;
          const droite = px + 13 + ctx.measureText(lab).width < gR.x + gR.l;
          M.txt(ctx, lab, px + (droite ? 11 : -11), M.clamp(py, gR.y + 8, gR.y + gR.h - 8), T.chap, droite ? 'left' : 'right', 13, true);
        });
        const RM = M.repereToile(T, gM, { xmin: -1, xmax: 6, ymin: -2, ymax: 10, gx: [2, 4, 6], gy: [5, 10], fx: v => fm(v), fy: v => fm(v), nomX: 'a', nomY: 'b' });
        voile(0.12, () => { ctx.fillStyle = C.green; ctx.fillRect(RM.X(0), RM.Y(10), RM.X(6) - RM.X(0), RM.Y(0) - RM.Y(10)); });
        M.courbe(T, RM, x => x * x / 4, -1, 6, C.ink, 1.8, null, 200);
        M.txt(ctx, compact ? 'plan (a, b)' : 'régimes dans le plan (a, b)', gM.x, gM.y - 16, C.ink, 'left', 13, true);
        M.txt(ctx, 'Δ < 0', RM.X(1), RM.Y(7.5), C.ink, 'center', 12, true);
        M.txt(ctx, 'Δ > 0', RM.X(5), RM.Y(3.6), C.ink, 'center', 12, true);
        M.txt(ctx, compact ? 'stable' : 'stable : a > 0, b > 0', RM.X(6) - 4, RM.Y(10) + 10, C.green, 'right', 12, true);
        M.disque(ctx, RM.X(a), RM.Y(b), 6, T.chap);
        const cl = Bh.cas === 'reel' ? 'aperiodique' : Bh.cas === 'double' ? 'critique' : 'pseudo';
        S.badge((Bh.cas === 'reel' ? 'Δ > 0 : deux racines réelles, régime apériodique' : Bh.cas === 'double' ? 'Δ = 0 : racine double, régime critique' : 'Δ < 0 : racines complexes conjuguées, régime pseudo-périodique') + ((a > 0 && b > 0) ? '' : ' (instable ou non amorti)'), cl);
        S.info([
          ['Équation caractéristique', caract(a, b) + ' ; Δ = ' + fm(Bh.D)],
          ['Racines', racinesTxt(Bh) + (Bh.cas === 'complexe' ? ' ; pseudo-période 2π/β = ' + fm(2 * PI / Bh.be) : '')],
          ['Solutions réelles (λ, μ réels)', 'y = ' + homTxt(Bh)],
          ['Conditions initiales ⇒', 'λ = ' + fm(l) + ' ; μ = ' + fm(m)],
          ['En +∞', enLInfini(a, b)]
        ]);
        return {};
      }

      /* ===== ordre 2 avec second membre ===== */
      if(mode === 'complete'){
        const a = P.ac, b = P.bc, Bv = P.B, w = P.om, lam = P.lam, sm = P.sm, y0 = P.yc0, v0 = P.vc0;
        const oc = S.$('om-ctrl'); if(oc) oc.style.display = (sm === 'cos' || sm === 'sin') ? '' : 'none';
        const lc = S.$('lam-ctrl'); if(lc) lc.style.display = sm === 'exp' ? '' : 'none';
        S.lib('B', sm === 'exp' ? 'Amplitude A' : 'Amplitude B');
        const chi = r => r * r + a * r + b;
        let f, yp, fTxt, ypTxt, note = '', reso = false;
        if(sm === 'const' || sm === 'rampe'){
          const ram = sm === 'rampe';
          f = ram ? t => Bv * t : () => Bv; fTxt = ram ? somme([[Bv, 't']]) : fm(Bv);
          if(!nul(b)){
            const g = Bv / b, d = ram ? -a * Bv / (b * b) : 0;
            yp = ram ? t => g * t + d : () => g; ypTxt = ram ? somme([[g, 't'], [d, '']]) : fm(g);
          } else if(!nul(a)){
            const g = ram ? Bv / (2 * a) : Bv / a, d = ram ? -Bv / (a * a) : 0;
            yp = ram ? t => g * t * t + d * t : t => g * t; ypTxt = ram ? somme([[g, 't²'], [d, 't']]) : somme([[g, 't']]);
            note = 'b = 0 : 0 est racine de l\'équation caractéristique, on cherche y_p = t Q(t)';
          } else {
            yp = ram ? t => Bv * t * t * t / 6 : t => Bv * t * t / 2; ypTxt = somme([[ram ? Bv / 6 : Bv / 2, ram ? 't³' : 't²']]);
            note = 'a = b = 0 : on primitive deux fois';
          }
        } else if(sm === 'exp'){
          const e = ex(lam), c0 = chi(lam), c1 = 2 * lam + a;
          f = t => Bv * Math.exp(lam * t); fTxt = somme([[Bv, sp(e)]]);
          if(!nul(c0)){ const Cc = Bv / c0; yp = t => Cc * Math.exp(lam * t); ypTxt = somme([[Cc, sp(e)]]); }
          else if(!nul(c1)){ const Cc = Bv / c1; yp = t => Cc * t * Math.exp(lam * t); ypTxt = somme([[Cc, 't' + sp(e)]]); note = 'λ = ' + fm(lam) + ' est racine simple de l\'équation caractéristique : y_p = C t e^(λt), C = A/(2λ + a)'; }
          else { const Cc = Bv / 2; yp = t => Cc * t * t * Math.exp(lam * t); ypTxt = somme([[Cc, 't²' + sp(e)]]); note = 'λ = ' + fm(lam) + ' est racine double de l\'équation caractéristique : y_p = (A/2) t² e^(λt)'; }
        } else {
          const co = sm === 'cos', X = b - w * w, Y = a * w, N = X * X + Y * Y, arg = wt(w);
          f = co ? t => Bv * Math.cos(w * t) : t => Bv * Math.sin(w * t); fTxt = somme([[Bv, (co ? ' cos(' : ' sin(') + arg + ')']]);
          if(N < 1e-12){
            reso = true;
            const Cc = (co ? 1 : -1) * Bv / (2 * w);
            yp = co ? t => Cc * t * Math.sin(w * t) : t => Cc * t * Math.cos(w * t);
            ypTxt = somme([[Cc, 't ' + (co ? 'sin(' : 'cos(') + arg + ')']]);
          } else {
            const cr = Bv * X / N, ci = -Bv * Y / N, g = co ? cr : ci, d = co ? -ci : cr;
            yp = t => g * Math.cos(w * t) + d * Math.sin(w * t);
            ypTxt = somme([[g, ' cos(' + arg + ')'], [d, ' sin(' + arg + ')']]);
          }
        }
        const Bh = base2(a, b), dp = (yp(1e-5) - yp(-1e-5)) / 2e-5, [l, m] = constantes(Bh, y0 - yp(0), v0 - dp);
        const y = t => yp(t) + l * Bh.h1(t) + m * Bh.h2(t);
        const Tf = (sm === 'cos' || sm === 'sin') ? 30 : sm === 'exp' && lam > 0.5 ? 4 : 12;
        let lo = Math.min(0, y0), hi = Math.max(0, y0);
        for(let i = 0; i <= 600; i++){ const t = Tf * i / 600, v = y(t), q = yp(t); if(isFinite(v)){ lo = Math.min(lo, v, q); hi = Math.max(hi, v, q); } }
        lo = Math.max(lo, -50); hi = Math.min(hi, 50); if(hi - lo < 1){ const c = (hi + lo) / 2; lo = c - 0.5; hi = c + 0.5; }
        const pad = (hi - lo) * 0.1; lo -= pad; hi += pad;
        const gy = grad(lo, hi, 4), gx = grad(0, Tf, compact ? 4 : 8);
        const RA = M.repereToile(T, gA, { xmin: 0, xmax: Tf, ymin: lo, ymax: hi, gx: gx.v, gy: gy.v, fx: v => fm(v), fy: v => nb(v, gy.d), nomX: 't', titre: toile(eq2(a, b, fTxt)) + ', y(0) = ' + fm(y0) + ', y\'(0) = ' + fm(v0) + ' : solution (couleur), solution particulière (vert)' });
        M.courbe(T, RA, yp, 0, Tf, C.green, 2.2, [7, 4], 600);
        M.courbe(T, RA, y, 0, Tf, T.chap, 2.8, null, 900);
        M.disque(ctx, RA.X(0), RA.Y(y0), 5, T.chap);
        const stable = a > 0 && b > 0, ht = homTxt(Bh, l, m);
        const solTxt = ht === '0' ? 'y = y_p (les constantes sont nulles)' : 'y = y_p ' + (ht[0] === '−' ? '− ' + ht.slice(1) : '+ ' + ht);
        let perm;
        if(sm === 'cos' || sm === 'sin'){
          // amplitude du régime forcé |B| / |χ(iω)| en fonction de ω
          const G = x => Math.abs(Bv) / Math.hypot(b - x * x, a * x), Gc = G(w);
          let gmx = 0; for(let i = 0; i <= 400; i++){ const v = G(0.05 + 4.2 * i / 400); if(isFinite(v)) gmx = Math.max(gmx, v); }
          let gm = Math.min(gmx * 1.1, 6 * Math.max(isFinite(Gc) ? Gc : 0, G(0.25)));
          if(!(gm > 0) || !isFinite(gm)) gm = 1;
          const gg = grad(0, gm, 3);
          const RB = M.repereToile(T, gB, { xmin: 0, xmax: 4.25, ymin: 0, ymax: gm, gx: [1, 2, 3, 4], gy: gg.v, fx: v => fm(v), fy: v => nb(v, gg.d), nomX: 'ω', titre: 'amplitude du régime forcé |B|/√((b − ω²)² + a²ω²) en fonction de ω' });
          M.courbe(T, RB, G, 0.02, 4.25, C.accent2, 2.2, null, 500);
          M.trait(ctx, [[RB.X(w), gB.y], [RB.X(w), gB.y + gB.h]], C.muted, 1, [3, 3]);
          if(isFinite(Gc) && Gc <= gm) M.disque(ctx, RB.X(w), RB.Y(Gc), 5.5, T.chap);
          else M.txt(ctx, 'résonance', RB.X(w) + 6, gB.y + 10, T.chap, 'left', 12, true);
          perm = reso ? 'aucun : la solution oscille avec une amplitude qui croît comme t' : stable ? 'y − y_p → 0 ; amplitude du régime forcé ' + fm(Gc, 3) : 'la partie homogène ne s\'amortit pas (a = 0 ou b = 0)';
        } else {
          let flo = 0, fhi = 0; for(let i = 0; i <= 200; i++){ const v = f(Tf * i / 200); flo = Math.min(flo, v); fhi = Math.max(fhi, v); }
          flo = Math.max(flo, -50); fhi = Math.min(fhi, 50); if(fhi - flo < 1){ fhi += 0.5; flo -= 0.5; }
          const pf = (fhi - flo) * 0.1, gf = grad(flo - pf, fhi + pf, 3);
          const RB = M.repereToile(T, gB, { xmin: 0, xmax: Tf, ymin: flo - pf, ymax: fhi + pf, gx: gx.v, gy: gf.v, fx: v => fm(v), fy: v => nb(v, gf.d), nomX: 't', titre: 'second membre f(t) = ' + toile(fTxt) });
          M.courbe(T, RB, f, 0, Tf, C.accent2, 2.2, null, 400);
          if(sm === 'const' && stable){
            const yi = Bv / b, s = Math.sign(yi - y0); let ext = y0;
            for(let i = 0; i <= 1200; i++){ const v = y(Tf * i / 1200); ext = s > 0 ? Math.max(ext, v) : Math.min(ext, v); }
            const dep = s ? s * (ext - yi) / Math.abs(yi - y0) : 0;
            perm = 'y(t) → B/b = ' + fm(yi) + (dep > 1e-3 ? ' ; dépassement ' + nb(100 * dep, 1) + ' %' : '');
          } else perm = stable ? 'y − y_p → 0 : y finit par suivre y_p' : 'la partie homogène ne s\'amortit pas (a = 0 ou b = 0)';
        }
        if(reso) S.badge('Résonance : a = 0 et b = ω², iω est racine de l\'équation caractéristique, la solution n\'est pas bornée', 'critique');
        else if(note) S.badge(note);
        else if(stable) S.badge('a > 0 et b > 0 : régime transitoire (y − y_p → 0), puis régime permanent y_p');
        else S.badge('a = 0 ou b = 0 : la partie homogène ne s\'éteint pas, pas de régime permanent unique');
        S.info([
          ['Équation', eq2(a, b, fTxt)],
          ['Solution particulière (vert)', 'y_p(t) = ' + ypTxt],
          ['Équation homogène', racinesTxt(Bh) + ' : ' + regime(Bh)],
          ['Solution (y(0) = ' + fm(y0) + ', y\'(0) = ' + fm(v0) + ')', solTxt],
          [reso ? 'Régime permanent' : stable ? 'Régime permanent' : 'En +∞', perm]
        ]);
        return {};
      }

      /* ===== méthode d'Euler ===== */
      const E = E3[P.eqe] || E3.daw, h = P.h, pts = euler(E, h);
      let lo = 0, hi = 0;
      for(let i = 0; i <= 300; i++){ const v = E.exact(E.T * i / 300); lo = Math.min(lo, v); hi = Math.max(hi, v); }
      const L0 = lo - 1.5 * (hi - lo), H0 = hi + 1.5 * (hi - lo);
      pts.forEach(p => { lo = Math.min(lo, Math.max(p[1], L0)); hi = Math.max(hi, Math.min(p[1], H0)); });
      const pad = (hi - lo) * 0.1; lo -= pad; hi += pad;
      const gy = grad(lo, hi, 4), gx = grad(0, E.T, compact ? 3 : 6);
      const RA = M.repereToile(T, gA, { xmin: 0, xmax: E.T, ymin: lo, ymax: hi, gx: gx.v, gy: gy.v, fx: v => fm(v), fy: v => nb(v, gy.d), nomX: 't', titre: toile(E.nom) + ' : solution exacte (noir) et méthode d\'Euler, h = ' + fm(h) });
      M.courbe(T, RA, E.exact, 0, E.T, C.ink, 1.8, null, 400);
      clip(gA); tr(RA, pts, T.chap, 2.4); if(pts.length <= 61) pts.forEach(p => M.disque(ctx, RA.X(p[0]), RA.Y(p[1]), 3.2, T.chap)); ctx.restore();
      // erreur maximale sur [0, T] en fonction du pas (échelles logarithmiques)
      const hs = []; for(let i = 0; i <= 44; i++) hs.push(Math.pow(10, -2 + (Math.log10(2.5) + 2) * i / 44));
      const errs = hs.map(x => [Math.log10(x), Math.log10(erreurMax(E, x))]).filter(p => isFinite(p[1]));
      const ec = erreurMax(E, h);
      let elo = Math.min(...errs.map(p => p[1])), ehi = Math.max(...errs.map(p => p[1]));
      elo = Math.max(-6, Math.floor(elo)); ehi = Math.min(3, Math.ceil(ehi)); if(ehi - elo < 2) ehi = elo + 2;
      const gyl = []; for(let k = elo; k <= ehi; k++) gyl.push(k);
      const RB = M.repereToile(T, gB, { xmin: -2, xmax: Math.log10(2.5), ymin: elo, ymax: ehi, axeY: -2, axeX: elo, gx: [-2, -1, 0], gy: gyl, fx: v => fm(Math.pow(10, v)), fy: v => v === 0 ? '1' : v === 1 ? '10' : '10' + M.exp(v), nomX: 'h', titre: 'erreur maximale sur [0, ' + fm(E.T) + '] en fonction du pas h (échelles logarithmiques ; tirets : pente 1)' });
      clip(gB);
      const p0 = errs[0]; tr(RB, [[p0[0], p0[1]], [p0[0] + 4, p0[1] + 4]], C.muted, 1.4, [6, 4]);
      tr(RB, errs, C.accent2, 2.2);
      if(ec > 0) M.disque(ctx, RB.X(Math.log10(h)), RB.Y(Math.log10(ec)), 5.5, T.chap);
      ctx.restore();
      const ks = Math.max(1, Math.round(E.ts / h)), tk = ks * h, yk = pts[Math.min(ks, pts.length - 1)][1], yx = E.exact(tk), err = Math.abs(yk - yx);
      if(P.eqe === 'dec' && h > 2 + 1e-9) S.badge('h > 2 : |1 − h| > 1, la suite oscille et diverge alors que la solution tend vers 0', 'critique');
      else if(P.eqe === 'dec' && Math.abs(h - 2) < 1e-9) S.badge('h = 2 : 1 − h = −1, la suite oscille entre 1 et −1 sans tendre vers 0', 'critique');
      else if(P.eqe === 'dec' && h > 1 + 1e-9) S.badge('1 < h < 2 : 1 − h < 0, la suite change de signe à chaque pas mais tend vers 0');
      else S.badge('Méthode d\'ordre 1 : l\'erreur est à peu près proportionnelle au pas h');
      S.info([
        ['Problème de Cauchy', E.nom],
        ['Schéma d\'Euler (pas h = ' + fm(h) + ')', E.sch],
        ['En t = ' + fm(tk) + ' : exacte ; Euler', nb(yx, 4) + ' ; ' + nb(yk, 4)],
        ['Erreur en t = ' + fm(tk), nb(err, 4) + ' (erreur/h ≈ ' + fm(err / h) + ')'],
        ['Erreur maximale sur [0, ' + fm(E.T) + ']', nb(ec, 4)]
      ]);
      return {};
    }
  });
  if(!dessiner) return;
  window.drawEdo = dessiner;

  /* ---------- ordre 1 : un clic (ou un glissé à la souris) sur la toile choisit le point (t₀, y₀) ---------- */
  function placer(ev){
    const st = dessiner.etat;
    if(!st || st.mode !== 'ordre1' || !st.R) return;
    const r = canvas.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, g = st.R.g, o = st.R.o;
    if(x < g.x - 8 || x > g.x + g.l + 8 || y < g.y - 8 || y > g.y + g.h + 8) return;
    const et = document.getElementById('edo-t0'), ey = document.getElementById('edo-y0');
    if(!et || !ey) return;
    const t = o.xmin + (x - g.x) / g.l * (o.xmax - o.xmin), v = o.ymin + (g.y + g.h - y) / g.h * (o.ymax - o.ymin);
    et.value = M.clamp(Math.round(t * 10) / 10, +et.min, +et.max);
    ey.value = M.clamp(Math.round(v * 10) / 10, +ey.min, +ey.max);
    dessiner();
  }
  let presse = false;
  canvas.addEventListener('click', placer);
  canvas.addEventListener('pointerdown', e => { if(e.pointerType === 'mouse' && e.button === 0) presse = true; });
  canvas.addEventListener('pointermove', e => { if(presse && (e.buttons & 1)) placer(e); });
  window.addEventListener('pointerup', () => { presse = false; });
})();
