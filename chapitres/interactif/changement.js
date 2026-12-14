/* ===== Changements d'état, 1ʳᵉ année (changement, préfixe ce) =====
   Schémas interactifs du cours (§2 : diagramme (P, T) de l'eau, phase d'un état choisi ; §5 : règle des
   moments sur un palier de vaporisation) et simulateur « Changements d'état de l'eau » : courbe
   d'échauffement de la glace à la vapeur sous une pression choisie, isotherme et palier dans le diagramme
   (P, v), tube scellé chauffé à volume constant (remplissage, pression), bilan d'un glaçon dans de l'eau
   (quatre issues, entropie créée). Données : équations de saturation, de sublimation et de fusion de
   l'IAPWS ; table de saturation (volumes massiques, enthalpie de vaporisation) des tables usuelles,
   interpolée. Socle : commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');

  /* ---------- données de l'eau ---------- */
  const Tt = 273.16, Pt = 611.657, Tc = 647.096, Pc = 22.064e6;
  // vaporisation (Wagner et Pruss) ; sublimation et fusion (glace I) : IAPWS 2008-2011
  function Psat(T){ const t = 1 - T / Tc, a = [-7.85951783, 1.84408259, -11.7866497, 22.6807411, -15.9618719, 1.80122502];
    return Pc * Math.exp(Tc / T * (a[0] * t + a[1] * t ** 1.5 + a[2] * t ** 3 + a[3] * t ** 3.5 + a[4] * t ** 4 + a[5] * t ** 7.5)); }
  function Psub(T){ const th = T / Tt; return Pt * Math.exp((-21.2144006 * th ** 0.00333333333 + 27.3203819 * th ** 1.20666667 - 6.1059813 * th ** 1.70333333) / th); }
  function Pfus(T){ const th = T / Tt; return Pt * (1 + 1.19539337e6 * (1 - th ** 3) + 8.08183159e4 * (1 - th ** 25.75) + 3.3382686e3 * (1 - th ** 103.75)); }
  function Tfus(P){ let a = 251.2, b = Tt; for(let i = 0; i < 60; i++){ const m = (a + b) / 2; if(Pfus(m) > P) a = m; else b = m; } return (a + b) / 2; }   // P ≤ 210 MPa
  function phase(T, P){
    if(T >= Tc && P >= Pc) return 'fluide supercritique';
    if(P >= Pt && P <= 2.08e8 && T < Tfus(P)) return 'solide (glace)';
    if(T < Tt) return P > Psub(T) ? 'solide (glace)' : 'vapeur';
    if(T >= Tc) return 'gaz (au-delà de la température critique)';
    return P > Psat(T) ? 'liquide' : 'vapeur';
  }
  // table de saturation de l'eau (tables usuelles, IAPWS-95) : θ (°C), vL et vV (L/kg), Δh_vap (kJ/kg)
  const VS = [[0.01, 1.0002, 205990, 2500.9], [10, 1.0003, 106320, 2477.2], [20, 1.0018, 57762, 2453.5], [30, 1.0044, 32879, 2429.8], [40, 1.0079, 19515, 2406.0],
    [50, 1.0121, 12026, 2382.0], [60, 1.0171, 7667, 2357.7], [70, 1.0228, 5039.6, 2333.0], [80, 1.0292, 3405.3, 2308.0], [90, 1.0361, 2359.3, 2282.5],
    [100, 1.0435, 1672.0, 2257.0], [110, 1.0516, 1209.4, 2229.7], [120, 1.0603, 891.33, 2202.1], [130, 1.0697, 668.08, 2173.7], [140, 1.0798, 508.50, 2144.1],
    [150, 1.0905, 392.48, 2113.8], [160, 1.1020, 306.80, 2082.0], [170, 1.1143, 242.60, 2048.8], [180, 1.1274, 193.85, 2014.2], [190, 1.1415, 156.36, 1977.9],
    [200, 1.1565, 127.21, 1939.8], [210, 1.1727, 104.41, 1899.7], [220, 1.1902, 86.09, 1857.4], [230, 1.2090, 71.50, 1812.8], [240, 1.2295, 59.70, 1765.5],
    [250, 1.2517, 50.08, 1715.3], [260, 1.2761, 42.20, 1661.8], [270, 1.3030, 35.70, 1604.6], [280, 1.3328, 30.46, 1543.2], [290, 1.3663, 25.62, 1476.9],
    [300, 1.4042, 21.66, 1404.8], [310, 1.4479, 18.33, 1325.9], [320, 1.4990, 15.47, 1238.5], [330, 1.5606, 12.98, 1140.3], [340, 1.6383, 10.78, 1027.3],
    [350, 1.7411, 8.806, 893.3], [360, 1.8946, 6.950, 720.1], [370, 2.2152, 4.953, 438.4]];
  const TCc = 373.946, VC = 3.106;   // point critique : θ (°C), v (L/kg)
  // interpolation : vL et Δh_vap linéaires, vV en logarithme ; au-delà de 360 °C, écarts des masses volumiques des deux phases à
  // celle du point critique en (Tc − T)^0,34 (sommet arrondi de la cloche ; écart de 2 % au plus avec la table à 370 °C)
  function satur(tc){
    if(tc >= TCc) return [VC, VC, 0];
    const D = VS[VS.length - 2];   // 360 °C
    if(tc > D[0]){ const u = (TCc - tc) / (TCc - D[0]), rc = 1 / VC; const w = Math.pow(u, 0.34); return [1 / (rc + (1 / D[1] - rc) * w), 1 / (rc - (rc - 1 / D[2]) * w), D[3] * Math.pow(u, 0.393)]; }
    for(let i = 0; i < VS.length - 1; i++){ const a = VS[i], b = VS[i + 1]; if(tc <= b[0]){ const u = Math.max(0, (tc - a[0]) / (b[0] - a[0])); return [a[1] + u * (b[1] - a[1]), Math.exp(Math.log(a[2]) + u * (Math.log(b[2]) - Math.log(a[2]))), a[3] + u * (b[3] - a[3])]; } }
    return [VC, VC, 0];
  }
  const vsat = tc => satur(tc).slice(0, 2), hvap = tc => satur(tc)[2];
  // température d'ébullition (K) sous la pression p (Pa)
  function Tsat(p){ let a = Tt, b = Tc; for(let i = 0; i < 60; i++){ const m = (a + b) / 2; if(Psat(m) < p) a = m; else b = m; } return (a + b) / 2; }
  const bar = P => P / 1e5;

  /* ================= Schémas du cours ================= */

  /* §2 — diagramme (P, T) de l'eau (P en échelle logarithmique), état choisi et sa phase */
  I.figure('ce-pt', {
    titre: 'Diagramme (P, T) de l\'eau : dans quelle phase est l\'eau ?',
    vue: [560, 340], vueEtroite: [360, 380],
    reglages: [
      { id: 'T', lib: 'Température', min: -40, max: 420, pas: 1, val: 20, fmt: v => moins(nb(v, 0)) + ' °C' },
      { id: 'lp', lib: 'Pression (échelle logarithmique)', min: 0, max: 8.5, pas: 0.05, val: 5, fmt: v => { const P = Math.pow(10, v); return P >= 1e5 ? nb(P / 1e5, P >= 1e6 ? 0 : 2) + ' bar' : nb(P, P < 10 ? 2 : 0) + ' Pa'; } }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Ta = 233, Tb = 693, la = 0, lb = 8.5;
      const x0 = N ? 46 : 60, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = T => x0 + (x1 - x0) * (T - Ta) / (Tb - Ta), Y = p => y0 - (y0 - y1) * (Math.log10(p) - la) / (lb - la);
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [0, 100, 200, 300, 400].forEach(t => texte(f.svg, X(t + 273.15), y0 + 16, t + ' °C', { class: 'lab-muted', 'text-anchor': 'middle' }));
      [[1, '1 Pa'], [1e3, '1 kPa'], [1e5, '1 bar'], [1e7, '100 bar']].forEach(([p, l]) => texte(f.svg, x0 - 4, Y(p) + 4, l, { class: 'lab-muted', 'text-anchor': 'end' }));
      el('line', { x1: x0, y1: Y(101325), x2: x1, y2: Y(101325), class: 'sk-dash' });
      const pts = (T0, T1, fn) => { const q = []; for(let i = 0; i <= 200; i++){ const T = T0 + (T1 - T0) * i / 200, p = fn(T); if(p > 1 && p < 3.2e8) q.push([X(T), Y(p)]); } return q; };
      el('polyline', { points: I.pts(pts(Tt, Tc, Psat)), class: 'sk-accent', 'stroke-width': 2.4, fill: 'none' });
      el('polyline', { points: I.pts(pts(Ta, Tt, Psub)), class: 'sk-chap', 'stroke-width': 2.4, fill: 'none' });
      el('polyline', { points: I.pts(pts(252, Tt, Pfus)), class: 'sk-ink', 'stroke-width': 2.4, fill: 'none' });
      el('circle', { cx: X(Tt), cy: Y(Pt), r: 4, class: 'fl-ink' }); texte(f.svg, X(Tt) + 6, Y(Pt) + 14, 'T', { class: 'lab-it' });
      el('circle', { cx: X(Tc), cy: Y(Pc), r: 4, class: 'fl-accent' }); texte(f.svg, X(Tc) - 6, Y(Pc) - 8, 'C', { class: 'lab-it', 'text-anchor': 'end' });
      if(!N){ texte(f.svg, X(250), Y(3e6), 'solide', { class: 'lab-muted', 'text-anchor': 'middle' }); texte(f.svg, X(420), Y(5e7), 'liquide', { class: 'lab-muted', 'text-anchor': 'middle' }); texte(f.svg, X(520), Y(30), 'vapeur', { class: 'lab-muted', 'text-anchor': 'middle' }); }
      const T = P.T + 273.15, p = Math.pow(10, P.lp), ph = phase(T, p);
      el('circle', { cx: X(T), cy: Y(p), r: 6.5, class: 'fl-green' });
      texte(f.svg, 12, 22, 'À ' + moins(nb(P.T, 0)) + ' °C et ' + (p >= 1e5 ? nb(bar(p), 2) + ' bar' : nb(p, 0) + ' Pa') + ' : ' + ph, { class: 'lab-b' });
      const info = T >= Tt && T < Tc ? 'pression de vapeur saturante à cette température : ' + (Psat(T) >= 1e5 ? nb(bar(Psat(T)), 3) + ' bar' : nb(Psat(T), 0) + ' Pa') : (T < Tt ? 'pression de sublimation : ' + nb(Psub(T), 2) + ' Pa' : 'au-delà du point critique, plus de changement d\'état liquide-vapeur');
      texte(f.svg, 12, 40, info, { class: 'lab-muted' });
      return {};
    }
  });

  /* §5 — palier à T : L (v_L), V (v_V), M ; titre x = LM/LV */
  I.figure('ce-moments', {
    titre: 'Règle des moments : titre en vapeur d\'un mélange liquide-vapeur',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'T', lib: 'Température du palier', min: 100, max: 370, pas: 5, val: 300, fmt: v => nb(v, 0) + ' °C' },
      { id: 'x', lib: 'Position de M sur le palier', min: 0, max: 1, pas: 0.01, val: 0.42, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, [vl, vv] = vsat(P.T), ps = bar(Psat(P.T + 273.15)), x = P.x, v = vl + x * (vv - vl), vm = vv * 1.25, pm = ps * 1.5;
      const x0 = N ? 40 : 56, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = u => x0 + (x1 - x0) * u / vm, Y = p => y0 - (y0 - y1) * p / pm;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      texte(f.svg, x1, y0 - 6, 'v (L/kg)', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, x0 + 6, y1 - 8, 'P (bar)', { class: 'lab-muted' });
      // courbe de saturation (cloche) en échelles linéaires, coupée au cadre
      const dome = []; for(let t = 1; t <= 373.9; t += 1){ const p = bar(Psat(t + 273.15)); if(p <= pm) dome.push([X(Math.min(vm, vsat(t)[1])), Y(p)]); }
      const domeL = []; for(let t = 1; t <= 373.9; t += 1){ const p = bar(Psat(t + 273.15)); if(p <= pm) domeL.push([X(vsat(t)[0]), Y(p)]); }
      el('polyline', { points: I.pts(domeL), class: 'sk-chap', 'stroke-width': 1.6, fill: 'none' }); el('polyline', { points: I.pts(dome.filter(q => q[0] < X(vm) - 0.5)), class: 'sk-chap', 'stroke-width': 1.6, fill: 'none' });
      el('line', { x1: X(vl), y1: Y(ps), x2: X(vv), y2: Y(ps), class: 'sk-ink', 'stroke-width': 2.4 });
      el('circle', { cx: X(vl), cy: Y(ps), r: 4.5, class: 'fl-accent2' }); el('circle', { cx: X(vv), cy: Y(ps), r: 4.5, class: 'fl-accent' }); el('circle', { cx: X(v), cy: Y(ps), r: 6, class: 'fl-green' });
      texte(f.svg, X(vl), Y(ps) - 12, 'L', { class: 'lab-it', 'text-anchor': 'middle' }); texte(f.svg, X(vv), Y(ps) - 12, 'V', { class: 'lab-it', 'text-anchor': 'middle' }); texte(f.svg, X(v), Y(ps) + 22, 'M', { class: 'lab-it', 'text-anchor': 'middle' });
      el('line', { x1: X(vl), y1: Y(ps) + 34, x2: X(v), y2: Y(ps) + 34, class: 'sk-accent2', 'stroke-width': 3 }); el('line', { x1: X(v), y1: Y(ps) + 40, x2: X(vv), y2: Y(ps) + 40, class: 'sk-accent', 'stroke-width': 3 });
      texte(f.svg, 12, 22, 'x = LM/LV = ' + nb(x, 2) + ' : ' + nb(100 * x, 0) + ' % de la masse en vapeur', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'Psat = ' + nb(ps, 1) + ' bar ; vL = ' + nb(vl, 2) + ' L/kg ; vV = ' + nb(vv, vv < 100 ? 1 : 0) + ' L/kg ; v = ' + nb(v, 2) + ' L/kg', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('ce-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'chauffage', t = 0;
    const P = {};
    const CTRL = { chauffage: ['m', 'Pw', 'P', 'anim'], palier: ['T', 'v'], tube: ['v0', 'T'], bilan: ['mg', 'Tg', 'mw', 'Tw'] };
    const TOUS = ['m', 'Pw', 'P', 'T', 'v', 'v0', 'mg', 'Tg', 'mw', 'Tw', 'anim'];
    // capacités thermiques massiques (kJ/(kg·K)), supposées constantes, et enthalpie de fusion (kJ/kg) ; T0 = 0 °C en kelvins
    const cG = 2.06, cL = 4.18, cV = 2.03, Lf = 334, T0 = 273.15;
    const val = (k, s) => { const e = $(k + '-val'); if(e) e.textContent = s; };
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      const v = Math.pow(10, P.v);
      val('m', nb(P.m, 2) + ' kg'); val('Pw', nb(P.Pw, 1) + ' kW'); val('P', nb(P.P, 3) + ' bar'); val('T', nb(P.T, 0) + ' °C');
      val('v', nb(v, v < 10 ? 2 : 0) + ' L/kg'); val('v0', nb(P.v0, 2) + ' L/kg'); val('mg', nb(P.mg, 0) + ' g'); val('Tg', moins(nb(P.Tg, 0)) + ' °C');
      val('mw', nb(P.mw, 0) + ' g'); val('Tw', nb(P.Tw, 0) + ' °C'); val('anim', P.anim ? 'oui' : 'non');
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const police = '13px "Source Sans 3", system-ui, sans-serif';
    const txt = (ctx, C, s, x, y, c, al, bl) => { ctx.font = police; ctx.fillStyle = c || C.ink; ctx.textAlign = al || 'left'; ctx.textBaseline = bl || 'middle'; ctx.fillText(s, x, y); };
    const pc = f => nb(100 * f, 0) + ' %';
    const duree = s => s < 60 ? nb(s, 0) + ' s' : nb(s / 60, 1) + ' min';
    // graduation « ronde » : pas de 1, 2 ou 5 × 10ⁿ, au plus nmax intervalles
    function axe(max, nmax){
      for(let e = -2; e < 6; e++) for(const k of [1, 2, 5]){ const pas = k * Math.pow(10, e), n = Math.ceil(max / pas - 1e-9); if(n <= nmax) return { max: n * pas, n: Math.max(1, n), pas }; }
      return { max, n: nmax, pas: max / nmax };
    }
    // récipient ouvert : couches (fraction de la hauteur, couleur, opacité) de bas en haut
    function recipient(ctx, C, x, y, w, h, couches){
      let yy = y + h; couches.forEach(([fr, c, a]) => { const hh = h * fr; ctx.fillStyle = c; ctx.globalAlpha = a; ctx.fillRect(x + 2, yy - hh, w - 4, hh); ctx.globalAlpha = 1; yy -= hh; });
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y); ctx.stroke();
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 64;

      if(mode === 'chauffage'){
        // de −20 °C (glace) à Ts + 20 °C (vapeur sèche), sous la pression P constante, puissance constante
        const m = P.m, Pw = P.Pw, Ts = Tsat(P.P * 1e5) - T0, Lv = hvap(Ts);
        const Ttab = [-20, 0, 0, Ts, Ts, Ts + 20], Q = [m * cG * 20, m * Lf, m * cL * Ts, m * Lv, m * cV * 20], cum = [0];
        Q.forEach(q => cum.push(cum[cum.length - 1] + q));
        const Qt = cum[5], tt = Qt / Pw;   // kJ ; kW → s
        const temp = q => { for(let i = 0; i < 5; i++) if(q <= cum[i + 1]){ const u = (q - cum[i]) / Q[i]; return Ttab[i] + u * (Ttab[i + 1] - Ttab[i]); } return Ttab[5]; };
        const tc = P.anim ? Math.min(t, tt) : 0.45 * tt, qc = Pw * tc;
        const lv = compact ? 0 : 160, g = { x: gx + lv, y: 34, l: W - gx - lv - 18, h: H - 84 };
        const ax = axe(tt / 60, compact ? 4 : 8), span = Ts + 70, pasY = span / 20 > 12 ? 40 : 20, ny = Math.ceil(span / pasY);
        const G = I.graphe(T, g, { xmin: 0, xmax: ax.max, ymin: -40, ymax: -40 + ny * pasY, nx: ax.n, ny, fmtX: v => nb(v, ax.pas < 1 ? 1 : 0), fmtY: v => moins(nb(v, 0)), titreY: 'température (°C)', titreX: 't (min)' });
        const Xq = q => G.X(q / Pw / 60);
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 0; i <= 500; i++){ const q = Qt * i / 500; i ? ctx.lineTo(Xq(q), G.Y(temp(q))) : ctx.moveTo(Xq(q), G.Y(temp(q))); } ctx.stroke();
        txt(ctx, C, 'fusion (0 °C)', Xq(cum[1]) + 4, G.Y(0) + 8, C.muted, 'left', 'top');
        txt(ctx, C, 'ébullition (' + nb(Ts, 1) + ' °C)', Math.min(Xq(cum[3]), g.x + g.l - 130), G.Y(Ts) - 12, C.muted, 'left', 'bottom');
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(Xq(qc), G.Y(temp(qc)), 6, 0, TAU); ctx.fill();
        // fractions des phases
        let fG = 1, fL = 0, fV = 0;
        if(qc > cum[1]){ const u = Math.min(1, (qc - cum[1]) / Q[1]); fG = 1 - u; fL = u; }
        if(qc > cum[3]){ const u = Math.min(1, (qc - cum[3]) / Q[3]); fL = 1 - u; fV = u; }
        if(!compact){
          recipient(ctx, C, 30, 80, 100, 220, [[fG * 0.6, C.accent2, 0.3], [fL * 0.6, C.accent2, 0.7], [Math.min(0.4, fV * 0.4 + 0.02), C.muted, 0.15]]);
          txt(ctx, C, 'glace ' + pc(fG), 30, 322, C.muted); txt(ctx, C, 'eau liquide ' + pc(fL), 30, 340, C.muted); txt(ctx, C, 'vapeur ' + pc(fV), 30, 358, C.muted);
        }
        const palier = (qc > cum[1] && qc < cum[2]) || (qc > cum[3] && qc < cum[4]);
        badge(palier ? 'Palier : le système reçoit de l\'énergie mais sa température ne change pas (changement d\'état)' : 'Échauffement d\'une seule phase : la température monte, d\'autant plus vite que la capacité thermique est faible', palier ? 'critique' : '');
        info([['Ébullition sous ' + nb(P.P, 3) + ' bar', nb(Ts, 1) + ' °C ; Δh vap = ' + nb(Lv, 0) + ' kJ/kg'],
          ['Énergie reçue', nb(qc / 1000, 2) + ' MJ sur ' + nb(Qt / 1000, 2) + ' MJ'],
          ['Fusion (m Δh fus)', nb(Q[1], 0) + ' kJ, en ' + duree(Q[1] / Pw)],
          ['Vaporisation (m Δh vap)', nb(Q[3], 0) + ' kJ, en ' + duree(Q[3] / Pw)],
          ['Composition ; température', 'glace ' + pc(fG) + ', liquide ' + pc(fL) + ', vapeur ' + pc(fV) + ' ; ' + moins(nb(temp(qc), 1)) + ' °C']]);
        if(t > 1.2 * tt) t = 0;   // courte pause en fin de courbe, puis on recommence
        dessiner.etat = { mode, Qt, Ts };
      }

      if(mode === 'palier'){
        // isotherme dans le diagramme (P, v), échelles logarithmiques ; liquide de compressibilité constante ; vapeur sèche :
        // gaz parfait corrigé P = rT/(v + b), qui passe par V (b = rT/Psat − vV) et rejoint le gaz parfait aux grands volumes
        const tcel = Math.min(P.T, 373), ps = bar(Psat(tcel + T0)), [vl, vv] = vsat(tcel), v = Math.pow(10, P.v);
        const K = 2.2e4 * Math.max(0.03, (TCc - tcel) / (TCc - 20));   // bar : inverse de la compressibilité du liquide (ordre de grandeur)
        const rT = 4.615 * (tcel + T0), bv = rT / ps - vv;   // r T en bar·L/kg (r = 461,5 J/(kg·K)) ; b en L/kg
        const Pv = u => u >= vv ? rT / (u + bv) : u >= vl ? ps : ps + K * Math.log(vl / u);
        const g = { x: gx, y: 34, l: W - gx - 18, h: H - 84 }, la = -0.3, lb = 5.5, pa = -2.5, pb = 3;
        const G = I.graphe(T, g, { xmin: la, xmax: lb, ymin: pa, ymax: pb, nx: 1, ny: 1, fmtX: null, fmtY: null, titreY: 'P (bar), échelle log', titreX: 'v (L/kg), échelle log' });
        // graduations par décades
        ctx.save(); ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.font = '12px "JetBrains Mono", ui-monospace, monospace'; ctx.fillStyle = C.muted;
        ['1', '10', '100', '10³', '10⁴', '10⁵'].forEach((l, e) => { const px = G.X(e); ctx.beginPath(); ctx.moveTo(px, g.y); ctx.lineTo(px, g.y + g.h); ctx.stroke(); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(l, px, g.y + g.h + 4); });
        ['0,01', '0,1', '1', '10', '100', '1 000'].forEach((l, j) => { const py = G.Y(j - 2); ctx.beginPath(); ctx.moveTo(g.x, py); ctx.lineTo(g.x + g.l, py); ctx.stroke(); ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(l, g.x - 5, py); });
        ctx.restore();
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        // courbe de saturation (cloche)
        const ts = []; for(let q = 0.01; q < 370; q += 2) ts.push(q); for(let q = 370; q < TCc; q += 0.05) ts.push(q); ts.push(TCc);
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1.6; ctx.beginPath();
        ts.forEach((q, i) => { const p = Math.log10(bar(Psat(q + T0))), x = Math.log10(vsat(q)[0]); i ? ctx.lineTo(G.X(x), G.Y(p)) : ctx.moveTo(G.X(x), G.Y(p)); });
        ts.slice().reverse().forEach(q => ctx.lineTo(G.X(Math.log10(vsat(q)[1])), G.Y(Math.log10(bar(Psat(q + T0)))))); ctx.stroke();
        // isotherme
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath();
        for(let i = 0; i <= 600; i++){ const q = la + (lb - la) * i / 600, p = Math.log10(Math.min(1e5, Pv(Math.pow(10, q)))); i ? ctx.lineTo(G.X(q), G.Y(p)) : ctx.moveTo(G.X(q), G.Y(p)); } ctx.stroke();
        [[vl, 'L'], [vv, 'V']].forEach(([u, l]) => { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(G.X(Math.log10(u)), G.Y(Math.log10(ps)), 3.5, 0, TAU); ctx.fill(); txt(ctx, C, l, G.X(Math.log10(u)) + (l === 'L' ? -8 : 8), G.Y(Math.log10(ps)) - 12, C.ink, l === 'L' ? 'right' : 'left'); });
        const pm = Pv(v);
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(P.v), G.Y(Math.min(pb - 0.02, Math.log10(pm))), 6, 0, TAU); ctx.fill();
        ctx.restore();
        txt(ctx, C, 'liquide', G.X(Math.log10(vl)) + 8, g.y + 14, C.muted);
        if(G.X(Math.log10(vv)) - G.X(Math.log10(vl)) > 120) txt(ctx, C, 'liquide + vapeur', G.X(Math.log10(Math.sqrt(vl * vv))), Math.min(g.y + g.h - 12, G.Y(Math.log10(ps)) + 22), C.muted, 'center');
        txt(ctx, C, 'vapeur sèche', g.x + g.l - 8, g.y + 14, C.muted, 'right');
        const x = v >= vv ? 1 : v <= vl ? 0 : (v - vl) / (vv - vl);
        badge(v > vv ? 'Vapeur sèche : la pression augmente quand on comprime' : v < vl ? 'Liquide : très peu compressible, la pression monte brutalement' : 'Sur le palier : la vapeur se liquéfie à pression constante', v >= vl && v <= vv ? 'critique' : '');
        info([['Pression de vapeur saturante à ' + nb(tcel, 0) + ' °C', nb(ps, ps < 1 ? 4 : 2) + ' bar'],
          ['Volumes massiques vL ; vV', nb(vl, 3) + ' ; ' + nb(vv, vv < 100 ? 2 : 0) + ' L/kg'],
          ['Titre en vapeur x', v > vv ? '1 (vapeur sèche)' : v < vl ? '0 (liquide seul)' : nb(x, 3)],
          ['Pression en M', pm > 1000 ? 'plus de 1 000 bar (hors du graphe)' : nb(pm, pm < 1 ? 4 : pm < 100 ? 2 : 0) + ' bar'],
          ['Part du volume occupée par la vapeur', v > vv ? '100 %' : v < vl ? '0 %' : nb(100 * x * vv / v, 1) + ' %']]);
        dessiner.etat = { mode, x, P: pm };
      }

      if(mode === 'tube'){
        // tube scellé de volume massique v₀ fixé : verticale du diagramme (P, v)
        const v0 = P.v0, tcel = P.T;
        // température où le contenu devient monophasé : vL(T) = v₀ (v₀ < vc) ou vV(T) = v₀ (v₀ > vc)
        let a = 0.01, b = TCc; for(let i = 0; i < 50; i++){ const mm = (a + b) / 2, [vl, vv] = vsat(mm); if(v0 < VC ? vl < v0 : vv > v0) a = mm; else b = mm; }
        const Tlim = (a + b) / 2, liq = v0 < VC;
        const etat = tc => { if(tc >= TCc) return { ph: 'super' }; if(tc >= Tlim) return liq ? { ph: 'liquide', x: 0, phi: 1 } : { ph: 'vapeur', x: 1, phi: 0 }; const [vl, vv] = vsat(tc), x = (v0 - vl) / (vv - vl); return { ph: 'diphasé', x, phi: (1 - x) * vl / v0 }; };
        const Plim = bar(Psat(Math.min(Tlim, TCc - 1e-6) + T0));
        const pression = tc => etat(tc).ph === 'diphasé' ? bar(Psat(tc + T0)) : liq ? Plim + 10 * (tc - Tlim) : Plim * (tc + T0) / (Tlim + T0);
        const lv = compact ? 0 : 170, g = { x: gx + lv, y: 34, l: W - gx - lv - 18, h: H - 84 };
        const G = I.graphe(T, g, { xmin: 0, xmax: 400, ymin: 0, ymax: 1, nx: compact ? 4 : 8, ny: 4, fmtX: v => nb(v, 0), fmtY: v => nb(v, 2), titreY: 'volume du liquide / volume du tube', titreX: 'T (°C)' });
        ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = C.muted; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(G.X(TCc), g.y); ctx.lineTo(G.X(TCc), g.y + g.h); ctx.stroke(); ctx.restore();
        txt(ctx, C, 'Tc', G.X(TCc) + 4, g.y + g.h / 2, C.muted, 'left');
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath();
        for(let i = 0; i <= 800; i++){ const tc = 0.01 + (TCc - 0.02) * i / 800, e = etat(tc); i ? ctx.lineTo(G.X(tc), G.Y(e.phi)) : ctx.moveTo(G.X(tc), G.Y(e.phi)); } ctx.stroke();
        const e = etat(tcel);
        if(e.ph !== 'super'){ ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(tcel), G.Y(e.phi), 6, 0, TAU); ctx.fill(); }
        else txt(ctx, C, 'au-delà de Tc : une seule phase', g.x + g.l / 2, g.y + 20, C.muted, 'center');
        if(!compact){
          const tx = 55, ty = 70, tw = 60, th = H - 180;
          const contour = () => { ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx, ty + th - tw / 2); ctx.arc(tx + tw / 2, ty + th - tw / 2, tw / 2, Math.PI, 0, true); ctx.lineTo(tx + tw, ty); ctx.closePath(); };
          ctx.save(); contour(); ctx.clip();
          if(e.ph === 'super'){ ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.3; ctx.fillRect(tx, ty, tw, th); }
          else {
            ctx.fillStyle = C.muted; ctx.globalAlpha = 0.12; ctx.fillRect(tx, ty, tw, th);
            ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.6; const hl = th * e.phi; ctx.fillRect(tx, ty + th - hl, tw, hl);
            ctx.globalAlpha = 1; if(e.phi > 0.005 && e.phi < 0.995){ ctx.strokeStyle = C.accent2; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, ty + th - hl); ctx.lineTo(tx + tw, ty + th - hl); ctx.stroke(); }
          }
          ctx.restore(); ctx.globalAlpha = 1;
          ctx.strokeStyle = C.ink; ctx.lineWidth = 2; contour(); ctx.stroke();
          txt(ctx, C, 'tube scellé', tx + tw / 2, ty + th + 22, C.muted, 'center');
          txt(ctx, C, nb(10 / v0, 1) + ' g pour 10 mL', tx + tw / 2, ty + th + 40, C.muted, 'center');
        }
        const pr = pression(tcel), proche = Math.abs(v0 - VC) < 0.15;
        let bt, bc = '';
        if(e.ph === 'super') bt = 'Au-delà du point critique : une seule phase, le fluide est supercritique';
        else if(e.ph === 'liquide'){ bt = 'Tube plein de liquide : la pression croît de plusieurs bars par kelvin (risque d\'éclatement)'; bc = 'critique'; }
        else if(e.ph === 'vapeur') bt = 'Plus de liquide : vapeur sèche, dont la pression croît lentement avec la température';
        else bt = proche ? 'v₀ ≈ vc : le ménisque reste vers le milieu du tube et disparaît au point critique' : liq ? 'v₀ < vc : le niveau du liquide finit par monter, et le liquide remplit tout le tube' : 'v₀ > vc : le niveau du liquide finit par baisser, et le liquide s\'évapore entièrement';
        badge(bt, bc);
        const ptxt = e.ph === 'diphasé' ? nb(pr, pr < 10 ? 2 : 1) + ' bar (pression de vapeur saturante)'
          : e.ph === 'liquide' ? '≈ ' + nb(pr, 0) + ' bar (environ +10 bar par kelvin)'
          : e.ph === 'vapeur' ? '≈ ' + nb(pr, 1) + ' bar (vapeur sèche à volume fixé)'
          : '≈ ' + nb(pr, 0) + ' bar (fluide supercritique)';
        info([['Volume massique v₀ (vc = 3,11 L/kg)', nb(v0, 2) + ' L/kg'],
          [liq ? 'Le liquide remplit le tube à' : 'La dernière goutte s\'évapore à', Tlim > TCc - 0.05 ? '374 °C (point critique)' : nb(Tlim, 0) + ' °C'],
          ['Volume du liquide / volume du tube', e.ph === 'super' ? 'sans objet (une seule phase)' : nb(e.phi, 3)],
          ['Titre en vapeur x', e.ph === 'diphasé' ? nb(e.x, 3) : e.ph === 'liquide' ? '0 (liquide seul)' : e.ph === 'vapeur' ? '1 (vapeur seule)' : 'sans objet'],
          ['Pression dans le tube à ' + nb(tcel, 0) + ' °C', ptxt]]);
        dessiner.etat = { mode, phi: e.phi, ph: e.ph, Tlim, P: pr };
      }

      if(mode === 'bilan'){
        // glaçon (mg à Tg) dans de l'eau (mw à Tw), calorimètre parfait, sous pression constante : ΔH = 0
        const mg = P.mg / 1000, mw = P.mw / 1000, Tg = P.Tg, Tw = P.Tw;
        const Qd = mw * cL * Tw, Qg = mg * cG * (-Tg), Qf = mg * Lf;   // kJ
        let cas, Tf, fondu = 0, gele = 0;
        if(Qd >= Qg + Qf){ cas = 1; fondu = mg; Tf = (Qd - Qg - Qf) / ((mw + mg) * cL); }
        else if(Qd >= Qg){ cas = 2; fondu = (Qd - Qg) / Lf; Tf = 0; }
        else if(Qd + mw * Lf >= Qg){ cas = 3; gele = (Qg - Qd) / Lf; Tf = 0; }
        else { cas = 4; gele = mw; Tf = (cL * mw * Tw + mw * Lf + mg * cG * Tg) / ((mw + mg) * cG); }
        const Kv = x => x + T0, ln = Math.log;
        let dS;
        if(cas === 4) dS = mg * cG * ln(Kv(Tf) / Kv(Tg)) + mw * cL * ln(T0 / Kv(Tw)) - mw * Lf / T0 + mw * cG * ln(Kv(Tf) / T0);
        else {
          dS = mg * cG * ln(T0 / Kv(Tg));
          if(cas === 1) dS += mg * Lf / T0 + mg * cL * ln(Kv(Tf) / T0) + mw * cL * ln(Kv(Tf) / Kv(Tw));
          else if(cas === 2) dS += fondu * Lf / T0 + mw * cL * ln(T0 / Kv(Tw));
          else dS += mw * cL * ln(T0 / Kv(Tw)) - gele * Lf / T0;
        }
        const Sc = 1000 * dS;   // J/K
        // béchers : niveau proportionnel à la masse totale (la glace flotte, immergée à 92 %)
        const becher = (x, y, w, h, mLiq, mGl, titre, temp) => {
          const niv = Math.min(0.92, (mLiq + mGl) / 0.8), yN = y + h - h * niv;
          ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.35; ctx.fillRect(x + 2, yN, w - 4, y + h - yN); ctx.globalAlpha = 1;
          if(mGl > 1e-6){
            const s = 10 * Math.cbrt(1000 * mGl), top = Math.min(yN - 0.08 * s, y + h - s - 2);
            ctx.fillStyle = C.paper; ctx.fillRect(x + w / 2 - s / 2, top, s, s);
            ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.2; ctx.fillRect(x + w / 2 - s / 2, top, s, s); ctx.globalAlpha = 1;
            ctx.strokeStyle = C.accent2; ctx.lineWidth = 1.6; ctx.strokeRect(x + w / 2 - s / 2, top, s, s);
          }
          ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y); ctx.stroke();
          txt(ctx, C, titre, x + w / 2, y + h + 18, C.ink, 'center'); txt(ctx, C, temp, x + w / 2, y + h + 36, C.muted, 'center');
        };
        const large = W >= 900, bw = compact ? 110 : 130, bh = large ? Math.min(250, H - 170) : Math.max(100, Math.min(compact ? 170 : 200, H - 250)), by = large ? 50 : 30, ecart = compact ? 60 : 100;
        const b1 = large ? 30 : W / 2 - bw - ecart / 2, b2 = large ? 30 + bw + ecart : W / 2 + ecart / 2;
        becher(b1, by, bw, bh, mw, mg, 'avant', 'eau ' + nb(Tw, 0) + ' °C, glace ' + moins(nb(Tg, 0)) + ' °C');
        becher(b2, by, bw, bh, mw - gele + fondu, mg - fondu + gele, 'après', 'équilibre ' + moins(nb(Tf, 1)) + ' °C');
        I.fleche(ctx, b1 + bw + 14, by + bh / 2, b2 - 14, by + bh / 2, C.muted, 2, 9);
        // barres d'énergie (kJ)
        const ex = large ? b2 + bw + 50 : Math.max(16, (W - 560) / 2), ey = large ? by + 10 : by + bh + 58, el = large ? W - ex - 20 : Math.min(560, W - 32);
        const ech = el / Math.max(Qg + Qf, Qd + gele * Lf, 1e-9), bar1 = (y, segs) => { let xx = ex; segs.forEach(([q, c, al]) => { ctx.fillStyle = c; ctx.globalAlpha = al; ctx.fillRect(xx, y, q * ech, 18); ctx.globalAlpha = 1; xx += q * ech; }); return xx; };
        const kJ = q => nb(q, q < 10 ? 2 : 1) + ' kJ';
        txt(ctx, C, 'La glace demande (jusqu\'à 0 °C, puis fusion)', ex, ey, C.ink);
        bar1(ey + 10, [[Qg, C.muted, 0.45], [Qf, C.accent2, 0.75]]);
        txt(ctx, C, kJ(Qg) + ' + ' + kJ(Qf) + ' = ' + kJ(Qg + Qf), ex, ey + 40, C.muted);
        txt(ctx, C, 'L\'eau peut céder (jusqu\'à 0 °C)', ex, ey + 66, C.ink);
        bar1(ey + 76, [[Qd, C.accent, 0.7], [gele * Lf, C.accent, 0.3]]);
        txt(ctx, C, gele > 0 ? kJ(Qd) + ' + ' + kJ(gele * Lf) + ' en gelant (' + nb(1000 * gele, 1) + ' g)' : kJ(Qd), ex, ey + 106, C.muted);
        badge(cas === 1 ? 'Toute la glace fond : l\'équilibre est au-dessus de 0 °C' : cas === 2 ? 'L\'eau ne cède pas assez d\'énergie : il reste de la glace, équilibre à 0 °C' : cas === 3 ? 'Glace très froide : une partie de l\'eau gèle, équilibre à 0 °C' : 'Tout gèle : l\'équilibre est sous 0 °C', cas === 1 ? '' : 'critique');
        info([['Énergie demandée par la glace', kJ(Qg + Qf)],
          ['Énergie cédée par l\'eau jusqu\'à 0 °C', kJ(Qd)],
          ['Bilan', cas === 1 ? 'toute la glace fond' : cas === 2 ? nb(1000 * fondu, 1) + ' g de glace fondent' : cas === 3 ? nb(1000 * gele, 1) + ' g d\'eau gèlent' : 'toute l\'eau gèle'],
          ['Température finale', moins(nb(Tf, 2)) + ' °C'],
          ['Entropie créée', nb(Sc, 2) + ' J/K']]);
        dessiner.etat = { mode, cas, Tf, fondu, gele, Sc };
      }
    }
    window.drawCe = dessiner;

    document.querySelectorAll('#ce-simu [data-ce-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.ceMode; t = 0;
      const eT = $('T'); if(eT){ eT.max = mode === 'tube' ? 380 : 370; }
      const D = { palier: { T: 100 }, tube: { T: 300 } }[mode] || {}; Object.keys(D).forEach(c => { const e = $(c); if(e) e.value = D[c]; });
      document.querySelectorAll('#ce-simu [data-ce-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#ce-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { t = 0; dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && mode === 'chauffage' && I.affiche(canvas), avance: dt => { const m = P.m, Ts = Tsat(P.P * 1e5) - T0, Qt = m * (cG * 20 + Lf + cL * Ts + hvap(Ts) + cV * 20); t += dt * Qt / P.Pw / 8; dessiner(); } });
    lire();
  })();
})();
