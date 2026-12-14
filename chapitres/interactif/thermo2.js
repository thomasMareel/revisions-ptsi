/* ===== Premier principe, 1ʳᵉ année (thermo2, préfixe th2) =====
   Schémas interactifs du cours (§3 : travail des forces de pression, aire sous la courbe pour une
   isobare, une isotherme ou une adiabatique réversible ; §7 : deux chemins entre les mêmes états, même
   ΔU, travaux et transferts thermiques différents). Simulateur « Premier principe » (drawTh2) : transformations d'un
   gaz parfait (dont les transformations brutales, au contact d'un thermostat ou calorifugée, et le
   découpage du travail en tranches), cycle, calorimétrie, chauffage avec pertes. Remplace l'ancien
   simulateur d'index.html. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, R = 8.314;
  const moins = t => String(t).replace(/-/g, '−');

  /* §3 — 0,080 mol d'air depuis A (1 bar, 2 L, 300 K) jusqu'au volume V : W = −∫P dV ; isochore de référence en A */
  I.figure('th2-travail', {
    titre: 'Travail des forces de pression : l\'aire sous la courbe dépend de la transformation',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'tr', lib: 'Transformation', type: 'choix', options: [['iso', 'isotherme'], ['ad', 'adiabatique réversible'], ['p', 'isobare']], val: 'iso' },
      { id: 'V', lib: 'Volume final', min: 0.5, max: 4, pas: 0.05, val: 1, fmt: v => nb(v, 2) + ' L' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, g = 1.4, P0 = 1e5, V0 = 2e-3, T0 = 300, n = P0 * V0 / (R * T0), V1 = P.V * 1e-3, cv = R / (g - 1);   // n ≈ 0,080 mol
      const Pf = { iso: V => P0 * V0 / V, ad: V => P0 * Math.pow(V0 / V, g), p: () => P0 }[P.tr];
      const x0 = N ? 40 : 50, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = V => x0 + (x1 - x0) * V / 4.2e-3, Y = p => y0 - (y0 - y1) * p / 7.5e5;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [1, 2, 3, 4].forEach(v => texte(f.svg, X(v * 1e-3), y0 + 16, v + ' L', { class: 'lab-muted', 'text-anchor': 'middle' })); [2, 4, 6].forEach(p => texte(f.svg, x0 - 4, Y(p * 1e5) + 4, p + ' bar', { class: 'lab-muted', 'text-anchor': 'end' }));
      // aire sous la courbe de V0 à V1
      const a = Math.min(V0, V1), b = Math.max(V0, V1), aire = [[X(a), y0]]; for(let i = 0; i <= 120; i++){ const V = a + (b - a) * i / 120; aire.push([X(V), Y(Math.min(7.5e5, Pf(V)))]); } aire.push([X(b), y0]);
      el('polygon', { points: I.pts(aire), class: V1 < V0 ? 'fl-accent' : 'fl-accent2', opacity: 0.22 });
      // les trois courbes en fond, la transformation choisie en trait plein
      [['iso', V => P0 * V0 / V, 'sk-chap'], ['ad', V => P0 * Math.pow(V0 / V, g), 'sk-accent'], ['p', () => P0, 'sk-green']].forEach(([k, fn, cl]) => { const q = []; for(let i = 0; i <= 200; i++){ const V = 0.45e-3 + 3.7e-3 * i / 200, p = fn(V); if(p <= 7.5e5) q.push([X(V), Y(p)]); } el('polyline', { points: I.pts(q), class: cl, 'stroke-width': k === P.tr ? 2.8 : 1, fill: 'none', opacity: k === P.tr ? 1 : 0.45 }); });
      // isochore de référence : verticale passant par A, aucune aire dessous, W = 0
      el('line', { x1: X(V0), y1: y0, x2: X(V0), y2: y1 + 4, class: 'sk-muted', 'stroke-dasharray': '5 4', 'stroke-width': 1.2 });
      texte(f.svg, X(V0) + 6, y1 + 14, 'isochore : W = 0', { class: 'lab-muted' });
      el('circle', { cx: X(V0), cy: Y(P0), r: 5, class: 'fl-ink' }); texte(f.svg, X(V0) + 6, Y(P0) - 8, 'A', { class: 'lab-it' });
      el('circle', { cx: X(V1), cy: Y(Math.min(7.5e5, Pf(V1))), r: 5, class: 'fl-ink' });
      const W = P.tr === 'iso' ? -n * R * T0 * Math.log(V1 / V0) : P.tr === 'ad' ? (Pf(V1) * V1 - P0 * V0) / (g - 1) : -P0 * (V1 - V0);
      const T1 = Pf(V1) * V1 / (n * R), dU = n * cv * (T1 - T0), Q = dU - W;
      texte(f.svg, 12, 22, 'W = ' + moins(nb(W, 1)) + ' J ' + (W > 0 ? '(compression : le gaz reçoit du travail)' : W < 0 ? '(détente : le gaz fournit du travail)' : ''), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'température finale ' + nb(T1, 0) + ' K ; ΔU = ' + moins(nb(dU, 1)) + ' J ; Q = ΔU − W = ' + moins(nb(Q, 1)) + ' J', { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — de A (10 L, 1 bar, 300 K) à B (V, P) : chemin 1 isochore puis isobare, chemin 2 isobare puis isochore */
  I.figure('th2-chemins', {
    titre: 'Deux chemins entre les mêmes états : même ΔU, travaux et transferts thermiques différents',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'VB', lib: 'Volume de B', min: 5, max: 25, pas: 0.5, val: 20, fmt: v => nb(v, 1) + ' L' },
      { id: 'PB', lib: 'Pression de B', min: 0.5, max: 3, pas: 0.05, val: 2, fmt: v => nb(v, 2) + ' bar' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, n = 0.4, cv = 2.5 * R, VA = 10, PA = 1, VB = P.VB, PB = P.PB;   // L, bar ; 1 bar·L = 100 J
      const TA = PA * VA * 100 / (n * R), TB = PB * VB * 100 / (n * R), dU = n * cv * (TB - TA);
      const W1 = -PB * (VB - VA) * 100, W2 = -PA * (VB - VA) * 100, Q1 = dU - W1, Q2 = dU - W2;
      const x0 = N ? 40 : 50, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = V => x0 + (x1 - x0) * V / 27, Y = p => y0 - (y0 - y1) * p / 3.3;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [10, 20].forEach(v => texte(f.svg, X(v), y0 + 16, v + ' L', { class: 'lab-muted', 'text-anchor': 'middle' })); [1, 2, 3].forEach(p => texte(f.svg, x0 - 4, Y(p) + 4, p + ' bar', { class: 'lab-muted', 'text-anchor': 'end' }));
      // aires (travaux) sous les isobares
      el('rect', { x: X(Math.min(VA, VB)), y: Y(PB), width: Math.abs(X(VB) - X(VA)), height: y0 - Y(PB), class: 'fl-accent', opacity: 0.14 });
      el('rect', { x: X(Math.min(VA, VB)), y: Y(PA), width: Math.abs(X(VB) - X(VA)), height: y0 - Y(PA), class: 'fl-accent2', opacity: 0.2 });
      // isothermes de A et de B
      [TA, TB].forEach(TT => { const q = []; for(let i = 0; i <= 200; i++){ const V = 2 + 24 * i / 200, p = n * R * TT / (V * 100); if(p <= 3.3) q.push([X(V), Y(p)]); } el('polyline', { points: I.pts(q), class: 'sk-muted', 'stroke-width': 1, fill: 'none', 'stroke-dasharray': '4 4' }); });
      el('polyline', { points: I.pts([[X(VA), Y(PA)], [X(VA), Y(PB)], [X(VB), Y(PB)]]), class: 'sk-accent', 'stroke-width': 2.6, fill: 'none' });
      el('polyline', { points: I.pts([[X(VA), Y(PA)], [X(VB), Y(PA)], [X(VB), Y(PB)]]), class: 'sk-accent2', 'stroke-width': 2.6, fill: 'none' });
      el('circle', { cx: X(VA), cy: Y(PA), r: 5, class: 'fl-ink' }); el('circle', { cx: X(VB), cy: Y(PB), r: 5, class: 'fl-ink' });
      texte(f.svg, X(VA) - 8, Y(PA) + 16, 'A', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, X(VB) + 8, Y(PB) - 6, 'B', { class: 'lab-it' });
      texte(f.svg, 12, 22, 'ΔU = ' + moins(nb(dU / 1000, 2)) + ' kJ pour les deux chemins (TB = ' + nb(TB, 0) + ' K)', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'rouge : W = ' + moins(nb(W1 / 1000, 2)) + ' kJ, Q = ' + moins(nb(Q1 / 1000, 2)) + ' kJ ; bleu : W = ' + moins(nb(W2 / 1000, 2)) + ' kJ, Q = ' + moins(nb(Q2 / 1000, 2)) + ' kJ', { class: 'lab-muted' });
      return {};
    }
  });
  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('th2-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'trans';
    const P = {};
    // hS et Te : identifiants historiques de la conductance des pertes G et de la température ambiante T_a
    const CTRL = { trans: ['type', 'n', 'T1', 'V1', 'V2', 'T2', 'g', 'N'], cycle: ['n', 'V1', 'V2', 'pa', 'pb', 'g', 'rec'], calo: ['m1', 'T1c', 'mat', 'm2', 'T2c', 'mu'], puiss: ['Pw', 'm', 'hS', 'Te'] };
    const TOUS = ['type', 'n', 'T1', 'V1', 'V2', 'T2', 'g', 'N', 'pa', 'pb', 'rec', 'm1', 'T1c', 'mat', 'm2', 'T2c', 'mu', 'Pw', 'm', 'hS', 'Te'];
    const QUASI = ['isotherme', 'isobare', 'adiab'];   // chemins quasi statiques qui travaillent : découpage possible
    const MAT = [['eau', 4185], ['cuivre', 385], ['fer', 449], ['aluminium', 897]];
    const ce = 4185;
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      $('n-val').textContent = nb(P.n, 2) + ' mol'; $('T1-val').textContent = nb(P.T1, 0) + ' K'; $('V1-val').textContent = nb(P.V1, 1) + ' L'; $('V2-val').textContent = nb(P.V2, 1) + ' L'; $('T2-val').textContent = nb(P.T2, 0) + ' K'; $('g-val').textContent = nb(P.g, 2); $('N-val').textContent = P.N ? P.N + ' tranches' : 'aucun';
      $('pa-val').textContent = nb(P.pa, 2) + ' bar'; $('pb-val').textContent = nb(P.pb, 2) + ' bar'; $('rec-val').textContent = P.rec ? 'trigonométrique (récepteur)' : 'horaire (moteur)';
      $('m1-val').textContent = nb(P.m1, 0) + ' g'; $('T1c-val').textContent = nb(P.T1c, 1) + ' °C'; $('mat-val').textContent = MAT[P.mat][0] + ' (c = ' + nb(MAT[P.mat][1], 0) + ' J·kg⁻¹·K⁻¹)'; $('m2-val').textContent = nb(P.m2, 0) + ' g'; $('T2c-val').textContent = nb(P.T2c, 1) + ' °C'; $('mu-val').textContent = nb(P.mu, 0) + ' g';
      $('Pw-val').textContent = nb(P.Pw, 0) + ' W'; $('m-val').textContent = nb(P.m, 2) + ' kg'; $('hS-val').textContent = nb(P.hS, 1) + ' W/K'; $('Te-val').textContent = nb(P.Te, 0) + ' °C';
    }
    function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(!el) return; let v = CTRL[mode].includes(c); if(mode === 'trans' && c === 'V2') v = P.type !== 'isochore'; if(mode === 'trans' && c === 'T2') v = P.type === 'isochore'; if(mode === 'trans' && c === 'N') v = QUASI.includes(P.type); el.style.display = v ? '' : 'none'; }); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const point = (ctx, x, y, c, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r || 5, 0, 2 * Math.PI); ctx.fill(); };
    const kJ = w => Math.abs(w) >= 1000 ? moins(nb(w / 1000, 2)) + ' kJ' : moins(nb(w, 0)) + ' J';
    function legende(ctx, C, x, y, items){
      items.forEach(([lib, c, tiret]) => { ctx.font = '12px ' + POL; const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); txt(ctx, lib, x + 26, y, C.ink, 'left', 12); y += 16; });
    }
    // diagramme de Clapeyron (P en bar, V en L) avec un chemin [[V, P]…] et l'aire sous la courbe
    // graduations rondes pour un maximum de la forme 1, 2 ou 5 × 10ᵏ (pasRond) : [nombre d'intervalles, décimales]
    function graduation(max){ const e = Math.pow(10, Math.floor(Math.log10(max) + 1e-9)), m = Math.round(max / e), k = m === 2 ? 4 : 5, pas = max / k; return [k, Math.max(0, -Math.floor(Math.log10(pas) + 1e-9))]; }
    // axe gradué de 0 à au moins « brut », pas de 1, 2, 2,5 ou 5 × 10ᵏ (sans 2,5 pour l'axe horizontal : étiquettes
    // plus courtes, qui ne se chevauchent pas au téléphone), en 3 à 5 intervalles
    function axe(brut, horizontal){
      const brutP = brut / 5, e = Math.pow(10, Math.floor(Math.log10(brutP))), pas = (horizontal ? [1, 2, 5, 10] : [1, 2, 2.5, 5, 10]).map(m => m * e).find(p => p >= brutP * (1 - 1e-9));
      const n = Math.max(1, Math.ceil(brut / pas - 1e-9)), dec = Math.max(0, -Math.floor(Math.log10(pas) + 1e-9) + (Math.abs(pas / e - 2.5) < 1e-9 ? 1 : 0));
      return { max: n * pas, n, dec, fmt: v => nb(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : dec) };
    }
    // diagramme de Clapeyron : ax, ay = axe(…) en litres et en bars
    function clapeyron(T, g, ax, ay){
      return I.graphe(T, g, { xmin: 0, xmax: ax.max, ymin: 0, ymax: ay.max, nx: ax.n, ny: ay.n, fmtX: v => ax.fmt(v) + ' L', fmtY: ay.fmt, titreY: 'P (bar)', titreX: 'V (L)' });
    }
    // texte sur un fond de papier (lisible par-dessus les courbes)
    const etiquette = (ctx, C, s, x, y, c, taille, gras) => { ctx.font = (gras ? '600 ' : '') + taille + 'px ' + POL; const tw = ctx.measureText(s).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.88; ctx.fillRect(x - 4, y - taille / 2 - 3, tw + 8, taille + 6); ctx.globalAlpha = 1; txt(ctx, s, x, y, c, 'left', taille, gras); };
    const pasRond = v => { const e = Math.pow(10, Math.floor(Math.log10(v))), m = v / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * e; };

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 560, gx = compact ? 50 : 64;

      if(mode === 'trans'){
        const n = P.n, g = P.g, cv = R / (g - 1), cp = g * cv, T1 = P.T1, V1 = P.V1 * 1e-3, P1 = n * R * T1 / V1, ty = P.type;
        let V2 = P.V2 * 1e-3, T2, P2, Wr, chemin;
        if(ty === 'isotherme'){ T2 = T1; P2 = n * R * T1 / V2; Wr = -n * R * T1 * Math.log(V2 / V1); chemin = V => n * R * T1 / V; }
        if(ty === 'isobare'){ P2 = P1; T2 = T1 * V2 / V1; Wr = -P1 * (V2 - V1); chemin = () => P1; }
        if(ty === 'isochore'){ V2 = V1; T2 = P.T2; P2 = n * R * T2 / V1; Wr = 0; chemin = null; }
        if(ty === 'adiab'){ P2 = P1 * Math.pow(V1 / V2, g); T2 = P2 * V2 / (n * R); Wr = (P2 * V2 - P1 * V1) / (g - 1); chemin = V => P1 * Math.pow(V1 / V, g); }
        if(ty === 'brutale'){ T2 = T1; P2 = n * R * T1 / V2; Wr = -P2 * (V2 - V1); chemin = null; }
        // calorifugé, pression extérieure constante P₂ : n cv (T₂ − T₁) = −P₂ (V₂ − V₁) et P₂ V₂ = n R T₂
        // ⇒ P₂ = P₁ V₁ / (γ V₂ − (γ − 1) V₁), impossible si V₁/V₂ ≥ γ/(γ − 1)
        const impossible = ty === 'adbrut' && g * V2 - (g - 1) * V1 <= 1e-9 * V1;
        if(ty === 'adbrut'){
          if(impossible){
            const ax = axe(V1 * 1e3 * 1.15, true), ay = axe(P1 / 1e5 * 4), pmax = ay.max;
            const gr = { x: gx, y: 34, l: W - gx - 16, h: H - 80 }, G = clapeyron(T, gr, ax, ay);
            const vmin = V1 * (g - 1) / g;
            // états finaux accessibles depuis 1 : P₂ = P₁V₁/(γV₂ − (γ − 1)V₁), infinie en V₂ = vmin
            ctx.strokeStyle = T.chap; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); let d = false;
            for(let i = 0; i <= 300; i++){ const V = vmin + (ax.max * 1e-3 - vmin) * i / 300, p = g * V - (g - 1) * V1 > 0 ? P1 * V1 / (g * V - (g - 1) * V1) : Infinity; if(p > pmax * 1e5){ d = false; continue; } d ? ctx.lineTo(G.X(V * 1e3), G.Y(p / 1e5)) : ctx.moveTo(G.X(V * 1e3), G.Y(p / 1e5)); d = true; }
            ctx.stroke(); ctx.setLineDash([]);
            point(ctx, G.X(V1 * 1e3), G.Y(P1 / 1e5), C.ink, 5); txt(ctx, '1', G.X(V1 * 1e3) + 8, G.Y(P1 / 1e5) - 10, C.ink, 'left', 13, true);
            etiquette(ctx, C, 'états finaux possibles', G.X(V1 * 0.7e3) + 12, G.Y(P1 / (0.7 * g - (g - 1)) / 1e5), T.chap, 12, true);
            ctx.strokeStyle = C.accent; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(G.X(vmin * 1e3), G.Y(0)); ctx.lineTo(G.X(vmin * 1e3), G.Y(pmax)); ctx.stroke(); ctx.setLineDash([]);
            txt(ctx, 'volume minimal', G.X(vmin * 1e3) + 6, gr.y + 14, C.accent, 'left', 12, true);
            badge('Impossible : sous une pression extérieure constante, un gaz calorifugé ne peut pas être comprimé au-delà de V₁(γ − 1)/γ, même si la pression extérieure est énorme', 'critique');
            info([['Rapport V₁/V₂ demandé', nb(V1 / V2, 2)], ['Rapport maximal γ/(γ − 1)', nb(g / (g - 1), 2)], ['Volume final minimal', nb(vmin * 1e3, 2) + ' L'], ['État initial', nb(T1, 0) + ' K ; ' + nb(P1 / 1e5, 2) + ' bar']]);
            dessiner.etat = { mode, impossible: true };
            return;
          }
          P2 = P1 * V1 / (g * V2 - (g - 1) * V1); T2 = P2 * V2 / (n * R); Wr = -P2 * (V2 - V1); chemin = null;
        }
        const dU = n * cv * (T2 - T1), dH = n * cp * (T2 - T1), Q = dU - Wr;
        const ax = axe(Math.max(V1, V2) * 1e3 * 1.15, true), ay = axe(Math.max(P1, P2) / 1e5 * 1.25), vmax = ax.max, pmax = ay.max;
        const gr = { x: gx, y: 34, l: compact ? W - gx - 16 : W * 0.62 - gx, h: H - 80 };
        const G = clapeyron(T, gr, ax, ay), Xv = v => G.X(v * 1e3), Yp = p => G.Y(Math.min(p, pmax * 1e5) / 1e5);
        // isothermes de référence
        [T1, T2].forEach((Ti, k) => { if(k && Math.abs(T2 - T1) < 0.5) return; ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); let d = false; for(let i = 1; i <= 300; i++){ const V = vmax * 1e-3 * i / 300, p = n * R * Ti / V; if(p > pmax * 1e5){ d = false; continue; } d ? ctx.lineTo(Xv(V), Yp(p)) : ctx.moveTo(Xv(V), Yp(p)); d = true; } ctx.stroke(); ctx.setLineDash([]); });
        // aire −∫P dV (ou P_ext ΔV pour la transformation brutale)
        if(ty !== 'isochore'){
          const pf = chemin || (() => P2);
          ctx.fillStyle = V2 < V1 ? C.accent : C.accent2; ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.moveTo(Xv(V1), Yp(0));
          for(let i = 0; i <= 200; i++){ const V = V1 + (V2 - V1) * i / 200; ctx.lineTo(Xv(V), Yp(pf(V))); } ctx.lineTo(Xv(V2), Yp(0)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        }
        // découpage en N tranches : sur chacune, P presque constante, δW ≈ −P ΔV (pression au début de la tranche)
        let somme = null;
        if(chemin && P.N > 0){
          const dV = (V2 - V1) / P.N; somme = 0;
          for(let k = 0; k < P.N; k++){ const Va = V1 + k * dV, pk = chemin(Va); somme += -pk * dV;
            const xa = Xv(Math.min(Va, Va + dV)), xb = Xv(Math.max(Va, Va + dV)), yk = Yp(pk);
            ctx.fillStyle = C.amber; ctx.globalAlpha = 0.28; ctx.fillRect(xa, yk, xb - xa, Yp(0) - yk); ctx.globalAlpha = 1;
            ctx.strokeStyle = C.amber; ctx.lineWidth = 1.2; ctx.strokeRect(xa, yk, xb - xa, Yp(0) - yk); }
          etiquette(ctx, C, P.N + ' tranches : W ≈ ' + kJ(somme), gr.x + 10, gr.y + 14, C.amber, 13, true);
          etiquette(ctx, C, 'valeur exacte : W = ' + kJ(Wr), gr.x + 10, gr.y + 34, C.ink, 12);
        }
        if(chemin){ ctx.strokeStyle = T.chap; ctx.lineWidth = 3; ctx.beginPath(); for(let i = 0; i <= 200; i++){ const V = V1 + (V2 - V1) * i / 200; i ? ctx.lineTo(Xv(V), Yp(chemin(V))) : ctx.moveTo(Xv(V), Yp(chemin(V))); } ctx.stroke(); I.fleche(ctx, Xv(V1 + (V2 - V1) * 0.48), Yp(chemin(V1 + (V2 - V1) * 0.48)), Xv(V1 + (V2 - V1) * 0.52), Yp(chemin(V1 + (V2 - V1) * 0.52)), T.chap, 3, 11); }
        else if(ty === 'isochore'){ ctx.strokeStyle = T.chap; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Xv(V1), Yp(P1)); ctx.lineTo(Xv(V1), Yp(P2)); ctx.stroke(); I.fleche(ctx, Xv(V1), Yp(P1), Xv(V1), Yp((P1 + P2) / 2), T.chap, 3, 11); }
        else { ctx.strokeStyle = T.chap; ctx.lineWidth = 2; ctx.setLineDash([2, 5]); ctx.beginPath(); ctx.moveTo(Xv(V1), Yp(P1)); ctx.bezierCurveTo(Xv(V1), Yp((P1 + P2) / 2 * 1.3), Xv(V2), Yp((P1 + P2) / 2 * 1.1), Xv(V2), Yp(P2)); ctx.stroke(); ctx.setLineDash([]);
          ctx.strokeStyle = C.amber; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(Xv(Math.min(V1, V2)), Yp(P2)); ctx.lineTo(Xv(Math.max(V1, V2)), Yp(P2)); ctx.stroke(); etiquette(ctx, C, 'pression extérieure P₂', Xv(Math.min(V1, V2)) + (V2 < V1 ? 24 : 8), V2 < V1 ? Yp(P2) - 14 : Yp(P2) + 16, C.amber, 12, true);
          legende(ctx, C, gr.x + 10, gr.y + 14, [['états intermédiaires non définis', T.chap, true]]); }
        point(ctx, Xv(V1), Yp(P1), C.ink, 5); txt(ctx, '1', Xv(V1) + 8, Yp(P1) - 10, C.ink, 'left', 13, true);
        point(ctx, Xv(V2), Yp(P2), C.ink, 5); txt(ctx, '2', Xv(V2) + 8, Yp(P2) - 10, C.ink, 'left', 13, true);
        if(!compact){
          // bilan en barres : W, Q, ΔU
          const bx = W * 0.66, bl = W - bx - 20, by = 70, bh = H - 160, m = Math.max(Math.abs(Wr), Math.abs(Q), Math.abs(dU), 1), y0 = by + bh / 2;
          ctx.strokeStyle = C.muted; ctx.beginPath(); ctx.moveTo(bx, y0); ctx.lineTo(bx + bl, y0); ctx.stroke();
          [['W', Wr, C.accent2], ['Q', Q, C.accent], ['ΔU', dU, C.green]].forEach(([l, v, c], k) => { const x = bx + (k + 0.2) * bl / 3, w = bl / 3 * 0.6, h = (bh / 2 - 20) * v / m;
            ctx.fillStyle = c; ctx.globalAlpha = 0.6; ctx.fillRect(x, Math.min(y0, y0 - h), w, Math.abs(h)); ctx.globalAlpha = 1;
            txt(ctx, l, x + w / 2, by + bh + 12, C.ink, 'center', 14, true); txt(ctx, kJ(v), x + w / 2, v >= 0 ? y0 - h - 12 : y0 - h + 12, C.ink, 'center', 12); });
          txt(ctx, 'bilan : ΔU = W + Q', bx, by - 20, C.muted, 'left', 13);
        }
        let bad = '';
        if(ty === 'adbrut'){ const TL = T1 * Math.pow(V1 / V2, g - 1); bad = 'Adiabatique brutale : Q = 0, W = −P₂(V₂ − V₁) ; T₂ = ' + nb(T2, 0) + ' K, contre ' + nb(TL, 0) + ' K par Laplace pour le même volume'; }
        if(ty === 'brutale'){ const Wrev = -n * R * T1 * Math.log(V2 / V1); bad = V2 < V1 ? 'Compression brutale : W = ' + kJ(Wr) + ', plus que le travail réversible ' + kJ(Wrev) : 'Détente brutale : le gaz fournit moins de travail (' + kJ(-Wr) + ') qu\'en réversible (' + kJ(-Wrev) + ')'; }
        badge(bad || (ty === 'adiab' ? 'Adiabatique : Q = 0, tout le travail reçu sert à changer U (la température varie)' : ty === 'isotherme' ? 'Isotherme d\'un gaz parfait : ΔU = 0, donc Q = −W' : ty === 'isochore' ? 'Isochore : W = 0, Q = ΔU' : 'Isobare : Q = ΔH'));
        info([['Travail reçu W', kJ(Wr)], ['Transfert thermique reçu Q', kJ(Q)], ['Variation d\'énergie interne ΔU', kJ(dU)], ['Variation d\'enthalpie ΔH', kJ(dH)], ['État final', nb(T2, 0) + ' K ; ' + nb(P2 / 1e5, 2) + ' bar']]);
        dessiner.etat = { mode, W: Wr, Q, dU };
      }

      if(mode === 'cycle'){
        // cycle rectangle : 1 (V₁, Pa) → 2 (V₂, Pa) → 3 (V₂, Pb) → 4 (V₁, Pb) → 1, ou en sens inverse
        const n = P.n, g = P.g, cv = R / (g - 1), cp = g * cv, V1 = P.V1 * 1e-3, V2 = P.V2 * 1e-3, Pa = P.pa * 1e5, Pb = P.pb * 1e5;
        // sens horaire (moteur) ou trigonométrique (récepteur), quelles que soient les pressions choisies
        const etats = [[V1, Pa], [V2, Pa], [V2, Pb], [V1, Pb]], direct = (V2 - V1) * (Pb - Pa) < 0, ordre = (direct !== !!P.rec) ? [0, 1, 2, 3] : [0, 3, 2, 1];
        const Tt = ([V, p]) => p * V / (n * R);
        const ax = axe(Math.max(V1, V2) * 1e3 * 1.2, true), ay = axe(Math.max(Pa, Pb) / 1e5 * 1.3);
        const gr = { x: gx, y: 34, l: compact ? W - gx - 16 : W * 0.62 - gx, h: H - 80 };
        const G = clapeyron(T, gr, ax, ay), Xv = v => G.X(v * 1e3), Yp = p => G.Y(p / 1e5);
        ctx.fillStyle = T.chap; ctx.globalAlpha = 0.14; ctx.fillRect(Xv(Math.min(V1, V2)), Yp(Math.max(Pa, Pb)), Math.abs(Xv(V2) - Xv(V1)), Math.abs(Yp(Pa) - Yp(Pb))); ctx.globalAlpha = 1;
        const bilans = [];
        ordre.forEach((i, k) => { const A = etats[i], B = etats[ordre[(k + 1) % 4]], TA = Tt(A), TB = Tt(B);
          const Wk = -A[1] * (B[0] - A[0]) * (A[1] === B[1] ? 1 : 0), Qk = A[1] === B[1] ? n * cp * (TB - TA) : n * cv * (TB - TA);
          bilans.push([Wk, Qk]);
          ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(Xv(A[0]), Yp(A[1])); ctx.lineTo(Xv(B[0]), Yp(B[1])); ctx.stroke();
          I.fleche(ctx, (Xv(A[0]) * 0.55 + Xv(B[0]) * 0.45), (Yp(A[1]) * 0.55 + Yp(B[1]) * 0.45), (Xv(A[0]) * 0.45 + Xv(B[0]) * 0.55), (Yp(A[1]) * 0.45 + Yp(B[1]) * 0.55), T.chap, 2.6, 11);
          txt(ctx, Qk > 0 ? 'Q > 0' : 'Q < 0', (Xv(A[0]) + Xv(B[0])) / 2 + (A[0] === B[0] ? (A[0] === V2 ? 34 : -34) : 0), (Yp(A[1]) + Yp(B[1])) / 2 + (A[1] === B[1] ? (A[1] === Math.max(Pa, Pb) ? -14 : 14) : 0), Qk > 0 ? C.accent : C.accent2, 'center', 12, true); });
        etats.forEach(([V, p], i) => { point(ctx, Xv(V), Yp(p), C.ink, 4.5); txt(ctx, String(i + 1), Xv(V) + 8, Yp(p) - 10, C.ink, 'left', 13, true); });
        const Wc = bilans.reduce((a, b) => a + b[0], 0), Qr = bilans.filter(b => b[1] > 0).reduce((a, b) => a + b[1], 0), Qc = bilans.reduce((a, b) => a + b[1], 0);
        if(!compact){ const x = W * 0.66; txt(ctx, 'Sur un cycle :', x, 70, C.ink, 'left', 14, true); txt(ctx, 'ΔU = 0 (U fonction d\'état)', x, 96, C.ink); txt(ctx, 'W = ' + kJ(Wc) + ' ; |W| = aire du cycle', x, 120, C.ink); txt(ctx, 'Q = −W = ' + kJ(Qc), x, 144, C.ink); txt(ctx, Wc < 0 ? 'sens horaire : moteur' : 'sens trigonométrique : récepteur', x, 176, Wc < 0 ? C.green : C.accent, 'left', 13, true); }
        badge(Wc < 0 ? 'Cycle moteur (horaire dans le diagramme de Clapeyron) : W < 0' : 'Cycle récepteur (trigonométrique) : W > 0');
        info([['Travail reçu sur le cycle W', kJ(Wc)], ['Transfert thermique total Q = −W', kJ(Qc)], ['Transferts thermiques reçus (Q > 0)', kJ(Qr)], ['Températures extrêmes', nb(Math.min(...etats.map(Tt)), 0) + ' K et ' + nb(Math.max(...etats.map(Tt)), 0) + ' K'], ['Rapport −W/Q reçu', Wc < 0 ? nb(-Wc / Qr, 3) : '—']]);
        dessiner.etat = { mode, W: Wc };
      }

      if(mode === 'calo'){
        // mélange dans un calorimètre de valeur en eau μ : (m₁ + μ) c_e (T_f − T₁) + m₂ c₂ (T_f − T₂) = 0
        const c2 = MAT[P.mat][1], C1 = (P.m1 + P.mu) * 1e-3 * ce, C2 = P.m2 * 1e-3 * c2, Tf = (C1 * P.T1c + C2 * P.T2c) / (C1 + C2);
        const tau = 20, th = s => Tf + (P.T1c - Tf) * Math.exp(-s / tau), tc = s => Tf + (P.T2c - Tf) * Math.exp(-s / tau);
        const g = { x: gx, y: 34, l: compact ? W - gx - 16 : W * 0.6 - gx, h: H - 80 };
        // axe des températures gradué de 5, 10, 20 ou 50 °C en 50 °C
        const ecart = Math.max(P.T1c, P.T2c) - Math.min(P.T1c, P.T2c) + 4, pasT = ecart <= 20 ? 5 : ecart <= 50 ? 10 : ecart <= 100 ? 20 : 50;
        const tmin = Math.floor((Math.min(P.T1c, P.T2c) - 2) / pasT) * pasT, tmax = Math.ceil((Math.max(P.T1c, P.T2c) + 2) / pasT) * pasT;
        const G = I.graphe(T, g, { xmin: 0, xmax: 120, ymin: tmin, ymax: tmax, nx: 4, ny: Math.round((tmax - tmin) / pasT), fmtX: v => nb(v, 0) + ' s', fmtY: v => nb(v, 0) + ' °C', titreY: 'températures (évolution d\'allure)', titreX: 't' });
        const tr = (fn, c) => { ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.beginPath(); for(let i = 0; i <= 200; i++){ const s = 120 * i / 200; i ? ctx.lineTo(G.X(s), G.Y(fn(s))) : ctx.moveTo(G.X(s), G.Y(fn(s))); } ctx.stroke(); };
        tr(th, C.accent2); tr(tc, C.accent);
        ctx.strokeStyle = C.green; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(g.x, G.Y(Tf)); ctx.lineTo(g.x + g.l, G.Y(Tf)); ctx.stroke(); ctx.setLineDash([]);
        txt(ctx, 'équilibre : ' + nb(Tf, 2) + ' °C', g.x + g.l - 4, G.Y(Tf) - 10, C.green, 'right', 13, true);
        legende(ctx, C, g.x + 10, g.y + 14, [['eau et calorimètre', C.accent2], [MAT[P.mat][0] + ' introduit', C.accent]]);
        const Q1 = C1 * (Tf - P.T1c), Q2 = C2 * (Tf - P.T2c);
        if(!compact){ const bx = W * 0.64, bl = W - bx - 20, by = 70, bh = H - 150, m = Math.max(Math.abs(Q1), Math.abs(Q2), 1), y0 = by + bh / 2;
          ctx.strokeStyle = C.muted; ctx.beginPath(); ctx.moveTo(bx, y0); ctx.lineTo(bx + bl, y0); ctx.stroke();
          [['eau + calorimètre', Q1, C.accent2], [MAT[P.mat][0], Q2, C.accent]].forEach(([l, v, c], k) => { const x = bx + (k + 0.2) * bl / 2, w = bl / 2 * 0.6, h = (bh / 2 - 20) * v / m;
            ctx.fillStyle = c; ctx.globalAlpha = 0.6; ctx.fillRect(x, Math.min(y0, y0 - h), w, Math.abs(h)); ctx.globalAlpha = 1;
            txt(ctx, l, x + w / 2, by + bh + 12, C.ink, 'center', 12, true); txt(ctx, kJ(v), x + w / 2, v >= 0 ? y0 - h - 12 : y0 - h + 12, C.ink, 'center', 12); });
          txt(ctx, 'transferts thermiques reçus (somme nulle)', bx, by - 20, C.muted, 'left', 13); }
        badge('Système calorifugé et monobare : ΔH = 0, donc Q₁ + Q₂ = 0 ; la température finale est une moyenne pondérée par les capacités thermiques');
        info([['Température finale', nb(Tf, 2) + ' °C'], ['Capacité thermique eau + calorimètre', nb(C1, 0) + ' J/K'], ['Capacité thermique du corps', nb(C2, 0) + ' J/K'], ['Reçu par l\'eau et le calorimètre', kJ(Q1)], ['Sans calorimètre (μ = 0)', nb((P.m1 * 1e-3 * ce * P.T1c + C2 * P.T2c) / (P.m1 * 1e-3 * ce + C2), 2) + ' °C']]);
        dessiner.etat = { mode, Tf };
      }

      if(mode === 'puiss'){
        // m c dT/dt = P − G (T − T_a) (G : P.hS, T_a : P.Te) : T → T_a + P/G, constante de temps τ = m c/G
        const Cth = P.m * ce, hS = Math.max(P.hS, 1e-6), Tinf = P.Te + P.Pw / hS, tau = Cth / hS, Tb = 100;
        const Tt = s => P.hS > 1e-6 ? Tinf + (P.Te - Tinf) * Math.exp(-s / tau) : P.Te + P.Pw * s / Cth;
        const tb = P.hS > 1e-6 ? (Tinf > Tb ? -tau * Math.log((Tinf - Tb) / (Tinf - P.Te)) : Infinity) : (Tb - P.Te) * Cth / P.Pw;
        const t100 = (Tb - P.Te) * Cth / P.Pw, tmx = pasRond(Math.min(isFinite(tb) ? tb * 1.6 : 5 * tau, 5 * tau, 4 * 3600) / 60) * 60;
        const g = { x: gx, y: 34, l: W - gx - 18, h: H - 80 };
        const [nxp, dxp] = graduation(tmx / 60);
        const G = I.graphe(T, g, { xmin: 0, xmax: tmx / 60, ymin: 0, ymax: 120, nx: nxp, ny: 6, fmtX: v => nb(v, dxp) + ' min', fmtY: v => nb(v, 0) + ' °C', titreY: 'température de l\'eau', titreX: 't' });
        const tr = (fn, c, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = tiret ? 1.6 : 2.6; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); for(let i = 0; i <= 300; i++){ const s = tmx * i / 300, y = Math.min(118, fn(s)); i ? ctx.lineTo(G.X(s / 60), G.Y(y)) : ctx.moveTo(G.X(s / 60), G.Y(y)); } ctx.stroke(); ctx.setLineDash([]); };
        tr(s => Math.min(Tb, Tt(s)), T.chap); tr(s => Math.min(Tb, P.Te + P.Pw * s / Cth), C.muted, true);
        ctx.strokeStyle = C.accent; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(g.x, G.Y(Tb)); ctx.lineTo(g.x + g.l, G.Y(Tb)); ctx.stroke(); ctx.setLineDash([]); txt(ctx, 'ébullition', g.x + g.l - 4, G.Y(Tb) - 10, C.accent, 'right', 12);
        if(P.hS > 1e-6 && Tinf < 118){ ctx.strokeStyle = C.green; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(g.x, G.Y(Tinf)); ctx.lineTo(g.x + g.l, G.Y(Tinf)); ctx.stroke(); ctx.setLineDash([]); txt(ctx, 'régime permanent ' + nb(Tinf, 1) + ' °C', g.x + 8, G.Y(Tinf) - 10, C.green, 'left', 12, true); }
        legende(ctx, C, g.x + g.l - 230, g.y + g.h - 40, [['avec pertes thermiques', T.chap], ['sans pertes (droite de pente P/(mc))', C.muted, true]]);
        badge(!isFinite(tb) ? 'Les pertes compensent la puissance avant 100 °C : l\'eau ne bout jamais' : 'Les pertes, proportionnelles à l\'écart de température avec l\'air ambiant, ralentissent la montée', !isFinite(tb) ? 'critique' : '');
        info([['Durée pour atteindre 100 °C', isFinite(tb) ? nb(tb / 60, 1) + ' min' : 'jamais'], ['Sans pertes', nb(t100 / 60, 1) + ' min'], ['Température limite (ambiante + P/G)', P.hS > 1e-6 ? nb(Tinf, 1) + ' °C' : '∞'], ['Constante de temps τ = mc/G', P.hS > 1e-6 ? nb(tau / 60, 0) + ' min' : '∞'], ['Capacité thermique m c', nb(Cth / 1000, 2) + ' kJ/K']]);
        dessiner.etat = { mode, tb, Tinf };
      }
    }
    window.drawTh2 = dessiner;

    document.querySelectorAll('#th2-simu [data-th2-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.th2Mode;
      document.querySelectorAll('#th2-simu [data-th2-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#th2-simu .sim-controls input, #th2-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.tagName === 'SELECT' || inp.type === 'checkbox' ? 'change' : 'input', dessiner));
    lire(); visibles();
  })();
})();
