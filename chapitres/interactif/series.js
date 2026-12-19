/* ===== Séries numériques, 1ʳᵉ année (series, préfixe ser) =====
   dépend : trace-maths
   Simulateur « Séries numériques » (drawSer), quatre vues du cours : termes et sommes partielles des
   séries de référence, avec somme, reste, divergence grossière ou lente (§1 à §5, §8, §9) ; méthode des
   rectangles pour f monotone, encadrement et équivalent des sommes partielles (§7) ; comparaison à une
   série de référence par majoration, minoration, équivalent ou domination, et contre-exemple sans signe
   constant (§6, §9) ; nombre de termes pour une précision donnée, rang garanti par un majorant du reste
   et premier rang effectif (§12). Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, ind = M.ind, ex = M.exp, fact = M.fact;
  // nombre écrit avec juste les décimales utiles (au plus 4)
  const fmt = v => { for(let d = 0; d <= 4; d++){ const p = Math.pow(10, d); if(Math.abs(v * p - Math.round(v * p)) < 1e-7) return nb(v, d); } return nb(v, 4); };
  const graduations = (a, b, n) => { const p = I.pasRond((b - a) / (n || 4)), g = []; for(let v = Math.ceil(a / p - 1e-9) * p; v <= b + 1e-9; v += p) g.push(+v.toFixed(10)); return g; };
  const PI2_6 = Math.PI * Math.PI / 6, ZETA3 = 1.2020569031595942;
  // ζ(α) pour α > 1 (somme directe jusqu'à 39, puis Euler-Maclaurin)
  const zeta = a => { const N = 40; let s = 0; for(let k = 1; k < N; k++) s += Math.pow(k, -a); return s + Math.pow(N, 1 - a) / (a - 1) + Math.pow(N, -a) / 2 + a * Math.pow(N, -a - 1) / 12; };
  // reste Σ_{k > n} 1/kᵖ (p = 2 ou 3) : termes jusqu'à 40 ajoutés un à un, puis Euler-Maclaurin
  const reste = (p, n) => {
    let s = 0, m = n;
    while(m < 40){ m++; s += Math.pow(m, -p); }
    return s + Math.pow(m, 1 - p) / (p - 1) - Math.pow(m, -p) / 2 + p * Math.pow(m, -p - 1) / 12 - p * (p + 1) * (p + 2) * Math.pow(m, -p - 3) / 720;
  };
  // e − Σ_{k ≤ n} 1/k! = Σ_{k > n} 1/k!
  const resteE = n => { let t = 1 / fact(n + 1), s = 0, k = n + 1; while(t > 1e-300 && t > s * 1e-17){ s += t; k++; t /= k; } return s; };
  // premier entier n ≥ n0 tel que f(n) ≤ eps, pour f décroissante (doublement puis dichotomie)
  const rang = (f, eps, n0) => {
    const ok = n => f(n) <= eps * (1 + 1e-12);
    if(ok(n0)) return n0;
    let a = n0, b = Math.max(1, n0 * 2);
    while(!ok(b)){ a = b; b *= 2; if(b > 1e15) return Infinity; }
    while(b - a > 1){ const m = Math.floor((a + b) / 2); if(ok(m)) b = m; else a = m; }
    return b;
  };
  const entier = n => n >= 1e6 && Math.abs(Math.log10(n) - Math.round(Math.log10(n))) < 1e-12 ? '10' + ex(Math.round(Math.log10(n))) : nb(n, 0);

  /* ---------- vue 1 : sommes partielles des séries de référence ---------- */
  const REF = {
    geo: { n0: 0, u: (n, P) => Math.pow(P.q, n), nom: P => 'qⁿ, q = ' + nb(P.q, 2), S: P => Math.abs(P.q) < 1 - 1e-9 ? 1 / (1 - P.q) : null, Snom: () => '1/(1 − q)' },
    exp: { n0: 0, u: (n, P) => Math.pow(P.x, n) / fact(n), nom: P => 'xⁿ/n!, x = ' + nb(P.x, 1), S: P => Math.exp(P.x), Snom: () => 'eˣ' },
    tel: { n0: 1, u: n => 1 / (n * (n + 1)), nom: () => '1/(n(n + 1)) = 1/n − 1/(n + 1)', S: () => 1, Snom: () => 'télescopage' },
    har: { n0: 1, u: n => 1 / n, nom: () => '1/n (série harmonique)', S: () => null },
    rie: { n0: 1, u: (n, P) => Math.pow(n, -P.al), nom: P => '1/nᵅ, α = ' + nb(P.al, 2), S: P => P.al > 1 + 1e-9 ? zeta(P.al) : null, Snom: P => Math.abs(P.al - 2) < 1e-9 ? 'π²/6' : 'valeur approchée' },
    alt: { n0: 1, u: n => (n % 2 ? 1 : -1) / n, nom: () => '(−1)ⁿ⁺¹/n (harmonique alternée)', S: () => Math.LN2, Snom: () => 'ln 2' }
  };

  /* ---------- vue 2 : méthode des rectangles ---------- */
  const RECT = {
    inv: { nom: 'f(t) = 1/t', prim: 'ln t', f: t => 1 / t, F: t => Math.log(t), n0: 1, dec: true, eq: 'Hₙ ~ ln n : divergence (lente)' },
    car: { nom: 'f(t) = 1/t²', prim: '−1/t', f: t => 1 / (t * t), F: t => -1 / t, n0: 1, dec: true, S: PI2_6, eq: 'Sₙ ≤ 2 − 1/n ≤ 2 : sommes partielles majorées, convergence (vers π²/6)' },
    rac: { nom: 'f(t) = 1/√t', prim: '2√t', f: t => 1 / Math.sqrt(t), F: t => 2 * Math.sqrt(t), n0: 1, dec: true, eq: 'Sₙ ~ 2√n : divergence' },
    tln: { nom: 'f(t) = 1/(t ln t)', prim: 'ln(ln t)', f: t => 1 / (t * Math.log(t)), F: t => Math.log(Math.log(t)), n0: 2, dec: true, eq: 'Sₙ ~ ln(ln n) : divergence (très lente)' },
    sqr: { nom: 'f(t) = √t', prim: '(2/3) t√t', f: t => Math.sqrt(Math.max(t, 0)), F: t => 2 / 3 * Math.pow(Math.max(t, 0), 1.5), n0: 1, a0: 0, dec: false, eq: 'Sₙ ~ (2/3) n√n' },
    ln: { nom: 'f(t) = ln t', prim: 't ln t − t', f: t => Math.log(t), F: t => t * Math.log(t) - t, n0: 1, a0: 1, dec: false, eq: 'ln(n!) ~ n ln n' }
  };
  const bornes = (E, n) => E.dec ? [E.F(n + 1) - E.F(E.n0), E.f(E.n0) + E.F(n) - E.F(E.n0)] : [E.F(n) - E.F(E.a0), E.F(n + 1) - E.F(E.n0)];
  const NR = 60;

  /* ---------- vue 3 : comparaison ---------- */
  const facN = n => { let p = 1; for(let k = 1; k <= n; k++) p *= k / n; return p; };
  const CMP = {
    maj: { u: '1/(n² + n + 1)', v: '1/n²', fu: n => 1 / (n * n + n + 1), fv: n => 1 / (n * n), vnat: 'Riemann α = 2, converge', rel: 'majoration : 0 ≤ uₙ ≤ vₙ', cv: true, concl: 'Majoration par une série convergente : Σ uₙ converge' },
    min: { u: '1/(n + √n)', v: '1/(2n)', fu: n => 1 / (n + Math.sqrt(n)), fv: n => 1 / (2 * n), vnat: 'harmonique, diverge', rel: 'minoration : uₙ ≥ vₙ ≥ 0 (√n ≤ n)', cv: false, concl: 'Minoration par une série divergente : Σ uₙ diverge' },
    eqv: { u: '1/√(n² + 1)', v: '1/n', fu: n => 1 / Math.sqrt(n * n + 1), fv: n => 1 / n, vnat: 'harmonique, diverge', rel: 'équivalent uₙ ~ vₙ, termes positifs', cv: false, concl: 'Termes positifs équivalents à 1/n : Σ uₙ diverge' },
    dl: { u: '1 − cos(1/n)', v: '1/(2n²)', fu: n => 2 * Math.pow(Math.sin(0.5 / n), 2), fv: n => 1 / (2 * n * n), vnat: 'Riemann α = 2, converge', rel: 'équivalent par développement limité, termes positifs', cv: true, concl: 'Termes positifs équivalents à 1/(2n²) : Σ uₙ converge' },
    fac: { u: 'n!/nⁿ', v: '2/n²', fu: facN, fv: n => 2 / (n * n), vnat: 'Riemann α = 2, converge', rel: 'majoration n!/nⁿ ≤ (1/n)(2/n) pour n ≥ 2', cv: true, concl: 'Majoration par 2/n² : Σ n!/nⁿ converge (sans d\'Alembert)' },
    nal: { u: '(n + 3)/2ⁿ', v: '1/n²', fu: n => (n + 3) / Math.pow(2, n), fv: n => 1 / (n * n), vnat: 'Riemann α = 2, converge', rel: 'règle nᵅuₙ : n²uₙ → 0, donc uₙ = o(1/n²)', cv: true, concl: 'n²uₙ → 0 : le rapport est borné, Σ uₙ converge' },
    abs: { u: 'sin(n)/n²', v: '1/n²', fu: n => Math.sin(n) / (n * n), fv: n => 1 / (n * n), vnat: 'Riemann α = 2, converge', rel: 'domination |uₙ| ≤ vₙ, signe variable', cv: true, absolu: true, concl: 'Σ |uₙ| converge : convergence absolue, donc convergence' },
    sgn: { u: '(−1)ⁿ/√n + 1/n', v: '(−1)ⁿ/√n', fu: n => (n % 2 ? -1 : 1) / Math.sqrt(n) + 1 / n, fv: n => (n % 2 ? -1 : 1) / Math.sqrt(n), vnat: 'converge (suites adjacentes, exercice 9)', rel: 'uₙ ~ vₙ, mais de signe variable', cv: false, concl: 'Piège : uₙ ~ vₙ, Σ vₙ converge et pourtant Σ uₙ diverge (signe non constant)' }
  };

  /* ---------- vue 4 : précision ---------- */
  const PREC = {
    geo: { nom: 'Σ 1/2ᵏ (k ≥ 0) = 2', court: 'Σ 1/2ᵏ', S: 2, borne: n => Math.pow(2, -n), err: n => Math.pow(2, -n), bnom: 'Rₙ = 1/2ⁿ (exact)', n0: 0, Snom: '2' },
    exp: { nom: 'Σ 1/k! (k ≥ 0) = e', court: 'Σ 1/k!', S: Math.E, borne: n => 3 / fact(n + 1), err: resteE, bnom: '3/(n + 1)!', n0: 0, Snom: 'e' },
    cub: { nom: 'Σ 1/k³ (k ≥ 1)', court: 'Σ 1/k³', S: ZETA3, borne: n => 1 / (2 * n * n), err: n => reste(3, n), bnom: '1/(2n²)', n0: 1, Snom: '1,2020569…' },
    car: { nom: 'Σ 1/k² (k ≥ 1) = π²/6', court: 'Σ 1/k²', S: PI2_6, borne: n => 1 / n, err: n => reste(2, n), bnom: '1/n', n0: 1, Snom: 'π²/6' },
    cor: { nom: 'π²/6 par Mₙ = Sₙ + (1/n + 1/(n + 1))/2', court: 'Mₙ (somme corrigée)', S: PI2_6, borne: n => 1 / (2 * n * (n + 1)), err: n => Math.abs(reste(2, n) - (1 / n + 1 / (n + 1)) / 2), bnom: '1/(2n(n + 1))', n0: 1, Snom: 'π²/6', corr: true }
  };
  const ORDRE_P = ['geo', 'exp', 'cub', 'cor', 'car'];

  const dessiner = M.simulateur('ser', {
    mode: 'partielles',
    modes: { partielles: ['se', 'q', 'x', 'al', 'N'], rectangles: ['fr', 'cote', 'nr'], comparaison: ['pa', 'nc'], precision: ['sp', 'k'] },
    fmt: { q: v => nb(v, 2), x: v => nb(v, 1), al: v => nb(v, 2), N: v => nb(v, 0), nr: v => nb(v, 0), nc: v => nb(v, 0), k: v => '10' + ex('-' + v) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T, compact = W < 600;
      const clip = g => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y - 3, g.l, g.h + 6); ctx.clip(); };
      const deux = () => { const hA = (H - 120) * 0.5; return [{ x: 58, y: 44, l: W - 86, h: hA }, { x: 58, y: 44 + hA + 58, l: W - 86, h: H - 120 - hA }]; };

      if(mode === 'partielles'){
        const E = REF[P.se] || REF.geo, N = Math.max(P.N, E.n0 + 1);
        ['q', 'x', 'al'].forEach(c => { const e = S.$(c + '-ctrl'); if(e) e.style.display = (c === 'q' && P.se === 'geo') || (c === 'x' && P.se === 'exp') || (c === 'al' && P.se === 'rie') ? '' : 'none'; });
        const ns = [], us = [], ss = []; let s = 0;
        for(let n = E.n0; n <= N; n++){ const u = E.u(n, P); s += u; ns.push(n); us.push(u); ss.push(s); }
        const lim = E.S(P), SN = ss[ss.length - 1], uN = us[us.length - 1];
        // reste : en deçà de 10⁻¹³, c'est la précision du calcul en flottants qui parle
        const resteTxt = lim === null ? '' : Math.abs(lim - SN) < 1e-13 * Math.max(1, Math.abs(lim)) ? 'moins de 10' + ex('-13') + ' (précision du calcul)' : sci(lim - SN, 2);
        const gross = P.se === 'geo' && Math.abs(P.q) >= 1 - 1e-9;
        const [gA, gB] = deux();
        // termes : bâtons
        let umin = Math.min(0, ...us), umax = Math.max(0, ...us); if(umax - umin < 1e-9) umax = umin + 1;
        const mu = (umax - umin) * 0.08;
        const RA = M.repereToile(T, gA, { xmin: E.n0 - 0.5, xmax: N + 0.5, ymin: umin - mu, ymax: umax + mu, gx: graduations(0, N, compact ? 3 : 5), gy: graduations(umin, umax, 3), fx: v => nb(v, 0), fy: fmt, axeY: E.n0 - 0.5, axeX: umin < 0 ? umin - mu : 0, nomX: 'n', titre: 'termes uₙ = ' + E.nom(P) });
        clip(gA);
        if(umin < 0) M.trait(ctx, [[gA.x, RA.Y(0)], [gA.x + gA.l, RA.Y(0)]], C.muted, 1);
        us.forEach((u, i) => { const x = RA.X(ns[i]); M.trait(ctx, [[x, RA.Y(0)], [x, RA.Y(u)]], T.chap, N > 60 ? 1.4 : 2.4); M.disque(ctx, x, RA.Y(u), N > 60 ? 2 : 3, T.chap); });
        ctx.restore();
        // sommes partielles
        const ref = P.se === 'har' ? (n => Math.log(n) + 0.5772156649015329) : P.se === 'rie' && P.al < 1 - 1e-9 ? (n => Math.pow(n, 1 - P.al) / (1 - P.al)) : null;
        let smin = Math.min(0, ...ss, lim === null ? 0 : lim), smax = Math.max(0, ...ss, lim === null ? 0 : lim); if(smax - smin < 1e-9) smax = smin + 1;
        const ms = (smax - smin) * 0.1;
        const RB = M.repereToile(T, gB, { xmin: E.n0 - 0.5, xmax: N + 0.5, ymin: smin - ms, ymax: smax + ms, gx: graduations(0, N, compact ? 3 : 5), gy: graduations(smin, smax, 3), fx: v => nb(v, 0), fy: fmt, axeY: E.n0 - 0.5, axeX: smin < 0 ? smin - ms : 0, nomX: 'n', titre: 'sommes partielles Sₙ' + (lim !== null ? ' et somme S (vert)' : ref ? ' et ' + (P.se === 'har' ? 'ln n + γ' : 'n¹⁻ᵅ/(1 − α)') + ' (gris)' : '') });
        clip(gB);
        if(smin < 0) M.trait(ctx, [[gB.x, RB.Y(0)], [gB.x + gB.l, RB.Y(0)]], C.muted, 1);
        if(lim !== null) M.trait(ctx, [[gB.x, RB.Y(lim)], [gB.x + gB.l, RB.Y(lim)]], C.green, 1.6, [7, 4]);
        if(ref) M.courbe(T, RB, ref, Math.max(1, E.n0), N + 0.5, C.muted, 1.6, [5, 4]);
        M.trait(ctx, ss.map((v, i) => [RB.X(ns[i]), RB.Y(v)]), C.muted, 1);
        ss.forEach((v, i) => M.disque(ctx, RB.X(ns[i]), RB.Y(v), N > 60 ? 2 : 3, T.chap));
        ctx.restore();
        if(lim !== null) M.txt(ctx, 'S', gB.x + gB.l - 6, M.clamp(RB.Y(lim) - 12, gB.y + 8, gB.y + gB.h - 8), C.green, 'right', 14, true, true);
        // analyse
        let badge, cls = '', pourquoi;
        if(gross){ badge = '|q| ≥ 1 : |qⁿ| ≥ 1 ne tend pas vers 0, divergence grossière'; cls = 'critique'; pourquoi = 'le terme général ne tend pas vers 0'; }
        else if(P.se === 'har'){ badge = 'uₙ → 0 mais Hₙ ≥ ln(n + 1) → +∞ : divergence, très lente'; cls = 'critique'; pourquoi = 'Hₙ ~ ln n (méthode des rectangles)'; }
        else if(P.se === 'rie' && lim === null){ badge = 'α ≤ 1 : 1/nᵅ → 0 mais la série de Riemann diverge'; cls = 'critique'; pourquoi = 'Sₙ ≥ ∫ de 1 à n + 1 de dt/tᵅ → +∞'; }
        else if(P.se === 'alt'){ badge = 'Convergente vers ln 2, mais pas absolument : Σ 1/n diverge'; cls = 'pseudo'; pourquoi = 'suites adjacentes S₂ₙ, S₂ₙ₊₁ ; |ln 2 − Sₙ| ≤ 1/(n + 1)'; }
        else {
          badge = 'Convergente : Sₙ → S = ' + nb(lim, 4) + ', reste R' + ind(N) + (resteTxt.startsWith('moins') ? ' : ' + resteTxt : ' ≈ ' + sci(lim - SN, 1));
          pourquoi = P.se === 'geo' ? '|q| < 1 : série géométrique convergente' : P.se === 'exp' ? 'série exponentielle : converge pour tout x (Taylor-Lagrange)' : P.se === 'tel' ? 'Sₙ = 1 − 1/(n + 1) → 1' : 'Riemann, α > 1 : Sₙ ≤ α/(α − 1)';
        }
        S.badge(badge, cls);
        S.info([
          ['Terme général', 'uₙ = ' + E.nom(P)],
          ['u' + ind(N) + ' et S' + ind(N), sci(uN, 2) + ' ; ' + (Math.abs(SN) < 1e5 ? nb(SN, 6) : sci(SN, 3))],
          ['Somme S', lim !== null ? nb(lim, 6) + ' (' + E.Snom(P) + ')' : 'aucune : la série diverge'],
          ['Reste R' + ind(N) + ' = S − S' + ind(N), lim !== null ? resteTxt : 'non défini (série divergente)'],
          ['Pourquoi', pourquoi]
        ]);
        return { lim, SN };
      }

      if(mode === 'rectangles'){
        const E = RECT[P.fr] || RECT.inv, n = Math.max(P.nr, E.n0 + 1), droite = P.cote === 'droite';
        const dessus = E.dec === droite;     // rectangles au-dessus de la courbe ?
        const [gA, gB] = deux();
        const xmax = n + 1.6, xmin = 0;
        const fmax = E.dec ? E.f(E.n0) * 1.3 : E.f(n + 1) * 1.15;
        const RA = M.repereToile(T, gA, { xmin, xmax, ymin: 0, ymax: fmax, gx: graduations(0, Math.floor(xmax), compact ? 4 : 6), gy: graduations(0, fmax, 3), fx: v => nb(v, 0), fy: fmt, axeY: 0, axeX: 0, nomX: 't', titre: E.nom + (E.dec ? ' (décroissante)' : ' (croissante)') + ' : rectangles de hauteur f(k) sur ' + (droite ? '[k, k + 1]' : '[k − 1, k]') });
        clip(gA);
        const coul = dessus ? C.accent : C.green;
        for(let k = E.n0; k <= n; k++){
          const a = droite ? k : k - 1, b = a + 1, h = E.f(k);
          const apart = !droite && E.dec && k === E.n0;
          const x0 = RA.X(a), x1 = RA.X(b), y0 = RA.Y(0), y1 = RA.Y(Math.min(h, fmax));
          ctx.globalAlpha = 0.18; ctx.fillStyle = apart ? C.muted : coul; ctx.fillRect(x0, y1, x1 - x0, y0 - y1); ctx.globalAlpha = 1;
          M.trait(ctx, [[x0, y0], [x0, y1], [x1, y1], [x1, y0]], apart ? C.muted : coul, 1.2, apart ? [4, 3] : null);
        }
        const t0 = E.n0 === 2 ? 1.05 : E.dec ? 0.25 : 0.001;
        M.courbe(T, RA, E.f, t0, xmax, T.chap, 2.4);
        ctx.restore();
        // sommes partielles et bornes intégrales
        const ns = [], ss = [], lo = [], hi = []; let s = 0;
        for(let k = E.n0; k <= NR; k++){ s += E.f(k); ns.push(k); ss.push(s); const [l, h] = bornes(E, k); lo.push(l); hi.push(h); }
        const ymin = Math.min(0, ...lo), ymax = Math.max(...hi, E.S || 0) * 1.08;
        const RB = M.repereToile(T, gB, { xmin: 0, xmax: NR + 1, ymin, ymax, gx: [0, 10, 20, 30, 40, 50, 60], gy: graduations(Math.max(ymin, 0), ymax, 3), fx: v => nb(v, 0), fy: fmt, axeY: 0, axeX: 0, nomX: 'n', titre: 'Sₙ (points) entre minorant (rouge) et majorant (vert)' + (E.S ? ', somme π²/6' : '') });
        clip(gB);
        if(E.S) M.trait(ctx, [[gB.x, RB.Y(E.S)], [gB.x + gB.l, RB.Y(E.S)]], C.ink, 1.2, [2, 3]);
        M.trait(ctx, lo.map((v, i) => [RB.X(ns[i]), RB.Y(v)]), C.accent, 1.6, [5, 4]);
        M.trait(ctx, hi.map((v, i) => [RB.X(ns[i]), RB.Y(v)]), C.green, 1.6, [5, 4]);
        ss.forEach((v, i) => M.disque(ctx, RB.X(ns[i]), RB.Y(v), ns[i] === n ? 5 : 2.4, ns[i] === n ? T.chap : C.muted));
        ctx.restore();
        if(E.S) M.txt(ctx, 'π²/6', gB.x + gB.l - 6, RB.Y(E.S) - 11, C.ink, 'right', 13, true);
        let Sn = 0; for(let k = E.n0; k <= n; k++) Sn += E.f(k);
        const [l, h] = bornes(E, n), sn = 'S' + ind(n);
        S.badge((E.dec ? 'f décroissante' : 'f croissante') + ' : sur ' + (droite ? '[k, k + 1]' : '[k − 1, k]') + ', les rectangles sont ' + (dessus ? 'au-dessus de la courbe, d\'où ' + sn + ' ≥ ' + nb(l, 3) : 'au-dessous de la courbe, d\'où ' + sn + ' ≤ ' + nb(h, 3)), E.S ? '' : 'critique');
        S.info([
          ['Fonction et primitive', E.nom + ', primitive ' + E.prim],
          [sn + ' = f(' + E.n0 + ') + … + f(' + n + ')', nb(Sn, 5)],
          ['Encadrement par les intégrales', nb(l, 4) + ' ≤ ' + sn + ' ≤ ' + nb(h, 4)],
          ['Bornes intégrales', E.dec ? '∫ de ' + E.n0 + ' à n + 1 ≤ Sₙ ≤ f(' + E.n0 + ') + ∫ de ' + E.n0 + ' à n (premier terme mis à part)' : '∫ de ' + E.a0 + ' à n ≤ Sₙ ≤ ∫ de 1 à n + 1'],
          ['Conclusion', E.eq]
        ]);
        return { Sn, l, h };
      }

      if(mode === 'comparaison'){
        const E = CMP[P.pa] || CMP.maj, N = P.nc;
        const ns = [], rs = [], su = [], sv = []; let a = 0, b = 0;
        for(let n = 1; n <= N; n++){ const u = E.fu(n), v = E.fv(n); a += u; b += v; ns.push(n); rs.push(E.absolu ? Math.abs(u) / v : u / v); su.push(a); sv.push(b); }
        const [gA, gB] = deux();
        const rmax = Math.max(1.2, ...rs) * 1.1, rmin = Math.min(0, ...rs);
        const RA = M.repereToile(T, gA, { xmin: 0, xmax: N + 1, ymin: rmin, ymax: rmax, gx: graduations(0, N, compact ? 3 : 5), gy: graduations(rmin, rmax, 3), fx: v => nb(v, 0), fy: fmt, axeY: 0, axeX: rmin, nomX: 'n', titre: 'rapport ' + (E.absolu ? '|uₙ|/vₙ' : 'uₙ/vₙ') + ' (uₙ = ' + E.u + ', vₙ = ' + E.v + ')' });
        clip(gA);
        M.trait(ctx, [[gA.x, RA.Y(1)], [gA.x + gA.l, RA.Y(1)]], C.green, 1.4, [6, 4]);
        rs.forEach((r, i) => M.disque(ctx, RA.X(ns[i]), RA.Y(r), N > 80 ? 2 : 3, T.chap));
        ctx.restore();
        M.txt(ctx, '1', gA.x + 8, M.clamp(RA.Y(1) - 11, gA.y + 8, gA.y + gA.h - 8), C.green, 'left', 14, true);
        const all = su.concat(sv), smin = Math.min(0, ...all), smax = Math.max(...all) * 1.1 || 1;
        const RB = M.repereToile(T, gB, { xmin: 0, xmax: N + 1, ymin: smin, ymax: smax, gx: graduations(0, N, compact ? 3 : 5), gy: graduations(smin, smax, 3), fx: v => nb(v, 0), fy: fmt, axeY: 0, axeX: smin, nomX: 'n', titre: 'sommes partielles de Σ uₙ (couleur) et de Σ vₙ (bleu, tirets)' });
        clip(gB);
        if(smin < 0) M.trait(ctx, [[gB.x, RB.Y(0)], [gB.x + gB.l, RB.Y(0)]], C.muted, 1);
        M.trait(ctx, sv.map((v, i) => [RB.X(ns[i]), RB.Y(v)]), C.accent2, 1.8, [6, 4]);
        M.trait(ctx, su.map((v, i) => [RB.X(ns[i]), RB.Y(v)]), T.chap, 2.4);
        ctx.restore();
        S.badge(E.concl, E.cv ? '' : 'critique');
        S.info([
          ['Série étudiée', 'uₙ = ' + E.u],
          ['Référence', 'vₙ = ' + E.v + ' : ' + E.vnat],
          ['Comparaison', E.rel],
          [(E.absolu ? '|u' : 'u') + ind(N) + (E.absolu ? '|' : '') + '/v' + ind(N), Math.abs(rs[N - 1]) < 0.01 ? sci(rs[N - 1], 2) : nb(rs[N - 1], 4)],
          ['Sommes jusqu\'au rang ' + N, 'Σ uₙ ≈ ' + nb(a, 4) + ' ; Σ vₙ ≈ ' + nb(b, 4)]
        ]);
        return { r: rs[N - 1] };
      }

      if(mode === 'precision'){
        const k = P.k, eps = Math.pow(10, -k), E = PREC[P.sp] || PREC.car;
        const g = { x: 62, y: 44, l: W - 88, h: H - 104 };
        const XM = 7, YMIN = -13;
        const RA = M.repereToile(T, g, { xmin: 0, xmax: XM, ymin: YMIN, ymax: 0.5, gx: [0, 1, 2, 3, 4, 5, 6, 7], gy: [0, -3, -6, -9, -12], fx: v => v === 0 ? '1' : '10' + ex(v), fy: v => v === 0 ? '1' : '10' + ex(v), axeY: 0, axeX: YMIN, nomX: 'n', titre: 'erreur |S − Sₙ| selon le nombre de termes n (échelles logarithmiques)' });
        const lg = e => e > 0 ? Math.log10(e) : YMIN - 1;
        const COUL = { geo: C.green, exp: C.amber, cub: C.accent, car: C.accent2, cor: T.chap };
        const courbe = (fn, n0, c, lw, tiret) => {
          const pts = []; let prec = -1;
          for(let i = 0; i <= 420; i++){
            const n = Math.max(n0, 1, Math.round(Math.pow(10, XM * i / 420))); if(n === prec) continue; prec = n;
            const e = fn(n); if(!(e > 1e-14)){ pts.push([RA.X(Math.log10(n)), RA.Y(YMIN - 0.5)]); break; }
            pts.push([RA.X(Math.log10(n)), RA.Y(lg(e))]);
          }
          M.trait(ctx, pts, c, lw, tiret);
        };
        clip(g);
        M.trait(ctx, [[g.x, RA.Y(-k)], [g.x + g.l, RA.Y(-k)]], C.ink, 1.2, [6, 4]);
        ctx.globalAlpha = 0.55;
        ORDRE_P.forEach(c => { if(c !== P.sp) courbe(PREC[c].err, PREC[c].n0, COUL[c], 1.2); });
        ctx.globalAlpha = 1;
        courbe(E.borne, E.n0, COUL[P.sp], 2, [8, 5]);
        courbe(E.err, E.n0, COUL[P.sp], 3);
        const ng = rang(E.borne, eps, E.n0), ne = rang(E.err, eps, E.n0);
        [[ng, C.ink, [5, 4]], [ne, COUL[P.sp], [2, 3]]].forEach(([n, c, t]) => { if(n >= 1 && Math.log10(n) <= XM){ const x = RA.X(Math.log10(n)); M.trait(ctx, [[x, RA.Y(-k)], [x, g.y + g.h]], c, 1.4, t); M.disque(ctx, x, RA.Y(-k), 4.5, c); } });
        ctx.restore();
        M.txt(ctx, 'ε = 10' + ex('-' + k), g.x + 8, M.clamp(RA.Y(-k) - 12, g.y + 8, g.y + g.h - 8), C.ink, 'left', 13, true);
        // légende des cinq séries, en haut à droite (zone vide : toutes les erreurs y sont déjà petites)
        const items = ORDRE_P.map(c => [(compact ? PREC[c].court.replace(' (somme corrigée)', '') : PREC[c].court) + (c === P.sp && !compact ? ' (tirets : majorant)' : ''), COUL[c]]);
        ctx.font = '13px ' + M.POL; const lw = Math.max(...items.map(it => ctx.measureText(it[0]).width)) + 40;
        M.legendeToile(T, Math.max(g.x + 8, g.x + g.l - lw), g.y + 14, items);
        const nS = n => n === Infinity ? 'plus de 10¹⁵' : entier(n);
        const hors = ng > Math.pow(10, XM) ? ' (hors du graphe)' : '';
        const val = isFinite(ng) && ng < 1e15 ? E.S - (E.corr ? (reste(2, ng) - (1 / ng + 1 / (ng + 1)) / 2) : E.err(ng)) : NaN;
        S.badge('ε = 10' + ex('-' + k) + ' : rang n = ' + nS(ng) + ' garanti par le majorant du reste' + (ne < ng ? ', n = ' + nS(ne) + ' suffit en réalité' : ', et pas moins en réalité'), ng > 1e5 ? 'critique' : '');
        S.info([
          ['Série et somme', E.nom],
          ['Majorant du reste', E.bnom],
          ['Rang garanti (majorant ≤ ε)', 'n = ' + nS(ng) + hors],
          ['Premier rang effectif (constat)', 'n = ' + nS(ne)],
          [(E.corr ? 'M' : 'S') + 'ₙ au rang garanti', isFinite(val) ? nb(val, Math.min(k + 2, 12)) + ' (somme ' + E.Snom + ')' : 'calcul trop long']
        ]);
        return { ng, ne };
      }
    }
  });
  if(dessiner) window.drawSer = dessiner;
})();
