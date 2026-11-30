/* ===== Changements d'état, 1ʳᵉ année (changement, préfixe ce) =====
   Schémas interactifs du cours (§2 : diagramme (P, T) de l'eau, phase d'un état choisi ; §5 : règle des
   moments sur un palier de vaporisation) et simulateur « Changements d'état de l'eau » : courbe
   d'échauffement de la glace à la vapeur, compression isotherme et palier dans le diagramme (P, v), tube
   scellé chauffé à volume constant, bilan d'un glaçon dans de l'eau. Données : équations de saturation,
   de sublimation et de fusion de l'IAPWS ; volumes massiques des tables usuelles. Socle : commun.js. */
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
  // volumes massiques de saturation (L/kg), tables usuelles ; T en °C
  const VS = [[0.01, 1.0002, 205990], [20, 1.0018, 57760], [40, 1.0079, 19520], [60, 1.0171, 7667], [80, 1.0292, 3405], [100, 1.0435, 1672], [120, 1.0603, 891.3], [150, 1.0905, 392.5],
    [200, 1.1565, 127.2], [250, 1.2517, 50.03], [300, 1.4042, 21.66], [330, 1.5615, 12.99], [350, 1.7411, 8.806], [360, 1.8946, 6.947], [370, 2.2136, 4.931], [373.95, 3.106, 3.106]];
  function vsat(tc){ for(let i = 0; i < VS.length - 1; i++){ const a = VS[i], b = VS[i + 1]; if(tc <= b[0]){ const u = (tc - a[0]) / (b[0] - a[0]); return [a[1] + u * (b[1] - a[1]), Math.exp(Math.log(a[2]) + u * (Math.log(b[2]) - Math.log(a[2])))]; } } return [3.106, 3.106]; }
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
    const CTRL = { chauffage: ['m', 'Pw', 'anim'], palier: ['T', 'v'], tube: ['v0', 'T'], bilan: ['mg', 'mw', 'Tw'] };
    const TOUS = ['m', 'Pw', 'T', 'v', 'v0', 'mg', 'mw', 'Tw', 'anim'];
    // eau sous 1 atm : capacités (kJ/(kg·K)) et enthalpies de changement d'état (kJ/kg)
    const cG = 2.06, cL = 4.18, cV = 2.03, Lf = 334, Lv = 2257;
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('m-val').textContent = nb(P.m, 2) + ' kg'; $('Pw-val').textContent = nb(P.Pw, 1) + ' kW'; $('T-val').textContent = nb(P.T, 0) + ' °C'; $('v-val').textContent = nb(Math.pow(10, P.v), P.v < 1 ? 2 : 0) + ' L/kg';
      $('v0-val').textContent = nb(P.v0, 2) + ' L/kg'; $('mg-val').textContent = nb(P.mg, 0) + ' g'; $('mw-val').textContent = nb(P.mw, 0) + ' g'; $('Tw-val').textContent = nb(P.Tw, 0) + ' °C'; $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, C, s, x, y, c, al, bl) => { ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = c || C.ink; ctx.textAlign = al || 'left'; ctx.textBaseline = bl || 'middle'; ctx.fillText(s, x, y); };
    // récipient : couches (fraction, couleur, libellé) de bas en haut
    function recipient(ctx, C, x, y, w, h, couches){
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y); ctx.stroke();
      let yy = y + h; couches.forEach(([fr, c, a]) => { const hh = h * fr; ctx.fillStyle = c; ctx.globalAlpha = a; ctx.fillRect(x + 2, yy - hh, w - 4, hh); ctx.globalAlpha = 1; yy -= hh; });
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 64;

      if(mode === 'chauffage'){
        // de −20 °C (glace) à 120 °C (vapeur) sous 1 atm, puissance constante
        const m = P.m, Pw = P.Pw, Q = [m * cG * 20, m * Lf, m * cL * 100, m * Lv, m * cV * 20], cum = [0]; Q.forEach(q => cum.push(cum[cum.length - 1] + q));
        const Qt = cum[5], tt = Qt / Pw, Ttab = [-20, 0, 0, 100, 100, 120];
        const temp = q => { for(let i = 0; i < 5; i++) if(q <= cum[i + 1]) { const u = (q - cum[i]) / Q[i]; return Ttab[i] + u * (Ttab[i + 1] - Ttab[i]); } return 120; };
        const tc = P.anim ? Math.min(t, tt) : 0.45 * tt, qc = Pw * tc;
        const lv = compact ? 0 : 160, g = { x: gx + lv, y: 30, l: W - gx - lv - 18, h: H - 80 };
        const G = I.graphe(T, g, { xmin: 0, xmax: tt / 60, ymin: -30, ymax: 130, nx: 5, ny: 4, fmtX: v => nb(v, 0) + ' min', fmtY: v => moins(nb(v, 0)), titreY: 'température (°C)', titreX: 't' });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 0; i <= 500; i++){ const q = Qt * i / 500; i ? ctx.lineTo(G.X(q / Pw / 60), G.Y(temp(q))) : ctx.moveTo(G.X(q / Pw / 60), G.Y(temp(q))); } ctx.stroke();
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(tc / 60), G.Y(temp(qc)), 6, 0, TAU); ctx.fill();
        // fractions des phases
        let fG = 1, fL = 0, fV = 0; if(qc > cum[1]){ const u = Math.min(1, (qc - cum[1]) / Q[1]); fG = 1 - u; fL = u; } if(qc > cum[3]){ const u = Math.min(1, (qc - cum[3]) / Q[3]); fL = 1 - u; fV = u; }
        if(!compact){ recipient(ctx, C, 30, 80, 100, 220, [[fG * 0.6, C.accent2, 0.35], [fL * 0.6, C.accent2, 0.75], [Math.min(0.4, fV * 0.4 + 0.02), C.muted, 0.15]]);
          txt(ctx, C, 'glace ' + nb(100 * fG, 0) + ' %', 30, 320, C.muted); txt(ctx, C, 'eau liquide ' + nb(100 * fL, 0) + ' %', 30, 338, C.muted); txt(ctx, C, 'vapeur ' + nb(100 * fV, 0) + ' %', 30, 356, C.muted); }
        const palier = (qc > cum[1] && qc < cum[2]) || (qc > cum[3] && qc < cum[4]);
        badge(palier ? 'Palier : le système reçoit de l\'énergie mais sa température ne change pas (changement d\'état)' : 'Échauffement d\'une seule phase : la température monte, d\'autant plus vite que la capacité est faible', palier ? 'critique' : '');
        info([['Énergie reçue', nb(qc / 1000, 1) + ' MJ sur ' + nb(Qt / 1000, 2) + ' MJ'], ['Fusion (m Δh fus)', nb(Q[1], 0) + ' kJ, durée ' + nb(Q[1] / Pw / 60, 1) + ' min'], ['Vaporisation (m Δh vap)', nb(Q[3], 0) + ' kJ, durée ' + nb(Q[3] / Pw / 60, 1) + ' min'], ['Chauffer l\'eau liquide de 0 à 100 °C', nb(Q[2], 0) + ' kJ'], ['Température', moins(nb(temp(qc), 1)) + ' °C']]);
        if(t > tt + 3) t = 0;
        dessiner.etat = { mode, Qt };
      }

      if(mode === 'palier'){
        // isotherme à T dans le diagramme (P, v), v en échelle logarithmique ; vapeur ≈ gaz parfait au-delà de vV, liquide peu compressible
        const tcel = P.T, Tk = tcel + 273.15, ps = bar(Psat(Tk)), [vl, vv] = vsat(tcel), v = Math.pow(10, P.v);
        const Pv = u => { if(u >= vv) return ps * vv / u; if(u >= vl) return ps; return ps + 2000 * (vl - u) / vl; };      // bar
        const g = { x: gx, y: 30, l: W - gx - 18, h: H - 80 }, la = -0.3, lb = 5.5, pa = Math.log10(0.005), pb = Math.log10(400);
        const G = I.graphe(T, g, { xmin: la, xmax: lb, ymin: pa, ymax: pb, nx: 5, ny: 5, fmtX: q => nb(Math.pow(10, q), q < 1 ? 1 : 0), fmtY: q => { const p = Math.pow(10, q); return nb(p, p < 1 ? 2 : 0); }, titreY: 'P (bar), échelle log', titreX: 'v (L/kg), échelle log' });
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        // cloche
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1.6; ctx.beginPath(); VS.forEach((q, i) => { const p = bar(Psat(q[0] + 273.15)); i ? ctx.lineTo(G.X(Math.log10(q[1])), G.Y(Math.log10(p))) : ctx.moveTo(G.X(Math.log10(q[1])), G.Y(Math.log10(p))); });
        VS.slice().reverse().forEach(q => { const p = bar(Psat(q[0] + 273.15)); ctx.lineTo(G.X(Math.log10(q[2])), G.Y(Math.log10(p))); }); ctx.stroke();
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 0; i <= 400; i++){ const q = la + (lb - la) * i / 400, u = Math.pow(10, q), p = Pv(u); i ? ctx.lineTo(G.X(q), G.Y(Math.log10(p))) : ctx.moveTo(G.X(q), G.Y(Math.log10(p))); } ctx.stroke();
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(P.v), G.Y(Math.log10(Pv(v))), 6, 0, TAU); ctx.fill();
        ctx.restore();
        const x = v >= vv ? 1 : v <= vl ? 0 : (v - vl) / (vv - vl);
        badge(v > vv ? 'Vapeur sèche : la pression augmente quand on comprime' : v < vl ? 'Liquide : très peu compressible, la pression monte brutalement' : 'Sur le palier : la vapeur se liquéfie à pression constante', v >= vl && v <= vv ? 'critique' : '');
        info([['Pression de vapeur saturante à ' + nb(tcel, 0) + ' °C', nb(ps, ps < 1 ? 4 : 2) + ' bar'], ['Volumes massiques vL ; vV', nb(vl, 3) + ' ; ' + nb(vv, vv < 100 ? 2 : 0) + ' L/kg'], ['Titre en vapeur x', nb(x, 3)], ['Pression en M', nb(Pv(v), 3) + ' bar'], ['Vapeur traitée en gaz parfait (au-delà de vV)', 'P v = constante']]);
        dessiner.etat = { mode, x };
      }

      if(mode === 'tube'){
        // tube scellé de volume massique v₀ : fraction volumique du liquide φ = (1 − x) vL / v₀
        const v0 = P.v0, tcel = P.T, vc = 3.106;
        const phi = tc => { const [vl, vv] = vsat(Math.min(373.94, tc)); if(tc >= 373.94) return v0 < vc ? 1 : 0; if(v0 <= vl) return 1; if(v0 >= vv) return 0; const x = (v0 - vl) / (vv - vl); return (1 - x) * vl / v0; };
        const lv = compact ? 0 : 170, g = { x: gx + lv, y: 30, l: W - gx - lv - 18, h: H - 80 };
        const G = I.graphe(T, g, { xmin: 20, xmax: 380, ymin: 0, ymax: 1.05, nx: 6, ny: 4, fmtX: v => nb(v, 0) + ' °C', fmtY: v => nb(v, 2), titreY: 'fraction du volume occupée par le liquide', titreX: 'T' });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 0; i <= 360; i++){ const tc = 20 + i; i ? ctx.lineTo(G.X(tc), G.Y(phi(tc))) : ctx.moveTo(G.X(tc), G.Y(phi(tc))); } ctx.stroke();
        const fc = phi(tcel); ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(tcel), G.Y(fc), 6, 0, TAU); ctx.fill();
        if(!compact){ recipient(ctx, C, 50, 60, 70, 280, [[fc, C.accent2, 0.7], [1 - fc, C.muted, 0.12]]); ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(50, 60); ctx.lineTo(120, 60); ctx.stroke(); txt(ctx, C, 'tube scellé', 85, 356, C.muted, 'center'); }
        const sup = tcel >= 373.94;
        badge(Math.abs(v0 - vc) < 0.15 ? 'Volume massique proche du volume critique : le ménisque disparaît au milieu du tube (opalescence critique)' : v0 < vc ? 'v₀ < vc : le liquide se dilate et finit par remplir tout le tube' : 'v₀ > vc : le liquide s\'évapore entièrement', '');
        info([['Volume massique du contenu v₀', nb(v0, 2) + ' L/kg (vc = 3,11 L/kg)'], ['Fraction de liquide au départ (20 °C)', nb(phi(20), 3)], ['Fraction de liquide à ' + nb(tcel, 0) + ' °C', sup ? 'fluide supercritique' : nb(fc, 3)], ['Pression dans le tube', sup ? 'au-delà de 221 bar' : nb(bar(Psat(tcel + 273.15)), 2) + ' bar (si diphasé)'], ['Masse d\'eau pour 10 mL de tube', nb(10 / v0, 2) + ' g']]);
        dessiner.etat = { mode, phi: fc };
      }

      if(mode === 'bilan'){
        // glaçon (mg à 0 °C) dans de l'eau (mw à Tw), calorimètre parfait : fond-il entièrement ?
        const mg = P.mg / 1000, mw = P.mw / 1000, Tw = P.Tw, Qdispo = mw * cL * Tw, Qfus = mg * Lf;
        let Tf, fondu;
        if(Qdispo >= Qfus){ fondu = mg; Tf = (mw * cL * Tw - mg * Lf) / ((mw + mg) * cL); } else { fondu = Qdispo / Lf; Tf = 0; }
        const lv = compact ? 0 : 0, cx = W / 2;
        const hb = Math.min(260, H - 140), bx = cx - 220, by = 50;
        recipient(ctx, C, bx, by, 140, hb, [[Math.min(0.8, mw / 0.5 * 0.6), C.accent2, 0.5]]); ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.25; const s0 = Math.sqrt(mg / 0.1) * 40; ctx.fillRect(bx + 50, by + hb * 0.3, s0, s0); ctx.globalAlpha = 1;
        txt(ctx, C, 'avant : ' + nb(P.mw, 0) + ' g d\'eau à ' + nb(Tw, 0) + ' °C + glaçon de ' + nb(P.mg, 0) + ' g à 0 °C', bx, by + hb + 22, C.ink);
        const ax = cx + 60; const reste = mg - fondu;
        recipient(ctx, C, ax, by, 140, hb, [[Math.min(0.8, (mw + fondu) / 0.5 * 0.6), C.accent2, 0.5]]); if(reste > 1e-6){ const s1 = Math.sqrt(reste / 0.1) * 40; ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.25; ctx.fillRect(ax + 50, by + hb * 0.3, s1, s1); ctx.globalAlpha = 1; }
        txt(ctx, C, 'après : ' + (reste > 1e-6 ? nb(1000 * reste, 0) + ' g de glace restent, ' : 'tout a fondu, ') + 'T = ' + nb(Tf, 1) + ' °C', ax - 40, by + hb + 22, C.ink);
        I.fleche(ctx, bx + 160, by + hb / 2, ax - 20, by + hb / 2, C.muted, 2, 9);
        badge(reste > 1e-6 ? 'L\'eau ne fournit pas assez d\'énergie : il reste de la glace, l\'équilibre est à 0 °C' : 'Tout le glaçon fond : l\'équilibre est au-dessus de 0 °C');
        info([['Énergie pour fondre tout le glaçon m Δh fus', nb(1000 * Qfus, 0) + ' J'], ['Énergie cédée par l\'eau en refroidissant à 0 °C', nb(1000 * Qdispo, 0) + ' J'], ['Masse fondue', nb(1000 * fondu, 1) + ' g'], ['Température finale', nb(Tf, 2) + ' °C'], ['Hypothèses', 'calorimètre parfait, Δh fus = 334 kJ/kg, c = 4,18 kJ/(kg·K)']]);
        dessiner.etat = { mode, Tf, fondu };
      }
    }
    window.drawCe = dessiner;

    document.querySelectorAll('#ce-simu [data-ce-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.ceMode; t = 0;
      const D = { palier: { T: 100 }, tube: { T: 300 } }[mode] || {}; Object.keys(D).forEach(c => { const e = $(c); if(e) e.value = D[c]; });
      document.querySelectorAll('#ce-simu [data-ce-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#ce-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { t = 0; dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && mode === 'chauffage' && I.affiche(canvas), avance: dt => { const m = P.m, Qt = m * (cG * 20 + Lf + cL * 100 + Lv + cV * 20); t += dt * Qt / P.Pw / 8; dessiner(); } });
    lire();
  })();
})();
