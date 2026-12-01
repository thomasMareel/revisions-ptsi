/* ===== Correction des SLCI, 2ᵉ année (correcteurs, préfixe corr) =====
   Schémas interactifs du cours (§1 : pôles dominants, effet d'un troisième pôle sur la réponse indicielle ;
   §3 : correcteur proportionnel, translation du gain de la FTBO et marge de phase ; §4 : Bode du correcteur PI
   et retard de phase apporté à la coupure ; §5 : avance de phase, φm et ωm selon a) et simulateur « Réglage
   d'un correcteur » (drawCorr) : Bode de la FTBO corrigée et ses marges, réponse indicielle et commande
   (perturbation en option), réglage guidé suivant les démarches du cours (P, PI, avance de phase, PI + avance).
   Stabilité par le critère de Routh ; réponse temporelle exacte du modèle linéaire (exponentielle de matrice,
   entrées en échelon). Exemples du cours (H = 5/(p(1 + 0,1p)), axe de robot). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, DEG = 180 / Math.PI;
  const moins = t => String(t).replace(/-/g, '−');
  const lg = Math.log10, dix = v => Math.pow(10, v);
  const fw = w => nb(w, w < 1 ? 3 : w < 10 ? 2 : w < 100 ? 1 : 0);                 // pulsation lisible
  const fdec = v => nb(dix(v), v < 0 ? Math.round(-v) : 0);                          // graduation d'une décade

  /* ---------- fonctions de transfert factorisées ----------
     F = { K, al (classe), z (constantes de temps des zéros), p (des pôles), so ([ω₀, ξ] des pôles du 2ᵉ ordre) } */
  const FT = (K, al, z, p, so) => ({ K, al: al || 0, z: z || [], p: p || [], so: so || [] });
  const produit = (A, B) => FT(A.K * B.K, A.al + B.al, A.z.concat(B.z), A.p.concat(B.p), A.so.concat(B.so));
  // gain (rapport) et phase (degrés, continue) en ω
  function bode(F, w){
    let g = F.K / Math.pow(w, F.al), ph = -90 * F.al;
    F.z.forEach(t => { g *= Math.hypot(1, t * w); ph += DEG * Math.atan(t * w); });
    F.p.forEach(t => { g /= Math.hypot(1, t * w); ph -= DEG * Math.atan(t * w); });
    F.so.forEach(([w0, xi]) => { const u = w / w0; g /= Math.hypot(1 - u * u, 2 * xi * u); ph -= DEG * Math.atan2(2 * xi * u, 1 - u * u); });
    return [g, ph];
  }
  const dB = g => 20 * lg(g);
  // racine d'une fonction monotone de log ω entre deux bornes (dichotomie)
  function dicho(fn, a, b){ let fa = fn(a); for(let i = 0; i < 50; i++){ const m = (a + b) / 2, fm = fn(m); if((fm > 0) === (fa > 0)){ a = m; fa = fm; } else b = m; } return (a + b) / 2; }
  // marges : dernière coupure à 0 dB (ωc0), premier passage de la phase à −180° par valeurs supérieures (ωπ)
  function marges(F){
    const n = 1200, l0 = -3, l1 = 5; let lc = null, lpi = null, prev = null;
    for(let i = 0; i <= n; i++){
      const l = l0 + (l1 - l0) * i / n, [g, ph] = bode(F, dix(l));
      if(prev){
        if(prev[1] >= 1 && g < 1) lc = dicho(x => lg(bode(F, dix(x))[0]), prev[0], l);
        if(lpi === null && prev[2] > -180 && ph <= -180) lpi = dicho(x => bode(F, dix(x))[1] + 180, prev[0], l);
      }
      prev = [l, g, ph];
    }
    const wc = lc === null ? null : dix(lc), wpi = lpi === null ? null : dix(lpi);
    return { wc, wpi, Mphi: wc === null ? Infinity : 180 + bode(F, wc)[1], MG: wpi === null ? Infinity : -dB(bode(F, wpi)[0]) };
  }
  // ω où la phase de F vaut phi (phase décroissante), sur [10⁻³, 10⁵]
  function omegaPhase(F, phi){
    const f = l => bode(F, dix(l))[1] - phi;
    if(f(-3) < 0 || f(5) > 0) return null;
    return dix(dicho(f, -3, 5));
  }

  /* ---------- stabilité : critère de Routh sur 1 + FTBO (polynômes en p, coefficients croissants) ---------- */
  const pmul = (a, b) => { const r = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] += x * y; })); return r; };
  function polys(F){
    let N = [F.K], D = [1];
    for(let i = 0; i < F.al; i++) D = pmul(D, [0, 1]);
    F.z.forEach(t => { N = pmul(N, [1, t]); }); F.p.forEach(t => { D = pmul(D, [1, t]); });
    F.so.forEach(([w0, xi]) => { D = pmul(D, [1, 2 * xi / w0, 1 / (w0 * w0)]); });
    return [N, D];
  }
  function routh(c){
    let a = c.slice().reverse(); while(a.length > 1 && Math.abs(a[0]) < 1e-300) a.shift();
    const n = a.length - 1; if(n < 1) return true;
    const w0 = Math.abs(a[n] / a[0]) > 0 ? Math.pow(Math.abs(a[n] / a[0]), 1 / n) : 1;       // p = w0 q : coefficients équilibrés
    a = a.map((v, i) => v * Math.pow(w0, n - i)); const mx = Math.max(...a.map(Math.abs)); a = a.map(v => v / mx);
    let r1 = a.filter((_, i) => i % 2 === 0), r2 = a.filter((_, i) => i % 2 === 1);
    const col = [r1[0]];
    for(let k = 0; k < n; k++){
      const piv = r2.length ? r2[0] : 0;
      if(Math.abs(piv) < 1e-11) return false;                    // pivot nul : racine sur l'axe imaginaire (limite)
      col.push(piv);
      const r3 = []; for(let i = 0; i < r1.length - 1; i++) r3.push((piv * r1[i + 1] - r1[0] * (r2[i + 1] || 0)) / piv);
      r1 = r2; r2 = r3;
    }
    return col.every(v => (v > 0) === (col[0] > 0));
  }
  function stable(F){ const [N, D] = polys(F), c = []; for(let i = 0; i < Math.max(N.length, D.length); i++) c.push((N[i] || 0) + (D[i] || 0)); return routh(c); }

  /* ---------- réponse temporelle exacte (entrées constantes par morceaux) ----------
     x' = A x + B [e d] ; discrétisation exacte Φ = exp(A h), Γ = ∫ exp(A s) ds B par l'exponentielle de la
     matrice augmentée (mise à l'échelle et élévations au carré). */
  const ident = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));
  const mmul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
  function expm(M){
    const n = M.length; let nrm = 0; M.forEach(r => { nrm = Math.max(nrm, r.reduce((s, v) => s + Math.abs(v), 0)); });
    const s = Math.max(0, Math.ceil(Math.log2(nrm || 1)) + 1), f = Math.pow(2, -s), A = M.map(r => r.map(v => v * f));
    let E = ident(n), T = ident(n);
    for(let k = 1; k <= 14; k++){ T = mmul(T, A).map(r => r.map(v => v / k)); E = E.map((r, i) => r.map((v, j) => v + T[i][j])); }
    for(let i = 0; i < s; i++) E = mmul(E, E);
    return E;
  }
  // modèle d'état d'une boucle : f(x, e, d) → { dx, s, u } linéaire ; matrices par évaluation sur la base
  function lineariser(n, f){
    const z = new Array(n).fill(0), A = [], B = [], Cs = [], Cu = [];
    for(let j = 0; j < n; j++){ const x = z.slice(); x[j] = 1; const r = f(x, 0, 0); A.push(r.dx); Cs.push(r.s); Cu.push(r.u); }
    const re = f(z, 1, 0), rd = f(z, 0, 1);
    return { n, A: A[0] ? A[0].map((_, i) => A.map(col => col[i])) : [], B: z.map((_, i) => [re.dx[i], rd.dx[i]]), Cs, Cu, Du: re.u };
  }
  // simulation : consigne échelon unité en 0, perturbation d0 en tp ; nPas pas jusqu'à tf
  function simuler(M, tf, nPas, d0, tp){
    const n = M.n, h = tf / nPas, aug = Array.from({ length: n + 2 }, (_, i) => Array.from({ length: n + 2 }, (_, j) => i < n ? (j < n ? M.A[i][j] * h : M.B[i][j - n] * h) : 0));
    const E = n ? expm(aug) : null, Phi = n ? E.slice(0, n).map(r => r.slice(0, n)) : [], Gam = n ? E.slice(0, n).map(r => r.slice(n)) : [];
    let x = new Array(n).fill(0);
    const out = [];
    const sortie = (t, d) => { const s = M.Cs.reduce((a, c, i) => a + c * x[i], 0), u = M.Cu.reduce((a, c, i) => a + c * x[i], 0) + M.Du; out.push([t, s, u, d]); };
    sortie(0, 0);
    for(let k = 1; k <= nPas; k++){
      const d = tp !== null && (k - 1) * h >= tp - 1e-12 ? d0 : 0;
      x = Phi.map((r, i) => r.reduce((a, v, j) => a + v * x[j], 0) + Gam[i][0] + Gam[i][1] * d);
      if(x.some(v => !isFinite(v) || Math.abs(v) > 1e9)){ break; }
      sortie(k * h, tp !== null && k * h >= tp - 1e-12 ? d0 : 0);
    }
    return out;
  }
  // dépassement (%) et temps de réponse à 5 % d'une réponse (avant tp)
  function mesures(R, sInf, tp){
    let mx = -Infinity, t5 = 0, dedans = true;
    R.forEach(([t, s]) => { if(tp !== null && t >= tp) return; mx = Math.max(mx, s); if(Math.abs(s - sInf) > 0.05 * Math.abs(sInf)){ t5 = t; dedans = false; } else dedans = true; });
    const fin = R.filter(r => tp === null || r[0] < tp);
    const last = fin[fin.length - 1];
    if(last && Math.abs(last[1] - sInf) > 0.05 * Math.abs(sInf)) dedans = false;
    return { D: Math.max(0, (mx - sInf) / Math.abs(sInf) * 100), t5: dedans ? t5 : null };
  }

  // graduations « rondes » (pas de 1, 2, 2,5 ou 5 × 10ᵏ) couvrant [lo, hi] en au plus nMax intervalles
  function graduer(lo, hi, nMax){
    const brut = (hi - lo) / nMax, e = Math.pow(10, Math.floor(lg(brut))), m = brut / e;
    const pas = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e;
    const a = Math.floor(lo / pas + 1e-9) * pas, b = Math.ceil(hi / pas - 1e-9) * pas;
    return { a, b, n: Math.max(1, Math.round((b - a) / pas)), pas };
  }
  // nombre de décimales d'une graduation de pas donné (0,25 → 2 ; 0,5 → 1 ; 2,5 → 1)
  const decPas = pas => { const e = Math.floor(lg(pas) + 1e-9); return Math.max(0, -e) + (Math.abs(pas / Math.pow(10, e) - 2.5) < 1e-6 ? 1 : 0); };

  /* ---------- schémas SVG : cadre de graphe et courbe écrêtée ---------- */
  function cadreSVG(f, g, o){
    const { el, texte } = f, X = v => g.x + (v - o.xmin) / (o.xmax - o.xmin) * g.l, Y = v => g.y + g.h - (v - o.ymin) / (o.ymax - o.ymin) * g.h;
    (o.gx || []).forEach((v, i, t) => { el('line', { x1: X(v), y1: g.y, x2: X(v), y2: g.y + g.h, class: 'sk-grid' }); if(o.fx) texte(f.svg, X(v), g.y + g.h + 15, o.fx(v), { class: 'lab-muted', 'text-anchor': i > 0 && i === t.length - 1 ? 'end' : 'middle' }); });
    (o.gy || []).forEach(v => { el('line', { x1: g.x, y1: Y(v), x2: g.x + g.l, y2: Y(v), class: 'sk-grid' }); texte(f.svg, g.x - 5, Y(v) + 4, o.fy(v), { class: 'lab-muted', 'text-anchor': 'end' }); });
    el('rect', { x: g.x, y: g.y, width: g.l, height: g.h, class: 'sk-axis', fill: 'none' });
    if(o.ty) texte(f.svg, g.x + 4, g.y - 6, o.ty, { class: 'lab-muted' });
    if(o.tx) texte(f.svg, g.x + g.l, g.y + g.h + (o.fx ? 30 : 15), o.tx, { class: 'lab-muted', 'text-anchor': 'end' });
    const Yc = v => Y(Math.max(o.ymin, Math.min(o.ymax, v)));
    return { X, Y, Yc };
  }
  const courbe = (f, pts, cls, w, tiret) => f.el('polyline', Object.assign({ points: I.pts(pts), class: cls, fill: 'none', 'stroke-width': w || 2.2 }, tiret ? { 'stroke-dasharray': tiret } : {}));

  /* §1 — pôles dominants −2 ± 3j, troisième pôle en −p₃, gain statique 1 ; modèle réduit 13/(p² + 4p + 13) */
  function reponse3(p3, tf, n){
    // y'' + 4y' + 13y = 13 z ; z' = p₃ (1 − z) (p₃ = ∞ : z = 1) ; Runge-Kutta 4
    const h = tf / n, R = [[0, 0]]; let y = 0, v = 0, z = isFinite(p3) ? 0 : 1;
    const der = (y, v, z) => [v, 13 * z - 4 * v - 13 * y, isFinite(p3) ? p3 * (1 - z) : 0];
    for(let k = 1; k <= n; k++){
      const k1 = der(y, v, z), k2 = der(y + h / 2 * k1[0], v + h / 2 * k1[1], z + h / 2 * k1[2]), k3 = der(y + h / 2 * k2[0], v + h / 2 * k2[1], z + h / 2 * k2[2]), k4 = der(y + h * k3[0], v + h * k3[1], z + h * k3[2]);
      y += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); v += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); z += h / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
      R.push([k * h, y]);
    }
    return R;
  }
  I.figure('corr-dominants', {
    titre: 'Pôles dominants : un troisième pôle trop proche ralentit la réponse et réduit le dépassement',
    vue: [560, 300], vueEtroite: [360, 340],
    reglages: [{ id: 'p3', lib: 'Troisième pôle en −p₃ (s⁻¹)', min: 2, max: 40, pas: 0.5, val: 15, fmt: v => moins('−' + nb(v, 1)) }],
    dessiner(f){
      const { P, texte } = f, N = f.etroit, tf = 3.5, n = 1400;
      const Rr = reponse3(Infinity, tf, n), Rc = reponse3(P.p3, tf, n), mr = mesures(Rr, 1, null), mc = mesures(Rc, 1, null);
      const g = N ? { x: 40, y: 92, l: f.W - 56, h: f.H - 140 } : { x: 46, y: 64, l: f.W - 62, h: f.H - 110 };
      const G = cadreSVG(f, g, { xmin: 0, xmax: tf, ymin: 0, ymax: 1.3, gx: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], fx: v => nb(v, 1), gy: [0, 0.5, 1], fy: v => nb(v, 1), ty: 's(t)', tx: 't (s)' });
      f.el('rect', { x: g.x, y: G.Y(1.05), width: g.l, height: G.Y(0.95) - G.Y(1.05), class: 'fl-green-soft' });
      courbe(f, Rr.map(([t, y]) => [G.X(t), G.Yc(y)]), 'sk-dash', 1.6);
      courbe(f, Rc.map(([t, y]) => [G.X(t), G.Yc(y)]), 'sk-chap', 2.6);
      if(mc.t5 !== null) f.el('line', { x1: G.X(mc.t5), y1: g.y + g.h, x2: G.X(mc.t5), y2: G.Y(1), class: 'sk-chap', 'stroke-width': 1, 'stroke-dasharray': '3 3' });
      const r = P.p3 / 2, ok = r >= 5;
      texte(f.svg, 12, 22, (ok ? 'p₃/2 = ' + nb(r, 1) + ' ≥ 5 : pôle négligeable, le modèle réduit suffit' : 'p₃/2 = ' + nb(r, 1) + ' < 5 : la réduction au 2ᵉ ordre n\'est plus légitime'), { class: 'lab-b' + (ok ? ' lab-green' : ' lab-accent2') });
      const l2 = 'réduit (tirets) : D = ' + nb(mr.D, 1) + ' %, t5% = ' + nb(mr.t5, 2) + ' s', l3 = 'complet : D = ' + nb(mc.D, 1) + ' %, t5% = ' + (mc.t5 === null ? '—' : nb(mc.t5, 2) + ' s');
      if(N){ texte(f.svg, 12, 42, l2, { class: 'lab-muted' }); texte(f.svg, 12, 60, l3, { class: 'lab-chap' }); }
      else texte(f.svg, 12, 40, l2 + ' ; ' + l3, { class: 'lab-muted' });
      texte(f.svg, g.x + g.l - 6, G.Y(1.05) - 6, 'bande ± 5 %', { class: 'lab-green', 'text-anchor': 'end' });
      return { D: mc.D, t5: mc.t5 };
    }
  });

  /* §3 — correcteur P sur H = 5/(p(1 + 0,1p)) : le gain se translate, la phase reste ; ωc0 et Mφ */
  const H3 = FT(5, 1, [], [0.1]);
  function bodeSVG(f, F, Fref, gG, gP, o){
    const lmin = o.lmin, lmax = o.lmax, n = 220, gx = []; for(let v = lmin; v <= lmax + 1e-9; v++) gx.push(v);
    const GG = cadreSVG(f, gG, { xmin: lmin, xmax: lmax, ymin: o.gmin, ymax: o.gmax, gx, gy: o.gy, fy: v => moins(nb(v, 0)), ty: 'gain (dB)' });
    const GP = cadreSVG(f, gP, { xmin: lmin, xmax: lmax, ymin: o.pmin, ymax: o.pmax, gx, fx: fdec, gy: o.py, fy: v => moins(nb(v, 0)), ty: 'phase (°)', tx: o.tx || 'ω (rad/s)' });
    const pts = F2 => { const a = [], b = []; for(let i = 0; i <= n; i++){ const l = lmin + (lmax - lmin) * i / n, [g, ph] = bode(F2, dix(l)); a.push([GG.X(l), GG.Yc(dB(g))]); b.push([GP.X(l), GP.Yc(ph)]); } return [a, b]; };
    if(Fref){ const [a, b] = pts(Fref); courbe(f, a, 'sk-dash', 1.4); courbe(f, b, 'sk-dash', 1.4); }
    const [a, b] = pts(F); courbe(f, a, 'sk-chap', 2.6); courbe(f, b, 'sk-chap', 2.6);
    return { GG, GP };
  }
  I.figure('corr-p', {
    titre: 'Correcteur proportionnel : multiplier par Kp translate le gain sans toucher à la phase',
    vue: [560, 330], vueEtroite: [360, 420],
    reglages: [{ id: 'lk', lib: 'Gain du correcteur Kp (échelle logarithmique)', min: -0.5, max: 1.5, pas: 0.01, val: 0.45, fmt: v => nb(dix(v), 2) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Kp = dix(P.lk), F = produit(FT(Kp), H3), m = marges(F);
      const x = N ? 44 : 50, l = f.W - x - 16, y0 = N ? 96 : 70, hg = N ? 140 : 110, hp = N ? 110 : 84;
      const { GG, GP } = bodeSVG(f, F, H3, { x, y: y0, l, h: hg }, { x, y: y0 + hg + 30, l, h: hp }, { lmin: -1, lmax: 3, gmin: -60, gmax: 60, gy: [-60, -40, -20, 0, 20, 40, 60].filter(v => !N || v % 40 === 0 || v === -20 || v === 20), pmin: -180, pmax: -90, py: [-180, -135, -90] });
      el('line', { x1: x, y1: GG.Y(0), x2: x + l, y2: GG.Y(0), class: 'sk-ink', 'stroke-width': 1 });
      if(m.wc){
        const lc = lg(m.wc), ph = bode(F, m.wc)[1];
        el('line', { x1: GG.X(lc), y1: GG.Y(0), x2: GP.X(lc), y2: GP.Y(-180), class: 'sk-green', 'stroke-width': 1, 'stroke-dasharray': '3 3' });
        el('circle', { cx: GG.X(lc), cy: GG.Y(0), r: 4, class: 'fl-green' });
        el('line', { x1: GP.X(lc), y1: GP.Y(-180), x2: GP.X(lc), y2: GP.Y(ph) + 2, class: 'sk-green', 'stroke-width': 2, 'marker-end': 'url(#sk-arrow-green)' });
        texte(f.svg, GP.X(lc) + (lc > 2 ? -6 : 6), (GP.Y(-180) + GP.Y(ph)) / 2 + 4, 'Mφ', { class: 'lab-b lab-green', 'text-anchor': lc > 2 ? 'end' : 'start' });
      }
      texte(f.svg, x + l - 4, GG.Y(dB(bode(H3, 0.15)[0])) + (P.lk > 0 ? 16 : -8), 'H seul', { class: 'lab-muted', 'text-anchor': 'end' });
      const k20 = 20 * P.lk;
      texte(f.svg, 12, 22, 'Kp = ' + nb(Kp, 2) + ' : ωc0 = ' + fw(m.wc) + ' rad/s, Mφ = ' + nb(m.Mphi, 1) + '°', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'gain translaté de ' + moins(nb(k20, 1)) + ' dB ; MG infinie' : 'gain translaté de 20 log Kp = ' + moins(nb(k20, 1)) + ' dB ; la phase ne descend jamais à −180° : MG infinie', { class: 'lab-muted' });
      if(N) texte(f.svg, 12, 58, Math.abs(m.Mphi - 45) < 1 ? 'Mφ = 45° : réglage de l\'application' : m.Mphi > 45 ? 'plus de marge, mais plus lent' : 'plus rapide, mais moins amorti', { class: 'lab-muted' });
      return { Mphi: m.Mphi, wc: m.wc };
    }
  });

  /* §4 — correcteur PI normalisé : |C|/Kp et φ en fonction de Ti ω ; retard apporté à la coupure */
  I.figure('corr-pi', {
    titre: 'Correcteur PI : le retard de phase à la coupure ne dépend que de Ti ωc',
    vue: [560, 330], vueEtroite: [360, 420],
    reglages: [{ id: 'lt', lib: 'Position de la coupure : Ti ωc (échelle logarithmique)', min: -0.3, max: 1.5, pas: 0.01, val: 1, fmt: v => nb(dix(v), 1) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, F = FT(1, 1, [1]), x = N ? 44 : 50, l = f.W - x - 16, y0 = N ? 96 : 70, hg = N ? 140 : 110, hp = N ? 110 : 84;
      const { GG, GP } = bodeSVG(f, F, null, { x, y: y0, l, h: hg }, { x, y: y0 + hg + 30, l, h: hp }, { lmin: -2, lmax: 2, gmin: 0, gmax: 40, gy: [0, 10, 20, 30, 40], pmin: -90, pmax: 0, py: [-90, -45, 0], tx: 'Ti ω' });
      // asymptotes
      courbe(f, [[GG.X(-2), GG.Y(40)], [GG.X(0), GG.Y(0)], [GG.X(2), GG.Y(0)]], 'sk-dash', 1.2);
      courbe(f, [[GP.X(-2), GP.Y(-90)], [GP.X(0), GP.Y(-90)], [GP.X(0), GP.Y(0)], [GP.X(2), GP.Y(0)]], 'sk-dash', 1.2);
      const t = dix(P.lt), [g, ph] = bode(F, t);
      el('line', { x1: GG.X(P.lt), y1: y0, x2: GP.X(P.lt), y2: y0 + hg + 30 + hp, class: 'sk-accent', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' });
      el('circle', { cx: GP.X(P.lt), cy: GP.Y(ph), r: 4.5, class: 'fl-accent' });
      el('circle', { cx: GG.X(P.lt), cy: GG.Yc(dB(g)), r: 4.5, class: 'fl-accent' });
      const droite = P.lt > 1.1;
      texte(f.svg, GP.X(P.lt) + (droite ? -8 : 8), GP.Y(ph) + 18, 'ωc : ' + moins(nb(ph, 1)) + '°', { class: 'lab-b lab-accent', 'text-anchor': droite ? 'end' : 'start' });
      el('line', { x1: GG.X(0), y1: y0, x2: GP.X(0), y2: y0 + hg + 30 + hp, class: 'sk-axis', 'stroke-dasharray': '2 3' });
      texte(f.svg, GG.X(0) + 4, y0 + 14, 'cassure 1/Ti', { class: 'lab-muted' });
      const perte = -ph, etat = perte <= 6 ? 'retard négligeable : Ti = ' + nb(t, 1) + '/ωc convient' : perte <= 11.5 ? 'retard modéré : règle 1/Ti entre ωc/10 et ωc/5' : perte < 30 ? 'cassure trop proche de la coupure : la marge fond' : 'le PI agit encore en intégrateur à la coupure';
      texte(f.svg, 12, 22, 'Ti ωc = ' + nb(t, 1) + ' : retard ' + nb(perte, 1) + '° et gain + ' + nb(dB(g), 2) + ' dB à la coupure', { class: 'lab-b' });
      texte(f.svg, 12, 40, etat, { class: perte <= 11.5 ? 'lab-green' : 'lab-accent2' });
      if(N) texte(f.svg, 12, 58, 'tirets : diagramme asymptotique', { class: 'lab-muted' });
      return { perte };
    }
  });

  /* §5 — avance de phase normalisée : |C|/Kp et φ en fonction de ω/ωm ; φm, cassures, gain haute fréquence */
  I.figure('corr-avance', {
    titre: 'Avance de phase : une bosse de phase φm centrée sur ωm, payée par un gain haute fréquence multiplié par a',
    vue: [560, 330], vueEtroite: [360, 420],
    reglages: [{ id: 'a', lib: 'Rapport a des cassures', min: 1.5, max: 20, pas: 0.1, val: 10, fmt: v => nb(v, 1) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, a = P.a, F = FT(1, 0, [Math.sqrt(a)], [1 / Math.sqrt(a)]), x = N ? 44 : 50, l = f.W - x - 16, y0 = N ? 96 : 70, hg = N ? 140 : 110, hp = N ? 110 : 84;
      const { GG, GP } = bodeSVG(f, F, null, { x, y: y0, l, h: hg }, { x, y: y0 + hg + 30, l, h: hp }, { lmin: -2, lmax: 2, gmin: 0, gmax: 30, gy: [0, 10, 20, 30], pmin: 0, pmax: 90, py: [0, 45, 90], tx: 'ω/ωm' });
      const h = lg(a) / 2, phm = DEG * Math.asin((a - 1) / (a + 1));
      courbe(f, [[GG.X(-2), GG.Y(0)], [GG.X(-h), GG.Y(0)], [GG.X(h), GG.Y(20 * lg(a))], [GG.X(2), GG.Y(20 * lg(a))]], 'sk-dash', 1.2);
      [-h, h].forEach(v => el('line', { x1: GG.X(v), y1: y0, x2: GP.X(v), y2: y0 + hg + 30 + hp, class: 'sk-axis', 'stroke-dasharray': '2 3' }));
      el('line', { x1: GG.X(0), y1: y0, x2: GP.X(0), y2: y0 + hg + 30 + hp, class: 'sk-accent', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' });
      el('line', { x1: GP.X(0), y1: GP.Y(0), x2: GP.X(0), y2: GP.Y(phm) + 2, class: 'sk-accent', 'stroke-width': 2, 'marker-end': 'url(#sk-arrow-accent)' });
      texte(f.svg, GP.X(0) + 8, GP.Y(phm / 2) + 4, 'φm = ' + nb(phm, 1) + '°', { class: 'lab-b lab-accent' });
      el('circle', { cx: GG.X(0), cy: GG.Y(10 * lg(a)), r: 4.5, class: 'fl-accent' });
      texte(f.svg, GG.X(0) + 8, GG.Y(10 * lg(a)) + 16, '10 log a', { class: 'lab-accent' });
      if(!N){ texte(f.svg, GG.X(-h) - 4, y0 + 14, '1/(aT)', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, GG.X(h) + 4, y0 + 14, '1/T', { class: 'lab-muted' }); }
      texte(f.svg, 12, 22, 'a = ' + nb(a, 1) + ' : φm = ' + nb(phm, 1) + '° (sin φm = (a − 1)/(a + 1) = ' + nb((a - 1) / (a + 1), 3) + ')', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'gain HF × a : + ' + nb(20 * lg(a), 1) + ' dB' + (a > 14 ? ' : trop' : '') : 'coût : gain haute fréquence × a (+ ' + nb(20 * lg(a), 1) + ' dB), commande initiale a Kp ε₀' + (a > 14 ? ' ; au-delà de a ≈ 14, deux cellules' : ''), { class: a > 14 ? 'lab-accent2' : 'lab-muted' });
      if(N) texte(f.svg, 12, 58, 'cassures en ωm/√a et ωm √a', { class: 'lab-muted' });
      return { phm };
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('corr-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'bode';
    const P = {};
    // processus : gain K, constantes de temps des pôles, classe
    const PROC = {
      moteur: { F: FT(5, 1, [], [0.1]), nom: '5/(p(1 + 0,1p))' },
      ordre2: { F: FT(2, 0, [], [0.5, 0.05]), nom: '2/((1 + 0,5p)(1 + 0,05p))' },
      axe: { F: FT(8, 1, [], [0.1, 0.02]), nom: '8/(p(1 + 0,1p)(1 + 0,02p))' }
    };
    const D_PERT = -0.3;
    const TOUS = ['proc', 'cor', 'kp', 'ti', 'a', 'wm', 'pert', 'mphi', 'wc'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      const Kp = dix(P.kp), Ti = dix(P.ti), wm = dix(P.wm);
      $('kp-val').textContent = nb(Kp, Kp < 1 ? 3 : 2); $('ti-val').textContent = nb(Ti, Ti < 0.1 ? 3 : 2) + ' s (1/Ti = ' + fw(1 / Ti) + ' rad/s)';
      $('a-val').textContent = nb(P.a, 1) + ' (φm = ' + nb(DEG * Math.asin((P.a - 1) / (P.a + 1)), 1) + '°)'; $('wm-val').textContent = fw(wm) + ' rad/s';
      $('pert-val').textContent = P.pert ? 'oui' : 'non'; $('mphi-val').textContent = nb(P.mphi, 0) + '°'; $('wc-val').textContent = fw(dix(P.wc)) + ' rad/s';
    }
    const aPI = () => P.cor === 'pi' || P.cor === 'piav', aAv = () => P.cor === 'av' || P.cor === 'piav';
    function visibles(){
      const v = { proc: true, cor: true, kp: mode !== 'reglage', ti: mode !== 'reglage' && aPI(), a: mode !== 'reglage' && aAv(), wm: mode !== 'reglage' && aAv(), pert: mode === 'temps', mphi: mode === 'reglage', wc: mode === 'reglage' && aAv() };
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = v[c] ? '' : 'none'; });
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
    function legende(ctx, C, x, y, items){ items.forEach(([lib, c, tiret], i) => { ctx.font = '12px ' + POL; const tw = ctx.measureText(lib).width, yy = y + 18 * i; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, yy - 8, tw + 34, 16); ctx.globalAlpha = 1; ligne(ctx, [[x, yy], [x + 22, yy]], c, 2, tiret ? [5, 3] : null); txt(ctx, lib, x + 28, yy, C.ink, 'left', 12); }); }

    // correcteur courant (forme factorisée) à partir des réglages
    function correcteur(){
      const Kp = dix(P.kp), Ti = dix(P.ti), a = P.a, T = 1 / (dix(P.wm) * Math.sqrt(a));
      let F = FT(Kp);
      if(aPI()) F = produit(F, FT(1 / Ti, 1, [Ti]));
      if(aAv()) F = produit(F, FT(1, 0, [a * T], [T]));
      return { F, Kp, Ti, a, T };
    }
    // boucle fermée en modèle d'état : processus en chaîne (gain, 1ᵉʳ ordres, intégrateurs), correcteur PI puis avance
    function modele(Hp, c){
      const pi = aPI(), av = aAv(), np = Hp.p.length + Hp.al, n = np + (pi ? 1 : 0) + (av ? 1 : 0);
      return lineariser(n, (x, e, d) => {
        const dx = new Array(n).fill(0);
        const s = np ? x[np - 1] : 0, eps = e - s;
        let k = np, w = eps;
        if(pi){ dx[k] = eps; w = eps + x[k] / c.Ti; k++; }
        let out = w;
        if(av){ dx[k] = (w - x[k]) / c.T; out = c.a * w + (1 - c.a) * x[k]; k++; }
        const u = c.Kp * out;
        let ent = Hp.K * (u + d), j = 0;
        Hp.p.forEach(t => { dx[j] = (ent - x[j]) / t; ent = x[j]; j++; });
        for(let i = 0; i < Hp.al; i++){ dx[j] = ent; ent = x[j]; j++; }
        return { dx, s, u };
      });
    }
    // analyse complète : marges, stabilité, réponse indicielle (et perturbation)
    function analyser(Hp, c, avecPert){
      const F = produit(c.F, Hp), m = marges(F), st = stable(F), sInf = F.al >= 1 ? 1 : F.K / (1 + F.K), M = modele(Hp, c);
      const tauMax = Math.max(...Hp.p, aPI() ? c.Ti : 0, 0.01);
      let tf = m.wc ? 30 / m.wc : 20 * tauMax, R = simuler(M, tf, 3000, 0, null), me = mesures(R, sInf, null);
      if(st && me.t5 === null){ tf *= 4; R = simuler(M, tf, 3000, 0, null); me = mesures(R, sInf, null); }
      const tv = st ? Math.min(tf, Math.max(1.6 * (me.t5 || tf), m.wc ? 8 / m.wc : 0)) : (m.wc ? 12 / m.wc : 5);
      // fenêtre affichée : durée « ronde » (graduations), perturbation à mi-fenêtre
      const gt = graduer(0, avecPert ? 2 * tv : tv, 4), tp = avecPert ? gt.b / 2 : null;
      R = simuler(M, gt.b, 2400, D_PERT, tp);
      me = mesures(R, sInf, tp);
      return { F, m, st, sInf, R, me, tv, tp, gt };
    }

    function dessinerBode(T, A, Hp, c, g1, g2, compact){
      const { ctx, C } = T, lmin = -1, lmax = 3, n = 300;
      const pts = F => { const a = []; for(let i = 0; i <= n; i++){ const l = lmin + (lmax - lmin) * i / n, [g, ph] = bode(F, dix(l)); a.push([l, dB(g), ph]); } return a; };
      const sF = pts(A.F), sH = pts(Hp), sC = pts(c.F);
      const gg = graduer(Math.max(-100, Math.min(-40, Math.min(...sF.map(q => q[1])))), Math.min(100, Math.max(40, ...sF.map(q => q[1]), ...sH.map(q => q[1]))), g1.h < 150 ? 4 : 7), gmin = gg.a, gmax = gg.b;
      let phMin = Math.max(-360, Math.min(-180, Math.floor(Math.min(...sF.map(q => q[2])) / 45) * 45)), phMax = Math.min(90, Math.max(0, Math.ceil(Math.max(...sF.map(q => q[2]), ...sC.map(q => q[2])) / 45) * 45));
      const pph = (phMax - phMin) / 45 > (g2.h < 150 ? 4 : 6) ? 90 : 45; phMin = Math.floor(phMin / pph) * pph; phMax = Math.ceil(phMax / pph) * pph;
      const G1 = I.graphe(T, g1, { xmin: lmin, xmax: lmax, ymin: gmin, ymax: gmax, nx: 4, ny: gg.n, fmtX: null, fmtY: v => moins(nb(v, 0)), titreY: 'gain (dB)' });
      const G2 = I.graphe(T, g2, { xmin: lmin, xmax: lmax, ymin: phMin, ymax: phMax, nx: 4, ny: Math.round((phMax - phMin) / pph), fmtX: fdec, fmtY: v => moins(nb(v, 0)), titreY: 'phase (°)', titreX: 'ω (rad/s)' });
      const clip = (G, g) => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip(); };
      clip(G1, g1);
      ligne(ctx, [[g1.x, G1.Y(0)], [g1.x + g1.l, G1.Y(0)]], C.ink, 1.2);
      ligne(ctx, sH.map(q => [G1.X(q[0]), G1.Y(q[1])]), C.muted, 1.4, [5, 4]);
      if(c.F.al || c.F.z.length) ligne(ctx, sC.map(q => [G1.X(q[0]), G1.Y(q[1])]), C.accent, 1.4);
      ligne(ctx, sF.map(q => [G1.X(q[0]), G1.Y(q[1])]), T.chap, 2.6);
      ctx.restore(); clip(G2, g2);
      ligne(ctx, [[g2.x, G2.Y(-180)], [g2.x + g2.l, G2.Y(-180)]], C.ink, 1.2);
      ligne(ctx, sH.map(q => [G2.X(q[0]), G2.Y(q[2])]), C.muted, 1.4, [5, 4]);
      if(c.F.al || c.F.z.length) ligne(ctx, sC.map(q => [G2.X(q[0]), G2.Y(q[2])]), C.accent, 1.4);
      ligne(ctx, sF.map(q => [G2.X(q[0]), G2.Y(q[2])]), T.chap, 2.6);
      ctx.restore();
      const m = A.m;
      if(m.wc && lg(m.wc) > lmin && lg(m.wc) < lmax){
        const X = G1.X(lg(m.wc)), ph = bode(A.F, m.wc)[1], cm = m.Mphi > 0 ? C.green : C.accent2;
        ligne(ctx, [[X, G1.Y(0)], [X, g2.y + g2.h]], cm, 1, [3, 3]);
        ctx.fillStyle = cm; ctx.beginPath(); ctx.arc(X, G1.Y(0), 4.5, 0, TAU); ctx.fill();
        const y1 = G2.Y(-180), y2 = G2.Y(Math.max(phMin, Math.min(phMax, ph)));
        if(Math.abs(y2 - y1) > 8) I.fleche(ctx, X, y1, X, y2, cm, 2, 8);
        const dr = lg(m.wc) > 2.2;
        txt(ctx, 'Mφ = ' + moins(nb(m.Mphi, 1)) + '°', X + (dr ? -8 : 8), (y1 + y2) / 2, cm, dr ? 'right' : 'left', 13, true);
        txt(ctx, 'ωc0', X + (dr ? -6 : 6), G1.Y(0) - 12, cm, dr ? 'right' : 'left', 12, true);
      }
      if(m.wpi && lg(m.wpi) > lmin && lg(m.wpi) < lmax){
        const X = G1.X(lg(m.wpi)), gpi = dB(bode(A.F, m.wpi)[0]), cm = m.MG > 0 ? C.green : C.accent2;
        ligne(ctx, [[X, g1.y], [X, G2.Y(-180)]], C.muted, 1, [2, 3]);
        const y1 = G1.Y(0), y2 = G1.Y(Math.max(gmin, Math.min(gmax, gpi)));
        if(Math.abs(y2 - y1) > 8) I.fleche(ctx, X, y1, X, y2, cm, 2, 8);
        txt(ctx, 'MG = ' + moins(nb(m.MG, 1)) + ' dB', X + 8, (y1 + y2) / 2, cm, 'left', 13, true);
        ctx.fillStyle = C.muted; ctx.beginPath(); ctx.arc(X, G2.Y(-180), 4, 0, TAU); ctx.fill();
      }
      const items = [['H seul', C.muted, true], ['FTBO corrigée C·H', T.chap]];
      if(c.F.al || c.F.z.length) items.splice(1, 0, ['correcteur C', C.accent]);
      legende(ctx, C, g1.x + 12, g1.y + g1.h - 18 * items.length + 4, items);      // en bas à gauche : la FTBO y est haute
    }
    function dessinerTemps(T, A, g1, g2, avecU){
      const { ctx, C } = T, R = A.R, gt = A.gt, tmax = gt.b, nx = g1.l < 360 && gt.n === 4 ? 2 : gt.n;
      const sv = R.map(q => q[1]), gs = graduer(Math.max(-1, Math.min(0, ...sv)), Math.min(3, Math.max(1.2, ...sv) * 1.04), g1.h < 150 ? 3 : 5), smax = gs.b, smin = gs.a;
      const ft = v => gt.pas < 0.01 ? nb(1000 * v, 0) + ' ms' : nb(v, decPas(gt.pas)) + ' s';
      const G1 = I.graphe(T, g1, { xmin: 0, xmax: tmax, ymin: smin, ymax: smax, nx, ny: gs.n, fmtX: avecU ? null : ft, fmtY: v => moins(nb(v, decPas(gs.pas))), titreY: 'sortie s(t) pour une consigne unité', titreX: avecU ? '' : 't' });
      ctx.save(); ctx.beginPath(); ctx.rect(g1.x, g1.y, g1.l, g1.h); ctx.clip();
      ctx.fillStyle = C.green; ctx.globalAlpha = 0.12; ctx.fillRect(g1.x, G1.Y(A.sInf * 1.05), g1.l, G1.Y(A.sInf * 0.95) - G1.Y(A.sInf * 1.05)); ctx.globalAlpha = 1;
      ligne(ctx, [[g1.x, G1.Y(1)], [g1.x + g1.l, G1.Y(1)]], C.ink, 1, [4, 4]);
      ligne(ctx, R.map(q => [G1.X(q[0]), G1.Y(q[1])]), T.chap, 2.6);
      if(A.tp !== null) ligne(ctx, [[G1.X(A.tp), g1.y], [G1.X(A.tp), g1.y + g1.h]], C.amber, 1.2, [5, 4]);
      if(A.st && A.me.t5 !== null) ligne(ctx, [[G1.X(A.me.t5), g1.y + g1.h], [G1.X(A.me.t5), G1.Y(A.sInf)]], T.chap, 1, [3, 3]);
      ctx.restore();
      if(A.tp !== null) txt(ctx, 'perturbation', G1.X(A.tp) + 6, g1.y + 14, C.amber, 'left', 12, true);
      if(A.st && A.me.t5 !== null && A.me.t5 < tmax * 0.9) txt(ctx, 't5%', G1.X(A.me.t5) + 5, g1.y + g1.h - 12, T.chap, 'left', 12, true);
      if(!avecU) return;
      const uv = R.map(q => q[2]), gu = graduer(Math.min(0, ...uv), Math.max(0.5, ...uv), 3);
      const G2 = I.graphe(T, g2, { xmin: 0, xmax: tmax, ymin: gu.a, ymax: gu.b, nx, ny: gu.n, fmtX: ft, fmtY: v => moins(nb(v, decPas(gu.pas))), titreY: 'commande u(t)', titreX: 't' });
      ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y, g2.l, g2.h); ctx.clip();
      ligne(ctx, [[g2.x, G2.Y(0)], [g2.x + g2.l, G2.Y(0)]], C.muted, 1);
      ligne(ctx, R.map(q => [G2.X(q[0]), G2.Y(q[2])]), C.accent, 2);
      ctx.restore();
    }

    // réglage guidé (démarches du cours) : renvoie les étapes et écrit les valeurs dans les curseurs
    const DPHI_PI = DEG * Math.atan(0.1);
    function regler(Hp){
      const Mphi = P.mphi, etapes = []; let warn = '';
      const fixe = (id, v) => { const e = $(id), mn = +e.min, mx = +e.max; if(v < mn - 1e-9 || v > mx + 1e-9) warn = warn || 'valeur hors des curseurs, ramenée à la borne'; e.value = Math.max(mn, Math.min(mx, v)); };
      if(P.cor === 'p'){
        const w = omegaPhase(Hp, -180 + Mphi); if(!w) return { etapes: [['Pulsation ωφ', 'introuvable']], warn: 'phase de H jamais égale à −180° + Mφ' };
        const Kp = 1 / bode(Hp, w)[0]; fixe('kp', lg(Kp));
        etapes.push(['1. ωφ : phase de H = −180° + Mφ', fw(w) + ' rad/s'], ['2. Kp = 1/|H(jωφ)|', nb(Kp, 3) + ' (' + moins(nb(20 * lg(Kp), 1)) + ' dB)']);
      }
      if(P.cor === 'pi'){
        const w = omegaPhase(Hp, -180 + Mphi + DPHI_PI); if(!w) return { etapes: [['Pulsation ωc', 'introuvable']], warn: 'phase de H jamais égale à −180° + Mφ + 5,7°' };
        const Ti = 10 / w, Kp = 1 / (bode(Hp, w)[0] * Math.sqrt(1 + 0.01)); fixe('ti', lg(Ti)); fixe('kp', lg(Kp));
        etapes.push(['1. ωc : phase de H = −180° + Mφ + 5,7°', fw(w) + ' rad/s'], ['2. Ti = 10/ωc (PI : −5,7° en ωc)', nb(Ti, 3) + ' s'], ['3. Kp = 1/(|H(jωc)| √(1 + 1/100))', nb(Kp, 3)]);
      }
      if(aAv()){
        const w = dix(P.wc), pi = P.cor === 'piav', phH = bode(Hp, w)[1];
        let phm = Mphi - 180 - phH + (pi ? DPHI_PI : 0);
        if(phm <= 0){ warn = 'la phase de H suffit déjà en ωc : aucune avance nécessaire (prendre un correcteur P ou PI)'; phm = 1; }
        if(phm >= 80){ warn = 'avance de plus de 80° impossible avec une cellule : viser une coupure plus basse'; phm = 80; }
        const s = Math.sin(phm / DEG), a = (1 + s) / (1 - s), T = 1 / (w * Math.sqrt(a)), Kp = 1 / (Math.sqrt(a) * bode(Hp, w)[0] * (pi ? Math.sqrt(1.01) : 1));
        if(a > 14 && !warn) warn = 'avance φm > 60° : gain haute fréquence a Kp prohibitif, deux cellules seraient préférables';
        fixe('a', a); fixe('wm', lg(w)); fixe('kp', lg(Kp)); if(pi) fixe('ti', lg(10 / w));
        if(pi) etapes.push(['1. Ti = 10/ωc ; phase de H en ωc', nb(10 / w, 3) + ' s ; ' + moins(nb(phH, 1)) + '°'], ['2. φm = Mφ − 180° − arg H + 5,7°', nb(phm, 1) + '° → a = ' + nb(a, 2)], ['3. ωm = ωc : T = 1/(ωc √a)', nb(1000 * T, 1) + ' ms'], ['4. Kp = 1/(√a |H(jωc)| √1,01)', nb(Kp, 3)]);
        else etapes.push(['1. Phase de H en ωc', moins(nb(phH, 1)) + '°'], ['2. φm = Mφ − 180° − arg H', nb(phm, 1) + '° → a = ' + nb(a, 2)], ['3. ωm = ωc : T = 1/(ωc √a)', nb(1000 * T, 1) + ' ms'], ['4. Kp = 1/(√a |H(jωc)|)', nb(Kp, 3)]);
      }
      return { etapes, warn };
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 62;
      const Hp = PROC[P.proc].F;
      let reg = null;
      if(mode === 'reglage'){ reg = regler(Hp); lire(); }
      const c = correcteur(), A = analyser(Hp, c, mode === 'temps' && P.pert), m = A.m;
      const ok = A.st && m.Mphi >= 44.5 && m.MG >= 6;
      const etat = !A.st ? 'Boucle fermée instable (critère de Routh) : la sortie diverge' : ok ? 'Stable, marges correctes (Mφ ≥ 45°, MG ≥ 6 dB)' : 'Stable, mais marges insuffisantes (Mφ ≥ 45° et MG ≥ 6 dB visés)';
      const fMG = m.MG === Infinity ? 'infinie' : moins(nb(m.MG, 1)) + ' dB', fMp = m.Mphi === Infinity ? 'pas de coupure' : moins(nb(m.Mphi, 1)) + '°';
      const eps = !A.st ? '— (instable)' : A.F.al >= 1 ? '0' : nb(100 * (1 - A.sInf), 1) + ' %';
      const fD = A.st ? (A.me.D < 0.05 ? 'aucun' : nb(A.me.D, 1) + ' %') : '—', ft5 = A.st ? (A.me.t5 === null ? '> ' + nb(A.tv, 2) + ' s' : nb(A.me.t5, A.me.t5 < 1 ? 3 : 2) + ' s') : '—';
      const u0 = c.Kp * (aAv() ? c.a : 1);

      if(mode === 'bode'){
        const g1 = { x: gx, y: 30, l: W - gx - 18, h: (H - 100) * 0.5 }, g2 = { x: gx, y: g1.y + g1.h + 30, l: W - gx - 18, h: (H - 100) * 0.5 };
        dessinerBode(T, A, Hp, c, g1, g2, compact);
        badge(etat, ok ? '' : 'critique');
        info([['Pulsation de coupure ωc0', m.wc ? fw(m.wc) + ' rad/s' : 'aucune (gain < 1)'], ['Marge de phase Mφ', fMp], ['Marge de gain MG', fMG + (m.wpi ? ' (ωπ = ' + fw(m.wpi) + ' rad/s)' : ' (phase > −180°)')], ['FTBO : classe et gain', 'classe ' + A.F.al + ', gain ' + nb(A.F.K, A.F.K < 10 ? 2 : 1) + (A.F.al ? ' s⁻' + (A.F.al > 1 ? '²' : '¹') : '')], ['Écart statique (échelon)', eps]]);
      }
      if(mode === 'temps'){
        const g1 = { x: gx, y: 30, l: W - gx - 18, h: (H - 110) * 0.62 }, g2 = { x: gx, y: g1.y + g1.h + 34, l: W - gx - 18, h: (H - 110) * 0.38 };
        dessinerTemps(T, A, g1, g2, true);
        const last = A.R[A.R.length - 1];
        badge(!A.st ? etat : P.pert ? (aPI() ? 'PI : l\'intégrateur annule aussi l\'effet de la perturbation (en régime permanent)' : 'Sans intégrateur en amont de la perturbation : un écart permanent subsiste') : etat, ok ? '' : 'critique');
        info([['Dépassement D%', fD], ['Temps de réponse à 5 %', ft5], ['Écart statique', eps], ['Commande initiale u(0⁺)', nb(u0, 2) + (aAv() ? ' = a Kp ε₀' : ' = Kp ε₀')], P.pert && A.st ? ['Écart final avec la perturbation', moins(nb(A.sInf - last[1], 3))] : ['Commande maximale', nb(Math.max(...A.R.map(q => Math.abs(q[2]))), 2)]]);
      }
      if(mode === 'reglage'){
        if(compact){
          const h3 = (H - 150) / 3, g1 = { x: gx, y: 30, l: W - gx - 18, h: h3 }, g2 = { x: gx, y: g1.y + h3 + 30, l: W - gx - 18, h: h3 }, g3 = { x: gx, y: g2.y + h3 + 52, l: W - gx - 18, h: h3 };
          dessinerBode(T, A, Hp, c, g1, g2, true); dessinerTemps(T, A, g3, null, false);
        } else {
          const lb = W * 0.54 - gx, g1 = { x: gx, y: 30, l: lb, h: (H - 100) * 0.5 }, g2 = { x: gx, y: g1.y + g1.h + 30, l: lb, h: (H - 100) * 0.5 }, g3 = { x: W * 0.54 + 62, y: 30, l: W * 0.46 - 80, h: H - 70 };
          dessinerBode(T, A, Hp, c, g1, g2, true); dessinerTemps(T, A, g3, null, false);
        }
        const res = ['Résultat : Mφ, MG, D%, t5%', fMp + ', ' + fMG + ', ' + fD + ', ' + ft5];
        info(reg.etapes.slice(0, 4).concat([res]));
        badge(reg.warn ? reg.warn.charAt(0).toUpperCase() + reg.warn.slice(1) : 'Démarche du cours appliquée : ' + etat.charAt(0).toLowerCase() + etat.slice(1), reg.warn || !ok ? 'critique' : '');
      }
      dessiner.etat = { mode, Mphi: m.Mphi, MG: m.MG, wc: m.wc, stable: A.st, D: A.me.D, t5: A.me.t5, Kp: c.Kp };
    }
    window.drawCorr = dessiner;

    document.querySelectorAll('#corr-simu [data-corr-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.corrMode;
      document.querySelectorAll('#corr-simu [data-corr-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#corr-simu .sim-controls input, #corr-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
    lire();
  })();
})();
