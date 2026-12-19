/* ===== Intégrales (integrales, préfixe int) : simulateur drawInt =====
   dépend : trace-maths
   « L'intégrale sur un graphe », quatre cas (boutons data-int-mode) :
   - esc : encadrement d'une fonction continue par deux fonctions en escalier sur une subdivision
     régulière (§1, §2), aire algébrique (§3) ; ∫φₙ et ∫ψₙ en fonction de n ;
   - rect : rectangles à gauche, à droite, trapèzes (§5, §6) ; erreurs comparées en échelles
     logarithmiques avec leurs majorations ; contre-exemple √t (dérivée non bornée) ;
   - borne : F(x) = ∫ de a à x de f et sa tangente de pente f(x) (§7) ; bornes renversées ;
     contre-exemple ⌊t⌋ (F non dérivable aux entiers) ;
   - taylor : inégalité de Taylor-Lagrange en 0 (§10) : bande Tₙ ± majorant, erreur et majorant en
     fonction de n ; contre-exemple ln(1 + x) pour x > 1 ou x < −1/2.
   Chaque cas s'ouvre sur un exemple du cours (§2 : t² ; §6 : 4/(1 + t²) ; §7 : exp(−t²) ;
   §10 : exp). Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, PI = Math.PI;

  /* graduations « rondes » de [a, b] (environ n intervalles) et leur format */
  function grad(a, b, n){
    const brut = (b - a) / (n || 6), p10 = Math.pow(10, Math.floor(Math.log10(brut))), m = brut / p10;
    const pas = (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p10, out = [];
    for(let v = Math.ceil(a / pas - 1e-9) * pas; v <= b + 1e-9 * pas; v += pas) out.push(+v.toFixed(12));
    const d = Math.max(0, -Math.floor(Math.log10(pas) + 1e-9));
    return { v: out, f: x => nb(x, d) };
  }
  /* graduations en fractions de π, limitées à [a, b] */
  function gradPi(a, b){
    const v = [], noms = { 0: '0', 1: 'π/2', 2: 'π', 3: '3π/2', 4: '2π' };
    for(let k = 0; k <= 4; k++){ const x = k * PI / 2; if(x >= a - 1e-9 && x <= b + 1e-9) v.push(x); }
    return { v, f: x => noms[Math.round(x / (PI / 2))] || '' };
  }
  /* nombre lisible : décimal, ou notation scientifique s'il est très petit */
  const val = (x, d) => !isFinite(x) ? (x > 0 ? '+∞' : '−∞') : (x !== 0 && Math.abs(x) < 1e-3) ? sci(x, 2) : nb(x, d === undefined ? 4 : d);
  /* réglage d'un curseur quand la fonction change (bornes, pas, valeur ; piste remplie --p) */
  function regler(S, P, id, min, max, pas, v, fmt){
    const e = S.$(id); if(!e) return;
    e.min = min; e.max = max; e.step = pas; e.value = v; P[id] = +e.value;
    e.style.setProperty('--p', ((P[id] - min) / (max - min) * 100).toFixed(2) + '%');
    const t = S.$(id + '-val'); if(t) t.textContent = fmt(P[id]);
  }
  const fm2 = v => nb(v, 2);
  const insec = t => t.replace(/ /g, '\u00a0');   // groupe insécable dans un titre (coupé aux espaces ordinaires)
  const clipG = (ctx, g) => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y - 2, g.l, g.h + 4); ctx.clip(); };
  const vert = (T, R, x, g, c, tiret) => M.trait(T.ctx, [[R.X(x), g.y], [R.X(x), g.y + g.h]], c, 1, tiret || [4, 4]);
  /* polygone rempli (points en pixels) */
  const poly = (ctx, q, c) => { ctx.fillStyle = c; ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fill(); };
  /* légende contre le bord gauche ('g') ou droit ('d') du cadre g, en haut ou en bas */
  function legende(T, g, items, cote, bas, xAxe){
    const { ctx } = T;
    ctx.font = '13px ' + M.POL;
    const w = Math.max.apply(null, items.map(it => ctx.measureText(it[0]).width)) + 36;
    // à gauche, un axe vertical tout près du bord : légende à sa droite, sous son nom (graduations et « y » restent lisibles)
    const pres = cote !== 'd' && !bas && xAxe !== undefined && xAxe - g.x < 48;
    const x = cote === 'd' ? Math.max(g.x + 10, g.x + g.l - w - 4) : pres ? xAxe + 16 : g.x + 10;
    const y = bas ? g.y + g.h - 19 * items.length + 4 : g.y + (pres ? 34 : 12);
    M.legendeToile(T, x, y, items);
  }

  /* ================= cas 1 : encadrement par des fonctions en escalier ================= */
  const ESC = {
    carre: { nom: 't²', f: t => t * t, a: 0, b: 1, ab: '[0, 1]', crit: [], I: 1 / 3, Iabs: 1 / 3, nomI: '1/3', y: [-0.15, 1.4], mono: true, leg: 'g' },
    sin: { nom: 'sin t', f: Math.sin, a: 0, b: 1.5 * PI, ab: '[0, 3π/2]', crit: [PI / 2], I: 1, Iabs: 3, nomI: '1', y: [-1.25, 1.75], pi: true, leg: 'd' },
    cub: { nom: 't³ − t', f: t => t * t * t - t, a: -1, b: 1.5, ab: '[−1 ; 1,5]', crit: [-1 / Math.sqrt(3), 1 / Math.sqrt(3)], I: 0.390625, Iabs: 0.890625, nomI: '25/64', y: [-0.6, 2.7], leg: 'g' },
    gauss: { nom: 'exp(−t²)', f: t => Math.exp(-t * t), a: 0, b: 1, ab: '[0, 1]', crit: [], I: 0.746824132812427, Iabs: 0.746824132812427, nomI: 'K', y: [-0.12, 1.4], mono: true, leg: 'd' },
    inv: { nom: '1/t', f: t => 1 / t, a: 1, b: 2, ab: '[1, 2]', crit: [], I: Math.LN2, Iabs: Math.LN2, nomI: 'ln 2', y: [-0.1, 1.4], mono: true, leg: 'd' }
  };
  /* φₙ et ψₙ : minimum et maximum de f sur chaque morceau (bornes et points critiques intérieurs) */
  function escaliers(F, n){
    const h = (F.b - F.a) / n, mins = [], maxs = [];
    for(let k = 0; k < n; k++){
      const u = F.a + k * h, v = F.a + (k + 1) * h;
      const c = [u, v].concat(F.crit.filter(x => x > u && x < v)).map(F.f);
      mins.push(Math.min.apply(null, c)); maxs.push(Math.max.apply(null, c));
    }
    const s = t => t.reduce((x, y) => x + y, 0) * h;
    return { h, mins, maxs, Iphi: s(mins), Ipsi: s(maxs) };
  }
  function casEsc(T, P, S, gA, gB, compact){
    const { ctx, C } = T, F = ESC[P.fe], n = Math.round(P.ne), L = F.b - F.a;
    const xmin = F.a - 0.06 * L, xmax = F.b + 0.06 * L;
    const GX = F.pi ? gradPi(xmin, xmax) : grad(xmin, xmax, compact ? 4 : 7), GY = grad(F.y[0], F.y[1], 5);
    const RA = M.repereToile(T, gA, { xmin, xmax, ymin: F.y[0], ymax: F.y[1], gx: GX.v, gy: GY.v, fx: GX.f, fy: GY.f, nomX: 't', nomY: 'y', titre: insec('y = ' + F.nom) + ' sur ' + insec(F.ab) + ', encadrée par ' + insec('φₙ ≤ f ≤ ψₙ') + ' (' + insec('n = ' + n) + ')' });
    const E = escaliers(F, n);
    clipG(ctx, gA);
    // aire algébrique : partie au-dessus de l'axe (verte), au-dessous (rouge)
    M.aireToile(T, RA, t => Math.max(0, F.f(t)), F.a, F.b, C.green, 0.16, 300);
    M.aireToile(T, RA, t => Math.min(0, F.f(t)), F.a, F.b, C.accent, 0.18, 300);
    // écart entre les deux escaliers, puis les escaliers eux-mêmes
    for(let k = 0; k < n; k++){
      const u = F.a + k * E.h, v = F.a + (k + 1) * E.h;
      poly(ctx, [[RA.X(u), RA.Y(E.maxs[k])], [RA.X(v), RA.Y(E.maxs[k])], [RA.X(v), RA.Y(E.mins[k])], [RA.X(u), RA.Y(E.mins[k])]], __CVA('amber', 0.32));
    }
    vert(T, RA, F.a, gA, C.muted); vert(T, RA, F.b, gA, C.muted);
    const marches = (vals, c) => { for(let k = 0; k < n; k++){ const u = F.a + k * E.h; M.trait(ctx, [[RA.X(u), RA.Y(vals[k])], [RA.X(u + E.h), RA.Y(vals[k])]], c, 2.2); } };
    marches(E.mins, C.accent2); marches(E.maxs, C.ink);
    M.courbe(T, RA, F.f, F.a, F.b, T.chap, 2.6);
    ctx.restore();
    legende(T, gA, [['y = f(t)', T.chap], [compact ? 'φₙ' : 'φₙ : minimum sur chaque morceau', C.accent2], [compact ? 'ψₙ' : 'ψₙ : maximum sur chaque morceau', C.ink]], F.leg, false, RA.X(0));   // au téléphone, légende étroite (le titre dit φₙ ≤ f ≤ ψₙ)
    // ∫φₖ et ∫ψₖ pour k = 1, …, 50
    const N = 50, lo = [], hi = [];
    for(let k = 1; k <= N; k++){ const e = k === n ? E : escaliers(F, k); lo.push(e.Iphi); hi.push(e.Ipsi); }
    const ylo = Math.min(Math.min.apply(null, lo), F.I), yhi = Math.max(Math.max.apply(null, hi), F.I), pad = 0.08 * (yhi - ylo);
    const GB = grad(ylo - pad, yhi + pad, 4);
    const RB = M.repereToile(T, gB, { xmin: 0, xmax: N + 1, ymin: ylo - pad, ymax: yhi + pad, gx: [1, 10, 20, 30, 40, 50], gy: GB.v, fx: v => nb(v, 0), fy: GB.f, nomX: 'n', axeX: ylo - pad, axeY: 0, titre: 'Intégrales des deux escaliers en fonction de n : elles encadrent ' + insec('∫f = ' + F.nomI) });
    clipG(ctx, gB);
    M.trait(ctx, [[gB.x, RB.Y(F.I)], [gB.x + gB.l, RB.Y(F.I)]], T.chap, 1.6, [7, 5]);
    vert(T, RB, n, gB, C.muted);
    for(let k = 1; k <= N; k++){
      const r = k === n ? 5.5 : 2.6;
      M.disque(ctx, RB.X(k), RB.Y(lo[k - 1]), r, C.accent2);
      M.disque(ctx, RB.X(k), RB.Y(hi[k - 1]), r, C.ink);
    }
    ctx.restore();
    // légende du côté (haut ou bas) le plus éloigné de ∫f, valeur vers laquelle les points se resserrent
    legende(T, gB, [['∫φₖ', C.accent2], ['∫ψₖ', C.ink], ['∫f', T.chap, true]], 'd', (F.I - ylo + pad) / (yhi - ylo + 2 * pad) > 0.5);
    // badge et mesures
    const signe = F.Iabs > F.I + 1e-9;
    if(signe) S.badge('Aire algébrique (§2) : la partie située sous l\'axe compte négativement ; ici ∫f = ' + F.nomI + ', alors que l\'aire géométrique ∫|f| vaut ' + nb(F.Iabs, 6).replace(/,?0+$/, ''));
    else S.badge('Définition de l\'intégrale (§2) : ∫φₙ ≤ ∫f ≤ ∫ψₙ, et l\'écart ∫ψₙ − ∫φₙ tend vers 0 quand n augmente');
    S.info([
      ['∫φₙ (minimum de f sur chaque morceau)', nb(E.Iphi, 6)],
      ['∫ψₙ (maximum de f sur chaque morceau)', nb(E.Ipsi, 6)],
      ['∫f, valeur exacte', (F.nomI === '1' ? '1' : F.nomI + ' ≈ ' + nb(F.I, 6))],
      ['Écart ∫ψₙ − ∫φₙ', val(E.Ipsi - E.Iphi, 6) + (F.mono ? ' = (b − a)|f(b) − f(a)|/n (f monotone)' : '')],
      ['Aire géométrique ∫|f|', nb(F.Iabs, 6) + (signe ? ' (≠ ∫f : f change de signe)' : ' (= ∫f : f est positive)')]
    ]);
    return { n, phi: E.Iphi, psi: E.Ipsi };
  }

  /* ================= cas 2 : rectangles et trapèzes ================= */
  const QUAD = {
    pi: { nom: '4/(1 + t²)', f: t => 4 / (1 + t * t), a: 0, b: 1, ab: '[0, 1]', I: PI, nomI: 'π', M1: 3 * Math.sqrt(3) / 2, M2: 8, mono: -1, conv: 0, y: [-0.35, 4.6] },
    gauss: { nom: 'exp(−t²)', f: t => Math.exp(-t * t), a: 0, b: 1, ab: '[0, 1]', I: 0.746824132812427, nomI: 'K', M1: Math.sqrt(2 / Math.E), M2: 2, mono: -1, conv: 0, y: [-0.12, 1.15] },
    inv: { nom: '1/t', f: t => 1 / t, a: 1, b: 2, ab: '[1, 2]', I: Math.LN2, nomI: 'ln 2', M1: 1, M2: 2, mono: -1, conv: 1, y: [-0.1, 1.12] },
    sin: { nom: 'sin t', f: Math.sin, a: 0, b: PI, ab: '[0, π]', I: 2, nomI: '2', M1: 1, M2: 1, mono: 0, conv: -1, y: [-0.12, 1.15], pi: true },
    rac: { nom: '√t', f: Math.sqrt, a: 0, b: 1, ab: '[0, 1]', I: 2 / 3, nomI: '2/3', M1: Infinity, M2: Infinity, mono: 1, conv: -1, y: [-0.1, 1.12] }
  };
  const METH = { g: 'rectangles à gauche', d: 'rectangles à droite', t: 'trapèzes' };
  function approx(F, n){
    const h = (F.b - F.a) / n; let s = 0;
    for(let k = 1; k < n; k++) s += F.f(F.a + k * h);
    const g = h * (F.f(F.a) + s), d = h * (s + F.f(F.b));
    return { h, g, d, t: (g + d) / 2 };
  }
  function casRect(T, P, S, gA, gB, compact){
    const { ctx, C } = T, F = QUAD[P.fm], n = Math.round(P.nm), me = P.mq, L = F.b - F.a;
    const xmin = F.a - 0.06 * L, xmax = F.b + 0.06 * L;
    const GX = F.pi ? gradPi(xmin, xmax) : grad(xmin, xmax, compact ? 4 : 7), GY = grad(F.y[0], F.y[1], 5);
    const RA = M.repereToile(T, gA, { xmin, xmax, ymin: F.y[0], ymax: F.y[1], gx: GX.v, gy: GY.v, fx: GX.f, fy: GY.f, nomX: 't', nomY: 'y', titre: insec('y = ' + F.nom) + ' sur ' + insec(F.ab) + ' : ' + METH[me] + ' (' + insec('n = ' + n) + ')' });
    const A = approx(F, n);
    clipG(ctx, gA);
    for(let k = 0; k < n; k++){
      const u = F.a + k * A.h, v = F.a + (k + 1) * A.h;
      const yu = me === 'd' ? F.f(v) : F.f(u), yv = me === 'g' ? F.f(u) : F.f(v);
      const q = [[u, 0], [u, yu], [v, yv], [v, 0]].map(p => [RA.X(p[0]), RA.Y(M.clamp(p[1], F.y[0], F.y[1]))]);
      poly(ctx, q, __CVA('green', 0.16));
      M.trait(ctx, q.concat([q[0]]), C.green, n > 25 ? 1 : 1.4);
    }
    M.courbe(T, RA, F.f, F.a, F.b, T.chap, 2.6, null, 600);
    if(n <= 25) for(let k = 0; k <= n; k++){ const x = F.a + k * A.h; M.disque(ctx, RA.X(x), RA.Y(F.f(x)), 3.5, T.chap); }
    ctx.restore();
    // erreurs en fonction de n (échelles logarithmiques) et majorations
    const cote = me === 'd' ? 'd' : 'g', NS = [];
    for(let e = 0; e <= 3.0001; e += 0.05){ const m = Math.round(Math.pow(10, e)); if(NS[NS.length - 1] !== m) NS.push(m); }
    const lg = v => Math.log10(Math.max(v, 1e-15));
    const eR = NS.map(m => lg(Math.abs(approx(F, m)[cote] - F.I))), eT = NS.map(m => lg(Math.abs(approx(F, m).t - F.I)));
    const majR = m => F.M1 * L * L / (2 * m), majT = m => F.M2 * L * L * L / (12 * m * m), fini = isFinite(F.M1);
    const tous = eR.concat(eT).concat(fini ? [lg(majR(1)), lg(majT(1)), lg(majT(1000))] : []);
    let lmin = Math.floor(Math.min.apply(null, tous)), lmax = Math.ceil(Math.max.apply(null, tous) + 0.05);
    if(lmax - lmin < 3) lmin = lmax - 3;
    const pasY = lmax - lmin > 8 || (compact && lmax - lmin > 4) ? 2 : 1, gy = [];
    for(let v = lmax; v >= lmin; v -= pasY) gy.push(v);
    const RB = M.repereToile(T, gB, { xmin: 0, xmax: 3.08, ymin: lmin, ymax: lmax, gx: [0, 1, 2, 3], gy, fx: v => ['1', '10', '100', '1000'][Math.round(v)], fy: v => '10' + M.exp(String(v)), nomX: 'n', axeX: lmin, axeY: 0, quad: true, titre: 'Erreurs en fonction de n (échelles logarithmiques) et majorations du cours (tirets)' });
    clipG(ctx, gB);
    if(fini){
      M.trait(ctx, [[RB.X(0), RB.Y(lg(majR(1)))], [RB.X(3.08), RB.Y(lg(majR(Math.pow(10, 3.08))))]], C.accent2, 1.4, [6, 4]);
      M.trait(ctx, [[RB.X(0), RB.Y(lg(majT(1)))], [RB.X(3.08), RB.Y(lg(majT(Math.pow(10, 3.08))))]], C.green, 1.4, [6, 4]);
    }
    M.trait(ctx, NS.map((m, i) => [RB.X(Math.log10(m)), RB.Y(eR[i])]), C.accent2, 2.4);
    M.trait(ctx, NS.map((m, i) => [RB.X(Math.log10(m)), RB.Y(eT[i])]), C.green, 2.4);
    vert(T, RB, Math.log10(n), gB, C.muted);
    M.disque(ctx, RB.X(Math.log10(n)), RB.Y(lg(Math.abs(A[cote] - F.I))), 5, C.accent2);
    M.disque(ctx, RB.X(Math.log10(n)), RB.Y(lg(Math.abs(A.t - F.I))), 5, C.green);
    ctx.restore();
    legende(T, gB, [['rectangles (' + (cote === 'd' ? 'à droite' : 'à gauche') + ')', C.accent2], ['trapèzes', C.green]].concat(fini && !compact ? [['majorations', C.muted, true]] : []), 'g', true);   // au téléphone, le titre dit « (tirets) »
    // badge et mesures
    const v = A[me], err = Math.abs(v - F.I), maj = me === 't' ? majT(n) : majR(n);
    if(!fini) S.badge('f′(t) = 1/(2√t) n\'est pas bornée sur ]0, 1] : aucune majoration du cours ne s\'applique, et l\'erreur des trapèzes ne décroît plus qu\'en 1/(n√n)', 'critique');
    else if(P.fm === 'sin' && me !== 't') S.badge('Ici f(a) = f(b) = 0 : les rectangles coïncident avec les trapèzes, et leur erreur est en 1/n² ; en général, elle n\'est qu\'en 1/n');
    else if(me === 't') S.badge('Trapèzes (§6) : erreur au plus M₂(b − a)³/(12n²) : quand n double, l\'erreur est divisée par 4 (pente −2 en échelles logarithmiques)');
    else S.badge('Rectangles (§6) : erreur au plus M₁(b − a)²/(2n) : quand n double, l\'erreur n\'est divisée que par 2 (pente −1 en échelles logarithmiques)');
    let sens;
    if(me === 't') sens = F.conv > 0 ? 'f convexe : chaque corde est au-dessus de la courbe, Tₙ ≥ I' : F.conv < 0 ? 'f concave : Tₙ ≤ I' : 'f″ change de signe sur ' + F.ab + ' : pas de sens garanti';
    else {
      const s = F.mono * (me === 'g' ? 1 : -1);
      sens = F.mono === 0 ? 'f n\'est pas monotone sur ' + F.ab + ' : pas de sens garanti' : (F.mono < 0 ? 'f décroissante' : 'f croissante') + ' : ' + METH[me] + (s < 0 ? ' ≥ I' : ' ≤ I');
    }
    sens += v > F.I ? ' (ici par excès)' : v < F.I ? ' (ici par défaut)' : '';
    const nR = Math.ceil(F.M1 * L * L / 2e-6 - 1e-9), nT = Math.ceil(Math.sqrt(F.M2 * L * L * L / 12e-6) - 1e-9);
    S.info([
      ['Valeur approchée (' + METH[me] + ', n = ' + n + ')', nb(v, 6)],
      ['Valeur exacte I = ' + F.nomI, nb(F.I, 6)],
      ['Erreur réelle et majoration du cours', fini ? val(err) + ' ≤ ' + val(maj) : val(err) + ' ; pas de majoration : f′ n\'est pas bornée'],
      ['n garanti par les majorations pour une erreur ≤ 10⁻⁶', fini ? 'rectangles : n ≥ ' + nb(nR, 0) + ' ; trapèzes : n ≥ ' + nb(nT, 0) : 'aucun : les majorations ne s\'appliquent pas'],
      ['Sens de l\'erreur', sens]
    ]);
    return { n, valeur: v, erreur: err };
  }

  /* ================= cas 3 : l'intégrale, fonction de sa borne ================= */
  const BORNE = {
    gauss: { nom: 'exp(−t²)', f: t => Math.exp(-t * t), a: 0, w: [-2.5, 2.5], x0: 1, yf: [-0.15, 1.15], yF: [-1.05, 1.05], F: x => M.simpson(t => Math.exp(-t * t), 0, x, 200), nomF: 'Φ', formule: 'aucune primitive usuelle ; Φ(x) tend vers √π/2 ≈ 0,886 en +∞', leg: 'd' },
    inv: { nom: '1/t', f: t => 1 / t, a: 1, w: [0.2, 4], x0: 2, yf: [-0.4, 5.2], yF: [-1.75, 1.6], F: Math.log, nomF: 'ln', formule: 'ln x, la primitive de 1/t qui s\'annule en 1', leg: 'd' },
    cos: { nom: 'cos t', f: Math.cos, a: 0, w: [-1.5, 7], x0: 2, yf: [-1.25, 1.75], yF: [-1.3, 1.3], F: Math.sin, nomF: 'sin', formule: 'sin x', pi: true, leg: 'd' },
    ent: { nom: '⌊t⌋', f: Math.floor, a: 0, w: [0, 3], wx: [0, 2.95], x0: 1.5, yf: [-0.35, 3.7], yF: [-0.35, 3.3], F: x => { const k = Math.min(2, Math.floor(x)); return k * (k - 1) / 2 + k * (x - k); }, nomF: 'F', formule: '0 sur [0, 1], x − 1 sur [1, 2], 2x − 3 sur [2, 3]', saut: true, leg: 'd' }
  };
  function casBorne(T, P, S, gA, gB, compact){
    const { ctx, C } = T, F = BORNE[P.fb], a = F.a, x = P.xb, L = F.w[1] - F.w[0];
    const xmin = F.w[0] - 0.04 * L, xmax = F.w[1] + 0.04 * L;
    const GX = F.pi ? gradPi(xmin, xmax) : grad(xmin, xmax, compact ? 4 : 7);
    if(F.pi) GX.v = GX.v.concat([-1]).sort((p, q) => p - q), GX.f = (g => v => v === -1 ? nb(-1, 0) : g(v))(GX.f);
    const GY = grad(F.yf[0], F.yf[1], 4), GZ = grad(F.yF[0], F.yF[1], 4);
    const RA = M.repereToile(T, gA, { xmin, xmax, ymin: F.yf[0], ymax: F.yf[1], gx: GX.v, gy: GY.v, fx: GX.f, fy: GY.f, nomX: 't', nomY: 'y', titre: insec('y = ' + F.nom) + ' et l\'aire algébrique entre ' + insec('a = ' + nb(a, 0)) + ' et ' + insec('x = ' + nb(x, 2)) });
    const fx = F.f(x), Fx = F.F(x), inverse = x < a;
    clipG(ctx, gA);
    // contribution à F(x) : positive en vert, négative en rouge (bornes renversées : signes échangés)
    const u = Math.min(a, x), v = Math.max(a, x);
    if(v > u){
      M.aireToile(T, RA, t => Math.max(0, F.f(t)), u, v, inverse ? C.accent : C.green, 0.22, 300);
      M.aireToile(T, RA, t => Math.min(0, F.f(t)), u, v, inverse ? C.green : C.accent, 0.22, 300);
    }
    vert(T, RA, a, gA, C.muted); vert(T, RA, x, gA, C.ink, [6, 4]);
    if(F.saut){
      for(let j = 0; j <= 2; j++){
        const x1 = Math.min(F.w[1], j + 1);
        M.trait(ctx, [[RA.X(j), RA.Y(j)], [RA.X(x1), RA.Y(j)]], T.chap, 2.6);
        M.disque(ctx, RA.X(j), RA.Y(j), 4, T.chap);
        if(j < 2){ M.disque(ctx, RA.X(j + 1), RA.Y(j), 4, C.paper); ctx.strokeStyle = T.chap; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(RA.X(j + 1), RA.Y(j), 4, 0, M.TAU); ctx.stroke(); }
      }
    } else M.courbe(T, RA, F.f, F.w[0], F.w[1], T.chap, 2.6, null, 600);
    M.disque(ctx, RA.X(x), RA.Y(M.clamp(fx, F.yf[0], F.yf[1])), 5.5, C.ink);
    ctx.restore();
    const aBord = a <= xmin + 0.05 * L;   // a au bord gauche : étiquette à droite du trait, sous le nom de l'axe
    M.txt(ctx, 'a', RA.X(a) + (aBord ? 6 : -6), gA.y + (aBord ? 30 : 8), C.muted, aBord ? 'left' : 'right', 13, true, true);
    legende(T, gA, [['y = f(t)', T.chap], [compact ? 'compté +' : 'contribution positive à F(x)', C.green], [compact ? 'compté −' : 'contribution négative', C.accent]], F.leg);
    // graphe de F et tangente en x
    const RB = M.repereToile(T, gB, { xmin, xmax, ymin: F.yF[0], ymax: F.yF[1], gx: GX.v, gy: GZ.v, fx: GX.f, fy: GZ.f, nomX: 'x', nomY: 'y', titre: insec('y = F(x)') + ', intégrale de f de a à x, et sa tangente en x (pente f(x))' });
    clipG(ctx, gB);
    vert(T, RB, x, gB, C.ink, [6, 4]);
    const entier = F.saut && Math.abs(x - Math.round(x)) < 1e-9 && x > 0.5;   // x = 1 ou 2 (le curseur s'arrête à 2,95)
    const tang = (p, c, cote) => { const d = 0.16 * L, x1 = cote > 0 ? x : x - d, x2 = cote < 0 ? x : x + d; M.trait(ctx, [[RB.X(x1), RB.Y(Fx + p * (x1 - x))], [RB.X(x2), RB.Y(Fx + p * (x2 - x))]], c, 1.8); };
    if(entier){ const k = Math.round(x); tang(k - 1, C.accent2, -1); tang(k, C.green, 1); }
    else tang(fx, C.accent2, 0);
    M.courbe(T, RB, F.F, F.w[0], F.w[1], T.chap, 2.6, null, F.saut ? 600 : 400);
    M.disque(ctx, RB.X(x), RB.Y(Fx), 5.5, C.ink);
    ctx.restore();
    // badge et mesures
    const h = 1e-3, taux = (F.F(x + h) - F.F(x)) / h, tauxG = (F.F(x) - F.F(x - h)) / h;
    if(entier) S.badge('f = ⌊t⌋ n\'est pas continue en ' + Math.round(x) + ' : F n\'y est pas dérivable (pente ' + (Math.round(x) - 1) + ' à gauche, ' + Math.round(x) + ' à droite). Le théorème fondamental exige la continuité', 'critique');
    else if(F.saut) S.badge('f = ⌊t⌋ n\'est pas continue : F reste continue, mais elle a un point anguleux en chaque entier. Placer x en 1 ou en 2', 'critique');
    else if(inverse && P.fb === 'inv') S.badge('Bornes dans l\'ordre décroissant : 1/t > 0, mais F(x) = ln x < 0 pour x < 1, car F(x) = −(intégrale de x à 1)');
    else S.badge('Théorème fondamental (§7) : f continue, donc F est dérivable et F′(x) = f(x) : la pente de la tangente au graphe de F est la hauteur de la courbe de f en x');
    S.info([
      ['F(x) : intégrale de f de ' + nb(a, 0) + ' à x = ' + nb(x, 2), nb(Fx, 6)],
      ['f(x), pente de la tangente en x', entier ? 'f(' + Math.round(x) + ') = ' + Math.round(x) + ', mais F n\'est pas dérivable en ' + Math.round(x) : nb(fx, 6)],
      ['Taux (F(x + h) − F(x))/h, h = 0,001', entier ? 'à droite : ' + nb(taux, 3) + ' ; à gauche : ' + nb(tauxG, 3) : nb(taux, 6)],
      ['Expression de F', F.formule],
      ['Ordre des bornes', inverse ? 'x < a : F(x) = −(intégrale de x à a), bornes renversées' : 'x ≥ a : F(x) est l\'aire algébrique entre a et x']
    ]);
    return { x, F: Fx, f: fx };
  }

  /* ================= cas 4 : inégalité de Taylor-Lagrange en 0 ================= */
  const TAY = {
    exp: { nom: 'exp x', f: Math.exp, c: () => 1, Mx: (n, x) => Math.exp(Math.max(0, x)), w: [-3, 3], x0: 1, y: [-2, 9] },
    sin: { nom: 'sin x', f: Math.sin, c: k => [0, 1, 0, -1][k % 4], Mx: () => 1, w: [-7, 7], x0: 2, y: [-2.6, 2.6] },
    cos: { nom: 'cos x', f: Math.cos, c: k => [1, 0, -1, 0][k % 4], Mx: () => 1, w: [-7, 7], x0: 2, y: [-2.6, 2.6] },
    ln: { nom: 'ln(1 + x)', f: x => Math.log(1 + x), c: k => k === 0 ? 0 : (k % 2 ? 1 : -1) * M.fact(k - 1), Mx: (n, x) => M.fact(n) / Math.pow(1 + Math.min(0, x), n + 1), w: [-0.9, 2], x0: 0.5, y: [-2.6, 1.6] }
  };
  const Tn = (F, n, x) => { let s = 0, p = 1; for(let k = 0; k <= n; k++){ s += F.c(k) * p / M.fact(k); p *= x; } return s; };
  const Bn = (F, n, x) => F.Mx(n, x) * Math.pow(Math.abs(x), n + 1) / M.fact(n + 1);
  function casTaylor(T, P, S, gA, gB, compact){
    const { ctx, C } = T, F = TAY[P.ft], n = Math.round(P.nt), x = P.xt, L = F.w[1] - F.w[0];
    const xmin = F.w[0] - 0.03 * L, xmax = F.w[1] + 0.03 * L;
    const GX = grad(xmin, xmax, compact ? 4 : 7), GY = grad(F.y[0], F.y[1], 5);
    const RA = M.repereToile(T, gA, { xmin, xmax, ymin: F.y[0], ymax: F.y[1], gx: GX.v, gy: GY.v, fx: GX.f, fy: GY.f, nomX: 'x', nomY: 'y', titre: insec('y = ' + F.nom) + ', son polynôme de Taylor ' + insec('Tₙ') + ' en 0 ' + insec('(n = ' + n + ')') + ' et la bande de Taylor-Lagrange' });
    clipG(ctx, gA);
    const K = 300, cl = y => M.clamp(isFinite(y) ? y : (y > 0 ? F.y[1] : F.y[0]), F.y[0] - 1, F.y[1] + 1), haut = [], bas = [];
    for(let i = 0; i <= K; i++){ const t = F.w[0] + L * i / K, p = Tn(F, n, t), b = Bn(F, n, t); haut.push([RA.X(t), RA.Y(cl(p + b))]); bas.push([RA.X(t), RA.Y(cl(p - b))]); }
    poly(ctx, haut.concat(bas.reverse()), __CVA('amber', 0.26));
    vert(T, RA, x, gA, C.ink, [6, 4]);
    M.courbe(T, RA, t => Tn(F, n, t), F.w[0], F.w[1], C.accent2, 2.2, null, 500);
    M.courbe(T, RA, F.f, F.w[0], F.w[1], T.chap, 2.6, null, 500);
    const tx = Tn(F, n, x), fx = F.f(x);
    M.disque(ctx, RA.X(x), RA.Y(M.clamp(tx, F.y[0], F.y[1])), 5, C.accent2);
    M.disque(ctx, RA.X(x), RA.Y(M.clamp(fx, F.y[0], F.y[1])), 5.5, T.chap);
    ctx.restore();
    legende(T, gA, [['y = f(x)', T.chap], ['y = Tₙ(x)', C.accent2], [compact ? 'Tₙ ± majorant' : 'Tₙ ± M|x|ⁿ⁺¹/(n + 1)!', C.amber]], 'g');
    // erreur et majorant en x, pour n de 0 à 12
    const NN = 12, lg = v => Math.log10(Math.max(v, 1e-16)), err = [], maj = [];
    for(let k = 0; k <= NN; k++){ err.push(lg(Math.abs(F.f(x) - Tn(F, k, x)))); maj.push(lg(Bn(F, k, x))); }
    const nul = Math.abs(x) < 1e-9;
    let lmin = nul ? -3 : Math.max(-16, Math.floor(Math.min.apply(null, err.concat(maj)))), lmax = nul ? 1 : Math.ceil(Math.max.apply(null, err.concat(maj)) + 0.05);
    if(lmax - lmin < 3) lmin = lmax - 3;
    const pasY = Math.max(1, Math.ceil((lmax - lmin) / 6)), gy = [];
    for(let v = lmax; v >= lmin; v -= pasY) gy.push(v);
    const RB = M.repereToile(T, gB, { xmin: -0.5, xmax: NN + 0.5, ymin: lmin, ymax: lmax, gx: [0, 2, 4, 6, 8, 10, 12], gy, fx: v => nb(v, 0), fy: v => '10' + M.exp(String(v)), nomX: 'n', axeX: lmin, axeY: -0.5, titre: 'En ' + insec('x = ' + nb(x, 2)) + ' : erreur ' + insec('|f(x) − Tₙ(x)|') + ' et majorant de Taylor-Lagrange (échelle logarithmique)' });
    if(nul) M.txt(ctx, 'En x = 0, Tₙ(0) = f(0) : l\'erreur est nulle.', gB.x + 12, gB.y + gB.h / 2, C.muted, 'left', 13);
    else {
      clipG(ctx, gB);
      M.trait(ctx, maj.map((v, k) => [RB.X(k), RB.Y(v)]), C.amber, 2, [6, 4]);
      M.trait(ctx, err.map((v, k) => [RB.X(k), RB.Y(v)]), T.chap, 2.2);
      for(let k = 0; k <= NN; k++){ const r = k === n ? 5.5 : 3; M.disque(ctx, RB.X(k), RB.Y(maj[k]), r, C.amber); M.disque(ctx, RB.X(k), RB.Y(err[k]), r, T.chap); }
      ctx.restore();
      legende(T, gB, [['erreur', T.chap], ['majorant', C.amber, true]], maj[NN] > maj[0] ? 'g' : 'd', false);   // en haut, du côté où les courbes sont basses
    }
    // badge et mesures
    const b = Bn(F, n, x), e = Math.abs(fx - tx), Mv = F.Mx(n, x);
    const lnLoin = P.ft === 'ln' && (x > 1 + 1e-9 || x < -0.5 - 1e-9);
    if(lnLoin && x > 1) S.badge('x > 1 : le majorant xⁿ⁺¹/(n + 1) tend vers +∞ quand n augmente ; l\'inégalité reste vraie, mais ne sert plus. Taylor-Lagrange est une majoration, pas une garantie de convergence', 'critique');
    else if(lnLoin) S.badge('x < −1/2 : M = n!/(1 + x)ⁿ⁺¹ grandit trop vite et le majorant tend vers +∞ ; l\'inégalité ne prouve plus que Tₙ(x) tend vers f(x)', 'critique');
    else S.badge('Taylor-Lagrange (§10) : |f(x) − Tₙ(x)| ≤ M|x|ⁿ⁺¹/(n + 1)!, M majorant de la dérivée (n + 1)-ième entre 0 et x : la courbe de f reste dans la bande, en tout point');
    let ouM;
    if(P.ft === 'exp') ouM = 'exp est croissante : M = ' + (x > 0 ? 'eˣ ≈ ' + nb(Mv, 3) + ', valeur en x' : '1, valeur en 0');
    else if(P.ft === 'ln') ouM = 'dérivée (n + 1)-ième : ± n!/(1 + t)ⁿ⁺¹, maximale en t = ' + (x >= 0 ? '0 : M = n! = ' + nb(Mv, 0) : 'x : M ≈ ' + nb(Mv, Mv >= 100 ? 0 : 3));
    else ouM = 'toutes les dérivées de ' + F.nom.slice(0, 3) + ' sont bornées par M = 1';
    let lim;
    if(P.ft !== 'ln') lim = 'le majorant tend vers 0 : Tₙ(x) tend vers f(x)';
    else if(x > 1 + 1e-9) lim = 'le majorant tend vers +∞, et Tₙ(x) ne converge pas';
    else if(x < -0.5 - 1e-9) lim = 'le majorant tend vers +∞ ; Tₙ(x) tend pourtant vers f(x) (2ᵉ année)';
    else lim = 'le majorant tend vers 0 : Tₙ(x) tend vers f(x)';
    S.info([
      ['Tₙ(x) et f(x) (n = ' + n + ', x = ' + nb(x, 2) + ')', 'Tₙ(x) = ' + nb(tx, 6) + ' ; f(x) = ' + nb(fx, 6)],
      ['Erreur |f(x) − Tₙ(x)|', nul ? '0' : val(e, 6)],
      ['Majorant M|x|ⁿ⁺¹/(n + 1)!', nul ? '0' : val(b, b >= 100 ? 1 : 6)],
      ['Choix de M (entre 0 et x)', ouM],
      ['Quand n tend vers +∞', nul ? 'Tₙ(0) = f(0) pour tout n' : lim]
    ]);
    return { n, x, erreur: e, majorant: b };
  }

  /* ================= simulateur ================= */
  const der = { fb: null, ft: null };
  const dessiner = M.simulateur('int', {
    mode: 'esc',
    modes: { esc: ['fe', 'ne'], rect: ['fm', 'mq', 'nm'], borne: ['fb', 'xb'], taylor: ['ft', 'nt', 'xt'] },
    fmt: { ne: v => nb(v, 0), nm: v => nb(v, 0), xb: fm2, nt: v => nb(v, 0), xt: fm2 },
    dessiner(T, mode, P, S){
      const { W, H } = T, compact = W < 600;
      const gx = compact ? 46 : 58, gA = { x: gx, y: 46, l: W - gx - 26, h: (H - 124) * 0.58 };
      const gB = { x: gx, y: gA.y + gA.h + 60, l: gA.l, h: (H - 124) * 0.42 };
      if(mode === 'esc') return casEsc(T, P, S, gA, gB, compact);
      if(mode === 'rect') return casRect(T, P, S, gA, gB, compact);
      if(mode === 'borne'){
        if(der.fb !== P.fb){ if(der.fb !== null){ const F = BORNE[P.fb]; regler(S, P, 'xb', (F.wx || F.w)[0], (F.wx || F.w)[1], 0.01, F.x0, fm2); } der.fb = P.fb; }
        return casBorne(T, P, S, gA, gB, compact);
      }
      if(der.ft !== P.ft){ if(der.ft !== null){ const F = TAY[P.ft]; regler(S, P, 'xt', F.w[0], F.w[1], 0.05, F.x0, fm2); } der.ft = P.ft; }
      return casTaylor(T, P, S, gA, gB, compact);
    }
  });
  if(dessiner) window.drawInt = dessiner;
})();
