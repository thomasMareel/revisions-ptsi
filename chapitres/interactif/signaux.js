/* ===== Signaux périodiques, 1ʳᵉ année (signaux, préfixe sig) =====
   Schémas interactifs du cours (§2 : déphasage et décalage temporel entre deux sinusoïdes ; §2 : mode XY
   de l'oscilloscope, ellipse et lecture de |sin φ|) et simulateur « Signaux périodiques », quatre cas :
   synthèse de Fourier (carré, triangle, dent de scie : somme des rangs 1 à n) et spectre ; valeurs moyenne
   et efficace d'un signal de GBF et lectures d'un multimètre (DC, AC TRMS, AC non TRMS) ; système non
   linéaire (saturation, redressement) et apparition d'harmoniques ; analyse spectrale d'une note échantillonnée
   (§9 à §11 : N = fe·Ta, Δf = 1/Ta, repliement si fe < 2 fmax, fuite spectrale). Socle : commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAD = Math.PI / 180;
  const moins = t => String(t).replace(/-/g, '−');

  /* ================= Schémas du cours ================= */

  /* §2 — s₁ = cos ωt, s₂ = cos(ωt + φ) : décalage Δt = |φ| T/(2π) entre les maxima, avance ou retard */
  I.figure('sig-dephasage', {
    titre: 'Déphasage : décalage temporel entre deux sinusoïdes de même fréquence',
    vue: [560, 270], vueEtroite: [360, 300],
    reglages: [{ id: 'ph', lib: 'Déphasage φ de s₂ par rapport à s₁', min: -180, max: 180, pas: 1, val: -72, fmt: v => moins(nb(v, 0)) + '°' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, ph = P.ph * RAD;
      const x0 = 20, x1 = f.W - 14, ym = (f.H + 60) / 2, h = (f.H - 100) / 2, X = s => x0 + (x1 - x0) * s / 2, Y = v => ym - h * v;
      el('line', { x1: x0, y1: ym, x2: x1, y2: ym, class: 'sk-axis' });
      texte(f.svg, x1, ym + 16, 't', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, X(1), ym + 16, 'T', { class: 'lab-it', 'text-anchor': 'middle' });
      const c = (p, cls) => { const q = []; for(let i = 0; i <= 400; i++){ const s = 2 * i / 400; q.push([X(s), Y(Math.cos(TAU * s + p))]); } el('polyline', { points: I.pts(q), class: cls, 'stroke-width': 2.4, fill: 'none' }); };
      c(0, 'sk-accent'); c(ph, 'sk-accent2');
      // maxima : s₁ en t = T, s₂ en t = T − φT/(2π) (le plus proche)
      const t1 = 1, t2 = 1 - ph / TAU;
      el('line', { x1: X(t1), y1: Y(1), x2: X(t1), y2: ym, class: 'sk-accent', 'stroke-width': 1, 'stroke-dasharray': '3 3' });
      el('line', { x1: X(t2), y1: Y(1), x2: X(t2), y2: ym, class: 'sk-accent2', 'stroke-width': 1, 'stroke-dasharray': '3 3' });
      if(Math.abs(t2 - t1) > 0.02){ const yb = Y(1) - 12; el('line', { x1: X(t1), y1: yb, x2: X(t2), y2: yb, class: 'sk-green', 'stroke-width': 2 }); texte(f.svg, (X(t1) + X(t2)) / 2, yb - 6, 'Δt', { class: 'lab-it lab-green', 'text-anchor': 'middle' }); }
      texte(f.svg, X(0.02), Y(1) - 4, 's₁', { class: 'lab-b lab-accent' }); texte(f.svg, X(0.02 - ph / TAU < 0 ? 1.02 - ph / TAU : 0.02 - ph / TAU) + 8, Y(Math.cos(TAU * 0.02 + ph)) - 8, 's₂', { class: 'lab-b lab-accent2' });
      const a = Math.abs(P.ph), nom = a < 1 ? 'en phase' : a > 179 ? 'en opposition de phase' : Math.abs(a - 90) < 1 ? 'en quadrature' + (P.ph > 0 ? ' avance' : ' retard') : (P.ph > 0 ? 's₂ en avance sur s₁' : 's₂ en retard sur s₁');
      texte(f.svg, 12, 22, nom + (a >= 1 && a <= 179 ? ' : |φ| = ' + nb(a, 0) + '°' : ''), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'Δt = |φ| T / 360° = ' + nb(a / 360, 3) + ' T' + (N ? '' : ' (le signe de φ se lit sur le sens du décalage)'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §2 — mode XY : s₂ en fonction de s₁, ellipse ; elle coupe l'axe vertical en ± Y |sin φ| */
  I.figure('sig-lissajous', {
    titre: 'Mode XY de l\'oscilloscope : ellipse et mesure du déphasage',
    vue: [560, 300], vueEtroite: [360, 340],
    reglages: [{ id: 'ph', lib: 'Déphasage φ', min: -180, max: 180, pas: 5, val: 40, fmt: v => moins(nb(v, 0)) + '°' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, ph = P.ph * RAD, R = N ? 110 : 105, cx = N ? f.W / 2 : 200, cy = (f.H + 50) / 2 + 6;
      el('rect', { x: cx - R - 10, y: cy - R - 10, width: 2 * R + 20, height: 2 * R + 20, class: 'sk-grid', fill: 'none' });
      el('line', { x1: cx - R - 10, y1: cy, x2: cx + R + 10, y2: cy, class: 'sk-axis' }); el('line', { x1: cx, y1: cy - R - 10, x2: cx, y2: cy + R + 10, class: 'sk-axis' });
      const q = []; for(let i = 0; i <= 300; i++){ const a = TAU * i / 300; q.push([cx + R * Math.cos(a), cy - R * Math.cos(a + ph)]); }
      el('polyline', { points: I.pts(q), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      const y0 = R * Math.abs(Math.sin(ph));
      if(y0 > 2){ el('line', { x1: cx - 18, y1: cy - y0, x2: cx + 18, y2: cy - y0, class: 'sk-accent', 'stroke-width': 2 }); el('line', { x1: cx - 18, y1: cy + y0, x2: cx + 18, y2: cy + y0, class: 'sk-accent', 'stroke-width': 2 }); texte(f.svg, cx + 22, cy - y0 + 4, 'y₀', { class: 'lab-it lab-accent' }); }
      el('line', { x1: cx + R + 4, y1: cy - R, x2: cx + R + 16, y2: cy - R, class: 'sk-green', 'stroke-width': 2 }); texte(f.svg, cx + R + 18, cy - R + 4, 'Y', { class: 'lab-it lab-green' });
      texte(f.svg, cx + R + 8, cy + 16, 's₁', { class: 'lab-it' }); texte(f.svg, cx + 6, cy - R - 14, 's₂', { class: 'lab-it' });
      const s = Math.abs(Math.sin(ph)), a = Math.asin(s) / RAD;
      texte(f.svg, 12, 22, Math.abs(P.ph) < 1 ? 'φ = 0 : segment de pente positive' : Math.abs(Math.abs(P.ph) - 180) < 1 ? 'φ = π : segment de pente négative' : Math.abs(Math.abs(P.ph) - 90) < 1 ? 'quadrature : cercle (même amplitude)' : 'ellipse : |sin φ| = y₀/Y = ' + nb(s, 2), { class: 'lab-b' });
      if(!N || Math.abs(Math.abs(P.ph) - 90) >= 1) texte(f.svg, 12, 40, s > 0.01 && s < 0.99 ? '|φ| = ' + nb(a, 0) + '° ou ' + nb(180 - a, 0) + '° : l\'inclinaison de l\'ellipse tranche' : 'le signe de φ ne se lit pas sur l\'ellipse', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('sig-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'fourier';
    const P = {};
    const NOMS = ['carré', 'triangle', 'dent de scie'], NOMS_M = ['sinusoïde', 'carré', 'triangle'], NL = ['saturation à ±10 V', 'redressement simple alternance', 'redressement double alternance'];
    const FE = [1, 1.5, 2, 2.5, 3, 4, 5, 8, 10, 20];   // fréquences d'échantillonnage proposées (kHz)
    const CTRL = { fourier: ['type', 'n'], mesures: ['type', 'A', 'off'], nonlineaire: ['nl', 'A'], acquisition: ['fe', 'np'] };
    const TOUS = ['type', 'n', 'A', 'off', 'nl', 'fe', 'np'];
    // note de flûte du §11 : fondamental 440 Hz et harmoniques 2 et 3 (amplitudes en V, phases en rad)
    const F0 = 440, RAIES = [[1, 1.0, 0], [2, 0.5, 0.6], [3, 0.3, 1.1]], FMAX = 3 * F0, FAFF = 2000;
    const note = t => RAIES.reduce((s, [n, a, p]) => s + a * Math.cos(TAU * n * F0 * t + p), 0);
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
      P.forme = Math.round(P.type);
      P.fe = FE[Math.round(P.fe)] * 1000;
      $('type-val').textContent = (mode === 'mesures' ? NOMS_M : NOMS)[P.forme]; $('n-val').textContent = nb(P.n, 0); $('A-val').textContent = nb(P.A, 1) + ' V'; $('off-val').textContent = moins(nb(P.off, 1)) + ' V'; $('nl-val').textContent = NL[Math.round(P.nl)];
      $('fe-val').textContent = nb(P.fe / 1000, P.fe % 1000 ? 1 : 0) + ' kHz'; $('np-val').textContent = nb(P.np, 1);
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    // légende : une entrée par ligne, ou côte à côte sur une seule ligne (enLigne, téléphone)
    function legende(ctx, C, x, y, items, enLigne){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y);
        if(enLigne) x += tw + 46; else y += 16; });
    }
    const largeur = (ctx, items) => { ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; return Math.max(...items.map(([lib]) => ctx.measureText(lib).width)) + 34; };
    // graduation verticale « ronde » de 0 à un peu plus que am
    const echelle = am => { const pas = I.pasRond(Math.max(am, 1e-6) / 2), ymax = pas * Math.ceil(am * 1.08 / pas); return { ymax, ny: Math.round(ymax / pas), dec: pas < 0.1 ? 2 : pas < 1 ? 1 : 0 }; };
    const trace = (ctx, n, xy) => { ctx.beginPath(); for(let i = 0; i <= n; i++){ const [x, y] = xy(i); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); };
    // signaux de période 1, amplitude 1 ; coefficients de Fourier (amplitude de l'harmonique n)
    const forme = (k, x) => { const u = ((x % 1) + 1) % 1; return k === 0 ? (u < 0.5 ? 1 : -1) : k === 1 ? (u < 0.5 ? 1 - 4 * u : -3 + 4 * u) : (u < 0.5 ? 2 * u : 2 * u - 2); };
    const harm = (k, n) => k === 0 ? (n % 2 ? 4 / (n * Math.PI) : 0) : k === 1 ? (n % 2 ? 8 / (n * n * Math.PI * Math.PI) : 0) : 2 / (n * Math.PI);
    // terme n de la série (phases comprises) : carré Σ sin, triangle Σ cos, dent de scie Σ (−1)^(n+1) sin
    const terme = (k, n, x) => k === 0 ? harm(0, n) * Math.sin(TAU * n * x) : k === 1 ? harm(1, n) * Math.cos(TAU * n * x) : (n % 2 ? 1 : -1) * harm(2, n) * Math.sin(TAU * n * x);
    function barres(T, g, amps, c, titre){
      const { ctx, C } = T, n = amps.length, E = echelle(Math.max(...amps.map(Math.abs)));
      const G = I.graphe(T, g, { xmin: -0.5, xmax: n - 0.5, ymin: 0, ymax: E.ymax, nx: 1, ny: E.ny, fmtX: null, fmtY: v => nb(v, E.dec), titreY: titre });
      const lb = Math.max(2, Math.min(8, 0.6 * (G.X(1) - G.X(0))));   // barres séparées même à 40 rangs sur téléphone
      amps.forEach((a, i) => { if(Math.abs(a) < 1e-6) return; const x = G.X(i); ctx.fillStyle = typeof c === 'function' ? c(i) : c; ctx.fillRect(x - lb / 2, G.Y(Math.abs(a)), lb, G.Y(0) - G.Y(Math.abs(a))); });
      ctx.font = '12px "JetBrains Mono", ui-monospace, monospace'; ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      const pas = n > 24 ? 5 : n > 12 ? 2 : 1; for(let i = 0; i < n; i += pas) ctx.fillText(String(i), G.X(i), g.y + g.h + 4);
      return G;
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560, gx = compact ? 50 : 64, gl = W - gx - 18;
      const g1 = { x: gx, y: 30, l: gl, h: (H - 120) * 0.58 }, g2 = { x: gx, y: g1.y + g1.h + 52, l: gl, h: (H - 120) * 0.42 };

      if(mode === 'fourier'){
        const k = P.forme, n = Math.round(P.n), somme = x => { let s = 0; for(let j = 1; j <= n; j++) s += terme(k, j, x); return s; };
        // bande du haut (au-dessus de 1,5) réservée à la légende : elle ne cache jamais la courbe
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 2, ymin: -1.5, ymax: 2, nx: 4, ny: 7, fmtX: v => nb(v, 1) + ' T', fmtY: v => moins(nb(v, 1)), titreY: 'signal / E', titreX: 't' });
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1.4; trace(ctx, 800, i => { const x = 2 * i / 800; return [G1.X(x), G1.Y(forme(k, x))]; });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.4; trace(ctx, 1600, i => { const x = 2 * i / 1600; return [G1.X(x), G1.Y(somme(x))]; });
        if(compact) legende(ctx, C, gx + 8, G1.Y(1.78), [[n === 1 ? 'rang 1' : 'rangs 1 à ' + n, T.chap], [NOMS[k], C.muted]], true);
        else { const it = [['signal ' + NOMS[k], C.muted]]; legende(ctx, C, gx + gl - largeur(ctx, it) - 4, G1.Y(1.82), it); legende(ctx, C, gx + 10, G1.Y(1.82), [[n === 1 ? 'fondamental seul' : 'somme des rangs 1 à ' + n, T.chap]]); }
        const amps = [0]; for(let j = 1; j <= 40; j++) amps.push(harm(k, j));
        const vus = amps.slice(0, Math.max(12, n + 2));
        // harmoniques sommés en couleur, rangs suivants (non pris en compte) en gris
        barres(T, g2, vus, i => i <= n ? T.chap : C.muted, 'amplitude des harmoniques / E');
        const eff = [1, 1 / Math.sqrt(3), 1 / Math.sqrt(3)][k]; let eff2 = 0; for(let j = 1; j <= n; j++) eff2 += harm(k, j) ** 2 / 2;
        badge(k === 1 ? 'Triangle : harmoniques impairs en 1/n², la série converge très vite' : k === 0 ? 'Carré : harmoniques impairs en 1/n ; oscillations de Gibbs près des fronts' : 'Dent de scie : tous les harmoniques, en 1/n');
        info([['Signal', NOMS[k] + ' d\'amplitude E'], ['Fondamental', nb(harm(k, 1), 3) + ' E'], ['Harmoniques présents', k === 2 ? 'tous les rangs' : 'rangs impairs seulement'], ['Valeur efficace du signal', nb(eff, 3) + ' E'], ['Valeur efficace des rangs 1 à ' + n, nb(Math.sqrt(eff2), 3) + ' E (' + nb(100 * eff2 / (eff * eff), 1) + ' % de la puissance)']]);
        dessiner.etat = { mode, n, eff2 };
      }

      if(mode === 'mesures'){
        const k = P.forme, A = P.A, off = P.off, s = x => off + A * [Math.sin(TAU * x), forme(0, x), forme(1, x)][k];
        const effAC = A * [1 / Math.SQRT2, 1, 1 / Math.sqrt(3)][k], eff = Math.sqrt(off * off + effAC * effAC);
        // multimètre non TRMS : moyenne de |s~| multipliée par π/(2√2)
        const redr = A * [2 / Math.PI, 1, 0.5][k], nonTrms = redr * Math.PI / (2 * Math.SQRT2), err = 100 * (nonTrms / effAC - 1);
        const m = Math.max(Math.abs(off) + A, 1) * 1.15, pas = I.pasRond(m / 2), lim = pas * Math.ceil(m / pas);
        const G1 = I.graphe(T, { x: gx, y: 30, l: gl, h: H - 80 }, { xmin: 0, xmax: 2, ymin: -lim, ymax: lim, nx: 4, ny: Math.round(2 * lim / pas), fmtX: v => nb(v, 1) + ' T', fmtY: v => moins(nb(v, pas < 1 ? 1 : 0)), titreY: 'tension (V)', titreX: 't' });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; trace(ctx, 800, i => { const x = 2 * i / 800; return [G1.X(x), G1.Y(s(x))]; });
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'right';
        [[off, C.green, 'valeur moyenne (DC) : ' + moins(nb(off, 2)) + ' V', 'top'], [eff, C.accent, 'valeur efficace (AC + DC) : ' + nb(eff, 2) + ' V', 'bottom']].forEach(([v, c, lib, base]) => {
          ctx.strokeStyle = c; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(gx, G1.Y(v)); ctx.lineTo(gx + gl, G1.Y(v)); ctx.stroke(); ctx.setLineDash([]);
          const y = G1.Y(v) + (base === 'top' ? 4 : -4), tw = ctx.measureText(lib).width; ctx.textBaseline = base;
          ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(gx + gl - 8 - tw, base === 'top' ? y : y - 15, tw + 4, 15); ctx.globalAlpha = 1; ctx.fillStyle = c; ctx.fillText(lib, gx + gl - 6, y); });
        badge(Math.abs(off) < 1e-6 ? 'Signal alternatif : moyenne nulle, valeur efficace non nulle' : 'Signal avec composante continue : le voltmètre AC ne la voit pas', Math.abs(off) < 1e-6 ? '' : 'pseudo');
        info([['Valeur moyenne (DC) = offset du GBF', moins(nb(off, 2)) + ' V'], ['Efficace de la partie variable (AC, TRMS)', nb(effAC, 2) + ' V'], ['Efficace vraie (AC + DC) = √(DC² + AC²)', nb(eff, 2) + ' V'], ['AC lu par un multimètre non TRMS', nb(nonTrms, 2) + ' V (' + (Math.abs(err) < 0.05 ? 'juste : sinusoïde' : (err > 0 ? '+' : '−') + nb(Math.abs(err), 1) + ' %') + ')'], ['Facteur de crête de la partie variable', nb(A / effAC, 3)]]);
        dessiner.etat = { mode, eff, nonTrms };
      }

      if(mode === 'nonlineaire'){
        const A = P.A, nl = Math.round(P.nl), e = x => A * Math.cos(TAU * x), sort = x => { const v = e(x); return nl === 0 ? Math.max(-10, Math.min(10, v)) : nl === 1 ? Math.max(0, v) : Math.abs(v); };
        // spectre de la sortie (transformée discrète sur une période)
        const M = 512, amps = []; for(let j = 0; j <= 10; j++){ let re = 0, im = 0; for(let i = 0; i < M; i++){ const x = i / M, v = sort(x); re += v * Math.cos(TAU * j * x); im += v * Math.sin(TAU * j * x); } amps.push(j === 0 ? re / M : 2 * Math.hypot(re, im) / M); }
        // marge d'un tiers au-dessus des courbes : la légende y loge sans rien cacher
        const m = 1.5 * Math.max(A, 10), pas = m > 20 ? 10 : 5, lim = pas * Math.ceil(m / pas);
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 2, ymin: -lim, ymax: lim, nx: 4, ny: Math.round(2 * lim / pas), fmtX: v => nb(v, 1) + ' T', fmtY: v => moins(nb(v, 0)), titreY: 'tensions (V)', titreX: 't' });
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]); trace(ctx, 600, i => { const x = 2 * i / 600; return [G1.X(x), G1.Y(e(x))]; }); ctx.setLineDash([]);
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; trace(ctx, 600, i => { const x = 2 * i / 600; return [G1.X(x), G1.Y(sort(x))]; });
        if(compact) legende(ctx, C, gx + 8, g1.y + 11, [['entrée', C.muted, true], ['sortie', T.chap]], true);
        else legende(ctx, C, gx + 8, g1.y + 11, [['entrée sinusoïdale', C.muted, true], ['sortie', T.chap]]);
        barres(T, g2, amps, C.accent, 'spectre de la sortie (V)');
        let h2 = 0; for(let j = 2; j <= 10; j++) h2 += amps[j] ** 2; const thd = amps[1] > 1e-9 ? Math.sqrt(h2) / amps[1] : 0;
        const lin = nl === 0 && A <= 10;
        badge(lin ? 'Pas de saturation : la sortie reste sinusoïdale, une seule raie (système linéaire)' : 'Système non linéaire : de nouvelles fréquences (harmoniques, composante continue) apparaissent', lin ? '' : 'critique');
        info([['Opération', NL[nl]], ['Composante continue de la sortie', nb(amps[0], 2) + ' V'], ['Fondamental', nb(amps[1], 2) + ' V'], ['Harmonique 2 ; harmonique 3', nb(amps[2], 2) + ' ; ' + nb(amps[3], 2) + ' V'], ['Taux de distorsion harmonique', amps[1] > 1e-6 ? nb(100 * thd, 1) + ' %' : 'sans objet : plus de raie à f']]);
        dessiner.etat = { mode, thd, amps };
      }

      if(mode === 'acquisition'){
        // N échantillons à fe pendant Ta ≈ np périodes ; spectre calculé aux fréquences k fe / N (transformée discrète)
        const fe = P.fe, N = Math.max(2, Math.round(fe * P.np / F0)), Ta = N / fe, df = fe / N, np = Ta * F0;
        const ech = []; for(let i = 0; i < N; i++) ech.push(note(i / fe));
        const nx1 = compact ? 3 : 4, dx = 1000 * Ta / nx1;
        const raies = []; for(let j = 0; j * df <= Math.min(FAFF, fe / 2) + 1e-9; j++){ let re = 0, im = 0; for(let i = 0; i < N; i++){ const a = TAU * j * i / N; re += ech[i] * Math.cos(a); im += ech[i] * Math.sin(a); } raies.push([j * df, (j === 0 ? 1 : 2) * Math.hypot(re, im) / N]); }
        // en haut : signal (gris) et échantillons (couleur du chapitre), sur toute la durée d'acquisition
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 1000 * Ta, ymin: -1, ymax: 3, nx: nx1, ny: 4, fmtX: v => nb(v, dx < 1 ? 2 : dx < 10 ? 1 : 0), fmtY: v => moins(nb(v, 0)), titreY: 'tension (V)', titreX: 't (ms)' });
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2; const M1 = Math.max(1200, Math.round(40 * np)); trace(ctx, M1, i => { const t = Ta * i / M1; return [G1.X(1000 * t), G1.Y(note(t))]; });
        ctx.strokeStyle = T.chap; ctx.fillStyle = T.chap; ctx.lineWidth = 1.6; trace(ctx, N - 1, i => [G1.X(1000 * i / fe), G1.Y(ech[i])]);
        if(N <= 160) ech.forEach((v, i) => { ctx.beginPath(); ctx.arc(G1.X(1000 * i / fe), G1.Y(v), 2.6, 0, TAU); ctx.fill(); });
        const it1 = [['signal (note de 440 Hz)', C.muted], ['échantillons reliés', T.chap]];
        legende(ctx, C, gx + gl - largeur(ctx, it1) - 4, G1.Y(2.8), it1);
        // en bas : spectre calculé (bâtons) et raies vraies (cercles), de 0 à 2 kHz ; au-delà de fe/2, rien n'est calculé
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: FAFF, ymin: 0, ymax: 1.2, nx: 4, ny: 3, fmtX: v => nb(v, 0), fmtY: v => nb(v, 1), titreY: 'amplitude des raies (V)', titreX: 'f (Hz)' });
        if(fe / 2 < FAFF){ ctx.fillStyle = C.muted; ctx.globalAlpha = 0.16; ctx.fillRect(G2.X(fe / 2), g2.y, G2.X(FAFF) - G2.X(fe / 2), g2.h); ctx.globalAlpha = 1;
          ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; const xl = G2.X(fe / 2) + 6; if(G2.X(FAFF) - xl > 80) ctx.fillText('au-delà de fe/2', xl, g2.y + 6); }
        ctx.strokeStyle = T.chap; ctx.fillStyle = T.chap; ctx.lineWidth = raies.length > 120 ? 1.2 : 2;
        raies.forEach(([f, a]) => { const x = G2.X(f), y = G2.Y(Math.min(a, 1.2)); ctx.beginPath(); ctx.moveTo(x, G2.Y(0)); ctx.lineTo(x, y); ctx.stroke(); if(raies.length <= 120){ ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill(); } });
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; RAIES.forEach(([n, a]) => { ctx.beginPath(); ctx.arc(G2.X(n * F0), G2.Y(a), 5, 0, TAU); ctx.stroke(); });
        // raies repliées : fréquence apparente |n f0 − k fe| ramenée dans [0, fe/2]
        const repl = RAIES.filter(([n]) => n * F0 > fe / 2).map(([n]) => { let fa = (n * F0) % fe; if(fa > fe / 2) fa = fe - fa; return [n * F0, fa]; });
        const pres = raies.filter(([f]) => Math.abs(f - F0) < df).sort((a, b) => b[1] - a[1])[0];
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        repl.forEach(([f, fa]) => { const r = raies.filter(([g]) => Math.abs(g - fa) < df).sort((a, b) => b[1] - a[1])[0]; ctx.fillText('repliée', G2.X(fa), G2.Y(Math.min(1.2, (r ? r[1] : 0) + 0.06))); });
        const frac = Math.abs(np - Math.round(np));
        if(repl.length) badge('Repliement (fe < 2 fmax) : ' + repl.map(([f, fa]) => nb(f, 0) + ' Hz apparaît à ' + nb(fa, 0) + ' Hz').join(', '), 'critique');
        else if(frac > 0.05) badge('Fuite spectrale : Ta ne contient pas un nombre entier de périodes, les raies s\'étalent', 'pseudo');
        else if(np < 3) badge('Peu de périodes : Δf = 1/Ta est grand, le spectre est très peu détaillé', 'pseudo');
        else badge('Acquisition cohérente : chaque raie tombe sur un point de calcul, à la bonne hauteur');
        info([['Nombre de points N = fe Ta', nb(N, 0)], ['Durée Ta', nb(1000 * Ta, 2) + ' ms (' + nb(np, 2) + ' périodes)'], ['Résolution Δf = 1/Ta', nb(df, 1) + ' Hz'], ['Limite fe/2 (à comparer à fmax = 1 320 Hz)', nb(fe / 2, 0) + ' Hz' + (repl.length ? ' : trop basse' : '')], ['Raie la plus haute près de 440 Hz (vraie : 1,00 V)', pres ? nb(pres[1], 2) + ' V à ' + nb(pres[0], 0) + ' Hz' : '—']]);
        dessiner.etat = { mode, N, df, repl: repl.length };
      }
    }
    window.drawSig = dessiner;

    document.querySelectorAll('#sig-simu [data-sig-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.sigMode;
      document.querySelectorAll('#sig-simu [data-sig-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#sig-simu .sim-controls input').forEach(inp => inp.addEventListener('input', dessiner));
    lire();
  })();
})();
