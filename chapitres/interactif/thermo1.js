/* ===== Introduction à la thermodynamique, 1ʳᵉ année (thermo1, préfixe thermo1) =====
   Schémas interactifs du cours (§4 : répartition des vitesses moléculaires, vitesse quadratique ;
   §8 : isothermes du dioxyde de carbone dans le diagramme de Clapeyron, modèle de Van der Waals avec
   palier construit par la règle des aires égales) et simulateur « Gaz : du microscopique au macroscopique » :
   gaz de particules sans interaction (pression cinétique mesurée sur les parois), échelle mésoscopique
   (fluctuations du nombre de particules d'un petit volume, en 1/√N), écart au gaz parfait en coordonnées
   d'Amagat (diazote, équation d'état ajustée sur les mesures), compressibilité d'un liquide et d'un gaz.
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, R = 8.314, kB = 1.380649e-23, NA = 6.02214e23;
  const moins = t => String(t).replace(/-/g, '−');
  // Van der Waals (unités SI, grandeurs molaires) : P = RT/(V − b) − a/V²
  const vdw = (T, V, a, b) => R * T / (V - b) - a / (V * V);

  /* ================= Schémas du cours ================= */

  /* §4 — loi de Maxwell des vitesses : f(v) = 4π (m/(2πkT))^(3/2) v² exp(−m v²/(2kT)) */
  I.figure('th1-vitesses', {
    titre: 'Répartition des vitesses des molécules d\'un gaz : la vitesse quadratique croît comme √T',
    vue: [560, 280], vueEtroite: [360, 300],
    reglages: [
      { id: 'gaz', lib: 'Gaz', type: 'choix', options: [['he', 'hélium'], ['n2', 'diazote'], ['co2', 'dioxyde de carbone']], val: 'n2' },
      { id: 'T', lib: 'Température', min: 50, max: 1500, pas: 10, val: 300, fmt: v => nb(v, 0) + ' K' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, M = { he: 0.004, n2: 0.028, co2: 0.044 }[P.gaz], T = P.T, m = M / NA, vmax = 3500;
      const fv = (v, TT) => 4 * Math.PI * Math.pow(m / (TAU * kB * TT), 1.5) * v * v * Math.exp(-m * v * v / (2 * kB * TT));
      const vp = Math.sqrt(2 * R * T / M), u = Math.sqrt(3 * R * T / M), vm = Math.sqrt(8 * R * T / (Math.PI * M)), fmax = fv(Math.sqrt(2 * R * 100 / M), 100);     // échelle fixe (pic à 100 K) : la courbe s'aplatit quand T augmente
      const x0 = N ? 30 : 40, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = v => x0 + (x1 - x0) * v / vmax, Y = p => y0 - (y0 - y1) * p / (fmax * 1.12);
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [1000, 2000, 3000].forEach(v => texte(f.svg, X(v), y0 + 16, nb(v, 0), { class: 'lab-muted', 'text-anchor': 'middle' }));
      texte(f.svg, x1, y0 - 6, 'v (m/s)', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, x0 + 6, y1 - 8, 'proportion de molécules par m/s', { class: 'lab-muted' });
      const q = []; for(let i = 0; i <= 300; i++){ const v = vmax * i / 300; q.push([X(v), Y(Math.min(fmax * 1.12, fv(v, T)))]); }
      el('polyline', { points: I.pts(q), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      [[vp, 'sk-green', 'plus probable'], [u, 'sk-accent', 'quadratique u']].forEach(([v, cl, l], i) => { if(v < vmax){ const yv = Y(Math.min(fmax * 1.12, fv(v, T))); el('line', { x1: X(v), y1: y0, x2: X(v), y2: yv, class: cl, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' }); texte(f.svg, X(v) + (i ? 6 : -6), Math.max(y1, yv - 8 - 14 * i), l, { class: cl.replace('sk', 'lab'), 'text-anchor': i ? 'start' : 'end' }); } });
      texte(f.svg, 12, 22, 'vitesse quadratique u = √(3RT/M) = ' + nb(u, 0) + ' m/s', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'vitesse la plus probable ' + nb(vp, 0) + ' m/s ; vitesse moyenne ' + nb(vm, 0) + ' m/s' + (N ? '' : ' ; énergie cinétique moyenne 3kT/2 = ' + I.sci(1.5 * kB * T, 2) + ' J'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §8 — CO₂ dans le diagramme de Clapeyron (v massique) : isotherme de Van der Waals, palier (aires égales), gaz parfait */
  I.figure('th1-clapeyron', {
    titre: 'Isothermes du dioxyde de carbone : palier de liquéfaction sous la température critique',
    vue: [560, 320], vueEtroite: [360, 340],
    reglages: [{ id: 'T', lib: 'Température', min: 0, max: 60, pas: 1, val: 20, fmt: v => nb(v, 0) + ' °C' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, a = 0.364, b = 4.267e-5, M = 0.044, T = P.T + 273.15, Tc = 8 * a / (27 * R * b);
      const va = 0.9, vb = 16, pa = 0, pb = 120;       // L/kg, bar
      const x0 = N ? 40 : 50, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = v => x0 + (x1 - x0) * (v - va) / (vb - va), Y = p => y0 - (y0 - y1) * (p - pa) / (pb - pa);
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [4, 8, 12].forEach(v => texte(f.svg, X(v), y0 + 16, String(v), { class: 'lab-muted', 'text-anchor': 'middle' })); [40, 80].forEach(p => texte(f.svg, x0 - 4, Y(p) + 4, String(p), { class: 'lab-muted', 'text-anchor': 'end' }));
      texte(f.svg, x1, y0 - 6, 'v (L/kg)', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, x0 + 6, y1 - 8, 'P (bar)', { class: 'lab-muted' });
      const Pm = v => vdw(T, v * M / 1000, a, b) / 1e5;                 // v en L/kg → V molaire en m³/mol
      // palier : règle des aires égales (si T < Tc)
      let pal = null;
      if(T < Tc - 0.05){
        const Vs = []; for(let i = 0; i <= 4000; i++){ const V = b * 1.05 * Math.pow(400, i / 4000); Vs.push(V); }
        let Pmax = -Infinity, Pmin = Infinity; for(let i = 1; i < Vs.length - 1; i++){ const p0 = vdw(T, Vs[i - 1], a, b), p1 = vdw(T, Vs[i], a, b), p2 = vdw(T, Vs[i + 1], a, b); if(p1 > p0 && p1 > p2) Pmax = p1; if(p1 < p0 && p1 < p2) Pmin = p1; }      // branche liquide : minimum, puis maximum
        const racines = Ps => { const r = []; for(let i = 1; i < Vs.length; i++){ const s0 = vdw(T, Vs[i - 1], a, b) - Ps, s1 = vdw(T, Vs[i], a, b) - Ps; if(s0 * s1 <= 0){ let lo = Vs[i - 1], hi = Vs[i]; for(let k = 0; k < 50; k++){ const mi = (lo + hi) / 2; if((vdw(T, lo, a, b) - Ps) * (vdw(T, mi, a, b) - Ps) <= 0) hi = mi; else lo = mi; } r.push((lo + hi) / 2); } } return r; };
        const aire = Ps => { const r = racines(Ps); if(r.length < 3) return NaN; const v1 = r[0], v3 = r[r.length - 1]; return R * T * Math.log((v3 - b) / (v1 - b)) + a * (1 / v3 - 1 / v1) - Ps * (v3 - v1); };
        let lo = Math.max(Pmin, 1e3) + 1, hi = Pmax - 1;
        for(let k = 0; k < 60; k++){ const mi = (lo + hi) / 2, A = aire(mi); if(!isFinite(A)) break; if(A > 0) lo = mi; else hi = mi; }
        const Ps = (lo + hi) / 2, r = racines(Ps); if(r.length >= 3) pal = { P: Ps / 1e5, vl: r[0] / M * 1000, vg: r[r.length - 1] / M * 1000 };
      }
      if(pal) el('rect', { x: X(Math.max(va, pal.vl)), y: Y(pal.P), width: X(Math.min(vb, pal.vg)) - X(Math.max(va, pal.vl)), height: y0 - Y(pal.P), class: 'fl-accent2', opacity: 0.1 });
      // isotherme réelle (avec palier), boucle de Van der Waals en tirets fins, gaz parfait en pointillés
      const pts = [], boucle = []; for(let i = 0; i <= 500; i++){ const v = va + (vb - va) * i / 500, p = Pm(v); if(pal && v > pal.vl && v < pal.vg){ boucle.push([X(v), Y(Math.max(pa, Math.min(pb, p)))]); pts.push([X(v), Y(pal.P)]); } else if(p <= pb && p >= pa) pts.push([X(v), Y(p)]); }
      if(boucle.length) el('polyline', { points: I.pts(boucle), class: 'sk-muted', 'stroke-width': 1, fill: 'none', 'stroke-dasharray': '3 3' });
      el('polyline', { points: I.pts(pts), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      const gp = []; for(let i = 0; i <= 300; i++){ const v = va + (vb - va) * i / 300, p = R * T / (v * M / 1000) / 1e5; if(p <= pb) gp.push([X(v), Y(p)]); }
      el('polyline', { points: I.pts(gp), class: 'sk-green', 'stroke-width': 1.4, fill: 'none', 'stroke-dasharray': '2 4' });
      texte(f.svg, 12, 22, N ? (pal ? 'palier de liquéfaction à ' + nb(pal.P, 1) + ' bar' : 'T > ' + nb(Tc - 273.15, 0) + ' °C : plus de palier') : pal ? 'Sous la température critique (' + nb(Tc - 273.15, 0) + ' °C) : palier de liquéfaction à ' + nb(pal.P, 1) + ' bar' : 'Au-dessus de la température critique : plus de palier, fluide supercritique', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? (pal ? 'vL = ' + nb(pal.vl, 2) + ' ; vV = ' + nb(pal.vg, 1) + ' L/kg' : 'pointillés : gaz parfait') : pal ? 'liquide saturant ' + nb(pal.vl, 2) + ' L/kg, vapeur saturante ' + nb(pal.vg, 1) + ' L/kg ; pointillés verts : gaz parfait' : 'pointillés verts : gaz parfait à la même température', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  // Diazote réel (mode « Écart au gaz parfait ») : équation d'état ajustée, hors programme. Sphères dures
  // (Carnahan et Starling) et attraction en a/V², a et b variant lentement avec T ; ajustée sur les données
  // de référence du diazote de 150 à 1 000 K jusqu'à 600 bar (écart sur Z inférieur à 1 %), température de
  // Boyle 333 K (mesurée : 327 K). Le modèle de Van der Waals donnait −4 % à 300 K sous 100 bar (mesure : +0,5 %).
  const N2 = { a0: 0.1338, b0: 4.807e-5, n: 0.1578, m: 0.1121 };
  const abN2 = T => [N2.a0 * Math.pow(T / 300, -N2.n), N2.b0 * Math.pow(T / 300, -N2.m)];
  function Preel(V, T){ const [a, b] = abN2(T), e = b / (4 * V); return R * T / V * (1 + e + e * e - e * e * e) / Math.pow(1 - e, 3) - a / (V * V); }
  // volume molaire sous la pression p (P décroît avec V au-dessus de la température critique : dichotomie en ln V)
  function Vreel(T, p){ const b = abN2(T)[1]; let lo = Math.log(b / 4 * 1.0001), hi = Math.log(R * T / p * 3 + b); for(let i = 0; i < 64; i++){ const mi = (lo + hi) / 2; if(Preel(Math.exp(mi), T) > p) lo = mi; else hi = mi; } return Math.exp((lo + hi) / 2); }
  const Zreel = (T, p) => p * Vreel(T, p) / (R * T);
  // température de Boyle du modèle : second coefficient du viriel b(T) − a(T)/(R T) nul
  const TBOYLE = (() => { let lo = 200, hi = 500; for(let i = 0; i < 50; i++){ const mi = (lo + hi) / 2, [a, b] = abN2(mi); if(b - a / (R * mi) < 0) lo = mi; else hi = mi; } return (lo + hi) / 2; })();

  (function(){
    const $ = id => document.getElementById('thermo1-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'cinetique', st = null, cle = '', ms = null, cleM = '';
    const P = {};
    const CTRL = { cinetique: ['N', 'T', 'L', 'anim'], meso: ['a', 'anim'], amagat: ['T'], compress: ['P'] };
    const TOUS = ['N', 'T', 'L', 'P', 'a', 'anim'];
    const NMESO = 3000, PAS = 0.05, NHIST = 200;      // mode « Échelle mésoscopique » : particules, intervalle entre deux comptages, comptages gardés
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('N-val').textContent = nb(P.N, 0); $('T-val').textContent = nb(P.T, 0) + ' K'; $('L-val').textContent = nb(100 * P.L, 0) + ' %'; $('P-val').textContent = nb(Math.pow(10, P.P), P.P < 1 ? 1 : 0) + ' bar'; $('a-val').textContent = nb(100 * P.a, 0) + ' % de la boîte'; $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    const moyenne = t => t.reduce((s, v) => s + v, 0) / t.length;
    const ecartType = t => { const m = moyenne(t); return Math.sqrt(t.reduce((s, v) => s + (v - m) * (v - m), 0) / t.length); };
    // vitesses tirées au hasard, isotropes (composantes gaussiennes d'écart type s)
    function tirer(q, s){ const a = Math.random() * TAU, v = s * Math.sqrt(-2 * Math.log(Math.random() + 1e-12)); q.vx = v * Math.cos(a); q.vy = v * Math.sin(a); return q; }

    // --- Pression cinétique : gaz 2D sans interaction (unités réduites : m = 1, k = 1, vitesse quadratique ∝ √T) ; boîte L × 1
    function initGaz(){
      const N = Math.round(P.N), s = Math.sqrt(P.T / 300) * 0.6; st = { p: [], imp: 0, tps: 0, hist: [], L: P.L };
      for(let i = 0; i < N; i++) st.p.push(tirer({ x: Math.random() * P.L, y: Math.random() }, s));
      prechauffer();
    }
    function avancer(dt){
      const L = P.L; let imp = 0;
      st.p.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt;
        if(q.x < 0){ q.x = -q.x; q.vx = -q.vx; imp += 2 * Math.abs(q.vx); } if(q.x > L){ q.x = 2 * L - q.x; q.vx = -q.vx; imp += 2 * Math.abs(q.vx); }
        if(q.y < 0){ q.y = -q.y; q.vy = -q.vy; imp += 2 * Math.abs(q.vy); } if(q.y > 1){ q.y = 2 - q.y; q.vy = -q.vy; imp += 2 * Math.abs(q.vy); } });
      st.imp += imp; st.tps += dt;
      // pression mesurée : quantité de mouvement reçue par les parois, par unité de temps et de longueur de paroi (périmètre 2 (L + 1))
      if(st.tps > 0.5){ st.hist.push(st.imp / (st.tps * 2 * (L + 1))); if(st.hist.length > 120) st.hist.shift(); st.imp = 0; st.tps = 0; }
    }
    // premières mesures calculées d'emblée : le graphe est rempli même sans animation
    function prechauffer(){ for(let i = 0; i < 1000; i++) avancer(0.02); }

    // --- Échelle mésoscopique : NMESO particules sans interaction dans une boîte carrée de côté 1 ; on compte celles du carré central de côté a
    function initMeso(){ ms = { p: [], hist: [], t: 0 }; for(let i = 0; i < NMESO; i++) ms.p.push(tirer({ x: Math.random(), y: Math.random() }, 0.6)); }
    // déplacement rectiligne et réflexions élastiques sur les parois (repliement de la position)
    function deplacer(q, dt){ let x = q.x + q.vx * dt, y = q.y + q.vy * dt; const kx = Math.floor(x), ky = Math.floor(y); x -= kx; y -= ky; if(kx & 1){ x = 1 - x; q.vx = -q.vx; } if(ky & 1){ y = 1 - y; q.vy = -q.vy; } q.x = x; q.y = y; }
    const dedans = q => Math.abs(q.x - 0.5) < P.a / 2 && Math.abs(q.y - 0.5) < P.a / 2;
    function compter(){ let n = 0; ms.p.forEach(q => { if(dedans(q)) n++; }); ms.hist.push(n); if(ms.hist.length > NHIST) ms.hist.shift(); }
    function avancerMeso(dt){ ms.p.forEach(q => deplacer(q, dt)); ms.t += dt; if(ms.t >= PAS){ ms.t = 0; compter(); } }
    function prechaufferMeso(){ ms.hist = []; for(let i = 0; i < NHIST; i++){ ms.p.forEach(q => deplacer(q, PAS)); compter(); } }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 640, gx = compact ? 50 : 64;
      // boîte de particules à gauche (en haut sur un écran étroit), graphe à droite (en bas)
      const boite = () => { const bh = compact ? H * 0.5 - 40 : H - 80, bwm = compact ? W - 40 : W * 0.5; return { s: Math.min(bh, bwm), bx: 20, by: 40 }; };
      const cadre = () => compact ? { x: gx, y: H * 0.5 + 30, l: W - gx - 18, h: H * 0.5 - 70 } : { x: W * 0.55 + 50, y: 40, l: W * 0.45 - 66, h: H - 90 };

      if(mode === 'cinetique'){
        const k = mode + P.N + P.T;
        if(k !== cle || !st){ cle = k; initGaz(); }
        if(st.L !== P.L){      // la boîte change de largeur : particules ramenées dedans, nouvelle série de mesures
          st.p.forEach(q => { if(q.x > P.L) q.x = P.L * Math.random(); }); st.L = P.L; st.hist = []; st.imp = 0; st.tps = 0; prechauffer();
        }
        const { s, bx, by } = boite();
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2.4; ctx.strokeRect(bx, by, s * P.L, s);
        ctx.fillStyle = T.chap; st.p.forEach(q => { ctx.beginPath(); ctx.arc(bx + q.x * s, by + q.y * s, 3, 0, TAU); ctx.fill(); });
        // théorie (2D) : P × aire = N k T, avec k T = ⟨v²⟩/2 (m = 1)
        const n = st.p.length, vx2 = st.p.reduce((a, q) => a + q.vx * q.vx, 0) / n, vy2 = st.p.reduce((a, q) => a + q.vy * q.vy, 0) / n, v2 = vx2 + vy2, Pth = n * (v2 / 2) / P.L;
        const g = cadre();
        const G = I.graphe(T, g, { xmin: 0, xmax: 120, ymin: 0, ymax: Pth * 2, nx: 4, ny: 4, fmtX: null, fmtY: v => nb(v / Pth, 1), titreY: 'P mesurée / P théorique', titreX: 'temps' });
        ctx.strokeStyle = C.green; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(g.x, G.Y(Pth)); ctx.lineTo(g.x + g.l, G.Y(Pth)); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); st.hist.forEach((p, i) => { const y = G.Y(Math.min(2 * Pth, p)); i ? ctx.lineTo(G.X(i), y) : ctx.moveTo(G.X(i), y); }); ctx.stroke();
        const moy = st.hist.length ? moyenne(st.hist) : NaN, fl = st.hist.length > 2 ? ecartType(st.hist) / moy : NaN;
        badge(n < 60 ? 'Peu de particules : la pression mesurée fluctue nettement autour de la valeur théorique' : 'La pression naît des chocs sur les parois : elle croît avec la densité et l\'agitation (température)');
        info([['Pression mesurée / théorique (moyenne)', isFinite(moy) ? nb(moy / Pth, 3) : 'mesure en cours'], ['Fluctuation de la mesure (écart type relatif)', isFinite(fl) ? nb(100 * fl, 1) + ' %' : 'mesure en cours'], ['Isotropie : ⟨vx²⟩ / ⟨vy²⟩ (1 attendu)', nb(vx2 / vy2, 2)], ['Vitesse quadratique (unités réduites)', nb(Math.sqrt(v2), 3)], ['Pression théorique (2D) N k T / A', nb(Pth, 2) + ' (unités réduites)']]);
        dessiner.etat = { mode, ratio: moy / Pth, fluct: fl };
      }

      if(mode === 'meso'){
        if(!ms){ initMeso(); cleM = ''; }
        if(cleM !== String(P.a)){ cleM = String(P.a); prechaufferMeso(); }
        const { s, bx, by } = boite(), h = P.a / 2;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2.4; ctx.strokeRect(bx, by, s, s);
        ctx.globalAlpha = 0.55; ctx.fillStyle = T.chap; ms.p.forEach(q => { if(!dedans(q)) ctx.fillRect(bx + q.x * s - 1.2, by + q.y * s - 1.2, 2.4, 2.4); });
        ctx.globalAlpha = 1; ctx.fillStyle = C.accent; ms.p.forEach(q => { if(dedans(q)) ctx.fillRect(bx + q.x * s - 1.6, by + q.y * s - 1.6, 3.2, 3.2); });
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.strokeRect(bx + (0.5 - h) * s, by + (0.5 - h) * s, P.a * s, P.a * s);
        ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
        ctx.fillText('3 000 particules ; encadré : volume compté', bx, by - 8);
        const Nm = NMESO * P.a * P.a, th = 1 / Math.sqrt(Nm), g = cadre();
        const G = I.graphe(T, g, { xmin: 0, xmax: NHIST, ymin: 0, ymax: 2, nx: 4, ny: 4, fmtX: null, fmtY: v => nb(v, 1), titreY: 'N / ⟨N⟩ dans le carré', titreX: 'temps' });
        // bande ±1/√⟨N⟩ autour de 1
        ctx.fillStyle = C.green; ctx.globalAlpha = 0.14; const yh = G.Y(Math.min(2, 1 + th)), yb = G.Y(Math.max(0, 1 - th)); ctx.fillRect(g.x, yh, g.l, yb - yh); ctx.globalAlpha = 1;
        ctx.strokeStyle = C.green; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(g.x, G.Y(1)); ctx.lineTo(g.x + g.l, G.Y(1)); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = C.accent; ctx.lineWidth = 1.8; ctx.beginPath(); ms.hist.forEach((n, i) => { const y = G.Y(Math.min(2, n / Nm)); i ? ctx.lineTo(G.X(i), y) : ctx.moveTo(G.X(i), y); }); ctx.stroke();
        legende(ctx, C, g.x + 12, g.y + g.h - 12, [['bande 1 ± 1/√⟨N⟩', C.green, true]]);
        const mes = ms.hist.length > 2 ? ecartType(ms.hist) / moyenne(ms.hist) : NaN, cote = Math.cbrt(Nm / 2.5e25) * 1e9;
        badge(Nm < 30 ? 'Peu de particules dans le volume compté : leur nombre fluctue fortement, aucune densité locale stable' : 'Plus le volume compté contient de particules, plus les fluctuations relatives sont faibles (≈ 1/√N)');
        info([['Nombre moyen de particules dans le carré ⟨N⟩', nb(Nm, Nm < 10 ? 1 : 0)], ['Fluctuation relative mesurée (écart type / moyenne)', isFinite(mes) ? nb(100 * mes, 1) + ' %' : 'mesure en cours'], ['Prévision 1/√⟨N⟩', nb(100 * th, 1) + ' %'], ['Cube d\'air (1 bar, 20 °C) contenant ⟨N⟩ molécules', 'côté ' + nb(cote, 1) + ' nm'], ['Cube d\'air de 1 µm de côté', '2,5 × 10⁷ molécules, fluctuation 0,02 %']]);
        dessiner.etat = { mode, N: Nm, mesure: mes, prevision: th };
      }

      if(mode === 'amagat'){
        // diazote réel (équation d'état ajustée, voir plus haut) : P V_m / (R T) en fonction de P
        const g = { x: gx, y: 30, l: W - gx - 18, h: H - 80 };
        const G = I.graphe(T, g, { xmin: 0, xmax: 600, ymin: 0.4, ymax: 1.9, nx: 6, ny: 5, fmtX: v => nb(v, 0), fmtY: v => nb(v, 1), titreY: 'P V / (n R T)', titreX: 'P (bar)' });
        const iso = (TT, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for(let i = 1; i <= 150; i++){ const p = 6e7 * i / 150, z = Math.min(1.9, Zreel(TT, p)); i > 1 ? ctx.lineTo(G.X(p / 1e5), G.Y(z)) : ctx.moveTo(G.X(p / 1e5), G.Y(z)); } ctx.stroke(); };
        [200, 300, 500].forEach(TT => iso(TT, C.grid, 1.4)); iso(P.T, T.chap, 2.8);
        ctx.strokeStyle = C.green; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(g.x, G.Y(1)); ctx.lineTo(g.x + g.l, G.Y(1)); ctx.stroke(); ctx.setLineDash([]);
        legende(ctx, C, g.x + 12, g.y + 14, [['diazote à ' + nb(P.T, 0) + ' K', T.chap], ['gaz parfait', C.green, true], ['200, 300 et 500 K', C.grid]]);
        const z100 = Zreel(P.T, 1e7), z1 = Zreel(P.T, 1e5), sg = z => (z >= 1 ? '+' : '−') + nb(Math.abs(100 * (z - 1)), Math.abs(z - 1) < 0.001 ? 2 : 1) + ' %';
        badge(P.T < TBOYLE ? 'Sous la température de Boyle : les attractions dominent d\'abord, P V baisse puis remonte' : 'Au-dessus de la température de Boyle : le volume propre des molécules domine, P V augmente');
        info([['Écart au gaz parfait sous 1 bar', sg(z1) + ' (gaz parfait excellent)'], ['Écart au gaz parfait sous 100 bar', sg(z100)], ['Écart au gaz parfait sous 400 bar', sg(Zreel(P.T, 4e7))], ['Température de Boyle du modèle', nb(TBOYLE, 0) + ' K (mesurée : 327 K)'], ['Modèle', 'équation d\'état ajustée sur les mesures (hors programme)']]);
        dessiner.etat = { mode, z100 };
      }

      if(mode === 'compress'){
        // V/V₀ de l'eau (χ_T = 4,6 × 10⁻¹⁰ Pa⁻¹) et de l'air (gaz parfait) à 20 °C, de 1 à 1 000 bar
        const chi = 4.6e-10, g = { x: gx, y: 30, l: W - gx - 18, h: H - 80 }, p = Math.pow(10, P.P);
        const G = I.graphe(T, g, { xmin: 0, xmax: 3, ymin: 0, ymax: 1.05, nx: 3, ny: 4, fmtX: v => nb(Math.pow(10, v), 0) + ' bar', fmtY: v => nb(v, 2), titreY: 'volume / volume sous 1 bar', titreX: 'P (log)' });
        const c = (fn, col) => { ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 0; i <= 300; i++){ const l = 3 * i / 300, pp = Math.pow(10, l); i ? ctx.lineTo(G.X(l), G.Y(fn(pp))) : ctx.moveTo(G.X(l), G.Y(fn(pp))); } ctx.stroke(); };
        c(pp => Math.exp(-chi * (pp - 1) * 1e5), C.accent2); c(pp => 1 / pp, T.chap);
        [[Math.exp(-chi * (p - 1) * 1e5), C.accent2], [1 / p, T.chap]].forEach(([v, col]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(G.X(P.P), G.Y(v), 5, 0, TAU); ctx.fill(); });
        legende(ctx, C, g.x + g.l - 220, g.y + 14, [['eau liquide', C.accent2], ['air (gaz parfait)', T.chap]]);
        badge('Un liquide est très peu compressible : modèle de phase condensée incompressible');
        info([['Pression', nb(p, p < 10 ? 1 : 0) + ' bar'], ['Volume de l\'eau', nb(100 * Math.exp(-chi * (p - 1) * 1e5), 2) + ' % du volume initial'], ['Volume de l\'air', nb(100 / p, p > 100 ? 2 : 1) + ' % du volume initial'], ['Coefficient de compressibilité de l\'eau χT', '4,6 × 10⁻¹⁰ Pa⁻¹'], ['Coefficient de l\'air (gaz parfait) 1/P', I.sci(1 / (p * 1e5), 2) + ' Pa⁻¹']]);
        dessiner.etat = { mode };
      }
    }
    window.drawThermo1 = dessiner;

    document.querySelectorAll('#thermo1-simu [data-thermo1-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.thermo1Mode; cle = '';
      document.querySelectorAll('#thermo1-simu [data-thermo1-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
      if(P.anim) I.relancer();
    }));
    document.querySelectorAll('#thermo1-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && (mode === 'cinetique' || mode === 'meso') && I.affiche(canvas), avance: dt => { const d = Math.min(dt, 0.05); if(mode === 'cinetique' && st) avancer(d); else if(mode === 'meso' && ms) avancerMeso(d); dessiner(); } });
    lire();
  })();
})();
