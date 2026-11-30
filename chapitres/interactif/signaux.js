/* ===== Signaux périodiques, 1ʳᵉ année (signaux, préfixe sig) =====
   Schémas interactifs du cours (§2 : déphasage et décalage temporel entre deux sinusoïdes ; §2 : mode XY
   de l'oscilloscope, ellipse et lecture de |sin φ|) et simulateur « Signaux périodiques » : synthèse de
   Fourier (carré, triangle, dent de scie) et spectre, valeurs moyenne et efficace et ce qu'affiche un
   voltmètre, système non linéaire (saturation, redressement) et apparition d'harmoniques. Socle : commun.js. */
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
    const NOMS = ['carré', 'triangle', 'dent de scie'], NL = ['saturation à ±10 V', 'redressement simple alternance', 'redressement double alternance'];
    const CTRL = { fourier: ['type', 'n'], mesures: ['type', 'A', 'off'], nonlineaire: ['nl', 'A'] };
    const TOUS = ['type', 'n', 'A', 'off', 'nl'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
      P.forme = Math.round(P.type);
      $('type-val').textContent = NOMS[P.forme]; $('n-val').textContent = nb(P.n, 0); $('A-val').textContent = nb(P.A, 1) + ' V'; $('off-val').textContent = moins(nb(P.off, 1)) + ' V'; $('nl-val').textContent = NL[Math.round(P.nl)];
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    // signaux de période 1, amplitude 1 ; coefficients de Fourier (amplitude de l'harmonique n)
    const forme = (k, x) => { const u = ((x % 1) + 1) % 1; return k === 0 ? (u < 0.5 ? 1 : -1) : k === 1 ? (u < 0.5 ? 1 - 4 * u : -3 + 4 * u) : (u < 0.5 ? 2 * u : 2 * u - 2); };
    const harm = (k, n) => k === 0 ? (n % 2 ? 4 / (n * Math.PI) : 0) : k === 1 ? (n % 2 ? 8 / (n * n * Math.PI * Math.PI) : 0) : 2 / (n * Math.PI);
    // terme n de la série (phases comprises) : carré Σ sin, triangle Σ cos, dent de scie Σ (−1)^(n+1) sin
    const terme = (k, n, x) => k === 0 ? harm(0, n) * Math.sin(TAU * n * x) : k === 1 ? harm(1, n) * Math.cos(TAU * n * x) : (n % 2 ? 1 : -1) * harm(2, n) * Math.sin(TAU * n * x);
    function barres(T, g, amps, c, titre){
      const { ctx, C } = T, n = amps.length, am = Math.max(...amps.map(Math.abs), 1e-9);
      const G = I.graphe(T, g, { xmin: -0.5, xmax: n - 0.5, ymin: 0, ymax: am * 1.15, nx: 1, ny: 2, fmtX: null, fmtY: v => nb(v, 2), titreY: titre });
      ctx.fillStyle = c; amps.forEach((a, i) => { if(Math.abs(a) < 1e-6) return; const x = G.X(i); ctx.fillRect(x - 4, G.Y(Math.abs(a)), 8, G.Y(0) - G.Y(Math.abs(a))); });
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
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 2, ymin: -1.35, ymax: 1.35, nx: 4, ny: 4, fmtX: v => nb(v, 1) + ' T', fmtY: v => moins(nb(v, 1)), titreY: 'signal / E', titreX: 't' });
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1.4; ctx.beginPath(); for(let i = 0; i <= 800; i++){ const x = 2 * i / 800; i ? ctx.lineTo(G1.X(x), G1.Y(forme(k, x))) : ctx.moveTo(G1.X(x), G1.Y(forme(k, x))); } ctx.stroke();
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.4; ctx.beginPath(); for(let i = 0; i <= 1600; i++){ const x = 2 * i / 1600; i ? ctx.lineTo(G1.X(x), G1.Y(somme(x))) : ctx.moveTo(G1.X(x), G1.Y(somme(x))); } ctx.stroke();
        legende(ctx, C, gx + gl - 230, g1.y + 14, [['signal ' + NOMS[k], C.muted], ['somme des ' + n + ' premiers harmoniques', T.chap]]);
        const amps = [0]; for(let j = 1; j <= 40; j++) amps.push(harm(k, j));
        const G2 = barres(T, g2, amps.slice(0, Math.max(12, n + 2)), T.chap, 'amplitude des harmoniques / E');
        // harmoniques non pris en compte : en gris
        ctx.fillStyle = C.muted; ctx.globalAlpha = 0.35; amps.slice(0, Math.max(12, n + 2)).forEach((a, i) => { if(i > n && a > 1e-6){ ctx.fillRect(G2.X(i) - 4, G2.Y(a), 8, G2.Y(0) - G2.Y(a)); } }); ctx.globalAlpha = 1;
        const eff = [1, 1 / Math.sqrt(3), 1 / Math.sqrt(3)][k]; let eff2 = 0; for(let j = 1; j <= n; j++) eff2 += harm(k, j) ** 2 / 2;
        badge(k === 1 ? 'Triangle : harmoniques impairs en 1/n², la série converge très vite' : k === 0 ? 'Carré : harmoniques impairs en 1/n ; oscillations de Gibbs près des fronts' : 'Dent de scie : tous les harmoniques, en 1/n');
        info([['Signal', NOMS[k] + ' d\'amplitude E'], ['Fondamental', nb(harm(k, 1), 3) + ' E'], ['Harmoniques présents', k === 2 ? 'tous les rangs' : 'rangs impairs seulement'], ['Valeur efficace du signal', nb(eff, 3) + ' E'], ['Valeur efficace de la somme partielle', nb(Math.sqrt(eff2), 3) + ' E (' + nb(100 * eff2 / (eff * eff), 1) + ' % de la puissance)']]);
        dessiner.etat = { mode, n, eff2 };
      }

      if(mode === 'mesures'){
        const k = P.forme, A = P.A, off = P.off, s = x => off + A * [Math.sin(TAU * x), forme(0, x), forme(1, x)][k];
        const effAC = A * [1 / Math.SQRT2, 1, 1 / Math.sqrt(3)][k], eff = Math.sqrt(off * off + effAC * effAC);
        const lim = Math.max(Math.abs(off) + A, 1) * 1.2;
        const G1 = I.graphe(T, { x: gx, y: 30, l: gl, h: H - 80 }, { xmin: 0, xmax: 2, ymin: -lim, ymax: lim, nx: 4, ny: 4, fmtX: v => nb(v, 1) + ' T', fmtY: v => moins(nb(v, 1)), titreY: 'tension (V)', titreX: 't' });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 0; i <= 800; i++){ const x = 2 * i / 800; i ? ctx.lineTo(G1.X(x), G1.Y(s(x))) : ctx.moveTo(G1.X(x), G1.Y(s(x))); } ctx.stroke();
        [[off, C.green, 'valeur moyenne'], [eff, C.accent, 'valeur efficace'], [-eff, C.accent, null]].forEach(([v, c, lib]) => { ctx.strokeStyle = c; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(gx, G1.Y(v)); ctx.lineTo(gx + gl, G1.Y(v)); ctx.stroke(); ctx.setLineDash([]); if(lib){ ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = c; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(lib, gx + gl - 6, G1.Y(v) - 3); } });
        badge(Math.abs(off) < 1e-6 ? 'Signal alternatif : moyenne nulle, valeur efficace non nulle' : 'Signal avec composante continue : le voltmètre AC ne la voit pas');
        info([['Valeur moyenne (voltmètre DC)', moins(nb(off, 2)) + ' V'], ['Valeur efficace de la partie variable (AC)', nb(effAC, 2) + ' V'], ['Valeur efficace vraie (AC + DC)', nb(eff, 2) + ' V = √(moyenne² + AC²)'], ['Rapport crête / efficace (partie variable)', nb(A / effAC, 3)], ['Signal', ['sinusoïde', 'carré', 'triangle'][k] + ' d\'amplitude ' + nb(A, 1) + ' V']]);
        dessiner.etat = { mode, eff };
      }

      if(mode === 'nonlineaire'){
        const A = P.A, nl = Math.round(P.nl), e = x => A * Math.cos(TAU * x), sort = x => { const v = e(x); return nl === 0 ? Math.max(-10, Math.min(10, v)) : nl === 1 ? Math.max(0, v) : Math.abs(v); };
        // spectre de la sortie (transformée discrète sur une période)
        const M = 512, amps = []; for(let j = 0; j <= 10; j++){ let re = 0, im = 0; for(let i = 0; i < M; i++){ const x = i / M, v = sort(x); re += v * Math.cos(TAU * j * x); im += v * Math.sin(TAU * j * x); } amps.push(j === 0 ? re / M : 2 * Math.hypot(re, im) / M); }
        const lim = Math.max(A, 10) * 1.15;
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 2, ymin: -lim, ymax: lim, nx: 4, ny: 4, fmtX: v => nb(v, 1) + ' T', fmtY: v => moins(nb(v, 0)), titreY: 'tensions (V)', titreX: 't' });
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]); ctx.beginPath(); for(let i = 0; i <= 600; i++){ const x = 2 * i / 600; i ? ctx.lineTo(G1.X(x), G1.Y(e(x))) : ctx.moveTo(G1.X(x), G1.Y(e(x))); } ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 0; i <= 600; i++){ const x = 2 * i / 600; i ? ctx.lineTo(G1.X(x), G1.Y(sort(x))) : ctx.moveTo(G1.X(x), G1.Y(sort(x))); } ctx.stroke();
        legende(ctx, C, gx + 8, g1.y + 14, [['entrée sinusoïdale', C.muted, true], ['sortie', T.chap]]);
        barres(T, g2, amps, C.accent, 'spectre de la sortie (V)');
        let h2 = 0; for(let j = 2; j <= 10; j++) h2 += amps[j] ** 2; const thd = amps[1] > 1e-9 ? Math.sqrt(h2) / amps[1] : 0;
        const lin = nl === 0 && A <= 10;
        badge(lin ? 'Pas de saturation : la sortie reste sinusoïdale, une seule raie (système linéaire)' : 'Système non linéaire : de nouvelles fréquences (harmoniques, composante continue) apparaissent', lin ? '' : 'critique');
        info([['Opération', NL[nl]], ['Composante continue de la sortie', nb(amps[0], 2) + ' V'], ['Fondamental', nb(amps[1], 2) + ' V'], ['Harmonique 2 ; harmonique 3', nb(amps[2], 2) + ' ; ' + nb(amps[3], 2) + ' V'], ['Taux de distorsion harmonique', nb(100 * thd, 1) + ' %']]);
        dessiner.etat = { mode, thd, amps };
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
