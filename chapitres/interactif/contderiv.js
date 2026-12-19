/* ===== Continuité et dérivabilité (contderiv, préfixe cd) : simulateur drawCd =====
   dépend : trace-maths
   « Les grands théorèmes sur un graphe », trois cas (boutons data-cd-mode) :
   - tvi : théorème des valeurs intermédiaires et dichotomie pour f(x) = γ sur [a, b] (encadrements
     successifs, longueur (b − a)/2ⁿ, nombre d'étapes pour 10⁻⁶) ; contre-exemples : γ hors de
     [f(a), f(b)], plusieurs solutions, fonction discontinue (partie entière) ;
   - af : Rolle et accroissements finis (corde [AB], points c où f′(c) = p trouvés numériquement,
     graphe de f′, encadrement m(b − a) ≤ f(b) − f(a) ≤ M(b − a)) ; contre-exemple : |x| ;
   - deriv : dérivabilité en un point (loupe orthonormée de demi-largeur 2h autour de (a, f(a)),
     cordes vers a ± h, taux τ_a(a + t) et dérivée f′(a + t) en fonction de t).
   Chaque cas s'ouvre sur un exemple du cours (§4 : x³ + x = 1 ; §8 : x³ − 3x sur [−1,6 ; 2] ;
   §6 : |x| en 0). Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci;

  /* graduations « rondes » de [a, b] (environ n intervalles) et leur format */
  function grad(a, b, n){
    const brut = (b - a) / (n || 6), p10 = Math.pow(10, Math.floor(Math.log10(brut))), m = brut / p10;
    const pas = (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p10, out = [];
    for(let v = Math.ceil(a / pas - 1e-9) * pas; v <= b + 1e-9 * pas; v += pas) out.push(+v.toFixed(12));
    const d = Math.max(0, -Math.floor(Math.log10(pas) + 1e-9));
    return { v: out, f: x => nb(x, d) };
  }
  /* nombre lisible : décimal, ou notation scientifique s'il est très petit */
  const val = (x, d) => !isFinite(x) ? (x > 0 ? '+∞' : '−∞') : (x !== 0 && Math.abs(x) < 1e-3) ? sci(x, 2) : nb(x, d === undefined ? 4 : d);
  /* zéros de φ sur [a, b] : changements de signe sur une grille fine, affinés par dichotomie */
  function zeros(phi, a, b, n, ok){
    const res = [], N = n || 2000;
    let x0 = a, y0 = phi(a);
    for(let i = 1; i <= N; i++){
      const x1 = a + (b - a) * i / N, y1 = phi(x1);
      if(isFinite(y0) && isFinite(y1)){
        if(y0 === 0) res.push(x0);
        else if(y0 * y1 < 0){
          let u = x0, v = x1, fu = y0;
          for(let k = 0; k < 60; k++){ const m = (u + v) / 2, fm = phi(m); if(fu * fm <= 0) v = m; else { u = m; fu = fm; } }
          const c = (u + v) / 2;
          if(!ok || ok(c)) res.push(c);
        }
      }
      x0 = x1; y0 = y1;
    }
    if(y0 === 0 && isFinite(y0)) res.push(b);
    return res.filter((c, i) => i === 0 || Math.abs(c - res[i - 1]) > 1e-7 * (1 + Math.abs(c)));
  }
  /* réglage d'un curseur quand la fonction change (bornes, pas, valeur ; piste remplie --p) */
  function regler(S, P, id, min, max, pas, v, fmt){
    const e = S.$(id); if(!e) return;
    e.min = min; e.max = max; e.step = pas; e.value = v; P[id] = +e.value;
    e.style.setProperty('--p', ((P[id] - min) / (max - min) * 100).toFixed(2) + '%');
    const t = S.$(id + '-val'); if(t) t.textContent = fmt(P[id]);
  }
  const fm2 = v => nb(v, 2);
  const insec = t => t.replace(/ /g, '\u00a0');   // groupe insécable dans un titre (coupé aux espaces ordinaires)
  /* nombre de décimales utiles d'un nombre « rond » (0,25 → 2 ; 0,005 → 3) */
  const decs = v => { for(let d = 0; d < 8; d++){ const w = v * Math.pow(10, d); if(Math.abs(w - Math.round(w)) < 1e-9 * Math.max(1, Math.abs(w))) return d; } return 8; };
  /* nombre trop petit pour un flottant, donné par son logarithme décimal : ≈ m × 10^e */
  const parLog = lg => { const e = Math.floor(lg); return '≈ ' + nb(Math.pow(10, lg - e), 1) + ' × 10' + M.exp(String(e)); };
  const clipG = (ctx, g) => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y - 2, g.l, g.h + 4); ctx.clip(); };
  const vert = (T, R, x, g, c, tiret) => M.trait(T.ctx, [[R.X(x), g.y], [R.X(x), g.y + g.h]], c, 1, tiret || [4, 4]);

  /* ================= cas 1 : valeurs intermédiaires et dichotomie ================= */
  const TVI = {
    cub: { nom: 'x³ + x', f: x => x * x * x + x, a: 0, b: 1, ab: '[0, 1]', y: [-0.6, 2.6], k: [-0.5, 2.5, 0.01, 1] },
    cos: { nom: 'cos x − x', f: x => Math.cos(x) - x, a: 0, b: Math.PI / 2, ab: '[0, π/2]', y: [-1.8, 1.4], k: [-1.7, 1.3, 0.01, 0] },
    xex: { nom: 'x eˣ', f: x => x * Math.exp(x), a: 0, b: 1, ab: '[0, 1]', y: [-0.6, 3.1], k: [-0.5, 3, 0.01, 1] },
    lnx: { nom: 'ln x + x', f: x => Math.log(x) + x, a: 1, b: 2, ab: '[1, 2]', y: [0.4, 3.2], k: [0.5, 3.1, 0.01, 2] },
    deg5: { nom: 'x⁵ − 3x + 1', f: x => Math.pow(x, 5) - 3 * x + 1, a: -1.6, b: 1.6, ab: '[−1,6 ; 1,6]', y: [-5.5, 7.5], k: [-5.5, 7.5, 0.05, 0] },
    ent: { nom: '⌊x⌋', f: x => Math.floor(x), a: 0, b: 2, ab: '[0, 2]', y: [-0.6, 2.6], k: [-0.5, 2.5, 0.01, 0.5], saut: true }
  };
  function casTVI(T, P, S, gA, gB, compact){
    const { ctx, C } = T, F = TVI[P.fn], a = F.a, b = F.b, L = b - a, k = P.k, n = Math.round(P.n);
    const xmin = a - 0.06 * L, xmax = b + 0.06 * L, phi = x => F.f(x) - k;
    const GX = grad(xmin, xmax, compact ? 4 : 7), GY = grad(F.y[0], F.y[1], 5);
    const RA = M.repereToile(T, gA, { xmin, xmax, ymin: F.y[0], ymax: F.y[1], gx: GX.v, gy: GY.v, fx: GX.f, fy: GY.f, nomX: 'x', nomY: 'y', titre: insec('y = ' + F.nom) + ' sur ' + insec(F.ab) + ' et la droite ' + insec('y = γ') });
    // dichotomie (si k est entre f(a) et f(b))
    const fa = F.f(a), fb = F.f(b), entre = (fa - k) * (fb - k) <= 0, I0 = [[a, b]];
    if(entre){ let u = a, v = b; for(let i = 0; i < n; i++){ const m = (u + v) / 2; if(phi(u) * phi(m) <= 0) v = m; else u = m; I0.push([u, v]); } }
    const [an, bn] = I0[I0.length - 1];
    // solutions exactes de f(x) = k sur [a, b]
    let sols = [], intervalle = null;
    if(F.saut){ const j = Math.round(k); if(Math.abs(k - j) < 1e-9 && j >= 0 && j <= 2) intervalle = j < 2 ? [j, j + 1] : [2, 2]; }
    else sols = zeros(phi, a, b, 3000);
    clipG(ctx, gA);
    ctx.fillStyle = __CVA('green', 0.14); ctx.fillRect(RA.X(an), gA.y, Math.max(1, RA.X(bn) - RA.X(an)), gA.h);
    vert(T, RA, a, gA, C.muted); vert(T, RA, b, gA, C.muted);
    M.trait(ctx, [[gA.x, RA.Y(k)], [gA.x + gA.l, RA.Y(k)]], C.accent, 1.6, [7, 5]);
    if(F.saut){
      for(let j = -1; j <= 2; j++){
        const x0 = Math.max(xmin, j), x1 = Math.min(xmax, j + 1);
        if(x1 <= x0) continue;
        M.trait(ctx, [[RA.X(x0), RA.Y(j)], [RA.X(x1), RA.Y(j)]], T.chap, 2.6);
        if(j >= 0 && j + 1 <= xmax){ M.disque(ctx, RA.X(j + 1), RA.Y(j), 4, C.paper); ctx.strokeStyle = T.chap; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(RA.X(j + 1), RA.Y(j), 4, 0, M.TAU); ctx.stroke(); }
        if(j >= 0) M.disque(ctx, RA.X(j), RA.Y(j), 4, T.chap);
      }
    } else M.courbe(T, RA, F.f, xmin, xmax, T.chap, 2.6);
    sols.forEach(c => { vert(T, RA, c, gA, C.ink, [2, 3]); M.disque(ctx, RA.X(c), RA.Y(k), 5, C.ink); });
    M.disque(ctx, RA.X(an), RA.Y(F.f(an)), 4.5, C.green); M.disque(ctx, RA.X(bn), RA.Y(F.f(bn)), 4.5, C.green);
    ctx.restore();
    M.txt(ctx, 'y = γ', RA.X(a) + 8, RA.Y(k) - 11, C.accent, 'left', 13, true);
    // encadrements successifs
    M.titre(T, 'Encadrements [aₙ, bₙ] : la longueur est divisée par 2 à chaque étape', gB.x, gB.y - 14);
    const rows = I0.length, pitch = Math.min(26, gB.h / rows), every = Math.max(1, Math.ceil(15 / pitch));
    clipG(ctx, { x: gB.x, y: gB.y, l: gB.l, h: gB.h });
    sols.forEach(c => vert(T, RA, c, gB, C.ink, [2, 3]));
    ctx.restore();
    I0.forEach(([u, v], i) => {
      const y = gB.y + pitch * (i + 0.5), lw = Math.max(2, Math.min(6, pitch * 0.45));
      const x1 = RA.X(u), x2 = Math.max(RA.X(v), x1 + 1.5);
      M.trait(ctx, [[x1, y], [x2, y]], i === rows - 1 ? C.green : __CVA('green', 0.55), lw);
      if((i % every === 0 && rows - 1 - i >= every) || i === rows - 1) M.txt(ctx, 'n = ' + i, gB.x - 6, y, C.muted, 'right', 12);
    });
    // badge et mesures
    const N6 = Math.ceil(Math.log2(L / 1e-6)), e = sols.length;
    if(F.saut && entre && !intervalle) S.badge('f n\'est pas continue : la dichotomie converge vers le saut en x = ' + nb(Math.ceil(k), 0) + ', où f ne prend pas la valeur γ. Le TVI exige la continuité', 'critique');
    else if(F.saut && entre) S.badge('f n\'est pas continue : le TVI ne s\'applique pas. Ici γ est pourtant une valeur de f, prise ' + (intervalle[0] === intervalle[1] ? 'en x = 2' : 'sur tout [' + intervalle[0] + ', ' + intervalle[1] + '['), 'critique');
    else if(!entre) S.badge('γ n\'est pas entre f(a) et f(b) : le théorème des valeurs intermédiaires ne garantit rien' + (e ? ' (ici, il y a pourtant ' + e + ' solution' + (e > 1 ? 's' : '') + ')' : ''), 'critique');
    else if(e > 1) S.badge('TVI : existence seulement. Ici, ' + e + ' solutions ; la dichotomie en encadre une', 'critique');
    else S.badge('TVI : f continue sur [a, b] et γ entre f(a) et f(b) : il existe c ∈ [a, b] tel que f(c) = γ ; après n étapes, c est encadré à (b − a)/2ⁿ près');
    const lSol = intervalle ? (intervalle[0] === intervalle[1] ? 'x = 2' : 'tout x de [' + intervalle[0] + ', ' + intervalle[1] + '[') : e === 0 ? 'aucune' : sols.map(c => 'c ≈ ' + nb(c, 6)).join(' ; ');
    S.info([
      ['Encadrement après n = ' + n + ' étape' + (n > 1 ? 's' : ''), entre ? '[' + nb(an, 6) + ' ; ' + nb(bn, 6) + ']' : 'pas de dichotomie (pas de changement de signe)'],
      ['Longueur (b − a)/2ⁿ', entre ? val(L / Math.pow(2, n), 4) : 'sans objet (aucune étape possible)'],
      ['Étapes pour une précision 10⁻⁶', String(N6) + ' (2ⁿ ≥ (b − a) × 10⁶)'],
      ['f(a), f(b) et γ', 'f(a) = ' + nb(fa, 4) + ', f(b) = ' + nb(fb, 4) + ', γ = ' + nb(k, 2)],
      ['Solution(s) de f(x) = γ sur [a, b]', lSol]
    ]);
    return { encadrement: [an, bn], solutions: sols };
  }

  /* ================= cas 2 : Rolle et accroissements finis ================= */
  const AF = {
    cub: { nom: 'x³ − 3x', f: x => x * x * x - 3 * x, d: x => 3 * x * x - 3, w: [-2.2, 2.4], y: [-4.5, 7], yd: [-3.5, 14.5], ab: [-1.6, 2], pas: 0.05 },
    pol: { nom: '(x − 1)(x − 2)(x − 4)', f: x => (x - 1) * (x - 2) * (x - 4), d: x => 3 * x * x - 14 * x + 14, w: [0.5, 4.5], y: [-3, 4.6], yd: [-3, 12], ab: [1, 2], pas: 0.05 },
    sin: { nom: 'sin x', f: Math.sin, d: Math.cos, w: [-0.5, 7], y: [-1.4, 1.4], yd: [-1.4, 1.4], ab: [0, 4], pas: 0.05 },
    rac: { nom: '√x', f: x => x >= 0 ? Math.sqrt(x) : NaN, d: x => x > 0 ? 0.5 / Math.sqrt(x) : NaN, w: [0, 4.5], y: [-0.4, 2.3], yd: [0, 2.6], ab: [0, 4], pas: 0.05, nonBornee: a => a < 1e-9 },
    abs: { nom: '|x|', f: Math.abs, d: x => x > 0 ? 1 : x < 0 ? -1 : NaN, w: [-2, 2.5], y: [-0.5, 2.7], yd: [-1.6, 1.6], ab: [-1, 2], pas: 0.05, angle: 0 }
  };
  function casAF(T, P, S, gA, gB, compact){
    const { ctx, C } = T, F = AF[P.fa];
    let a = Math.min(P.a, P.b), b = Math.max(P.a, P.b);
    const ech = P.a > P.b, degen = b - a < 1e-9;
    const [xmin, xmax] = F.w, GX = grad(xmin, xmax, compact ? 5 : 9), GY = grad(F.y[0], F.y[1], 5), GD = grad(F.yd[0], F.yd[1], 4);
    const RA = M.repereToile(T, gA, { xmin, xmax, ymin: F.y[0], ymax: F.y[1], gx: GX.v, gy: GY.v, fx: GX.f, fy: GY.f, nomX: 'x', nomY: 'y', titre: insec('y = ' + F.nom) + ', corde [AB] et tangentes parallèles' });
    const fa = F.f(a), fb = F.f(b), p = degen ? NaN : (fb - fa) / (b - a), rolle = !degen && Math.abs(fb - fa) < 1e-9;
    // points c de ]a, b[ où f′(c) = p (on écarte un point où f′ saute sans valoir p)
    const lineaire = !degen && F.angle !== undefined && !(a < F.angle && F.angle < b);
    let cs = [];
    if(!degen && !lineaire) cs = zeros(x => F.d(x) - p, a + 1e-9 * (b - a), b - 1e-9 * (b - a), 3000, c => Math.abs(F.d(c) - p) < 1e-6 * (1 + Math.abs(p))).filter(c => c > a && c < b);
    // bornes de f′ sur ]a, b[
    let m = Infinity, Mx = -Infinity;
    if(!degen) for(let i = 0; i <= 2000; i++){ const x = a + (b - a) * i / 2000, v = F.d(x); if(isFinite(v)){ m = Math.min(m, v); Mx = Math.max(Mx, v); } }
    const infini = !degen && F.nonBornee && F.nonBornee(a);
    clipG(ctx, gA);
    vert(T, RA, a, gA, C.muted); vert(T, RA, b, gA, C.muted);
    M.courbe(T, RA, F.f, xmin, xmax, T.chap, 2.6);
    if(!degen){
      const e = 0.08 * (xmax - xmin), xa = Math.max(xmin, a - e), xb = Math.min(xmax, b + e);
      M.trait(ctx, [[RA.X(xa), RA.Y(fa + p * (xa - a))], [RA.X(xb), RA.Y(fa + p * (xb - a))]], C.accent, 2);
      if(!lineaire) cs.forEach(c => {
        const fc = F.f(c), dx = 0.13 * (xmax - xmin);
        M.trait(ctx, [[RA.X(c - dx), RA.Y(fc - p * dx)], [RA.X(c + dx), RA.Y(fc + p * dx)]], C.green, 2.4);
        vert(T, RA, c, gA, C.green, [3, 4]); M.disque(ctx, RA.X(c), RA.Y(fc), 5, C.green);
      });
    }
    M.disque(ctx, RA.X(a), RA.Y(fa), 5, C.accent); M.disque(ctx, RA.X(b), RA.Y(fb), 5, C.accent);
    ctx.restore();
    M.txt(ctx, 'A', RA.X(a) - 8, RA.Y(fa) - 12, C.accent, 'right', 14, true);
    M.txt(ctx, 'B', RA.X(b) + 8, RA.Y(fb) - 12, C.accent, 'left', 14, true);
    // graphe de f′ et droite y = p
    const RB = M.repereToile(T, gB, { xmin, xmax, ymin: F.yd[0], ymax: F.yd[1], gx: GX.v, gy: GD.v, fx: GX.f, fy: GD.f, nomX: 'x', titre: 'Dérivée f\' et droite ' + insec('y = p') + ' (tirets) : ' + insec('f\'(c) = p') });
    clipG(ctx, gB);
    if(!degen && isFinite(m)){
      ctx.fillStyle = __CVA('amber', 0.13);
      const yM = infini ? gB.y : RB.Y(Math.min(Mx, F.yd[1] * 2)), ym = RB.Y(m);
      ctx.fillRect(RB.X(a), Math.min(yM, ym), RB.X(b) - RB.X(a), Math.abs(ym - yM));
    }
    vert(T, RB, a, gB, C.muted); vert(T, RB, b, gB, C.muted);
    if(F.angle !== undefined){
      M.trait(ctx, [[RB.X(xmin), RB.Y(-1)], [RB.X(0), RB.Y(-1)]], T.chap, 2.6); M.trait(ctx, [[RB.X(0), RB.Y(1)], [RB.X(xmax), RB.Y(1)]], T.chap, 2.6);
      [[0, -1], [0, 1]].forEach(([x, y]) => { M.disque(ctx, RB.X(x), RB.Y(y), 4, C.paper); ctx.strokeStyle = T.chap; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(RB.X(x), RB.Y(y), 4, 0, M.TAU); ctx.stroke(); });
    } else M.courbe(T, RB, F.d, xmin + 1e-6, xmax, T.chap, 2.4);
    if(!degen){
      M.trait(ctx, [[gB.x, RB.Y(p)], [gB.x + gB.l, RB.Y(p)]], C.accent, 1.8, [7, 5]);
      if(!lineaire) cs.forEach(c => { vert(T, RB, c, gB, C.green, [3, 4]); M.disque(ctx, RB.X(c), RB.Y(p), 4.5, C.green); });
    }
    ctx.restore();
    // badge et mesures
    const ang = F.angle !== undefined && a < F.angle && F.angle < b;
    if(degen) S.badge('a = b : choisir deux bornes distinctes', 'critique');
    else if(ang && !cs.length) S.badge(rolle ? 'f(a) = f(b), mais |x| n\'est pas dérivable en 0 ∈ ]a, b[ : Rolle ne s\'applique pas, et f\' ne s\'annule jamais' : '|x| n\'est pas dérivable en 0 ∈ ]a, b[ : aucune tangente n\'est parallèle à la corde, l\'égalité des accroissements finis tombe en défaut', 'critique');
    else if(rolle) S.badge('Rolle : f continue sur [a, b], dérivable sur ]a, b[, f(a) = f(b) : f\'(c) = 0 en au moins un point c de ]a, b[ (tangente horizontale)');
    else S.badge('Accroissements finis : il existe c ∈ ]a, b[ tel que f(b) − f(a) = f\'(c)(b − a) ; la tangente en c est parallèle à la corde [AB]');
    const lc = degen ? '—' : lineaire ? 'tout c de ]a, b[ (f est affine sur [a, b])' : cs.length ? cs.map(c => 'c ≈ ' + nb(c, 4)).join(' ; ') : 'aucun';
    const mM = degen ? 'intervalle vide' : 'm = inf f\' = ' + val(m, 3) + ', M = sup f\' = ' + (infini ? '+∞ (f\' non bornée près de 0)' : val(Mx, 3));
    const enc = degen ? '—' : infini ? 'm(b − a) = ' + val(m * (b - a), 3) + ' ≤ f(b) − f(a) = ' + val(fb - fa, 3) + ' ; pas de majoration' : val(m * (b - a), 3) + ' ≤ ' + val(fb - fa, 3) + ' ≤ ' + val(Mx * (b - a), 3) + (ang ? ' (f non dérivable en 0)' : '');
    S.info([
      ['Pente de la corde p = (f(b) − f(a))/(b − a)', degen ? 'non définie (a = b)' : nb(p, 4)],
      ['Point(s) c de ]a, b[ où f\'(c) = p', lc],
      ['Bornes de f\' sur ]a, b[', mM],
      ['Encadrement m(b − a) ≤ f(b) − f(a) ≤ M(b − a)', enc],
      ['Bornes a, b et valeurs', 'a = ' + nb(a, 2) + ', b = ' + nb(b, 2) + (ech ? ' (échangées)' : '') + ' ; f(a) = ' + nb(fa, 4) + ', f(b) = ' + nb(fb, 4)]
    ]);
    return { p, c: cs };
  }

  /* ================= cas 3 : dérivabilité en un point ================= */
  const PAS = [1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001];
  const DER = {
    abs: { nom: '|x|', a: 0, f: Math.abs, d: x => x > 0 ? 1 : x < 0 ? -1 : NaN, yt: [-1.6, 1.6], tan: null, lim: 'à droite 1, à gauche −1 : limites différentes', concl: 'continue, non dérivable en 0 (point anguleux)', badge: 'Point anguleux : f\'d(0) = 1 et f\'g(0) = −1 sont différentes. À toute échelle, la loupe montre le même « V »', cls: 'critique' },
    rac: { nom: '√x', a: 0, f: x => x >= 0 ? Math.sqrt(x) : NaN, d: x => x > 0 ? 0.5 / Math.sqrt(x) : NaN, droite: true, yt: [-0.5, 12], tan: 'v', lim: '+∞ (τ_0(h) = 1/√h)', concl: 'non dérivable en 0 : tangente verticale', badge: 'Tangente verticale : τ_0(h) = 1/√h → +∞, √ n\'est pas dérivable en 0 (la limite doit être finie)', cls: 'critique' },
    xsin: { nom: 'x sin(1/x)', a: 0, f: x => x === 0 ? 0 : x * Math.sin(1 / x), d: x => Math.sin(1 / x) - Math.cos(1 / x) / x, sansD: true, env: [Math.abs, '±|x|'], yt: [-1.6, 1.6], tan: null, lim: 'aucune : τ_0(h) = sin(1/h) oscille entre −1 et 1', concl: 'continue en 0 (|f(x)| ≤ |x|), non dérivable', badge: 'Continue mais pas dérivable : τ_0(h) = sin(1/h) n\'a pas de limite en 0 ; la loupe ne se redresse jamais', cls: 'critique' },
    x2sin: { nom: 'x² sin(1/x)', a: 0, f: x => x === 0 ? 0 : x * x * Math.sin(1 / x), d: x => x === 0 ? 0 : 2 * x * Math.sin(1 / x) - Math.cos(1 / x), env: [x => x * x, '±x²'], yt: [-3, 3], tan: 0, lim: '0 (|τ_0(h)| = |h sin(1/h)| ≤ |h|)', concl: 'dérivable, f\'(0) = 0 ; f\' n\'a pas de limite en 0 : pas de classe C¹', badge: 'Dérivable en 0 avec f\'(0) = 0, mais f\'(x) = 2x sin(1/x) − cos(1/x) n\'a pas de limite : la réciproque du théorème de la limite de la dérivée est fausse', cls: 'critique' },
    xabs: { nom: 'x|x|', a: 0, f: x => x * Math.abs(x), d: x => 2 * Math.abs(x), yt: [-0.5, 2.5], tan: 0, lim: '0 (τ_0(h) = |h|)', concl: 'dérivable, f\'(0) = 0 et f\'(x) = 2|x| → 0 : classe C¹, pas deux fois dérivable', badge: 'Dérivable en 0, f\'(0) = 0 ; f\'(x) = 2|x| est continue : f est de classe C¹ (mais f\' a un point anguleux en 0)' },
    racc: { nom: 'x² + 1 (x ≤ 1), 2x (x > 1)', a: 1, f: x => x <= 1 ? x * x + 1 : 2 * x, d: x => x < 1 ? 2 * x : 2, yt: [-0.2, 4.4], tan: 2, lim: '2 (à gauche 2 − h, à droite 2)', concl: 'f continue en 1, f\'(x) → 2 : dérivable, f\'(1) = 2, classe C¹', badge: 'Limite de la dérivée (§10) : f est continue en 1 et f\'(x) → 2 des deux côtés, donc f\'(1) = 2 et f\' est continue en 1' },
    plate: { nom: 'exp(−1/x) (x > 0), 0 (x ≤ 0)', a: 0, f: x => x > 0 ? Math.exp(-1 / x) : 0, d: x => x > 0 ? Math.exp(-1 / x) / (x * x) : 0, yt: [-0.2, 0.8], tan: 0, lim: '0 (croissances comparées)', concl: 'dérivable, f\'(0) = 0 ; en itérant : classe C^(∞), toutes les dérivées nulles en 0', badge: 'f\'(x) = e^(−1/x)/x² → 0 : f\'(0) = 0 et f est de classe C¹ ; en itérant, elle est C^(∞) et toutes ses dérivées sont nulles en 0 (exercice « Concours PT »)' }
  };
  function casDeriv(T, P, S, gA, gB, compact){
    const { ctx, C } = T, F = DER[P.fd], a = F.a, fa = F.f(a), h = PAS[Math.round(P.s)];
    const tau = t => (F.f(a + t) - fa) / t;
    // loupe orthonormée autour de A(a, f(a)) : fenêtre [a − 2h, a + 2h]
    const wx = 2 * h, wy = wx * gA.h / gA.l;
    const xmin = a - wx, xmax = a + wx, ymin = fa - wy, ymax = fa + wy;
    const dd = decs(h), dy = decs(h / 2);   // a et f(a) sont entiers dans tous les cas
    // graduations de y seulement si l'axe des ordonnées est au bord (sinon la légende les cacherait ; le repère est orthonormé)
    const gx = [a - h, a, a + h], gy = a === 0 ? [] : [fa - h / 2, fa + h / 2].filter(v => v > ymin && v < ymax);
    const RA = M.repereToile(T, gA, { xmin, xmax, ymin, ymax, gx, gy, fx: v => nb(v, dd), fy: v => nb(v, dy), nomX: 'x', nomY: 'y', titre: 'Loupe sur ' + insec('y = ' + F.nom) + ' autour de A : ' + insec('x ∈ [a − 2h, a + 2h]') + ', repère orthonormé' });
    const yp = F.f(a + h), ym = F.droite ? NaN : F.f(a - h), tp = tau(h), tm = F.droite ? NaN : tau(-h);
    clipG(ctx, gA);
    const secante = (x1, y1, c) => { const s = (y1 - fa) / (x1 - a); M.trait(ctx, [[RA.X(xmin), RA.Y(fa + s * (xmin - a))], [RA.X(xmax), RA.Y(fa + s * (xmax - a))]], c, 1.8); };
    if(F.tan === 'v') M.trait(ctx, [[RA.X(a), gA.y], [RA.X(a), gA.y + gA.h]], C.ink, 1.4, [6, 4]);
    else if(F.tan !== null) M.trait(ctx, [[RA.X(xmin), RA.Y(fa + F.tan * (xmin - a))], [RA.X(xmax), RA.Y(fa + F.tan * (xmax - a))]], C.ink, 1.4, [6, 4]);
    if(F.env){ M.courbe(T, RA, F.env[0], xmin, xmax, C.muted, 1.2, [4, 4]); M.courbe(T, RA, x => -F.env[0](x), xmin, xmax, C.muted, 1.2, [4, 4]); }
    secante(a + h, yp, C.green);
    if(!F.droite) secante(a - h, ym, C.accent2);
    M.courbe(T, RA, F.f, F.droite ? a : xmin, xmax, T.chap, 2.6, null, 3000);
    M.disque(ctx, RA.X(a + h), RA.Y(yp), 5, C.green);
    if(!F.droite) M.disque(ctx, RA.X(a - h), RA.Y(ym), 5, C.accent2);
    M.disque(ctx, RA.X(a), RA.Y(fa), 5.5, C.ink);
    ctx.restore();
    M.txt(ctx, 'A', RA.X(a) - 9, RA.Y(fa) - 12, C.ink, 'right', 14, true);
    M.legendeToile(T, gA.x + 10, gA.y + 12, [['corde vers a + h', C.green]].concat(F.droite ? [] : [['corde vers a − h', C.accent2]]).concat(F.tan === null ? [] : [['tangente en A', C.ink, true]]).concat(F.env ? [['y = ' + F.env[1], C.muted, true]] : []));
    // taux d'accroissement et dérivée en fonction de t
    const GT = grad(F.yt[0], F.yt[1], 4);
    const RB = M.repereToile(T, gB, { xmin: -1, xmax: 1, ymin: F.yt[0], ymax: F.yt[1], gx: [-1, -0.5, 0.5, 1], gy: GT.v, fx: v => nb(v, 1), fy: GT.f, nomX: 't', titre: 'Taux ' + insec('(f(a + t) − f(a))/t') + (F.sansD ? '' : ' et dérivée ' + insec('f\'(a + t)') + ' (tirets)') });
    clipG(ctx, gB);
    if(!F.sansD) M.courbe(T, RB, t => t === 0 ? NaN : F.d(a + t), F.droite ? 1e-4 : -1, 1, C.amber, 1.8, [6, 4], 3000);
    if(!F.droite) M.courbe(T, RB, t => t === 0 ? NaN : tau(t), -1, -1e-6, T.chap, 2.4, null, 3000);
    M.courbe(T, RB, t => t === 0 ? NaN : tau(t), 1e-6, 1, T.chap, 2.4, null, 3000);
    M.disque(ctx, RB.X(h), RB.Y(M.clamp(tp, F.yt[0], F.yt[1])), 5, C.green);
    if(!F.droite) M.disque(ctx, RB.X(-h), RB.Y(M.clamp(tm, F.yt[0], F.yt[1])), 5, C.accent2);
    ctx.restore();
    // badge et mesures
    // e^(−1/h)/h et e^(−1/h)/h² sont trop petits pour un flottant quand h ≤ 0,001 : par leur logarithme
    const plate = P.fd === 'plate', lgE = -1 / (h * Math.LN10);
    const fmtT = v => plate && v === 0 ? parLog(lgE - Math.log10(h)) : val(v, 5);
    const fmtD = v => plate && v === 0 ? parLog(lgE - 2 * Math.log10(h)) : val(v, 5);
    S.badge(F.badge, F.cls);
    const dp = F.d(a + h), dm = F.droite ? NaN : F.d(a - h);
    S.info([
      ['Taux à droite τ_a(a + h), h = ' + nb(h, dd), fmtT(tp)],
      ['Taux à gauche τ_a(a − h)', F.droite ? 'non défini : √ est définie sur [0, +∞[' : plate ? '0 (f est nulle sur ]−∞, 0])' : val(tm, 5)],
      ['Dérivée f\'(a + h) et f\'(a − h)', F.sansD ? 'f\'(x) = sin(1/x) − cos(1/x)/x, sans limite en 0' : F.droite ? 'f\'(a + h) = ' + val(dp, 5) : plate ? fmtD(dp) + ' et 0' : val(dp, 5) + ' et ' + val(dm, 5)],
      ['Limite du taux quand h → 0', F.lim],
      ['Conclusion en a = ' + nb(a, 0), F.concl]
    ]);
    return { h, taux: [tp, tm] };
  }

  /* ================= simulateur ================= */
  const der = { fn: null, fa: null };
  const dessiner = M.simulateur('cd', {
    mode: 'tvi',
    modes: { tvi: ['fn', 'k', 'n'], af: ['fa', 'a', 'b'], deriv: ['fd', 's'] },
    fmt: { k: fm2, n: v => nb(v, 0), a: fm2, b: fm2, s: v => 'h = ' + nb(PAS[Math.round(v)], Math.max(0, -Math.floor(Math.log10(PAS[Math.round(v)]) + 1e-9))) },
    dessiner(T, mode, P, S){
      const { W, H } = T, compact = W < 600;
      const gx = compact ? 46 : 58, gA = { x: gx, y: 46, l: W - gx - 26, h: (H - 124) * 0.58 };
      const gB = { x: gx, y: gA.y + gA.h + 60, l: gA.l, h: (H - 124) * 0.42 };
      if(mode === 'tvi'){
        if(der.fn !== P.fn){ if(der.fn !== null){ const k = TVI[P.fn].k; regler(S, P, 'k', k[0], k[1], k[2], k[3], fm2); } der.fn = P.fn; }
        return casTVI(T, P, S, gA, gB, compact);
      }
      if(mode === 'af'){
        if(der.fa !== P.fa){ if(der.fa !== null){ const F = AF[P.fa]; regler(S, P, 'a', F.w[0], F.w[1], F.pas, F.ab[0], fm2); regler(S, P, 'b', F.w[0], F.w[1], F.pas, F.ab[1], fm2); } der.fa = P.fa; }
        return casAF(T, P, S, gA, gB, compact);
      }
      return casDeriv(T, P, S, gA, gB, compact);
    }
  });
  if(dessiner) window.drawCd = dessiner;
})();
