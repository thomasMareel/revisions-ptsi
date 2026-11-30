/* ===== Introduction à la thermodynamique, 1ʳᵉ année (thermo1, préfixe thermo1) =====
   Schémas interactifs du cours (§4 : répartition des vitesses moléculaires, vitesse quadratique ;
   §8 : isothermes du dioxyde de carbone dans le diagramme de Clapeyron, modèle de Van der Waals avec
   palier construit par la règle des aires égales) et simulateur « Gaz : du microscopique au macroscopique » :
   gaz de particules sans interaction (pression cinétique mesurée sur les parois), écart au gaz parfait en
   coordonnées d'Amagat (diazote, modèle de Van der Waals), compressibilité d'un liquide et d'un gaz.
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, R = 8.314, kB = 1.380649e-23, NA = 6.02214e23;
  const moins = t => String(t).replace(/-/g, '−');
  // Van der Waals (unités SI, grandeurs molaires) : P = RT/(V − b) − a/V²
  const vdw = (T, V, a, b) => R * T / (V - b) - a / (V * V);
  // volume molaire de la phase gazeuse sous P (racine la plus grande, Newton depuis le gaz parfait)
  function Vgaz(T, P, a, b){ let V = R * T / P + b; for(let i = 0; i < 60; i++){ const f = vdw(T, V, a, b) - P, d = -R * T / (V - b) ** 2 + 2 * a / V ** 3; const Vn = V - f / d; V = Vn > b * 1.0001 ? Vn : (V + b) / 2; } return V; }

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
  (function(){
    const $ = id => document.getElementById('thermo1-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'cinetique', st = null, cle = '';
    const P = {};
    const CTRL = { cinetique: ['N', 'T', 'L', 'anim'], amagat: ['T'], compress: ['P'] };
    const TOUS = ['N', 'T', 'L', 'P', 'anim'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('N-val').textContent = nb(P.N, 0); $('T-val').textContent = nb(P.T, 0) + ' K'; $('L-val').textContent = nb(100 * P.L, 0) + ' %'; $('P-val').textContent = nb(Math.pow(10, P.P), P.P < 1 ? 1 : 0) + ' bar'; $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    // gaz 2D sans interaction (unités réduites : m = 1, k = 1, vitesse quadratique ∝ √T) ; boîte L × 1
    function initGaz(){
      const N = Math.round(P.N), s = Math.sqrt(P.T / 300) * 0.6; st = { p: [], imp: 0, tps: 0, hist: [] };
      for(let i = 0; i < N; i++){ const a = Math.random() * TAU, v = s * Math.sqrt(-2 * Math.log(Math.random() + 1e-12)); st.p.push({ x: Math.random() * P.L, y: Math.random(), vx: v * Math.cos(a), vy: v * Math.sin(a) }); }
    }
    function avancer(dt){
      if(mode !== 'cinetique' || !st) return;
      const L = P.L; let imp = 0;
      st.p.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt;
        if(q.x < 0){ q.x = -q.x; q.vx = -q.vx; imp += 2 * Math.abs(q.vx); } if(q.x > L){ q.x = 2 * L - q.x; q.vx = -q.vx; imp += 2 * Math.abs(q.vx); }
        if(q.y < 0){ q.y = -q.y; q.vy = -q.vy; imp += 2 * Math.abs(q.vy); } if(q.y > 1){ q.y = 2 - q.y; q.vy = -q.vy; imp += 2 * Math.abs(q.vy); } });
      st.imp += imp; st.tps += dt;
      if(st.tps > 0.5){ const Pmes = st.imp / (st.tps * 2 * (L + 1)); st.hist.push(Pmes); if(st.hist.length > 120) st.hist.shift(); st.imp = 0; st.tps = 0; }
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 640, gx = compact ? 50 : 64;

      if(mode === 'cinetique'){
        const k = mode + P.N + P.T;
        if(k !== cle || !st){ cle = k; initGaz(); }
        // la boîte change de largeur : on ramène les particules dedans
        st.p.forEach(q => { if(q.x > P.L) q.x = P.L * Math.random(); });
        const bh = compact ? H * 0.5 - 40 : H - 80, bwm = compact ? W - 40 : W * 0.5, s = Math.min(bh, bwm), bx = 20, by = 40;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2.4; ctx.strokeRect(bx, by, s * P.L, s);
        ctx.fillStyle = T.chap; st.p.forEach(q => { ctx.beginPath(); ctx.arc(bx + q.x * s, by + q.y * s, 3, 0, TAU); ctx.fill(); });
        // théorie (2D) : P × aire = N k T, avec k T = ⟨v²⟩/2 (m = 1)
        const v2 = st.p.reduce((a, q) => a + q.vx * q.vx + q.vy * q.vy, 0) / st.p.length, Pth = st.p.length * (v2 / 2) / P.L;
        const g = compact ? { x: gx, y: H * 0.5 + 30, l: W - gx - 18, h: H * 0.5 - 70 } : { x: W * 0.55 + 50, y: 40, l: W * 0.45 - 66, h: H - 90 };
        const G = I.graphe(T, g, { xmin: 0, xmax: 120, ymin: 0, ymax: Pth * 2, nx: 4, ny: 4, fmtX: null, fmtY: v => nb(v / Pth, 1), titreY: 'pression mesurée / N k T / A', titreX: 'temps' });
        ctx.strokeStyle = C.green; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(g.x, G.Y(Pth)); ctx.lineTo(g.x + g.l, G.Y(Pth)); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); st.hist.forEach((p, i) => i ? ctx.lineTo(G.X(i), G.Y(p)) : ctx.moveTo(G.X(i), G.Y(p))); ctx.stroke();
        const moy = st.hist.length ? st.hist.reduce((a, b) => a + b, 0) / st.hist.length : NaN;
        badge('La pression naît des chocs sur les parois : elle croît avec la densité et l\'agitation (température)');
        info([['Rapport mesuré / théorique (moyenne)', isFinite(moy) ? nb(moy / Pth, 3) : 'mesure en cours'], ['Vitesse quadratique (unités réduites)', nb(Math.sqrt(v2), 3)], ['Densité N / aire', nb(st.p.length / P.L, 0)], ['Pression théorique (2D) N k T / A', nb(Pth, 2) + ' (unités réduites)'], ['Modèle', 'particules ponctuelles sans interaction (gaz parfait)']]);
        dessiner.etat = { mode, ratio: moy / Pth };
      }

      if(mode === 'amagat'){
        // diazote, Van der Waals : a = 0,137 Pa·m⁶/mol², b = 3,87 × 10⁻⁵ m³/mol ; P V_m / (R T) en fonction de P
        const a = 0.137, b = 3.87e-5, Tb = a / (R * b), g = { x: gx, y: 30, l: W - gx - 18, h: H - 80 };
        const G = I.graphe(T, g, { xmin: 0, xmax: 600, ymin: 0.6, ymax: 1.6, nx: 6, ny: 5, fmtX: v => nb(v, 0), fmtY: v => nb(v, 1), titreY: 'P V / (n R T)', titreX: 'P (bar)' });
        const iso = (TT, c, w, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); for(let i = 1; i <= 200; i++){ const p = 6e7 * i / 200, V = Vgaz(TT, p, a, b), z = p * V / (R * TT); i > 1 ? ctx.lineTo(G.X(p / 1e5), G.Y(z)) : ctx.moveTo(G.X(p / 1e5), G.Y(z)); } ctx.stroke(); ctx.setLineDash([]); };
        [200, 300, 500].forEach(TT => iso(TT, C.grid, 1.4)); iso(P.T, T.chap, 2.8);
        ctx.strokeStyle = C.green; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(g.x, G.Y(1)); ctx.lineTo(g.x + g.l, G.Y(1)); ctx.stroke(); ctx.setLineDash([]);
        legende(ctx, C, g.x + 12, g.y + 14, [['diazote à ' + nb(P.T, 0) + ' K (Van der Waals)', T.chap], ['gaz parfait', C.green, true], ['200, 300 et 500 K', C.grid]]);
        const z100 = 1e7 * Vgaz(P.T, 1e7, a, b) / (R * P.T);
        badge(P.T < Tb ? 'Sous la température de Boyle : les attractions dominent d\'abord, P V baisse' : 'Au-dessus de la température de Boyle : la taille des molécules domine, P V augmente');
        info([['Écart au gaz parfait sous 100 bar', (z100 >= 1 ? '+' : '−') + nb(Math.abs(100 * (z100 - 1)), 1) + ' %'], ['Sous 1 bar', nb(100 * Math.abs(1e5 * Vgaz(P.T, 1e5, a, b) / (R * P.T) - 1), 2) + ' % (gaz parfait excellent)'], ['Température de Boyle du modèle a/(R b)', nb(Tb, 0) + ' K (mesurée : 327 K)'], ['Covolume b (volume propre des molécules)', '38,7 cm³/mol'], ['Modèle', 'Van der Waals, hors programme']]);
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
    }));
    document.querySelectorAll('#thermo1-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && mode === 'cinetique' && I.affiche(canvas), avance: dt => { avancer(Math.min(dt, 0.05)); dessiner(); } });
    lire();
  })();
})();
