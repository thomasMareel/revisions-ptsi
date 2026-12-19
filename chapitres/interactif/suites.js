/* ===== Suites numériques, 1ʳᵉ année (suites, préfixe suit) =====
   dépend : trace-maths
   Simulateur « Suites numériques » (drawSuite), quatre vues du cours : construction en escalier ou en
   escargot d'une suite uₙ₊₁ = f(uₙ), avec intervalle stable, point fixe et signe de f(x) − x (§10) ;
   définition de la limite, rang N garanti par une majoration |uₙ − ℓ| ≤ vₙ et premier rang effectif
   (§3, §5) ; deux suites adjacentes qui encadrent leur limite commune, et la vitesse de cet encadrement
   (§6) ; nombre d'itérations pour une précision donnée : convergence géométrique, quadratique ou lente
   (§11). Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, ind = M.ind, ex = M.exp, TAU = M.TAU;
  // nombre écrit avec juste les décimales utiles (au plus 4)
  const fmt = v => { for(let d = 0; d <= 4; d++){ const p = Math.pow(10, d); if(Math.abs(v * p - Math.round(v * p)) < 1e-7) return nb(v, d); } return nb(v, 4); };
  const graduations = (a, b, n) => { const p = I.pasRond((b - a) / (n || 4)), g = []; for(let v = Math.ceil(a / p - 1e-9) * p; v <= b + 1e-9; v += p) g.push(+v.toFixed(10)); return g; };
  const L_COS = 0.7390851332151607;

  /* ---------- vue 1 : uₙ₊₁ = f(uₙ) ---------- */
  const REC = {
    rac: { nom: '√(2 + x)', f: x => Math.sqrt(2 + x), d: x => 0.5 / Math.sqrt(2 + x), v: [-2, 3.5], u: [-2, 3], l: 2, croit: true },
    inv: { nom: '1/(1 + x)', f: x => 1 / (1 + x), d: x => -1 / ((1 + x) * (1 + x)), v: [0, 2], u: [0, 2], l: (Math.sqrt(5) - 1) / 2, croit: false },
    cos: { nom: 'cos x', f: Math.cos, d: x => -Math.sin(x), v: [0, 1.6], u: [0, 1.5], l: L_COS, croit: false },
    car: { nom: '(x² + 1)/2', f: x => (x * x + 1) / 2, d: x => x, v: [0, 2.4], u: [0, 2], l: 1, croit: true },
    aff: { nom: 'a x + 1 − a', f: null, d: null, v: [-1, 3], u: [-1, 3], l: 1, croit: null }
  };
  const premierTerme = P => { const E = REC[P.fn] || REC.rac; return Math.round((E.u[0] + (E.u[1] - E.u[0]) * P.u0) * 100) / 100; };
  const nomAffine = a => { const b = 1 - a; return Math.abs(a) < 1e-9 ? '1 (fonction constante)' : fmt(a) + ' x ' + (Math.abs(b) < 1e-9 ? '' : b < 0 ? '− ' + fmt(-b) : '+ ' + fmt(b)); };

  /* ---------- vue 2 : limite et rang N ---------- */
  const SQ = {
    osc: { nom: '2 + (−1)ⁿ · 3/(n + 1)', u: n => 2 + (n % 2 ? -3 : 3) / (n + 1), l: 2, v: n => 3 / (n + 1), vnom: '3/(n + 1)', n0: 0, egal: true },
    frac: { nom: '(3n + 1)/(n + 2)', u: n => (3 * n + 1) / (n + 2), l: 3, v: n => 5 / (n + 2), vnom: '5/(n + 2)', n0: 0, egal: true },
    sinn: { nom: 'sin(n)/n', u: n => Math.sin(n) / n, l: 0, v: n => 1 / n, vnom: '1/n', n0: 1, egal: false },
    nsin: { nom: '(n + sin n)/(n + 1)', u: n => (n + Math.sin(n)) / (n + 1), l: 1, v: n => 2 / (n + 1), vnom: '2/(n + 1)', n0: 0, egal: false }
  };
  const EPS = [0.5, 0.4, 0.3, 0.25, 0.2, 0.15, 0.1, 0.08, 0.06, 0.05, 0.04, 0.03, 0.025, 0.02];
  const epsDe = i => EPS[M.clamp(Math.round(i), 0, EPS.length - 1)];

  /* ---------- vue 3 : suites adjacentes ---------- */
  const somAlt = m => { let s = 0; for(let j = 1; j <= m; j++) s += (j % 2 ? 1 : -1) / j; return s; };
  const PA = {
    alt: { nom: 'S₂ₙ et S₂ₙ₊₁, où Sₘ = 1 − 1/2 + 1/3 − … ± 1/m', court: 'sommes alternées', k0: 0, l: Math.LN2, lnom: 'ln 2', uv: k => [somAlt(2 * k), somAlt(2 * k + 1)] },
    exp: { nom: 'Σ 1/k! (k ≤ n) et cette somme + 1/(n · n!)', court: 'série de e', k0: 1, l: Math.E, lnom: 'e',
      uv: k => { let s = 0, f = 1; for(let j = 0; j <= k; j++){ if(j) f *= j; s += 1 / f; } return [s, s + 1 / (k * f)]; } },
    dec: { nom: 'valeurs décimales de √2 par défaut et par excès', court: 'décimales de √2', k0: 0, l: Math.SQRT2, lnom: '√2',
      uv: k => { const p = Math.pow(10, k), d = Math.floor(p * Math.SQRT2) / p; return [d, d + 1 / p]; } },
    dich: { nom: 'dichotomie pour cos x = x sur [0, 1]', court: 'dichotomie', k0: 0, l: L_COS, lnom: 'ℓ (cos ℓ = ℓ)',
      uv: k => { let a = 0, b = 1; for(let j = 0; j < k; j++){ const m = (a + b) / 2; if(Math.cos(m) - m > 0) a = m; else b = m; } return [a, b]; } }
  };
  const ORDRE_PA = ['alt', 'dich', 'dec', 'exp'];

  /* ---------- vue 4 : vitesse de convergence ---------- */
  const NV = 60;
  const ERR = (function(){
    const cos = [], her = [], lente = [NaN];
    let u = 1; for(let n = 0; n <= NV; n++){ cos.push(Math.abs(u - L_COS)); u = Math.cos(u); }
    u = 2; for(let n = 0; n <= NV; n++){ her.push(Math.abs(u - Math.SQRT2)); u = (u + 2 / u) / 2; }
    let s = 0; for(let n = 1; n <= NV; n++){ s += 1 / (n * n); lente.push(Math.PI * Math.PI / 6 - s); }
    return { cos, her, lente };
  })();
  const rangCos = eps => { let u = 1, n = 0; while(Math.abs(u - L_COS) > eps && n < 1000){ u = Math.cos(u); n++; } return n; };
  const rangHeron = eps => { let u = 2, n = 0; while(Math.abs(u - Math.SQRT2) > eps && n < 100){ u = (u + 2 / u) / 2; n++; } return n; };

  const dessiner = M.simulateur('suit', {
    mode: 'recurrente',
    modes: { recurrente: ['fn', 'a', 'u0', 'N'], limite: ['sq', 'eps'], adjacentes: ['pa', 'n'], vitesse: ['k'] },
    fmt: { u0: (v, P) => fmt(premierTerme(P)), a: v => nb(v, 2), N: v => nb(v, 0), eps: v => fmt(epsDe(v)), n: v => nb(v, 0), k: v => '10' + ex('-' + v) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T, compact = W < 600;
      const clip = g => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y - 3, g.l, g.h + 6); ctx.clip(); };

      if(mode === 'recurrente'){
        const E = REC[P.fn] || REC.rac, aff = P.fn === 'aff', a = P.a;
        const ac = S.$('a-ctrl'); if(ac) ac.style.display = aff ? '' : 'none';
        const F = aff ? (x => a * x + 1 - a) : E.f, dF = aff ? (() => a) : E.d;
        const [xa, xb] = E.v, u0 = premierTerme(P), N = P.N;
        const ident = aff && Math.abs(a - 1) < 1e-9, l = E.l;
        const croit = aff ? a > 1e-9 : E.croit, decroit = aff ? a < -1e-9 : !E.croit;
        // termes
        const suite = [u0]; let u = u0;
        for(let k = 0; k < N; k++){ const v = F(u); if(!isFinite(v) || Math.abs(v) > 1e9) break; suite.push(v); u = v; }
        const uN = suite[suite.length - 1], nN = suite.length - 1;
        const sortie = suite.length < N + 1 || suite.some(v => v < xa - 1e-9 || v > xb + 1e-9);
        // mise en page : escalier carré (un peu étiré en hauteur sur ordinateur pour occuper la toile),
        // termes à côté (ou dessous au téléphone)
        const sz = compact ? Math.min(W - 70, H * 0.47) : Math.min(H - 80, W * 0.5);
        const hg = compact ? sz : Math.min(H - 80, sz * 1.25);
        const g1 = { x: 46, y: 40, l: sz, h: hg };
        const g2 = compact ? { x: 46, y: g1.y + sz + 56, l: W - 70, h: H - (g1.y + sz + 56) - 30 } : { x: g1.x + sz + 60, y: 40, l: W - (g1.x + sz + 60) - 22, h: hg };
        const gr = graduations(xa, xb, 4);
        const R1 = M.repereToile(T, g1, { xmin: xa, xmax: xb, ymin: xa, ymax: xb, gx: gr, gy: gr, fx: fmt, fy: fmt, axeY: xa, axeX: xa, nomX: 'x', titre: decroit ? 'escargot de uₙ₊₁ = f(uₙ)' : 'escalier de uₙ₊₁ = f(uₙ)' });
        clip(g1);
        // signe de f(x) − x : vert si f(x) > x (la suite monte), orange si f(x) < x (elle descend)
        const cy = y => M.clamp(y, xa - 1, xb + 1), ns = 200;
        let run = null;
        const ferme = () => { if(!run || run.length < 2) { run = null; return; } ctx.globalAlpha = 0.17; ctx.fillStyle = run.c; ctx.beginPath(); run.forEach((x, i) => i ? ctx.lineTo(R1.X(x), R1.Y(x)) : ctx.moveTo(R1.X(x), R1.Y(x))); for(let i = run.length - 1; i >= 0; i--) ctx.lineTo(R1.X(run[i]), R1.Y(cy(F(run[i])))); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; run = null; };
        for(let i = 0; i <= ns; i++){
          const x = xa + (xb - xa) * i / ns, d = F(x) - x;
          const c = Math.abs(d) < 1e-12 || !isFinite(d) ? null : d > 0 ? C.green : C.amber;
          if(run && run.c !== c){ run.push(x); ferme(); }
          if(c){ if(!run) run = Object.assign([x], { c }); else run.push(x); }
        }
        ferme();
        M.courbe(T, R1, x => x, xa, xb, C.muted, 1.4);
        M.courbe(T, R1, F, xa, xb, C.accent2, 2.4);
        const pts = [[u0, xa]];
        suite.slice(1).forEach((v, i) => { pts.push([suite[i], v], [v, v]); });
        M.trait(ctx, pts.map(([x, y]) => [R1.X(M.clamp(x, xa - 1, xb + 1)), R1.Y(M.clamp(y, xa - 1, xb + 1))]), T.chap, 1.6);
        ctx.restore();
        M.disque(ctx, R1.X(u0), R1.Y(xa), 5, T.chap);
        M.txt(ctx, 'u₀', M.clamp(R1.X(u0) + 6, g1.x + 4, g1.x + g1.l - 18), R1.Y(xa) - 12, T.chap, 'left', 13, true);
        M.txt(ctx, 'y = x', g1.x + g1.l - 4, g1.y + 30, C.muted, 'right', 13);
        const dl = dF(l), att = Math.abs(dl) < 1 - 1e-9;
        if(!ident){ ctx.strokeStyle = att ? C.green : Math.abs(dl) > 1 + 1e-9 ? C.amber : C.muted; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(R1.X(l), R1.Y(l), 6.5, 0, TAU); ctx.stroke(); }
        // termes uₙ en fonction de n
        const R2 = M.repereToile(T, g2, { xmin: 0, xmax: Math.max(N, 4), ymin: xa, ymax: xb, gx: graduations(0, Math.max(N, 4), 4), gy: compact ? graduations(xa, xb, 2) : gr, fx: v => nb(v, 0), fy: fmt, axeY: 0, axeX: xa, nomX: 'n', titre: 'termes uₙ en fonction de n' });
        clip(g2);
        if(!ident) M.trait(ctx, [[g2.x, R2.Y(l)], [g2.x + g2.l, R2.Y(l)]], att ? C.green : C.amber, 1.2, [6, 4]);
        M.trait(ctx, suite.map((v, i) => [R2.X(i), R2.Y(M.clamp(v, xa - 1, xb + 1))]), C.muted, 1);
        suite.forEach((v, i) => M.disque(ctx, R2.X(i), R2.Y(M.clamp(v, xa - 1, xb + 1)), N > 30 ? 2.4 : 3.2, T.chap));
        ctx.restore();
        if(!ident) M.txt(ctx, 'ℓ', g2.x + g2.l - 6, M.clamp(R2.Y(l) - 11, g2.y + 8, g2.y + g2.h - 8), att ? C.green : C.amber, 'right', 14, true, true);
        // analyse : badge et mesures
        const fixe = !ident && Math.abs(u0 - l) < 1e-9, u1 = suite[1];
        let badge, cls = '';
        if(ident){ badge = 'a = 1 : f(x) = x, tous les termes valent u₀ (suite constante)'; }
        else if(fixe){ badge = 'u₀ = ℓ est un point fixe : la suite est constante'; }
        else if(aff && Math.abs(a) < 1e-9){ badge = 'a = 0 : uₙ = 1 dès n = 1, suite stationnaire'; }
        else if(aff && Math.abs(a + 1) < 1e-9){ badge = 'a = −1 : uₙ₊₂ = uₙ, suite 2-périodique sans limite'; cls = 'critique'; }
        else if(aff && Math.abs(a) > 1){ badge = '|a| > 1 : |uₙ − 1| = |a|ⁿ |u₀ − 1| n\'est pas bornée : divergence'; cls = 'critique'; }
        else if(P.fn === 'car' && u0 > 1){ badge = 'f(x) > x et aucun point fixe au-delà de u₀ : (uₙ) croît vers +∞'; cls = 'critique'; }
        else if(croit){ badge = 'f croissante : (uₙ) ' + (u1 > u0 ? 'croissante' : 'décroissante') + ' et bornée, elle converge vers ℓ = ' + fmt(+l.toFixed(4)) + (Math.abs(dl) > 1 - 1e-9 ? ' (lentement : f\'(ℓ) = 1)' : ''); }
        else { badge = 'f décroissante : termes alternés autour de ' + (Number.isInteger(l) ? 'ℓ = ' + l : 'ℓ ≈ ' + nb(l, 3)) + ', (u₂ₙ) et (u₂ₙ₊₁) de sens contraires'; }
        S.badge(badge, cls);
        let J;
        if(P.fn === 'rac') J = u0 <= 2 ? '[−2, 2], car f([−2, 2]) = [0, 2]' : '[2, +∞[, car f(x) ≥ 2 si x ≥ 2';
        else if(P.fn === 'inv') J = '[0, 1] dès u₁, car f([0, 1]) = [1/2, 1]';
        else if(P.fn === 'cos') J = '[0, 1] dès u₁, car cos([0, 1]) ⊂ [0,54 ; 1]';
        else if(P.fn === 'car') J = u0 <= 1 ? '[0, 1], car f([0, 1]) = [1/2, 1]' : ']1, +∞[, sans point fixe';
        else J = ident ? 'ℝ tout entier (f = identité)' : Math.abs(a) <= 1 ? '[1 − r, 1 + r] avec r = |u₀ − 1| = ' + fmt(Math.abs(u0 - 1)) : 'aucun intervalle borné contenant u₀';
        const mono = ident || (aff && Math.abs(a) < 1e-9) ? 'suite constante (dès u₁ si a = 0)' : croit ? 'f croissante : (uₙ) monotone, ' + (u1 > u0 ? 'croissante (u₁ > u₀)' : u1 < u0 ? 'décroissante (u₁ < u₀)' : 'constante') : 'f décroissante : (u₂ₙ) et (u₂ₙ₊₁) de sens contraires';
        const nomN = 'u' + ind(nN);
        S.info([
          ['f(x)', aff ? nomAffine(a) : E.nom],
          ['Point fixe ℓ (f(ℓ) = ℓ)', ident ? 'tout réel' : nb(l, 4) + ' ; f\'(ℓ) = ' + nb(dl, 3)],
          ['Intervalle stable J', J],
          ['Sens de variation', mono],
          [nomN + ' et |' + nomN + ' − ℓ|', sortie ? 'hors de la fenêtre (' + (Math.abs(uN) < 1e4 ? nb(uN, 2) : sci(uN, 2)) + ')' : nb(uN, 6) + (ident ? '' : ' ; ' + sci(Math.abs(uN - l), 1))]
        ]);
        return { sortie };
      }

      if(mode === 'limite'){
        const E = SQ[P.sq] || SQ.osc, eps = epsDe(P.eps), tol = eps * (1 + 1e-12);
        let Ng = E.n0; while(E.v(Ng) > tol) Ng++;
        let Ne = E.n0; for(let n = Ng - 1; n >= E.n0; n--) if(Math.abs(E.u(n) - E.l) > tol){ Ne = n + 1; break; }
        const nmax = Math.max(20, Math.ceil(Ng * 1.25) + 2);
        const vals = []; for(let n = E.n0; n <= nmax; n++) vals.push([n, E.u(n)]);
        let ymin = Math.min(E.l - eps, ...vals.map(p => p[1])), ymax = Math.max(E.l + eps, ...vals.map(p => p[1]));
        const mg = (ymax - ymin) * 0.08; ymin -= mg; ymax += mg;
        const gA = { x: 56, y: 40, l: W - 82, h: (H - 120) * 0.55 }, gB = { x: 56, y: gA.y + gA.h + 58, l: W - 82, h: (H - 120) * 0.45 };
        const gx = graduations(0, nmax, compact ? 3 : 5), r = () => vals.length > 90 ? 2 : 3;
        const RA = M.repereToile(T, gA, { xmin: 0, xmax: nmax, ymin, ymax, gx, gy: graduations(ymin, ymax, 4), fx: v => nb(v, 0), fy: fmt, axeY: 0, axeX: ymin, nomX: 'n', titre: 'uₙ = ' + E.nom + ' et la bande [ℓ − ε, ℓ + ε]' });
        clip(gA);
        ctx.globalAlpha = 0.16; ctx.fillStyle = C.green; ctx.fillRect(gA.x, RA.Y(E.l + eps), gA.l, RA.Y(E.l - eps) - RA.Y(E.l + eps)); ctx.globalAlpha = 1;
        M.trait(ctx, [[gA.x, RA.Y(E.l)], [gA.x + gA.l, RA.Y(E.l)]], C.green, 1.2, [6, 4]);
        M.trait(ctx, [[RA.X(Ng), gA.y], [RA.X(Ng), gA.y + gA.h]], C.accent2, 1.4, [5, 4]);
        vals.forEach(([n, v]) => M.disque(ctx, RA.X(n), RA.Y(v), r(), Math.abs(v - E.l) <= tol ? T.chap : C.amber));
        ctx.restore();
        M.txt(ctx, 'ℓ', gA.x + gA.l - 6, M.clamp(RA.Y(E.l) - 11, gA.y + 8, gA.y + gA.h - 8), C.green, 'right', 14, true, true);
        // zoom : erreur |uₙ − ℓ| et majorant vₙ, comparés à ε
        const RB = M.repereToile(T, gB, { xmin: 0, xmax: nmax, ymin: 0, ymax: 3 * eps, gx, gy: [eps, 2 * eps, 3 * eps], fx: v => nb(v, 0), fy: v => fmt(+v.toFixed(6)), axeY: 0, axeX: 0, nomX: 'n', titre: 'erreur |uₙ − ℓ| (points) et majorant vₙ = ' + E.vnom + ' (courbe)' });
        clip(gB);
        M.trait(ctx, [[gB.x, RB.Y(eps)], [gB.x + gB.l, RB.Y(eps)]], C.green, 1.4, [6, 4]);
        M.courbe(T, RB, n => n < E.n0 ? NaN : E.v(n), E.n0, nmax, C.accent2, 2);
        M.trait(ctx, [[RB.X(Ng), gB.y], [RB.X(Ng), gB.y + gB.h]], C.accent2, 1.4, [5, 4]);
        if(Ne < Ng) M.trait(ctx, [[RB.X(Ne), gB.y], [RB.X(Ne), gB.y + gB.h]], T.chap, 1.4, [2, 3]);
        vals.forEach(([n, v]) => { const e = Math.abs(v - E.l); M.disque(ctx, RB.X(n), RB.Y(Math.min(e, 3.1 * eps)), r(), e <= tol ? T.chap : C.amber); });
        ctx.restore();
        M.txt(ctx, 'ε', gB.x + gB.l - 6, RB.Y(eps) - 11, C.green, 'right', 14, true, true);
        const xg = M.clamp(RB.X(Ng) + 5, gB.x + 4, gB.x + gB.l - 120);
        M.txt(ctx, Ne < Ng ? 'N garanti = ' + Ng : 'N = ' + Ng, xg, gB.y + 12, C.accent2, 'left', 13, true);
        if(Ne < Ng) M.txt(ctx, 'premier rang = ' + Ne, M.clamp(RB.X(Ne) - 5, gB.x + 130, gB.x + gB.l), gB.y + 30, T.chap, 'right', 13, true);
        S.badge('ε = ' + fmt(eps) + ' : |uₙ − ℓ| ≤ ε pour tout n ≥ ' + Ng + (Ne < Ng ? ', et en fait dès n = ' + Ne : ' (la majoration est une égalité)'));
        S.info([
          ['Suite', 'uₙ = ' + E.nom],
          ['Limite ℓ', fmt(E.l)],
          ['Majorant vₙ de |uₙ − ℓ|', E.vnom + (E.egal ? ' (égalité)' : '')],
          ['Rang garanti (vₙ ≤ ε)', 'N = ' + Ng],
          ['Premier rang où tout est dans la bande', 'n = ' + Ne]
        ]);
        return { Ng, Ne };
      }

      if(mode === 'adjacentes'){
        const E = PA[P.pa] || PA.alt, n = Math.max(P.n, E.k0), KM = 12;
        const ks = []; for(let k = E.k0; k <= n; k++) ks.push(k);
        const uv = ks.map(E.uv), [u0, v0] = uv[0];
        const mg = (v0 - u0) * 0.1, ymin = u0 - mg, ymax = v0 + mg;
        const gA = { x: 60, y: 40, l: W - 86, h: (H - 120) * 0.52 }, gB = { x: 60, y: gA.y + gA.h + 58, l: W - 86, h: (H - 120) * 0.48 };
        const RA = M.repereToile(T, gA, { xmin: 0, xmax: KM + 0.5, ymin, ymax, gx: [0, 2, 4, 6, 8, 10, 12], gy: graduations(ymin, ymax, 4), fx: v => nb(v, 0), fy: fmt, axeY: 0, axeX: ymin, nomX: 'n', titre: E.nom });
        clip(gA);
        M.trait(ctx, [[gA.x, RA.Y(E.l)], [gA.x + gA.l, RA.Y(E.l)]], C.ink, 1.1, [6, 4]);
        uv.forEach(([u, v], i) => { const k = ks[i], fin = k === n; M.trait(ctx, [[RA.X(k), RA.Y(u)], [RA.X(k), RA.Y(v)]], fin ? T.chap : C.muted, fin ? 3 : 1.2); });
        M.trait(ctx, uv.map(([u], i) => [RA.X(ks[i]), RA.Y(u)]), C.green, 1.2);
        M.trait(ctx, uv.map(([, v], i) => [RA.X(ks[i]), RA.Y(v)]), C.accent2, 1.2);
        uv.forEach(([u, v], i) => { M.disque(ctx, RA.X(ks[i]), RA.Y(u), 4, C.green); M.disque(ctx, RA.X(ks[i]), RA.Y(v), 4, C.accent2); });
        ctx.restore();
        M.txt(ctx, 'vₙ décroît', gA.x + gA.l - 6, gA.y + 12, C.accent2, 'right', 13, true);
        M.txt(ctx, 'uₙ croît', gA.x + gA.l - 6, gA.y + gA.h - 28, C.green, 'right', 13, true);
        M.txt(ctx, E.lnom, gA.x + gA.l - 6, M.clamp(RA.Y(E.l) - 12, gA.y + 30, gA.y + gA.h - 30), C.ink, 'right', 13);
        // vitesse de l'encadrement : log₁₀(vₙ − uₙ) pour les quatre exemples
        const RB = M.repereToile(T, gB, { xmin: 0, xmax: KM + 0.5, ymin: -13, ymax: 0.5, gx: [0, 2, 4, 6, 8, 10, 12], gy: [0, -4, -8, -12], fx: v => nb(v, 0), fy: v => v === 0 ? '1' : '10' + ex(v), axeY: 0, axeX: -13, nomX: 'n', titre: 'écart vₙ − uₙ, échelle logarithmique' });
        clip(gB);
        const couleurs = { alt: C.amber, dich: C.green, dec: C.accent2, exp: C.accent };
        ORDRE_PA.forEach(c => {
          const X = PA[c], pts = []; for(let k = X.k0; k <= KM; k++){ const [u, v] = X.uv(k); pts.push([RB.X(k), RB.Y(Math.log10(Math.max(v - u, 1e-14)))]); }
          M.trait(ctx, pts, couleurs[c], c === P.pa ? 2.6 : 1.2, c === P.pa ? null : [5, 4]);
        });
        uv.forEach(([u, v], i) => M.disque(ctx, RB.X(ks[i]), RB.Y(Math.log10(Math.max(v - u, 1e-14))), 3.4, couleurs[P.pa] || T.chap));
        ctx.restore();
        // étiquettes des quatre courbes, en bout de courbe, écartées si elles se chevauchent
        const lab = ORDRE_PA.map(c => { const [u, v] = PA[c].uv(KM); return { c, y: RB.Y(Math.log10(Math.max(v - u, 1e-14))) - 10 }; }).sort((p, q) => p.y - q.y);
        for(let i = 1; i < lab.length; i++) if(lab[i].y - lab[i - 1].y < 16) lab[i].y = lab[i - 1].y + 16;
        lab.forEach(o => M.txt(ctx, PA[o.c].court, gB.x + gB.l - 6, M.clamp(o.y, gB.y + 8, gB.y + gB.h - 8), couleurs[o.c], 'right', 13, o.c === P.pa));
        const [un, vn] = uv[uv.length - 1], ecart = vn - un, prec = uv.length > 1 ? (uv[uv.length - 2][1] - uv[uv.length - 2][0]) / ecart : NaN;
        S.badge('uₙ croît, vₙ décroît, vₙ − uₙ → 0 : même limite ' + E.lnom + ', encadrée à ' + sci(ecart, 1) + ' près');
        S.info([
          ['Suites (u en vert, v en bleu)', E.nom],
          ['Encadrement au rang ' + n, nb(un, 8) + ' ≤ ' + E.lnom + ' ≤ ' + nb(vn, 8)],
          ['Écart v' + ind(n) + ' − u' + ind(n), sci(ecart, 2)],
          ['Limite commune', E.lnom + ' ≈ ' + nb(E.l, 8)],
          ['Écart divisé, d\'un rang au suivant, par', isFinite(prec) ? nb(prec, 2) : 'premier rang']
        ]);
        return { ecart };
      }

      if(mode === 'vitesse'){
        const k = P.k, eps = Math.pow(10, -k), le = -k;
        const g = { x: 62, y: 40, l: W - 88, h: H - 100 };
        const RA = M.repereToile(T, g, { xmin: 0, xmax: NV, ymin: -16.5, ymax: 0.6, gx: [0, 10, 20, 30, 40, 50, 60], gy: [0, -4, -8, -12, -16], fx: v => nb(v, 0), fy: v => v === 0 ? '1' : '10' + ex(v), axeY: 0, axeX: -16.5, nomX: 'n', titre: 'erreur |uₙ − ℓ| en fonction de n, échelle logarithmique' });
        const lg = e => e > 0 ? Math.log10(e) : -17;
        clip(g);
        M.trait(ctx, [[g.x, RA.Y(le)], [g.x + g.l, RA.Y(le)]], C.ink, 1.2, [6, 4]);
        const serie = (tab, c, n0) => { const pts = []; for(let n = n0; n <= NV; n++){ if(!(tab[n] > 1e-15)) break; pts.push([RA.X(n), RA.Y(lg(tab[n]))]); } M.trait(ctx, pts, c, 2.2); pts.forEach(p => M.disque(ctx, p[0], p[1], 2.6, c)); };
        serie(ERR.lente, C.amber, 1); serie(ERR.cos, C.green, 0); serie(ERR.her, C.accent, 0);
        const nc = rangCos(eps), nh = rangHeron(eps), gar = Math.ceil(k * Math.LN10 / -Math.log(Math.sin(1)));
        [[nc, C.green], [nh, C.accent]].forEach(([n, c]) => { if(n <= NV){ M.trait(ctx, [[RA.X(n), RA.Y(le)], [RA.X(n), g.y + g.h]], c, 1.2, [2, 3]); M.disque(ctx, RA.X(n), RA.Y(le), 5, c); } });
        ctx.restore();
        M.txt(ctx, 'ε = 10' + ex('-' + k), g.x + g.l - 6, M.clamp(RA.Y(le) - 12, g.y + 8, g.y + g.h - 8), C.ink, 'right', 13, true);
        M.txt(ctx, 'lente : Σ 1/k² vers π²/6', g.x + g.l - 6, RA.Y(lg(ERR.lente[NV])) - 14, C.amber, 'right', 13, true);
        const xc = compact ? 14 : 12;
        M.txt(ctx, 'géométrique : cos', RA.X(xc) + 4, RA.Y(lg(ERR.cos[xc])) - 14, C.green, 'left', 13, true);
        M.txt(ctx, 'quadratique : Héron', RA.X(4) + 10, RA.Y(lg(ERR.her[4])), C.accent, 'left', 13, true);
        S.badge('ε = 10' + ex('-' + k) + ' : cos en ' + nc + ' pas, Héron en ' + nh + ', la somme lente en ≈ 10' + ex(k) + ' termes');
        S.info([
          ['Précision visée ε', '10' + ex('-' + k)],
          ['uₙ₊₁ = cos uₙ, u₀ = 1 (géométrique)', 'n = ' + nc + ' ; garanti par (sin 1)ⁿ ≤ ε : n = ' + gar],
          ['Héron pour √2, u₀ = 2 (quadratique)', 'n = ' + nh],
          ['Σ 1/k² vers π²/6 (lente)', 'entre 10' + ex(k) + ' − 1 et 10' + ex(k) + ' termes'],
          ['Décimales gagnées par pas', 'cos : ≈ 0,17 ; Héron : leur nombre double']
        ]);
        return { nc, nh };
      }
    }
  });
  if(dessiner) window.drawSuite = dessiner;
})();
