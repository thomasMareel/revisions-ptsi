/* ===== Développements limités (dl, préfixe dl) : simulateur drawDl =====
   dépend : trace-maths
   « Ce que dit un développement limité sur un graphe », quatre cas (boutons data-dl-mode) :
   - taylor : f et son polynôme de Taylor Tₙ en 0 (§3, §4) ; zone autour de 0 où |f − Tₙ| < ε et écart
     |f − Tₙ| en échelle logarithmique, comparé au premier terme négligé aₚxᵖ (§10) ; développement
     « local » : pour ln(1 + x), 1/(1 − x), √(1 + x) et arctan, rien ne s'améliore au-delà de |x| = 1 ;
   - tangente : tangente en a et position de la courbe (§8), loupe de demi-largeur z autour de a,
     rapport (f(a + h) − c₀ − c₁h)/hᵖ qui tend vers cₚ ;
   - extremum : critère d'extremum en un point critique (§8), famille cos x + λx²/2 (λ = 1 : cas
     douteux tranché à l'ordre 4), 2 cos x + x² (cours), point non critique (eˣ) ;
   - asymptote : asymptote en ±∞ et position (§9), écart f(x) − (ax + b) comparé à c/xᵖ.
   Les développements affichés sont vérifiés avec SymPy. Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, E = Math.E;

  /* graduations « rondes » de [a, b] (environ n intervalles) et leur format */
  function grad(a, b, n){
    const brut = (b - a) / (n || 6), p10 = Math.pow(10, Math.floor(Math.log10(brut))), m = brut / p10;
    const pas = (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p10, out = [];
    for(let v = Math.ceil(a / pas - 1e-9) * pas; v <= b + 1e-9 * pas; v += pas) out.push(+v.toFixed(12));
    const d = Math.max(0, -Math.floor(Math.log10(pas) + 1e-9));
    return { v: out, f: x => nb(x, d) };
  }
  const val = (x, d) => !isFinite(x) ? '—' : (x !== 0 && Math.abs(x) < 1e-3) ? sci(x, 2) : nb(x, d === undefined ? 4 : d);
  const clipG = (ctx, g) => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y - 2, g.l, g.h + 4); ctx.clip(); };
  const vert = (T, R, x, g, c, tiret) => M.trait(T.ctx, [[R.X(x), g.y], [R.X(x), g.y + g.h]], c, 1, tiret || [4, 4]);
  const insec = t => t.replace(/ /g, '\u00a0');
  const signe = v => v > 0 ? 'positif' : 'négatif';

  /* ================= cas 1 : polynôme de Taylor en 0 ================= */
  const fact = M.fact;
  const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ const r = a % b; a = b; b = r; } return a || 1; };
  const rat = (p, q) => { const g = pgcd(p, q); return [p / g, q / g]; };
  /* coefficients exacts [p, q] (xᵏ, k ≤ 13) */
  const cf = gen => { const t = []; for(let k = 0; k <= 13; k++) t.push(gen(k)); return t; };
  const binDemi = (() => { const t = [[1, 1]]; for(let k = 1; k <= 13; k++){ const [p, q] = t[k - 1]; t.push(rat(p * (3 - 2 * k), q * 2 * k)); } return t; })();
  const TAY = {
    exp: { nom: 'eˣ', f: Math.exp, c: cf(k => [1, fact(k)]), fac: true, w: [-4, 4], y: [-2, 8], r: Infinity },
    sin: { nom: 'sin x', f: Math.sin, c: cf(k => k % 2 ? [((k - 1) / 2) % 2 ? -1 : 1, fact(k)] : [0, 1]), fac: true, w: [-7, 7], y: [-2.5, 2.5], r: Infinity },
    cos: { nom: 'cos x', f: Math.cos, c: cf(k => k % 2 ? [0, 1] : [(k / 2) % 2 ? -1 : 1, fact(k)]), fac: true, w: [-7, 7], y: [-2.5, 2.5], r: Infinity },
    ch: { nom: 'ch x', f: Math.cosh, c: cf(k => k % 2 ? [0, 1] : [1, fact(k)]), fac: true, w: [-4, 4], y: [-1, 8], r: Infinity },
    ln: { nom: 'ln(1 + x)', f: x => x > -1 ? Math.log1p(x) : NaN, c: cf(k => k ? [k % 2 ? 1 : -1, k] : [0, 1]), w: [-1.5, 3], y: [-3, 2.5], r: 1 },
    inv: { nom: '1/(1 − x)', f: x => 1 / (1 - x), c: cf(() => [1, 1]), w: [-2, 2], y: [-2, 6], r: 1 },
    rac: { nom: '√(1 + x)', f: x => x >= -1 ? Math.sqrt(1 + x) : NaN, c: binDemi, w: [-1.5, 4], y: [-1, 3], r: 1 },
    atan: { nom: 'arctan x', f: Math.atan, c: cf(k => k % 2 ? [((k - 1) / 2) % 2 ? -1 : 1, k] : [0, 1]), w: [-3.5, 3.5], y: [-2.2, 2.2], r: 1 }
  };
  const coef = (F, k) => F.c[k][0] / F.c[k][1];
  const Tn = (F, n, x) => { let s = 0; for(let k = n; k >= 0; k--) s = s * x + coef(F, k); return s; };
  /* texte d'un terme aₖxᵏ (sans signe) : « x³/3! », « 5x⁴/128 » */
  function terme(F, k){
    const [p, q] = F.c[k], xk = k === 0 ? '' : k === 1 ? 'x' : 'x' + M.exp(String(k));
    const num = (Math.abs(p) === 1 && k > 0) ? xk : String(Math.abs(p)) + xk;
    const den = q === 1 ? '' : '/' + (F.fac && k >= 2 && q === fact(k) ? k + '!' : String(q));
    return num + den;
  }
  /* polynôme Tₙ en texte (abrégé au-delà de cinq termes non nuls) */
  function texteT(F, n){
    const ks = []; for(let k = 0; k <= n; k++) if(F.c[k][0]) ks.push(k);
    if(!ks.length) return '0';
    const morceau = (k, i) => (i === 0 ? (F.c[k][0] < 0 ? '−' : '') : (F.c[k][0] < 0 ? ' − ' : ' + ')) + terme(F, k);
    if(ks.length <= 5) return ks.map(morceau).join('');
    return ks.slice(0, 3).map(morceau).join('') + ' + ⋯' + morceau(ks[ks.length - 1], 1);
  }
  /* zone autour de 0 où err(x) < ε, dans [lo, hi] : bornes, et si elles sont atteintes dans la fenêtre */
  function zone(err, eps, lo, hi){
    const bord = lim => {
      const N = 1600; let x0 = 0;
      for(let i = 1; i <= N; i++){
        const x1 = lim * i / N;
        if(!(err(x1) < eps)){
          let u = x0, v = x1;
          for(let k = 0; k < 50; k++){ const m = (u + v) / 2; if(err(m) < eps) u = m; else v = m; }
          return { x: (u + v) / 2, vu: true };
        }
        x0 = x1;
      }
      return { x: lim, vu: false };
    };
    return [bord(lo), bord(hi)];
  }
  function casTaylor(T, P, S, gA, gB, compact){
    const { ctx, C } = T, F = TAY[P.ft], n = Math.round(P.n), eps = Math.pow(10, -Math.round(P.e));
    const [xmin, xmax] = F.w, f = F.f, Tx = x => Tn(F, n, x), err = x => Math.abs(f(x) - Tx(x));
    let p = n + 1; while(p <= 13 && !F.c[p][0]) p++;
    const ap = coef(F, p), rho = Math.pow(eps / Math.abs(ap), 1 / p);
    const [zg, zd] = zone(err, eps, xmin, xmax);
    const GX = grad(xmin, xmax, compact ? 5 : 8), GY = grad(F.y[0], F.y[1], 5);
    const nn = 'T' + M.ind(String(n));
    const RA = M.repereToile(T, gA, { xmin, xmax, ymin: F.y[0], ymax: F.y[1], gx: GX.v, gy: GY.v, fx: GX.f, fy: GY.f, nomX: 'x', nomY: 'y', titre: insec('y = ' + F.nom) + ' et son polynôme de Taylor ' + insec(nn + ' en 0') });
    clipG(ctx, gA);
    ctx.fillStyle = __CVA('green', 0.14); ctx.fillRect(RA.X(zg.x), gA.y, Math.max(1.5, RA.X(zd.x) - RA.X(zg.x)), gA.h);
    if(zg.vu) vert(T, RA, zg.x, gA, C.green); if(zd.vu) vert(T, RA, zd.x, gA, C.green);
    if(F.r === 1){ vert(T, RA, -1, gA, C.muted, [2, 4]); vert(T, RA, 1, gA, C.muted, [2, 4]); }
    M.courbe(T, RA, f, xmin, xmax, T.chap, 2.8, null, 1200);
    M.courbe(T, RA, Tx, xmin, xmax, C.accent2, 2.2, null, 800);
    ctx.restore();
    M.legendeToile(T, gA.x + 10, gA.y + 12, [['y = ' + F.nom, T.chap], ['y = ' + nn + '(x)', C.accent2], ['|f − ' + nn + '| < ε', C.green]]);
    // écart en échelle logarithmique
    const RB = M.repereToile(T, gB, { xmin, xmax, ymin: -8, ymax: 1, gx: GX.v, gy: [-8, -6, -4, -2, 0], fx: GX.f, fy: v => '10' + M.exp(String(v)), nomX: 'x', axeX: -8, axeY: xmin, titre: 'Écart ' + insec('|f(x) − ' + nn + '(x)|') + ' (échelle log) et premier terme négligé (tirets)' });
    clipG(ctx, gB);
    ctx.fillStyle = __CVA('green', 0.14); ctx.fillRect(RB.X(zg.x), gB.y, Math.max(1.5, RB.X(zd.x) - RB.X(zg.x)), gB.h);
    const lg = Math.log10(eps);
    M.trait(ctx, [[gB.x, RB.Y(lg)], [gB.x + gB.l, RB.Y(lg)]], C.accent, 1.6, [7, 5]);
    M.courbe(T, RB, x => Math.log10(Math.abs(ap)) + p * Math.log10(Math.abs(x)), xmin, xmax, C.amber, 1.8, [6, 4], 800);
    M.courbe(T, RB, x => { const e = err(x); return e > 0 ? Math.log10(e) : NaN; }, xmin, xmax, T.chap, 2.4, null, 1200);
    ctx.restore();
    M.txt(ctx, 'ε', gB.x + gB.l - 6, RB.Y(lg) - 10, C.accent, 'right', 14, true, true);
    // badge et mesures
    const tp = (ap < 0 ? '−' : '') + terme(F, p), ap1 = 'a' + M.ind(String(p));
    const on = n === 0 ? 'o(1)' : n === 1 ? 'o(x)' : 'o(x' + M.exp(String(n)) + ')';
    if(F.r === 1) S.badge('Un développement limité est local : ' + nn + ' approche f près de 0, mais pour |x| > 1 les termes ne tendent plus vers 0 et augmenter n n\'améliore plus rien');
    else S.badge('Taylor-Young : f(x) − ' + nn + '(x) = ' + on + '. Près de 0, l\'écart se comporte comme le premier terme négligé ; quand n augmente, la zone où l\'approximation est bonne s\'élargit');
    const fz = (z, cote) => z.vu ? nb(z.x, 3) : (cote < 0 ? '≤ ' : '≥ ') + nb(z.x, 1) + ' (bord de la fenêtre)';
    S.info([
      ['Polynôme de Taylor à l\'ordre n = ' + n, nn + '(x) = ' + texteT(F, n)],
      ['Premier terme négligé (degré p = ' + p + ')', tp + ' : f(x) − ' + nn + '(x) ∼ ' + tp],
      ['Zone autour de 0 où |f − ' + nn + '| < ε = ' + sci(eps, 0), 'de x = ' + fz(zg, -1) + ' à x = ' + fz(zd, 1)],
      ['Estimation par le premier terme négligé', p === 1 ? '|' + ap1 + '| |x| < ε pour |x| < ε/|' + ap1 + '| ≈ ' + nb(rho, 3) : '|' + ap1 + '| |x|' + M.exp(String(p)) + ' < ε pour |x| < (ε/|' + ap1 + '|)^(1/' + p + ') ≈ ' + nb(rho, 3)],
      ['Quand n augmente', F.r === 1 ? 'la zone grandit, mais ne dépasse guère |x| = 1 (pointillés)' : 'la zone s\'élargit sans limite (Taylor-Lagrange : en x fixé, l\'écart tend vers 0)']
    ]);
    return { n, p, zone: [zg.x, zd.x], rho };
  }

  /* ================= cas 2 et 3 : étude locale en a ================= */
  const ZOOM = [2, 1, 0.5, 0.2, 0.1, 0.05];
  /* tangente : c0 + c1 h, premier terme non nul suivant cp hᵖ (p ≥ 2) */
  const TANG = {
    lnq: { nom: 'ln(1 + x + x²)', a: 0, A: '0', f: x => Math.log(1 + x + x * x), c0: 0, c1: 1, p: 2, cp: 1 / 2, cT: '1/2', dl: 'h + h²/2 − 2h³/3 + o(h³)', tg: 'y = x' },
    sin: { nom: 'sin x', a: 0, A: '0', f: Math.sin, c0: 0, c1: 1, p: 3, cp: -1 / 6, cT: '−1/6', dl: 'h − h³/6 + o(h³)', tg: 'y = x' },
    tan: { nom: 'tan x', a: 0, A: '0', f: Math.tan, c0: 0, c1: 1, p: 3, cp: 1 / 3, cT: '1/3', dl: 'h + h³/3 + o(h³)', tg: 'y = x' },
    exp: { nom: 'eˣ', a: 0, A: '0', f: Math.exp, c0: 1, c1: 1, p: 2, cp: 1 / 2, cT: '1/2', dl: '1 + h + h²/2 + o(h²)', tg: 'y = 1 + x' },
    rac: { nom: '√(1 + 2x)', a: 0, A: '0', f: x => x >= -0.5 ? Math.sqrt(1 + 2 * x) : NaN, c0: 1, c1: 1, p: 2, cp: -1 / 2, cT: '−1/2', dl: '1 + h − h²/2 + o(h²)', tg: 'y = 1 + x' },
    xln: { nom: 'x ln x', a: 1, A: '1', f: x => x > 0 ? x * Math.log(x) : NaN, c0: 0, c1: 1, p: 2, cp: 1 / 2, cT: '1/2', dl: 'h + h²/2 − h³/6 + o(h³)', tg: 'y = x − 1' },
    sish: { nom: 'sin x + sh x', a: 0, A: '0', f: x => Math.sin(x) + Math.sinh(x), c0: 0, c1: 2, p: 5, cp: 1 / 60, cT: '1/60', dl: '2h + h⁵/60 + o(h⁵)', tg: 'y = 2x' }
  };
  /* extremum : c0 = f(a), premier terme non nul suivant cp hᵖ (p = 1 : a n'est pas un point critique) */
  const EXTR = {
    fam: { nom: 'cos x + λx²/2', a: 0, A: '0', fam: true, f: (x, P) => Math.cos(x) + P.lam * x * x / 2, c0: 1 },
    emx: { nom: 'eˣ − x', a: 0, A: '0', f: x => Math.exp(x) - x, c0: 1, p: 2, cp: 1 / 2, cT: '1/2', dl: '1 + h²/2 + o(h²)' },
    k: { nom: '2 cos x + x²', a: 0, A: '0', f: x => 2 * Math.cos(x) + x * x, c0: 2, p: 4, cp: 1 / 12, cT: '1/12', dl: '2 + h⁴/12 + o(h⁴)' },
    coch: { nom: 'cos x · ch x', a: 0, A: '0', f: x => Math.cos(x) * Math.cosh(x), c0: 1, p: 4, cp: -1 / 6, cT: '−1/6', dl: '1 − h⁴/6 + o(h⁴)' },
    shs: { nom: 'sh x − sin x', a: 0, A: '0', f: x => Math.sinh(x) - Math.sin(x), c0: 0, p: 3, cp: 1 / 3, cT: '1/3', dl: 'h³/3 + o(h³)' },
    cub: { nom: 'x³ − 3x', a: 1, A: '1', f: x => x * x * x - 3 * x, c0: -2, p: 2, cp: 3, cT: '3', dl: '−2 + 3h² + h³ (exact)' },
    xle: { nom: 'x ln x', a: 1 / E, A: '1/e', f: x => x > 0 ? x * Math.log(x) : NaN, c0: -1 / E, p: 2, cp: E / 2, cT: 'e/2', dl: '−1/e + (e/2)h² + o(h²)' },
    ex: { nom: 'eˣ', a: 0, A: '0', f: Math.exp, c0: 1, p: 1, cp: 1, cT: '1', dl: '1 + h + h²/2 + o(h²)' }
  };
  function casLocal(T, P, S, gA, gB, compact, ext){
    const { ctx, C } = T, F = ext ? EXTR[P.fe] : TANG[P.fp], a = F.a, z = ZOOM[Math.round(P.z)];
    const f = x => F.f(x, P), c0 = F.c0, c1 = ext ? 0 : F.c1;
    let p = F.p, cp = F.cp, cT = F.cT, dl = F.dl;
    if(F.fam){
      const c2 = (P.lam - 1) / 2;
      if(Math.abs(c2) < 1e-9){ p = 4; cp = 1 / 24; cT = '1/24'; dl = '1 + h⁴/24 + o(h⁴)'; }
      else { p = 2; cp = c2; cT = nb(c2, 3); dl = '1 ' + (c2 < 0 ? '− ' : '+ ') + nb(Math.abs(c2), 3) + ' h² + o(h²)'; }
    }
    const base = h => c0 + c1 * h, ecart = h => f(a + h) - base(h);
    const ip = M.ind(String(p)), cpN = 'c' + ip, hp = p === 1 ? 'h' : 'h' + M.exp(String(p));
    const mono = cT === '1' ? hp : cT + ' ' + hp;   // cₚhᵖ écrit avec la valeur de cₚ
    // fenêtre verticale : assez haute pour voir l'écart à la tangente, sans suivre une asymptote (tan)
    const R0 = Math.max(Math.abs(c1) * z, Math.abs(cp) * Math.pow(z, p));
    let Rf = 0; for(let i = 0; i <= 200; i++){ const h = -z + 2 * z * i / 200, v = f(a + h) - c0; if(isFinite(v)) Rf = Math.max(Rf, Math.abs(v)); }
    const Rv = Math.min(Math.max(R0, Rf), 2.5 * R0) * 1.15;
    const xmin = a - z, xmax = a + z, ymin = c0 - Rv, ymax = c0 + Rv;
    const GX = grad(xmin, xmax, compact ? 4 : 6), GY = grad(ymin, ymax, 4), fin = GY.v.length > 1 && GY.v[1] - GY.v[0] < 1e-3;
    const pt = 'a = ' + F.A;
    const RA = M.repereToile(T, gA, { xmin, xmax, ymin, ymax, gx: GX.v, gy: GY.v, fx: GX.f, fy: fin ? null : GY.f, nomX: 'x', nomY: 'y', axeY: xmin, axeX: ymin, titre: insec('y = ' + F.nom) + ' près de ' + insec(pt) + (ext ? ' et la droite ' + insec('y = f(a)') : ' et sa tangente') + (fin ? ' (échelle verticale très dilatée)' : '') });
    clipG(ctx, gA);
    // écart à la droite de base, coloré selon son signe
    const N = 300, cl = v => M.clamp(v, ymin - Rv, ymax + Rv);
    for(let i = 0; i < N; i++){
      const h1 = -z + 2 * z * i / N, h2 = -z + 2 * z * (i + 1) / N, e1 = ecart(h1), e2 = ecart(h2);
      if(!isFinite(e1) || !isFinite(e2)) continue;
      const em = ecart((h1 + h2) / 2);
      if(!isFinite(em) || em === 0) continue;
      ctx.fillStyle = em > 0 ? __CVA('green', 0.22) : __CVA('accent2', 0.22);
      ctx.beginPath(); ctx.moveTo(RA.X(a + h1), RA.Y(cl(base(h1)))); ctx.lineTo(RA.X(a + h1), RA.Y(cl(base(h1) + e1)));
      ctx.lineTo(RA.X(a + h2), RA.Y(cl(base(h2) + e2))); ctx.lineTo(RA.X(a + h2), RA.Y(cl(base(h2)))); ctx.closePath(); ctx.fill();
    }
    M.trait(ctx, [[RA.X(xmin), RA.Y(base(-z))], [RA.X(xmax), RA.Y(base(z))]], C.ink, 1.6, [7, 5]);
    if(p > 1) M.courbe(T, RA, x => base(x - a) + cp * Math.pow(x - a, p), xmin, xmax, C.amber, 1.8, [4, 4], 600);
    M.courbe(T, RA, f, xmin, xmax, T.chap, 2.8, null, 1200);
    M.disque(ctx, RA.X(a), RA.Y(c0), 5.5, C.ink);
    ctx.restore();
    const lb = ext ? 'y = f(a)' : 'tangente', la = 'y = c₀' + (ext ? '' : ' + c₁h') + ' + ' + cpN + hp;
    M.legendeToile(T, gA.x + 12, gA.y + 30, [['y = f(x)', T.chap], [lb, C.ink, true]].concat(p > 1 ? [[la, C.amber, true]] : []));
    // rapport écart / hᵖ
    const rap = h => ecart(h) / Math.pow(h, p), hm = z / 25;
    let lo = Math.min(0, cp), hi = Math.max(0, cp);
    for(let i = 0; i <= 200; i++){ const h = -z + 2 * z * i / 200; if(Math.abs(h) < hm) continue; const r = rap(h); if(isFinite(r)){ lo = Math.min(lo, r); hi = Math.max(hi, r); } }
    lo = Math.max(lo, cp - 4 * Math.abs(cp)); hi = Math.min(hi, cp + 4 * Math.abs(cp));
    const pad = 0.12 * (hi - lo || 1); lo -= pad; hi += pad;
    const GR = grad(lo, hi, 4), GH = grad(-z, z, compact ? 4 : 6);
    const nomR = ext ? '(f(a + h) − f(a))/' + hp : '(f(a + h) − c₀ − c₁h)/' + hp;
    const RB = M.repereToile(T, gB, { xmin: -z, xmax: z, ymin: lo, ymax: hi, gx: GH.v, gy: GR.v, fx: GH.f, fy: GR.f, nomX: 'h', axeY: -z, titre: 'Rapport ' + insec(nomR) + ' et sa limite ' + insec(cpN + ' = ' + cT) + ' (tirets)' });
    clipG(ctx, gB);
    M.trait(ctx, [[gB.x, RB.Y(cp)], [gB.x + gB.l, RB.Y(cp)]], C.accent, 1.8, [7, 5]);
    M.courbe(T, RB, h => Math.abs(h) < hm ? NaN : rap(h), -z, z, T.chap, 2.4, null, 800);
    M.disque(ctx, RB.X(0), RB.Y(cp), 5, C.accent);
    ctx.restore();
    // conclusion
    const pair = p % 2 === 0, hv = z / 2, rv = rap(hv);
    let concl, badge, cls = '';
    if(!ext){
      if(!pair) concl = 'la courbe traverse sa tangente en a (' + cpN + hp + ' change de signe avec h)';
      else concl = 'courbe ' + (cp > 0 ? 'au-dessus' : 'au-dessous') + ' de sa tangente près de a (' + cpN + hp + (cp > 0 ? ' > 0' : ' < 0') + ' des deux côtés)';
      badge = 'Position : f(a + h) − (c₀ + c₁h) ∼ ' + mono + ', de degré ' + (pair ? 'pair : la courbe reste ' + (cp > 0 ? 'au-dessus' : 'au-dessous') + ' de sa tangente' : 'impair : la courbe traverse sa tangente');
    } else if(p === 1){
      concl = 'pas d\'extremum : f\'(a) ≠ 0, et f(a + h) − f(a) ∼ ' + mono + ' change de signe';
      badge = 'a n\'est pas un point critique (f\'(a) = ' + cT + ' ≠ 0) : en un point intérieur, il n\'y a pas d\'extremum'; cls = 'critique';
    } else if(!pair){
      concl = 'pas d\'extremum : ' + cpN + hp + ' change de signe avec h';
      badge = 'f\'(a) = f\'\'(a) = 0 : cas douteux à l\'ordre 2. Premier terme non nul de degré ' + p + ' impair : pas d\'extremum'; cls = 'critique';
    } else {
      const nat = cp > 0 ? 'minimum local strict' : 'maximum local strict';
      concl = nat + ' en a';
      badge = p === 2 ? 'f\'(a) = 0 et f\'\'(a) = 2' + cpN + (cp > 0 ? ' > 0' : ' < 0') + ' : ' + nat + ' (condition suffisante à l\'ordre 2)' : 'f\'\'(a) = 0 : l\'ordre 2 ne conclut pas. Premier terme non nul ' + mono + ', de degré pair : ' + nat;
    }
    S.badge(badge, cls);
    const dlA = 'f(' + (a === 0 ? '' : F.A + ' + ') + 'h) = ' + dl;
    S.info([
      ['Développement en ' + pt, dlA],
      ext ? ['Point critique ?', p === 1 ? 'non : f\'(a) = ' + cT + ' ≠ 0' : 'oui : f\'(a) = 0, tangente horizontale y = ' + (F.A === '1/e' ? '−1/e' : nb(c0, 0))] : ['Tangente en ' + pt, F.tg],
      ['Premier terme non nul suivant', cpN + hp + ' avec ' + cpN + ' = ' + cT + ' (p = ' + p + ', ' + (pair ? 'pair' : 'impair') + ')'],
      ['Conclusion près de a', concl],
      ['Rapport en h = ' + nb(hv, 3), val(rv, 5) + ' (limite ' + cpN + ' = ' + cT + ' ≈ ' + val(cp, 4) + ')']
    ]);
    return { p, cp, rapport: rv };
  }

  /* ================= cas 4 : asymptotes ================= */
  const LARG = [4, 6, 10, 20, 50, 100];
  /* côté : [a, b, c, p] pour f(x) = ax + b + c/xᵖ + o(1/xᵖ) */
  const ASY = {
    xe: { nom: 'x exp(1/x)', f: x => x * Math.exp(1 / x), plus: [1, 1, 1 / 2, 1], moins: [1, 1, 1 / 2, 1], dl: ['x + 1 + 1/(2x) + o(1/x)', 'x + 1 + 1/(2x) + o(1/x)'], as: ['y = x + 1', 'y = x + 1'], cT: ['1/(2x)', '1/(2x)'], bd: 'Avec t = 1/x : x exp(1/x) = x + 1 + 1/(2x) + o(1/x). Asymptote y = x + 1 des deux côtés ; le signe de 1/(2x) donne la position' },
    rac: { nom: '√(x² + x)', f: x => x * x + x >= 0 ? Math.sqrt(x * x + x) : NaN, plus: [1, 1 / 2, -1 / 8, 1], moins: [-1, -1 / 2, 1 / 8, 1], dl: ['x + 1/2 − 1/(8x) + o(1/x)', '−x − 1/2 + 1/(8x) + o(1/x)'], as: ['y = x + 1/2', 'y = −x − 1/2'], cT: ['−1/(8x)', '1/(8x)'], bd: 'En −∞, √(x²) = |x| = −x : l\'asymptote n\'est pas la même qu\'en +∞', cls: 'critique' },
    x2l: { nom: 'x² ln(1 + 1/x)', f: x => 1 + 1 / x > 0 ? x * x * Math.log1p(1 / x) : NaN, plus: [1, -1 / 2, 1 / 3, 1], moins: [1, -1 / 2, 1 / 3, 1], dl: ['x − 1/2 + 1/(3x) + o(1/x)', 'x − 1/2 + 1/(3x) + o(1/x)'], as: ['y = x − 1/2', 'y = x − 1/2'], cT: ['1/(3x)', '1/(3x)'], bd: 'ln(1 + t) = t − t²/2 + t³/3 + o(t³) avec t = 1/x : asymptote y = x − 1/2, courbe au-dessus en +∞, au-dessous en −∞' },
    rat: { nom: '(x² + 3x + 1)/(x + 1)', f: x => (x * x + 3 * x + 1) / (x + 1), plus: [1, 2, -1, 1], moins: [1, 2, -1, 1], dl: ['x + 2 − 1/x + o(1/x)', 'x + 2 − 1/x + o(1/x)'], as: ['y = x + 2', 'y = x + 2'], cT: ['−1/x', '−1/x'], bd: 'Fraction rationnelle : division euclidienne, x + 2 − 1/(x + 1), et −1/(x + 1) ∼ −1/x : asymptote y = x + 2' },
    xat: { nom: 'x arctan x', f: x => x * Math.atan(x), plus: [Math.PI / 2, -1, 1 / 3, 2], moins: [-Math.PI / 2, -1, 1 / 3, 2], dl: ['πx/2 − 1 + 1/(3x²) + o(1/x²)', '−πx/2 − 1 + 1/(3x²) + o(1/x²)'], as: ['y = πx/2 − 1', 'y = −πx/2 − 1'], cT: ['1/(3x²)', '1/(3x²)'], bd: 'arctan x = π/2 − arctan(1/x) pour x > 0 : deux asymptotes symétriques, courbe au-dessus des deux côtés (terme en 1/x², positif)' },
    eul: { nom: '(1 + 1/x)ˣ', f: x => 1 + 1 / x > 0 ? Math.exp(x * Math.log1p(1 / x)) : NaN, plus: [0, E, -E / 2, 1], moins: [0, E, -E / 2, 1], dl: ['e − e/(2x) + o(1/x)', 'e − e/(2x) + o(1/x)'], as: ['y = e (horizontale)', 'y = e (horizontale)'], cT: ['−e/(2x)', '−e/(2x)'], bd: 'exp(x ln(1 + 1/x)) = exp(1 − 1/(2x) + o(1/x)) = e − e/(2x) + o(1/x) : asymptote horizontale y = e (lien avec (1 + 1/n)ⁿ, §7)' }
  };
  function casAsympt(T, P, S, gA, gB, compact){
    const { ctx, C } = T, F = ASY[P.fa], X = LARG[Math.round(P.w)];
    const cote = x => x >= 0 ? F.plus : F.moins;
    const asy = x => { const s = cote(x); return s[0] * x + s[1]; };
    const ec = x => F.f(x) - asy(x), eq = x => { const s = cote(x); return s[2] / Math.pow(x, s[3]); };
    const ys = [F.plus[0] * X + F.plus[1], -F.moins[0] * X + F.moins[1], F.plus[1], F.moins[1]];
    let lo = Math.min(...ys), hi = Math.max(...ys), sp = Math.max(hi - lo, 3);
    lo -= 0.22 * sp; hi += 0.22 * sp;
    const GX = grad(-X, X, compact ? 4 : 8), GY = grad(lo, hi, 5);
    const RA = M.repereToile(T, gA, { xmin: -X, xmax: X, ymin: lo, ymax: hi, gx: GX.v, gy: GY.v, fx: GX.f, fy: GY.f, nomX: 'x', nomY: 'y', titre: insec('y = ' + F.nom) + ' et ses asymptotes (tirets) pour ' + insec('|x| ≤ ' + nb(X, 0)) });
    clipG(ctx, gA);
    const meme = F.plus[0] === F.moins[0] && F.plus[1] === F.moins[1];
    const droite = (s, x1, x2, c) => M.trait(ctx, [[RA.X(x1), RA.Y(s[0] * x1 + s[1])], [RA.X(x2), RA.Y(s[0] * x2 + s[1])]], c, 1.8, [7, 5]);
    if(meme) droite(F.plus, -X, X, C.accent);
    else { droite(F.plus, 0, X, C.accent); droite(F.moins, -X, 0, C.accent2); }
    M.courbe(T, RA, F.f, -X, X, T.chap, 2.8, null, 2400);
    ctx.restore();
    M.legendeToile(T, gA.x + 10, gA.y + 12, meme ? [['y = f(x)', T.chap], [F.as[0], C.accent, true]] : [['y = f(x)', T.chap], [F.as[0] + ' (+∞)', C.accent, true], [F.as[1] + ' (−∞)', C.accent2, true]]);
    // écart à l'asymptote et son équivalent
    const pm = Math.max(F.plus[3], F.moins[3]), cm = Math.max(Math.abs(F.plus[2]), Math.abs(F.moins[2]));
    const Y = cm / Math.pow(X / 5, pm);
    const GE = grad(-Y, Y, 4);
    const RB = M.repereToile(T, gB, { xmin: -X, xmax: X, ymin: -Y, ymax: Y, gx: GX.v, gy: GE.v, fx: GX.f, fy: v => Math.abs(v) < 1e-12 ? '0' : Math.abs(v) < 1e-3 ? sci(v, 1) : GE.f(v), nomX: 'x', titre: 'Écart ' + insec('f(x) − (ax + b)') + ' à l\'asymptote et son équivalent ' + insec(pm === 1 ? 'c/x' : 'c/x' + M.exp(String(pm))) + ' (tirets)' });
    clipG(ctx, gB);
    const x1 = X / 12;
    ctx.fillStyle = __CVA('green', 0.10); ctx.fillRect(gB.x, gB.y, gB.l, RB.Y(0) - gB.y);
    M.courbe(T, RB, x => Math.abs(x) < x1 ? NaN : eq(x), -X, X, C.amber, 1.8, [6, 4], 800);
    M.courbe(T, RB, x => Math.abs(x) < x1 ? NaN : ec(x), -X, X, T.chap, 2.4, null, 1600);
    ctx.restore();
    M.txt(ctx, 'courbe au-dessus', gB.x + gB.l - 6, gB.y + 12, C.muted, 'right', 12);
    M.txt(ctx, 'courbe au-dessous', gB.x + gB.l - 6, gB.y + gB.h - 12, C.muted, 'right', 12);
    // badge et mesures
    const pos = (s, sg) => { const v = s[2] * sg; return v > 0 ? 'courbe au-dessus' : 'courbe au-dessous'; };
    const sgm = Math.pow(-1, F.moins[3]);
    S.badge(F.bd, F.cls || '');
    S.info([
      ['Développement en +∞', 'f(x) = ' + F.dl[0]],
      ['Asymptote et position en +∞', F.as[0] + ' ; ' + F.cT[0] + ' est ' + signe(F.plus[2]) + ' : ' + pos(F.plus, 1)],
      ['Développement en −∞', 'f(x) = ' + F.dl[1]],
      ['Asymptote et position en −∞', F.as[1] + ' ; ' + F.cT[1] + ' est ' + signe(F.moins[2] * sgm) + ' : ' + pos(F.moins, sgm)],
      ['Écart à l\'asymptote en x = ' + nb(X, 0) + ', et ' + F.cT[0] + ' en x = ' + nb(X, 0), val(ec(X), 4) + ' et ' + val(eq(X), 4)]
    ]);
    return { X, ecart: ec(X), equivalent: eq(X) };
  }

  /* ================= simulateur ================= */
  const dessiner = M.simulateur('dl', {
    mode: 'taylor',
    modes: { taylor: ['ft', 'n', 'e'], tangente: ['fp', 'z'], extremum: ['fe', 'lam', 'z'], asymptote: ['fa', 'w'] },
    fmt: { n: v => nb(v, 0), e: v => 'ε = 10' + M.exp('-' + v), lam: v => 'λ = ' + nb(v, 2), z: v => '± ' + nb(ZOOM[Math.round(v)], 2), w: v => '|x| ≤ ' + nb(LARG[Math.round(v)], 0) },
    dessiner(T, mode, P, S){
      const { W, H } = T, compact = W < 600;
      const gx = compact ? 48 : 60, gA = { x: gx, y: 50, l: W - gx - 26, h: (H - 130) * 0.56 };
      const gB = { x: gx, y: gA.y + gA.h + 64, l: gA.l, h: (H - 130) * 0.44 };
      const lam = S.$('lam-ctrl');
      if(lam) lam.style.display = mode === 'extremum' && P.fe === 'fam' ? '' : 'none';
      if(mode === 'taylor') return casTaylor(T, P, S, gA, gB, compact);
      if(mode === 'tangente') return casLocal(T, P, S, gA, gB, compact, false);
      if(mode === 'extremum') return casLocal(T, P, S, gA, gB, compact, true);
      return casAsympt(T, P, S, gA, gB, compact);
    }
  });
  if(dessiner) window.drawDl = dessiner;
})();
