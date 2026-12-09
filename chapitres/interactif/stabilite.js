/* ===== Stabilité des systèmes asservis, 1ʳᵉ année (stabilite, préfixe stab) =====
   Simulateur « Stabilité d'une boucle » (drawStab) : boucle à retour unitaire dont la FTBO est choisie parmi
   les cas types du §7 (classe, constantes de temps, zéro, retard pur), réglée par son gain K. Trois vues :
   pôles de la FTBF dans le plan complexe et réponse indicielle de la boucle fermée (§1, §2, §6) ; Bode de la
   FTBO avec ωc0, Mφ, ωπ et MG (§3, §4, §5) ; marges en fonction de K, gain limite et gain donnant Mφ = 45° (§4,
   §8). Stabilité par le critère du revers (gain de la FTBO décroissant : une seule coupure à 0 dB) ; pôles
   exacts : racines du polynôme caractéristique, ou, avec un retard, racines les plus à droite de l'équation
   caractéristique (méthode de Newton à partir d'une approximation de Padé) ; réponse indicielle exacte sans
   retard (exponentielle de matrice), pas à pas avec retard. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');

  /* CALCUL:début — partie sans dessin (vérifiée hors du navigateur) */
  const DEG = 180 / Math.PI, lg = Math.log10, dix = v => Math.pow(10, v);

  /* ---------- FTBO : H(p) = K (1 + τa p)^z e^(−Tp) / (p^α ∏(1 + τi p)) ----------
     F = { K, al (classe α), za (τa, ou 0 sans zéro), p ([τi]), T (retard) } */
  function bode(F, w){
    let g = F.K / Math.pow(w, F.al), ph = -90 * F.al - DEG * w * F.T;
    if(F.za){ g *= Math.hypot(1, F.za * w); ph += DEG * Math.atan(F.za * w); }
    F.p.forEach(t => { g /= Math.hypot(1, t * w); ph -= DEG * Math.atan(t * w); });
    return [g, ph];
  }
  const dB = g => 20 * lg(g);
  function dicho(fn, a, b){ let fa = fn(a); for(let i = 0; i < 60; i++){ const m = (a + b) / 2, fm = fn(m); if((fm > 0) === (fa > 0)){ a = m; fa = fm; } else b = m; } return (a + b) / 2; }
  const L0 = -4, L1 = 5, NB = 1800;                     // balayage de log ω
  /* Analyse fréquentielle : ωc0 (gain décroissant : une seule coupure), passages de la phase par −180°,
     marges, et gains K qui rendent la boucle stable (critère du revers : stable ⇔ phase en ωc0 au-dessus de
     −180° ; comme ωc0 croît avec K, chaque intervalle de ω où la phase est au-dessus de −180° donne un
     intervalle de K stables). */
  function analyser(F){
    const F1 = Object.assign({}, F, { K: 1 }), g1 = w => bode(F1, w)[0], ph = w => bode(F, w)[1];
    let lc = null, prev = null;
    const passages = [];                                 // [log ω, sens] : sens −1 = la phase descend sous −180°
    for(let i = 0; i <= NB; i++){
      const l = L0 + (L1 - L0) * i / NB, [g, p] = bode(F, dix(l));
      if(prev){
        if(prev[1] >= 1 && g < 1) lc = dicho(x => lg(bode(F, dix(x))[0]), prev[0], l);
        if((prev[2] + 180) * (p + 180) < 0) passages.push([dicho(x => bode(F, dix(x))[1] + 180, prev[0], l), p < prev[2] ? -1 : 1]);
      }
      prev = [l, g, p];
    }
    const debutDessus = bode(F, dix(L0))[1] > -180;
    const wc = lc === null ? null : dix(lc);
    const premier = passages.find(q => q[1] < 0);
    const wpi = premier ? dix(premier[0]) : null;
    const Mphi = wc === null ? Infinity : 180 + ph(wc);
    const MG = wpi === null ? (debutDessus ? Infinity : NaN) : -dB(bode(F, wpi)[0]);
    // intervalles de K stables
    const Kde = l => 1 / g1(dix(l));
    const inter = []; let ouvert = debutDessus ? 0 : null;
    passages.forEach(([l, s]) => {
      if(s < 0 && ouvert !== null){ inter.push([ouvert, Kde(l)]); ouvert = null; }
      if(s > 0 && ouvert === null) ouvert = Kde(l);
    });
    if(ouvert !== null) inter.push([ouvert, Infinity]);
    // K donnant Mφ = 45° : premier passage de la phase par −135° en descendant
    let K45 = null; prev = null;
    for(let i = 0; i <= NB && K45 === null; i++){
      const l = L0 + (L1 - L0) * i / NB, p = ph(dix(l));
      if(prev !== null && prev > -135 && p <= -135){ const lx = dicho(x => ph(dix(x)) + 135, l - (L1 - L0) / NB, l); K45 = Kde(lx); }
      prev = p;
    }
    if(!F.al && K45 !== null && K45 < 1) K45 = null;      // classe 0 : pas de coupure pour K < 1
    const stable = wc === null ? true : Mphi > 0;
    return { wc, wpi, Mphi, MG, inter, K45, stable, g1, ph, debutDessus };
  }

  /* ---------- nombres complexes et polynômes (coefficients par puissances croissantes) ---------- */
  const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cd = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const ca = (a, b) => [a[0] + b[0], a[1] + b[1]], cs = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const cabs = a => Math.hypot(a[0], a[1]);
  const pmul = (a, b) => { const r = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { r[i + j] += x * y; })); return r; };
  const padd = (a, b) => { const r = new Array(Math.max(a.length, b.length)).fill(0); a.forEach((x, i) => { r[i] += x; }); b.forEach((x, i) => { r[i] += x; }); return r; };
  const pval = (c, z) => { let r = [0, 0]; for(let i = c.length - 1; i >= 0; i--) r = ca(cm(r, z), [c[i], 0]); return r; };
  const pder = c => c.slice(1).map((x, i) => x * (i + 1));
  // racines d'un polynôme réel (Durand-Kerner, puis polissage de Newton)
  function racines(c){
    c = c.slice(); while(c.length > 1 && Math.abs(c[c.length - 1]) < 1e-300) c.pop();
    const n = c.length - 1; if(n < 1) return [];
    const an = c[n], m = c.map(x => x / an);
    let R = 0; for(let i = 0; i < n; i++) R = Math.max(R, Math.pow(Math.abs(m[i]), 1 / (n - i)));
    R = 2 * R || 1;
    let z = Array.from({ length: n }, (_, k) => [R * Math.cos(TAU * k / n + 0.4), R * Math.sin(TAU * k / n + 0.4)]);
    for(let it = 0; it < 800; it++){
      let dmax = 0;
      z = z.map((zi, i) => {
        let den = [1, 0]; z.forEach((zj, j) => { if(j !== i) den = cm(den, cs(zi, zj)); });
        const d = cd(pval(m, zi), den); dmax = Math.max(dmax, cabs(d) / (1 + cabs(zi)));
        return cs(zi, d);
      });
      if(dmax < 1e-14) break;
    }
    const dc = pder(c);
    return z.map(zi => { for(let k = 0; k < 3; k++){ const d = pval(dc, zi); if(cabs(d) > 0) zi = cs(zi, cd(pval(c, zi), d)); } return Math.abs(zi[1]) < 1e-9 * (1 + Math.abs(zi[0])) ? [zi[0], 0] : zi; });
  }
  // polynômes de la FTBO : numérateur K N(p), dénominateur p^α D(p)
  function polys(F){
    let D = [1]; for(let i = 0; i < F.al; i++) D = pmul(D, [0, 1]);
    F.p.forEach(t => { D = pmul(D, [1, t]); });
    const N = F.za ? [F.K, F.K * F.za] : [F.K];
    return { N, D };
  }
  // Padé (n, n) de e^(−s) : Q(−s)/Q(s)
  function pade(n){ const f = k => { let r = 1; for(let i = 2; i <= k; i++) r *= i; return r; }; return Array.from({ length: n + 1 }, (_, k) => f(2 * n - k) * f(n) / (f(2 * n) * f(k) * f(n - k))); }
  const PADE = pade(6);
  /* Pôles de la FTBF : racines de p^α D(p) + K N(p) e^(−Tp). Sans retard : polynôme. Avec retard : racines de
     l'équation approchée par Padé, puis méthode de Newton sur l'équation exacte (une infinité de racines,
     dont on garde les plus à droite). Rangés par partie réelle décroissante. */
  function poles(F){
    const { N, D } = polys(F);
    if(!F.T) return racines(padd(D, N)).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
    const T = F.T, Qp = PADE.map((c, k) => c * Math.pow(T, k)), Qm = Qp.map((c, k) => k % 2 ? -c : c);
    const dep = racines(padd(pmul(D, Qp), pmul(N, Qm)));
    const dD = pder(D), dN = pder(N);
    const f = z => { const e = [Math.exp(-T * z[0]) * Math.cos(T * z[1]), -Math.exp(-T * z[0]) * Math.sin(T * z[1])]; return [ca(pval(D, z), cm(pval(N, z), e)), ca(pval(dD, z), cm(cs(pval(dN, z), cm([T, 0], pval(N, z))), e))]; };
    const res = [];
    dep.forEach(z0 => {
      let z = z0.slice(), ok = false;
      for(let it = 0; it < 60; it++){
        const [v, d] = f(z); if(!(cabs(d) > 0)) break;
        const dz = cd(v, d); z = cs(z, dz);
        if(!isFinite(z[0]) || !isFinite(z[1])) break;
        if(cabs(dz) < 1e-12 * (1 + cabs(z))){ ok = true; break; }
      }
      if(!ok) return;
      if(Math.abs(z[1]) < 1e-9 * (1 + Math.abs(z[0]))) z[1] = 0;
      if(!res.some(r => cabs(cs(r, z)) < 1e-6 * (1 + cabs(z)))) res.push(z);
      const zc = [z[0], -z[1]];
      if(z[1] && !res.some(r => cabs(cs(r, zc)) < 1e-6 * (1 + cabs(z)))) res.push(zc);
    });
    return res.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  }

  /* ---------- réponse indicielle de la boucle fermée ----------
     Chaîne de la FTBO : u → premiers ordres → intégrateurs ; sortie s = dernier état (+ τa × sa dérivée). */
  const ident = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => +(i === j)));
  const mmul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
  function expm(M){
    const n = M.length; let nrm = 0; M.forEach(r => { nrm = Math.max(nrm, r.reduce((s, v) => s + Math.abs(v), 0)); });
    const s = Math.max(0, Math.ceil(Math.log2(nrm || 1)) + 1), f = Math.pow(2, -s), A = M.map(r => r.map(v => v * f));
    let E = ident(n), Tm = ident(n);
    for(let k = 1; k <= 14; k++){ Tm = mmul(Tm, A).map(r => r.map(v => v / k)); E = E.map((r, i) => r.map((v, j) => v + Tm[i][j])); }
    for(let i = 0; i < s; i++) E = mmul(E, E);
    return E;
  }
  // modèle d'état de la boucle ouverte (entrée u, sans le gain K) : dx = A x + B u, s = Cx
  function chaine(F){
    const n = F.p.length + F.al, A = Array.from({ length: n }, () => new Array(n).fill(0)), B = new Array(n).fill(0), C = new Array(n).fill(0);
    let j = 0;
    F.p.forEach((t, i) => { A[j][j] = -1 / t; if(i === 0) B[j] = 1 / t; else A[j][j - 1] = 1 / t; j++; });
    for(let i = 0; i < F.al; i++){ if(j === 0) B[j] = 1; else A[j][j - 1] = 1; j++; }
    C[n - 1] = 1;
    if(F.za && n > 1){ for(let k = 0; k < n; k++) C[k] += F.za * A[n - 1][k]; }
    return { n, A, B, C };
  }
  // simulation de la boucle fermée pour une consigne échelon unité : nPas pas jusqu'à tf ; [t, s]
  function simuler(F, tf, nPas){
    const M = chaine(F), n = M.n, K = F.K;
    let h = tf / nPas, m = 0;
    if(F.T > 0){ m = Math.max(1, Math.round(F.T / h)); if(F.T / m < h / 4 || nPas * h / (F.T / m) > 24000){ m = Math.round(F.T / h); } else h = F.T / m; }
    const N = Math.ceil(tf / h - 1e-9);
    const out = [[0, 0]]; let x = new Array(n).fill(0);
    const sortie = () => M.C.reduce((a, c, i) => a + c * x[i], 0);
    if(!m){
      // boucle fermée exacte : dx = (A − K B C) x + K B
      const Af = M.A.map((r, i) => r.map((v, j) => v - K * M.B[i] * M.C[j])), aug = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => i < n ? (j < n ? Af[i][j] * h : K * M.B[i] * h) : 0));
      const E = expm(aug), Phi = E.slice(0, n).map(r => r.slice(0, n)), Gam = E.slice(0, n).map(r => r[n]);
      for(let k = 1; k <= N; k++){
        x = Phi.map((r, i) => r.reduce((a, v, j) => a + v * x[j], 0) + Gam[i]);
        const s = sortie(); out.push([k * h, s]); if(!isFinite(s) || Math.abs(s) > 1e6) break;
      }
      return out;
    }
    // avec retard (T = m pas) : boucle ouverte discrétisée exactement, commande K ε(t − T) prise constante sur un
    // pas et égale à la moyenne de ses valeurs aux deux extrémités (méthode des trapèzes)
    const aug = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => i < n ? (j < n ? M.A[i][j] * h : M.B[i] * h) : 0));
    const E = expm(aug), Phi = E.slice(0, n).map(r => r.slice(0, n)), Gam = E.slice(0, n).map(r => r[n]);
    const e = [1 - sortie()], ep = j => j < 0 ? 0 : e[j];    // écarts ε aux instants k h ; nuls avant t = 0
    for(let k = 1; k <= N; k++){
      const u = K * (ep(k - 1 - m) + ep(k - m)) / 2;
      x = Phi.map((r, i) => r.reduce((a, v, j) => a + v * x[j], 0) + Gam[i] * u);
      const s = sortie(); out.push([k * h, s]); e.push(1 - s); if(!isFinite(s) || Math.abs(s) > 1e6) break;
    }
    return out;
  }
  // dépassement (%) et temps de réponse à 5 % ; null si la réponse n'est pas entrée dans la bande à la fin
  function mesures(R, sInf){
    let mx = -Infinity, t5 = 0;
    R.forEach(([t, s]) => { mx = Math.max(mx, s); if(Math.abs(s - sInf) > 0.05 * Math.abs(sInf)) t5 = t; });
    const last = R[R.length - 1];
    const dedans = Math.abs(last[1] - sInf) <= 0.05 * Math.abs(sInf) && t5 < last[0];
    return { D: Math.max(0, (mx - sInf) / Math.abs(sInf) * 100), t5: dedans ? t5 : null };
  }
  /* CALCUL:fin */

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('stab-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'poles';
    const P = {};
    const fw = w => nb(w, w < 1 ? 3 : w < 10 ? 2 : w < 100 ? 1 : 0);              // pulsation lisible
    const fK = k => nb(k, k < 1 ? 3 : k < 10 ? 2 : k < 100 ? 1 : 0);
    const ftau = t => nb(t, t < 0.1 ? 3 : 2) + ' s';
    const fdec = v => nb(dix(v), v < 0 ? Math.round(-v) : 0);                        // graduation d'une décade
    const fp = z => { const r = Math.hypot(z[0], z[1]), d = r < 10 ? 2 : r < 100 ? 1 : 0; return moins(nb(z[0], d)) + (z[1] ? ' ± ' + nb(Math.abs(z[1]), d) + 'j' : ''); };
    // cas types de FTBO (§7) ; préréglages : exemples du cours
    const FORMES = {
      o1: { al: 0, n: 1, pre: { k: 4, t1: 0.5 } },
      o2: { al: 0, n: 2, pre: { k: 4, t1: 0.5, t2: 0.05 } },
      o3: { al: 0, n: 3, pre: { k: 2, t1: 1, t2: 1, t3: 1 } },
      i1: { al: 1, n: 1, pre: { k: 4, t1: 0.5 } },
      i2: { al: 1, n: 2, pre: { k: 4, t1: 0.5, t2: 0.05 } },
      ii1: { al: 2, n: 1, pre: { k: 1, t1: 0.5 } },
      ii1z: { al: 2, n: 1, zero: true, pre: { k: 1, t1: 0.5, t2: 2 } }
    };
    const TOUS = ['forme', 'k', 't1', 't2', 't3', 'ret', 'trajet'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      const fo = FORMES[P.forme] || FORMES.i2, K = dix(P.k), t1 = dix(P.t1), t2 = dix(P.t2), t3 = dix(P.t3), T = P.ret;
      const unite = fo.al === 0 ? '' : fo.al === 1 ? ' s⁻¹' : ' s⁻²';
      $('k-val').textContent = fK(K) + unite;
      $('t1-val').textContent = ftau(t1); $('t2-val').textContent = ftau(t2); $('t3-val').textContent = ftau(t3);
      $('ret-val').textContent = T ? nb(T, T < 0.1 ? 3 : 2) + ' s' : '0 (aucun)';
      $('trajet-val').textContent = P.trajet ? 'oui' : 'non';
      $('t2-lab').textContent = fo.zero ? 'Constante de temps du zéro τa' : 'Constante de temps τ₂';
      const p = [t1]; if(fo.n >= 2) p.push(t2); if(fo.n >= 3) p.push(t3);
      return { K, al: fo.al, za: fo.zero ? t2 : 0, p, T, unite, fo };
    }
    function visibles(fo){
      const v = { forme: true, k: true, t1: true, t2: fo.n >= 2 || !!fo.zero, t3: fo.n >= 3, ret: true, trajet: mode === 'poles' };
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = v[c] ? '' : 'none'; });
    }
    function preregler(){
      const fo = FORMES[$('forme').value]; if(!fo) return;
      Object.keys(fo.pre).forEach(k => { $(k).value = lg(fo.pre[k]); });
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    // texte sur un fond de papier (lisible au-dessus des courbes)
    const etiquette = (ctx, C, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; const tw = ctx.measureText(s).width, x0 = al === 'right' ? x - tw : al === 'center' ? x - tw / 2 : x; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x0 - 3, y - 9, tw + 6, 18); ctx.globalAlpha = 1; txt(ctx, s, x, y, c, al, taille, gras); };
    const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
    const decouper = (ctx, g) => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip(); };
    // pas « rond » (1, 2, 2,5 ou 5 × 10ᵏ) au moins égal à v ; décimales de ses graduations
    const pasRond = v => { const e = Math.pow(10, Math.floor(lg(v))), m = v / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e; };
    const decPas = pas => { const e = Math.floor(lg(pas) + 1e-9); return Math.max(0, -e) + (Math.abs(pas / Math.pow(10, e) - 2.5) < 1e-6 ? 1 : 0); };
    function graduer(lo, hi, nMax){
      const pas = pasRond((hi - lo) / nMax), a = Math.floor(lo / pas + 1e-9) * pas, b = Math.ceil(hi / pas - 1e-9) * pas;
      return { a, b, n: Math.max(1, Math.round((b - a) / pas)), pas };
    }
    const croix = (ctx, x, y, r, c, lw) => { ligne(ctx, [[x - r, y - r], [x + r, y + r]], c, lw); ligne(ctx, [[x - r, y + r], [x + r, y - r]], c, lw); };
    const rond = (ctx, x, y, r, c) => { ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.setLineDash([]); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); };
    const carre = (ctx, x, y, r, c) => { ctx.strokeStyle = c; ctx.lineWidth = 1.8; ctx.setLineDash([]); ctx.strokeRect(x - r, y - r, 2 * r, 2 * r); };

    // trajet des pôles quand K varie (mis en cache : il ne dépend pas de K)
    let trajetCle = '', trajetPts = [];
    function trajet(F){
      const cle = JSON.stringify([F.al, F.za, F.p, F.T]);
      if(cle !== trajetCle){
        trajetCle = cle; trajetPts = [];
        for(let i = 0; i <= 150; i++){ const K = dix(-2.5 + 6 * i / 150); poles(Object.assign({}, F, { K })).forEach(z => trajetPts.push(z)); }
      }
      return trajetPts;
    }

    /* ---------- plan complexe : pôles de la FTBF (×), pôles et zéro de la FTBO (○, □) ---------- */
    function dessinerPlan(T, g, F, A, Pl, etat){
      const { ctx, C } = T;
      const taus = F.p.concat(F.za ? [F.za] : []), tmax = Math.max(...taus);
      let L = Math.max(A.wpi ? 1.5 * A.wpi : 0, 2.5 / tmax);
      if(Pl[0]) L = Math.max(L, 1.15 * Math.hypot(Pl[0][0], Pl[0][1]));
      // mailles carrées (même échelle sur les deux axes), pas rond
      const pas = pasRond(L / 2.5);
      const cell = Math.min(g.l / Math.ceil(1.35 * L / pas), g.h / (2 * Math.ceil(0.75 * L / pas)));
      const nx = Math.max(2, Math.floor(g.l / cell + 1e-6)), ny = Math.max(2, 2 * Math.floor(g.h / cell / 2 + 1e-6)), nd = Math.max(1, Math.round(nx * 0.26));
      const cadre = { x: g.x + (g.l - nx * cell) / 2, y: g.y + (g.h - ny * cell) / 2, l: nx * cell, h: ny * cell };
      const xmin = -(nx - nd) * pas, xmax = nd * pas, ymin = -ny / 2 * pas, ymax = ny / 2 * pas, dp = decPas(pas);
      const saut = Math.max(1, Math.ceil(40 / cell));
      const fv = v => moins(nb(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : dp));
      const fx = v => Math.round(v / pas) % saut === 0 ? fv(v) : '', fy = v => Math.round(v / pas) % saut === 0 ? fv(v) : '';
      const G = I.graphe(T, cadre, { xmin, xmax, ymin, ymax, nx, ny, fmtX: fx, fmtY: fy, titreY: 'Im(p) (rad/s)', titreX: 'Re(p) (s⁻¹)' });
      const c = cadre, X0 = G.X(0);
      decouper(ctx, c);
      ctx.fillStyle = C.green; ctx.globalAlpha = 0.07; ctx.fillRect(c.x, c.y, X0 - c.x, c.h);
      ctx.fillStyle = C.accent; ctx.globalAlpha = 0.09; ctx.fillRect(X0, c.y, c.x + c.l - X0, c.h); ctx.globalAlpha = 1;
      ligne(ctx, [[c.x, G.Y(0)], [c.x + c.l, G.Y(0)]], C.muted, 1.2);
      ligne(ctx, [[X0, c.y], [X0, c.y + c.h]], C.ink, 1.6);
      // droites d'amortissement ξ = 0,7 (dépassement 5 %)
      const ang = Math.acos(0.7), R = 2 * L;
      [1, -1].forEach(s => ligne(ctx, [[X0, G.Y(0)], [G.X(-R * Math.cos(ang)), G.Y(s * R * Math.sin(ang))]], C.muted, 1.1, [5, 4]));
      if(P.trajet) trajet(F).forEach(z => { ctx.fillStyle = C.muted; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.arc(G.X(z[0]), G.Y(z[1]), 1.5, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; });
      // ±jωπ : là où les pôles traversent l'axe pour K = K_lim
      if(A.wpi && A.wpi < ymax) [1, -1].forEach(s => { ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(X0, G.Y(s * A.wpi), 3.5, 0, TAU); ctx.fill(); });
      ctx.restore();
      if(A.wpi && A.wpi < ymax * 0.92) etiquette(ctx, C, 'jωπ', X0 + 8, G.Y(A.wpi), C.accent, 'left', 12, true);
      const xr = G.X(-0.8 * Math.min(-xmin, R) * Math.cos(ang)), yr = G.Y(0.8 * Math.min(-xmin, R) * Math.sin(ang));
      if(yr > c.y + 10 && xr > c.x + 30) etiquette(ctx, C, 'ξ = 0,7', xr, yr - 12, C.muted, 'center', 12);
      // pôles et zéro de la FTBO
      const dans = (x, y) => x >= c.x && x <= c.x + c.l && y >= c.y && y <= c.y + c.h;
      F.p.forEach(t => { const x = G.X(-1 / t); if(dans(x, G.Y(0))) rond(ctx, x, G.Y(0), 6, C.muted); });
      if(F.al){ rond(ctx, X0, G.Y(0), 6, C.muted); if(F.al > 1) etiquette(ctx, C, 'double', X0 + 9, G.Y(0) + 14, C.muted, 'left', 12); }
      if(F.za){ const x = G.X(-1 / F.za); if(dans(x, G.Y(0))) carre(ctx, x, G.Y(0), 5.5, C.muted); }
      // pôles de la FTBF ; hors du cadre : flèche au bord et valeur
      const coul = z => z[0] > 1e-6 * (1 + Math.abs(z[1])) && !etat.limite ? C.accent : Math.abs(z[0]) < 1e-3 * (1 + Math.abs(z[1])) || (etat.limite && z === Pl[0]) ? C.amber : T.chap;
      const hors = [];
      Pl.forEach(z => {
        const x = G.X(z[0]), y = G.Y(z[1]);
        if(dans(x, y)) croix(ctx, x, y, 6.5, coul(z), 2.6);
        else if(z[1] >= 0) hors.push(z);
      });
      hors.slice(0, 3).forEach((z, i) => {
        const x = Math.max(c.x + 10, Math.min(c.x + c.l - 10, G.X(z[0]))), y = Math.max(c.y + 10, Math.min(c.y + c.h - 10, G.Y(z[1])));
        const gauche = G.X(z[0]) < c.x, yy = z[1] ? y : y + 16 + 18 * i;      // pôles réels : sous l'axe (la légende est en haut)
        I.fleche(ctx, gauche ? x + 16 : x, yy, gauche ? x : x, gauche ? yy : yy - 14, coul(z), 2, 7);
        etiquette(ctx, C, fp(z), gauche ? x + 20 : x + 6, yy, coul(z), 'left', 12, true);
      });
      // légende
      const lx = c.x + 10, ly = c.y + 14;
      const items = [['pôles de la FTBF', (x, y) => croix(ctx, x, y, 5, T.chap, 2.4)], ['pôles de la FTBO', (x, y) => rond(ctx, x, y, 5, C.muted)]];
      if(F.za) items.push(['zéro de la FTBO', (x, y) => carre(ctx, x, y, 4.5, C.muted)]);
      ctx.font = '12px ' + POL;
      const lw = Math.max(...items.map(q => ctx.measureText(q[0]).width)) + 30;
      ctx.fillStyle = C.paper; ctx.globalAlpha = 0.88; ctx.fillRect(lx - 4, ly - 10, lw, 18 * items.length + 2); ctx.globalAlpha = 1;
      items.forEach(([lib, f], i) => { f(lx + 8, ly + 18 * i); txt(ctx, lib, lx + 22, ly + 18 * i, C.ink, 'left', 12); });
    }

    /* ---------- réponse indicielle de la boucle fermée ---------- */
    function dessinerReponse(T, g, R, tmax, sInf, etat, me){
      const { ctx, C } = T;
      const sv = R.map(q => q[1]).filter(isFinite);
      const gs = graduer(Math.max(-1, Math.min(0, ...sv)), Math.min(2.5, Math.max(1.2, ...sv) * 1.05), g.h < 170 ? 3 : 5);
      const gt = graduer(0, tmax, 4), nx = g.l < 330 && gt.n === 4 ? 2 : gt.n;
      const ft = v => gt.pas < 0.01 ? nb(1000 * v, 0) + ' ms' : nb(v, decPas(gt.pas)) + ' s';
      const G = I.graphe(T, g, { xmin: 0, xmax: gt.b, ymin: gs.a, ymax: gs.b, nx, ny: gs.n, fmtX: ft, fmtY: v => moins(nb(v, decPas(gs.pas))), titreY: 's(t) pour une consigne unité', titreX: 't' });
      decouper(ctx, g);
      if(etat.stable && !etat.limite){ ctx.fillStyle = C.green; ctx.globalAlpha = 0.12; ctx.fillRect(g.x, G.Y(sInf * 1.05), g.l, G.Y(sInf * 0.95) - G.Y(sInf * 1.05)); ctx.globalAlpha = 1; }
      ligne(ctx, [[g.x, G.Y(1)], [g.x + g.l, G.Y(1)]], C.ink, 1, [4, 4]);
      if(Math.abs(sInf - 1) > 1e-6) ligne(ctx, [[g.x, G.Y(sInf)], [g.x + g.l, G.Y(sInf)]], C.muted, 1, [2, 3]);
      const cc = !etat.stable ? C.accent : etat.limite ? C.amber : T.chap;
      ligne(ctx, R.filter(q => isFinite(q[1])).map(q => [G.X(q[0]), G.Y(Math.max(gs.a - 1, Math.min(gs.b + 1, q[1])))]), cc, 2.6);
      if(me && me.t5 !== null) ligne(ctx, [[G.X(me.t5), g.y + g.h], [G.X(me.t5), G.Y(sInf)]], T.chap, 1, [3, 3]);
      ctx.restore();
      if(Math.abs(sInf - 1) > 1e-6) etiquette(ctx, C, 's∞ = K/(1 + K)', g.x + g.l - 6, G.Y(sInf) + 13, C.muted, 'right', 12);
      if(me && me.t5 !== null && me.t5 < gt.b * 0.85) etiquette(ctx, C, 't5%', G.X(me.t5) + 5, g.y + g.h - 12, T.chap, 'left', 12, true);
      if(me && me.D >= 0.5){
        let im = 0; R.forEach((q, i) => { if(q[1] > R[im][1]) im = i; });
        const x = G.X(R[im][0]), y = G.Y(R[im][1]);
        if(y > g.y + 12) etiquette(ctx, C, 'D = ' + nb(me.D, 0) + ' %', Math.min(x + 8, g.x + g.l - 70), y - 12, T.chap, 'left', 12, true);
      }
    }

    /* ---------- Bode de la FTBO, ωc0, Mφ, ωπ, MG ---------- */
    function dessinerBode(T, g1, g2, F, A){
      const { ctx, C } = T;
      const cand = F.p.map(t => 1 / t).concat(F.za ? [1 / F.za] : [], A.wc ? [A.wc] : [], A.wpi ? [A.wpi] : []);
      let lmin = Math.floor(lg(Math.min(...cand)) - 0.7), lmax = Math.ceil(lg(Math.max(...cand)) + 0.7);
      if(lmax - lmin > 5){ const lc = lg(A.wc || A.wpi || cand[0]); lmin = Math.floor(lc - 2.5); lmax = lmin + 5; }
      while(lmax - lmin < 3){ lmax++; if(lmax - lmin < 3) lmin--; }
      const n = 360, s = [];
      for(let i = 0; i <= n; i++){ const l = lmin + (lmax - lmin) * i / n, [g, ph] = bode(F, dix(l)); s.push([l, dB(g), ph]); }
      const gg = graduer(Math.max(-80, Math.min(-20, Math.min(...s.map(q => q[1])))), Math.min(80, Math.max(20, ...s.map(q => q[1]))), g1.h < 150 ? 4 : 6);
      let phMin = Math.max(-450, Math.min(-180, Math.floor(Math.min(...s.map(q => q[2])) / 45) * 45)), phMax = Math.min(90, Math.max(0, Math.ceil(Math.max(...s.map(q => q[2])) / 45) * 45));
      const pph = (phMax - phMin) / 45 > (g2.h < 150 ? 4 : 6) ? 90 : 45; phMin = Math.floor(phMin / pph) * pph; phMax = Math.ceil(phMax / pph) * pph;
      const serre = g1.l < 330 && lmax - lmin > 4;
      const G1 = I.graphe(T, g1, { xmin: lmin, xmax: lmax, ymin: gg.a, ymax: gg.b, nx: lmax - lmin, ny: gg.n, fmtX: null, fmtY: v => moins(nb(v, 0)), titreY: 'gain (dB)' });
      const G2 = I.graphe(T, g2, { xmin: lmin, xmax: lmax, ymin: phMin, ymax: phMax, nx: lmax - lmin, ny: Math.round((phMax - phMin) / pph), fmtX: v => serre && Math.round(v - lmin) % 2 ? '' : fdec(v), fmtY: v => moins(nb(v, 0)), titreY: 'phase (°)', titreX: 'ω (rad/s)' });
      decouper(ctx, g1);
      ligne(ctx, [[g1.x, G1.Y(0)], [g1.x + g1.l, G1.Y(0)]], C.ink, 1.2);
      ligne(ctx, s.map(q => [G1.X(q[0]), G1.Y(q[1])]), T.chap, 2.6);
      ctx.restore(); decouper(ctx, g2);
      ligne(ctx, [[g2.x, G2.Y(-180)], [g2.x + g2.l, G2.Y(-180)]], C.ink, 1.2);
      ligne(ctx, s.map(q => [G2.X(q[0]), G2.Y(Math.max(phMin - 90, q[2]))]), T.chap, 2.6);
      ctx.restore();
      if(A.wc && lg(A.wc) > lmin && lg(A.wc) < lmax){
        const X = G1.X(lg(A.wc)), ph = bode(F, A.wc)[1], c = A.Mphi > 0.25 ? C.green : A.Mphi < -0.25 ? C.accent : C.amber;
        ligne(ctx, [[X, G1.Y(0)], [X, g2.y + g2.h]], c, 1, [3, 3]);
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X, G1.Y(0), 4.5, 0, TAU); ctx.fill();
        const y1 = G2.Y(-180), y2 = G2.Y(Math.max(phMin, Math.min(phMax, ph)));
        if(Math.abs(y2 - y1) > 8) I.fleche(ctx, X, y1, X, y2, c, 2, 8);
        const dr = X > g1.x + g1.l * 0.62;
        etiquette(ctx, C, 'Mφ = ' + (A.Mphi < -180 ? '< −180' : moins(nb(A.Mphi, 1))) + '°', X + (dr ? -8 : 8), (y1 + y2) / 2, c, dr ? 'right' : 'left', 13, true);
        etiquette(ctx, C, 'ωc0', X + (dr ? -7 : 7), G1.Y(0) - 13, c, dr ? 'right' : 'left', 12, true);
      }
      if(A.wpi && lg(A.wpi) > lmin && lg(A.wpi) < lmax){
        const X = G1.X(lg(A.wpi)), gpi = dB(bode(F, A.wpi)[0]), c = A.MG > 0.05 ? C.green : A.MG < -0.05 ? C.accent : C.amber;
        ligne(ctx, [[X, g1.y], [X, G2.Y(-180)]], C.muted, 1, [2, 3]);
        const y1 = G1.Y(0), y2 = G1.Y(Math.max(gg.a, Math.min(gg.b, gpi)));
        if(Math.abs(y2 - y1) > 8) I.fleche(ctx, X, y1, X, y2, c, 2, 8);
        const dr = X > g1.x + g1.l * 0.62;
        etiquette(ctx, C, 'MG = ' + moins(nb(A.MG, 1)) + ' dB', X + (dr ? -8 : 8), (y1 + y2) / 2, c, dr ? 'right' : 'left', 13, true);
        ctx.fillStyle = C.muted; ctx.beginPath(); ctx.arc(X, G2.Y(-180), 4, 0, TAU); ctx.fill();
        etiquette(ctx, C, 'ωπ', X + 7, G2.Y(-180) + 14, C.muted, 'left', 12, true);
      }
    }

    /* ---------- marges en fonction de K ---------- */
    function dessinerGain(T, g1, g2, F, A, Klim){
      const { ctx, C } = T, lmin = -1, lmax = 3;
      const G1 = I.graphe(T, g1, { xmin: lmin, xmax: lmax, ymin: -90, ymax: 180, nx: 4, ny: 6, fmtX: null, fmtY: v => moins(nb(v, 0)), titreY: 'marge de phase Mφ (°)' });
      const G2 = I.graphe(T, g2, { xmin: lmin, xmax: lmax, ymin: -20, ymax: 40, nx: 4, ny: 6, fmtX: fdec, fmtY: v => moins(nb(v, 0)), titreY: 'marge de gain MG (dB)', titreX: 'gain K (échelle log)' });
      // Mφ(K) : pour chaque ω, K = 1/|H₁(jω)| met la coupure en ω, et Mφ = 180° + phase(ω)
      const pts = [];
      for(let i = 0; i <= 900; i++){ const w = dix(-4 + 9 * i / 900), K = 1 / A.g1(w); if(K >= 0.08 && K <= 1300) pts.push([lg(K), 180 + A.ph(w)]); }
      decouper(ctx, g1);
      ctx.fillStyle = C.green; ctx.globalAlpha = 0.1; ctx.fillRect(g1.x, G1.Y(180), g1.l, G1.Y(45) - G1.Y(180)); ctx.globalAlpha = 1;
      ligne(ctx, [[g1.x, G1.Y(0)], [g1.x + g1.l, G1.Y(0)]], C.ink, 1.2);
      ligne(ctx, [[g1.x, G1.Y(45)], [g1.x + g1.l, G1.Y(45)]], C.green, 1.1, [5, 4]);
      if(pts.length > 1) ligne(ctx, pts.map(q => [G1.X(q[0]), G1.Y(Math.max(-200, q[1]))]), T.chap, 2.6);
      ctx.restore();
      etiquette(ctx, C, 'Mφ = 45°', g1.x + g1.l - 6, G1.Y(45) - 11, C.green, 'right', 12, true);
      if(!F.al) etiquette(ctx, C, 'K < 1 : pas de coupure à 0 dB', g1.x + 6, G1.Y(-60), C.muted, 'left', 12);
      decouper(ctx, g2);
      ctx.fillStyle = C.green; ctx.globalAlpha = 0.1; ctx.fillRect(g2.x, G2.Y(40), g2.l, G2.Y(6) - G2.Y(40)); ctx.globalAlpha = 1;
      ligne(ctx, [[g2.x, G2.Y(0)], [g2.x + g2.l, G2.Y(0)]], C.ink, 1.2);
      ligne(ctx, [[g2.x, G2.Y(6)], [g2.x + g2.l, G2.Y(6)]], C.green, 1.1, [5, 4]);
      if(A.wpi){ const g1pi = A.g1(A.wpi); ligne(ctx, [lmin, lmax].map(l => [G2.X(l), G2.Y(-dB(dix(l) * g1pi))]), T.chap, 2.6); }
      ctx.restore();
      etiquette(ctx, C, 'MG = 6 dB', g2.x + g2.l - 6, G2.Y(6) - 11, C.green, 'right', 12, true);
      if(!A.wpi) etiquette(ctx, C, A.debutDessus ? 'MG infinie : la phase n\'atteint jamais −180°' : 'phase toujours sous −180° : instable pour tout K', g2.x + 8, G2.Y(18), C.muted, 'left', 12, true);
      // repères : K actuel, K_lim, K pour Mφ = 45°
      const vert = (K, c, tiret, lib, haut) => {
        const l = lg(K); if(l < lmin || l > lmax) return;
        ligne(ctx, [[G1.X(l), g1.y], [G1.X(l), g1.y + g1.h]], c, tiret ? 1.3 : 2, tiret ? [5, 4] : null);
        ligne(ctx, [[G2.X(l), g2.y], [G2.X(l), g2.y + g2.h]], c, tiret ? 1.3 : 2, tiret ? [5, 4] : null);
        if(lib){ const dr = G1.X(l) > g1.x + g1.l * 0.6; etiquette(ctx, C, lib, G1.X(l) + (dr ? -6 : 6), haut ? g1.y + 14 : g1.y + 34, c, dr ? 'right' : 'left', 12, true); }
      };
      if(A.K45) vert(A.K45, C.green, true, 'Mφ = 45° : K = ' + fK(A.K45), false);
      if(isFinite(Klim)) vert(Klim, C.accent, true, 'gain limite : ' + fK(Klim), true);
      vert(F.K, T.chap, false, null);
      const l = lg(F.K);
      if(l >= lmin && l <= lmax){ ctx.fillStyle = T.chap; ctx.beginPath(); ctx.arc(G1.X(l), G1.Y(Math.max(-90, Math.min(180, A.Mphi))), 5, 0, TAU); ctx.fill(); if(A.wpi && isFinite(A.MG)){ ctx.beginPath(); ctx.arc(G2.X(l), G2.Y(Math.max(-20, Math.min(40, A.MG))), 5, 0, TAU); ctx.fill(); } }
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      const F = lire(); visibles(F.fo);
      const { W, H } = T, compact = W < 600, gx = compact ? 46 : 58;
      const A = analyser(F), Pl = poles(F);
      const limite = isFinite(A.Mphi) && Math.abs(A.Mphi) < 0.25;
      const etat = { stable: A.stable || limite, limite };
      const ok = A.stable && !limite && A.Mphi >= 44.5 && !(A.MG < 6);
      // gains stables
      const inter = A.inter, sup = inter.length ? inter[0][1] : NaN, Klim = isFinite(sup) ? sup : Infinity;
      let fKlim;
      if(!inter.length) fKlim = 'aucun : instable pour tout K';
      else if(inter.length === 1 && !inter[0][0] && !isFinite(inter[0][1])) fKlim = 'aucun : stable pour tout K > 0';
      else fKlim = inter.map(([a, b]) => (a ? fK(a) + ' < K < ' : 'K < ') + (isFinite(b) ? fK(b) + F.unite : '∞')).join(' ou ') + ' : stable';
      if(inter.length === 1 && !inter[0][0] && isFinite(inter[0][1])) fKlim = fK(Klim) + F.unite + ' (K/K_lim = ' + nb(F.K / Klim, 2) + ')';
      const fMp = A.Mphi === Infinity ? 'pas de coupure à 0 dB' : (A.Mphi < -180 ? 'inférieure à −180' : moins(nb(A.Mphi, 1))) + '°';
      const fMG = A.MG === Infinity ? 'infinie (phase au-dessus de −180°)' : isNaN(A.MG) ? 'non définie (phase sous −180°)' : moins(nb(A.MG, 1)) + ' dB (ωπ = ' + fw(A.wpi) + ' rad/s)';
      let txtEtat, cls;
      if(!inter.length && !A.stable){ txtEtat = 'Instable pour tout K : la phase de la FTBO est sous −180° à la coupure'; cls = 'critique'; }
      else if(limite){ txtEtat = 'Limite de stabilité : pôles imaginaires purs, oscillation entretenue'; cls = 'critique'; }
      else if(!A.stable){ txtEtat = 'Boucle fermée instable : Mφ < 0, pôles à partie réelle positive'; cls = 'critique'; }
      else if(!ok){ txtEtat = 'Stable, mais marges insuffisantes (Mφ ≥ 45° et MG ≥ 6 dB visés)'; cls = 'aperiodique'; }
      else { txtEtat = 'Stable, marges correctes (Mφ ≥ 45°, MG ≥ 6 dB)'; cls = ''; }
      badge(txtEtat, cls);

      // réponse indicielle (vue des pôles) : durée d'après le pôle dominant
      const sInf = F.al ? 1 : F.K / (1 + F.K);
      let R = null, me = null, tmax = 0;
      if(mode === 'poles'){
        const d = Pl[0] || [-1, 0], sg = -d[0], wd = Math.abs(d[1]);
        let tv;
        if(etat.stable && !limite && sg > 0){ tv = 4.6 / sg; if(wd > 0) tv = Math.min(tv, 12 * TAU / wd); }
        else tv = wd > 0 ? 5 * TAU / wd : 3 / Math.max(1e-3, Math.abs(d[0]));
        tv = Math.max(tv, 3 * F.T, 1e-3);
        const gt = graduer(0, tv, 4); tmax = gt.b;
        R = simuler(F, tmax, 2400);
        if(etat.stable && !limite) me = mesures(R, sInf);
      }

      if(mode === 'poles'){
        let gP, gR;
        if(compact){ const h2 = (H - 96) / 2; gP = { x: gx, y: 26, l: W - gx - 12, h: h2 }; gR = { x: gx, y: 26 + h2 + 44, l: W - gx - 12, h: h2 }; }
        else { const lp = Math.min(W * 0.5, H - 60); gP = { x: gx, y: 30, l: lp - gx, h: H - 62 }; gR = { x: lp + 58, y: 30, l: W - lp - 72, h: H - 62 }; }
        dessinerPlan(T, gP, F, A, Pl, etat);
        dessinerReponse(T, gR, R, tmax, sInf, etat, me);
        const vus = []; Pl.forEach(z => { if(z[1] >= 0 && vus.length < 3) vus.push(fp(z)); });
        const d = Pl[0], xi = d && d[1] ? -d[0] / Math.hypot(d[0], d[1]) : null;
        const fXi = !d ? '—' : d[1] ? (xi > 0 ? 'ξ = ' + nb(xi, 2) + ', ω₀ = ' + fw(Math.hypot(d[0], d[1])) + ' rad/s' : 'ξ ≤ 0 : oscillation ' + (xi < -1e-3 ? 'croissante' : 'entretenue')) : 'pôle réel : pas d\'oscillation';
        const fD = !me ? '— (pas de régime permanent)' : (me.D < 0.05 ? 'aucun' : nb(me.D, 1) + ' %') + (xi > 0 && xi < 1 ? ' (2ᵉ ordre de même ξ : ' + nb(100 * Math.exp(-Math.PI * xi / Math.sqrt(1 - xi * xi)), 1) + ' %)' : '');
        const ft5 = !me ? '—' : me.t5 === null ? '> ' + nb(tmax, 2) + ' s' : nb(me.t5, me.t5 < 1 ? 3 : 2) + ' s';
        info([['Pôles de la FTBF' + (F.T ? ' (les plus à droite)' : ''), vus.join(' ; ') + (F.T ? ' ; …' : '')], ['Pôles dominants', fXi], ['Dépassement D%', fD], ['Temps de réponse à 5 %', ft5], ['Gain limite K_lim', fKlim]]);
      }
      if(mode === 'bode'){
        const hh = (H - 96) / 2, g1 = { x: gx, y: 30, l: W - gx - 16, h: hh }, g2 = { x: gx, y: 30 + hh + 32, l: W - gx - 16, h: hh };
        dessinerBode(T, g1, g2, F, A);
        const ret = A.wc && A.Mphi > 0 && isFinite(A.Mphi) ? nb(A.Mphi / DEG / A.wc, 3) + ' s de plus' : '—';
        info([['Pulsation de coupure ωc0', A.wc ? fw(A.wc) + ' rad/s' : 'aucune (gain < 1)'], ['Marge de phase Mφ', fMp], ['Marge de gain MG', fMG], ['Retard tolérable Mφ/ωc0', ret], ['Gain limite K_lim', fKlim]]);
      }
      if(mode === 'gain'){
        const hh = (H - 100) / 2, g1 = { x: gx, y: 30, l: W - gx - 16, h: hh }, g2 = { x: gx, y: 30 + hh + 36, l: W - gx - 16, h: hh };
        dessinerGain(T, g1, g2, F, A, Klim);
        const K6 = isFinite(Klim) ? Klim / Math.pow(10, 6 / 20) : null;
        info([['Gain K', fK(F.K) + F.unite], ['Gain limite K_lim (MG = 0)', fKlim], ['K donnant Mφ = 45°', A.K45 ? fK(A.K45) + F.unite : 'aucun'], ['K donnant MG = 6 dB', K6 ? fK(K6) + F.unite + ' (≈ K_lim/2)' : '—'], ['Marges pour ce gain', 'Mφ : ' + fMp + ' ; MG : ' + (A.MG === Infinity ? 'infinie' : isNaN(A.MG) ? '—' : moins(nb(A.MG, 1)) + ' dB')]]);
      }
      dessiner.etat = { mode, forme: P.forme, K: F.K, T: F.T, wc: A.wc, Mphi: A.Mphi, wpi: A.wpi, MG: A.MG, stable: A.stable, limite, Klim, K45: A.K45, poles: Pl.slice(0, 4), D: me ? me.D : null, t5: me ? me.t5 : null };
    }
    window.drawStab = dessiner;

    document.querySelectorAll('#stab-simu [data-stab-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.stabMode;
      document.querySelectorAll('#stab-simu [data-stab-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#stab-simu .sim-controls input, #stab-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', () => { if(inp.id === 'stab-forme') preregler(); dessiner(); }));
    lire();
  })();
})();
