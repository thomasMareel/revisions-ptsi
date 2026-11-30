/* ===== Oscillateurs électroniques, 2ᵉ année (oscelec, préfixe ose) =====
   Schéma interactif du cours (§2 : démarrage ou amortissement selon le signe de σ) et simulateur
   « Oscillateurs » : pont de Wien (démarrage sur le bruit, croissance, saturation, portrait de phase),
   multivibrateur astable (comparateur à hystérésis et RC), générateur de signaux triangulaires et
   carrés (comparateur et intégrateur), avec leurs spectres. Intégration numérique (Runge-Kutta 4 pour le
   pont de Wien, solutions exactes par morceaux pour les relaxations). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');
  const fq = f => f >= 1e3 ? nb(f / 1e3, f >= 1e4 ? 1 : 2) + ' kHz' : nb(f, f >= 100 ? 0 : 1) + ' Hz';
  const VSAT = 13.5;

  /* ================= Schéma du cours ================= */

  /* §2 — s(t) = S_b e^(σt) cos(Ωt) : σ > 0, les oscillations démarrent ; σ < 0, elles s'éteignent */
  I.figure('ose-demarrage', {
    titre: 'Pôles r = σ ± jΩ : démarrage ou extinction des oscillations selon le signe de σ',
    vue: [560, 260], vueEtroite: [360, 300],
    reglages: [{ id: 's', lib: 'σ / ω₀', min: -0.15, max: 0.15, pas: 0.005, val: 0.04, fmt: v => moins(nb(v, 3)) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, sg = P.s, Om = Math.sqrt(1 - sg * sg);
      // plan complexe (pôles)
      const px = N ? 60 : 70, py = N ? 170 : 150, k = 60;
      el('line', { x1: px - 55, y1: py, x2: px + 55, y2: py, class: 'sk-axis' }); el('line', { x1: px, y1: py + 70, x2: px, y2: py - 70, class: 'sk-axis' });
      texte(f.svg, px + 52, py + 16, 'Re', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, px + 6, py - 60, 'Im', { class: 'lab-muted' });
      [1, -1].forEach(s => { const x = px + sg * k * 3, y = py - s * Om * 50; el('line', { x1: x - 5, y1: y - 5, x2: x + 5, y2: y + 5, class: 'sk-accent', 'stroke-width': 2.4 }); el('line', { x1: x - 5, y1: y + 5, x2: x + 5, y2: y - 5, class: 'sk-accent', 'stroke-width': 2.4 }); });
      // s(t)
      const gx = N ? 20 : 150, gw = f.W - gx - 16, gy = N ? 250 : 150, A = N ? 34 : 70, nT = 12;
      const amp = t => Math.min(1.4, 0.15 * Math.exp(sg * TAU * t));
      const pts = [], e1 = [], e2 = [];
      for(let i = 0; i <= 600; i++){ const t = nT * i / 600, a = amp(t), v = Math.max(-1.4, Math.min(1.4, 0.15 * Math.exp(sg * TAU * t) * Math.cos(Om * TAU * t))); pts.push([gx + gw * i / 600, gy - A * v / 1.4 * 1.0]); e1.push([gx + gw * i / 600, gy - A * a / 1.4]); e2.push([gx + gw * i / 600, gy + A * a / 1.4]); }
      el('line', { x1: gx, y1: gy, x2: gx + gw, y2: gy, class: 'sk-axis' });
      el('polyline', { points: I.pts(e1), class: 'sk-dash' }); el('polyline', { points: I.pts(e2), class: 'sk-dash' });
      el('polyline', { points: I.pts(pts), class: 'sk-chap', 'stroke-width': 2 });
      texte(f.svg, gx + gw, gy + A + 18, 't', { class: 'lab-it', 'text-anchor': 'end' });
      texte(f.svg, 12, 22, sg > 0.001 ? 'σ > 0 : amplitude croissante, l\'oscillateur démarre' : (sg < -0.001 ? 'σ < 0 : oscillations amorties, extinction' : 'σ = 0 : oscillations sinusoïdales d\'amplitude constante'), { class: 'lab-b' });
      texte(f.svg, 12, 40, sg > 0.001 ? (N ? 'puis la saturation limite l\'amplitude' : 'jusqu\'à ce que les non-linéarités (saturation) limitent l\'amplitude') : 'enveloppe S₀·exp(σt) en tirets', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('ose-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'wien';
    const P = {};
    const CTRL = { wien: ['A', 'f0'], astable: ['k', 'RC'], triangle: ['k', 'RC'] };
    const TOUS = ['A', 'f0', 'k', 'RC'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
      $('A-val').textContent = nb(P.A, 2); $('f0-val').textContent = fq(P.f0); $('k-val').textContent = nb(P.k, 2); $('RC-val').textContent = nb(P.RC, 2) + ' ms';
      $('k-lab').textContent = mode === 'astable' ? 'Rapport R₁/R₂ (seuils ±αV_sat, α = R₁/(R₁ + R₂))' : 'Rapport R₁/R₂ (seuils ±(R₁/R₂)V_sat)';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function trace(ctx, G, xs, ys, c, l, tiret){ ctx.strokeStyle = c; ctx.lineWidth = l || 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); xs.forEach((x, i) => i ? ctx.lineTo(G.X(x), G.Y(ys[i])) : ctx.moveTo(G.X(x), G.Y(ys[i]))); ctx.stroke(); ctx.setLineDash([]); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    // amplitudes des harmoniques par transformée de Fourier discrète sur un nombre entier de périodes
    function harmoniques(ts, ys, T0, nh){
      const out = [], t0 = ts[0], i0 = ts.findIndex(t => t >= ts[ts.length - 1] - 4 * T0);
      for(let h = 1; h <= nh; h++){ let a = 0, b = 0, n = 0; for(let i = i0; i < ts.length; i++){ const u = TAU * h * (ts[i] - t0) / T0; a += ys[i] * Math.cos(u); b += ys[i] * Math.sin(u); n++; } out.push(2 * Math.hypot(a, b) / n); }
      return out;
    }
    function spectre(ctx, C, G, cs, c){ cs.forEach((v, i) => { ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(G.X(i + 1), G.Y(0)); ctx.lineTo(G.X(i + 1), G.Y(v)); ctx.stroke(); }); }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560;
      const gx = compact ? 46 : 60, gl = W - gx - 16;

      if(mode === 'wien'){
        // e'' + (3 − A) ω₀ e' + ω₀² e = 0 en linéaire ; avec saturation s = sat(A e) :
        // e'' + 3ω₀ e' + ω₀² e = ω₀ ds/dt ; variables (e, y = e' − ω₀ s)
        const A = P.A, w0 = TAU * P.f0, T0 = 1 / P.f0, sat = x => Math.max(-VSAT, Math.min(VSAT, x));
        const nT = 40, n = 8000, h = nT * T0 / n, sous = 4, hh = h / sous;
        let e = 1e-3, y = -w0 * sat(A * 1e-3);
        const der = (e, y) => { const s = sat(A * e); return [y + w0 * s, -3 * w0 * (y + w0 * s) - w0 * w0 * e]; };
        const ts = [], ss = [], es = [], dEs = [];
        for(let i = 0; i <= n; i++){
          ts.push(i * h); ss.push(sat(A * e)); es.push(e); dEs.push((y + w0 * sat(A * e)) / w0);
          for(let j = 0; j < sous; j++){
            const k1 = der(e, y), k2 = der(e + hh / 2 * k1[0], y + hh / 2 * k1[1]), k3 = der(e + hh / 2 * k2[0], y + hh / 2 * k2[1]), k4 = der(e + hh * k3[0], y + hh * k3[1]);
            e += hh / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); y += hh / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
          }
        }
        const h1 = compact ? H * 0.46 : H - 60, g1 = { x: gx, y: 30, l: compact ? gl : gl * 0.62, h: h1 - 30 };
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: nT * T0, ymin: -VSAT * 1.1, ymax: VSAT * 1.1, nx: 4, ny: 2, fmtX: v => nb(v * 1000, 1) + ' ms', fmtY: v => moins(nb(v, 0)), titreY: 'sortie s(t) (V)', titreX: 't' });
        trace(ctx, G1, ts, ss, T.chap, 1.4);
        // portrait de phase (e, de/dt / ω₀) sur les dernières périodes
        const p2 = compact ? { x: gx, y: h1 + 30, l: gl * 0.5, h: H - h1 - 60 } : { x: gx + gl * 0.62 + 50, y: 30, l: gl * 0.38 - 50, h: (H - 100) / 2 };
        const em = Math.max(1e-3, ...es.slice(-2000).map(Math.abs)) * 1.15;
        const G2 = I.graphe(T, p2, { xmin: -em, xmax: em, ymin: -em, ymax: em, nx: 2, ny: 2, fmtX: v => moins(nb(v, 1)), fmtY: v => moins(nb(v, 1)), titreY: 'portrait de phase', titreX: 'e' });
        trace(ctx, G2, es.slice(-2000), dEs.slice(-2000), C.accent, 1.4);
        // spectre du régime établi
        const p3 = compact ? { x: gx + gl * 0.5 + 40, y: h1 + 30, l: gl * 0.5 - 40, h: H - h1 - 60 } : { x: gx + gl * 0.62 + 50, y: 30 + (H - 100) / 2 + 50, l: gl * 0.38 - 50, h: (H - 100) / 2 - 10 };
        const cs = harmoniques(ts, ss, T0, 6), c1 = cs[0] || 1e-9;
        const G3 = I.graphe(T, p3, { xmin: 0, xmax: 7, ymin: 0, ymax: 1.1, nx: 7, ny: 1, fmtX: v => v > 0 && v < 7 ? 'h' + v : '', fmtY: null, titreY: 'harmoniques / fondamental', titreX: '' });
        spectre(ctx, C, G3, cs.map(v => v / c1), T.chap);
        const ampl = Math.max(...ss.slice(-2000).map(Math.abs)), thd = Math.sqrt(cs.slice(1).reduce((a, v) => a + v * v, 0)) / c1;
        const sigma = (A - 3) * w0 / 2;
        badge(A < 3 - 1e-3 ? 'A < 3 : les oscillations s\'éteignent' : (A <= 3.005 ? 'A = 3 : limite, la croissance est infiniment lente' : (thd > 0.1 ? 'A > 3 : démarrage puis saturation, signal déformé' : 'A légèrement > 3 : démarrage, signal presque sinusoïdal')), A < 3 ? 'critique' : '');
        info([['Fréquence propre f₀ = 1/(2πRC)', fq(P.f0)], ['Condition d\'oscillation', 'A = 1 + R₂/R₁ ≥ 3'], ['Taux de croissance σ = (A − 3)ω₀/2', moins(I.sci(sigma, 2)) + ' s⁻¹'],
          ['Amplitude de sortie atteinte', nb(ampl, 2) + ' V'], ['Taux de distorsion (harmoniques / fondamental)', A < 3 ? '—' : nb(100 * thd, 1) + ' %']]);
        dessiner.etat = { mode, ampl, thd };
      }

      if(mode === 'astable' || mode === 'triangle'){
        const RC = P.RC * 1e-3, r = P.k, ast = mode === 'astable';
        // astable : u_C(t) tend vers ±V_sat, bascule à ±αV_sat ; triangle : intégrateur, bascule à ±(R₁/R₂)V_sat
        const al = r / (1 + r), V1 = Math.min(0.95, r) * VSAT;
        const Tth = ast ? 2 * RC * Math.log((1 + al) / (1 - al)) : 4 * RC * Math.min(0.95, r);
        const tmax = 3 * Tth, n = 3000, dt = tmax / n, ts = [], us = [], ss = [];
        let s = VSAT, u = ast ? -al * VSAT : -V1;
        for(let i = 0; i <= n; i++){
          ts.push(i * dt); us.push(u); ss.push(s);
          if(ast){ u = s + (u - s) * Math.exp(-dt / RC); if(s > 0 && u >= al * VSAT){ s = -VSAT; } else if(s < 0 && u <= -al * VSAT){ s = VSAT; } }
          else { u = u + s * dt / RC; if(s > 0 && u >= V1){ s = -VSAT; } else if(s < 0 && u <= -V1){ s = VSAT; } }
        }
        const h1 = (H - 90) * 0.62, g1 = { x: gx, y: 30, l: gl, h: h1 };
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: tmax, ymin: -VSAT * 1.15, ymax: VSAT * 1.15, nx: 6, ny: 2, fmtX: v => nb(v * 1000, 1) + ' ms', fmtY: v => moins(nb(v, 0)), titreY: 'tensions (V)', titreX: 't' });
        const seuil = ast ? al * VSAT : V1;
        ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; [seuil, -seuil].forEach(v => { ctx.beginPath(); ctx.moveTo(G1.X(0), G1.Y(v)); ctx.lineTo(G1.X(tmax), G1.Y(v)); ctx.stroke(); }); ctx.setLineDash([]);
        trace(ctx, G1, ts, ss, C.accent, 2); trace(ctx, G1, ts, us, T.chap, 2.6);
        legende(ctx, C, gx + 8, g1.y + 14, [['créneau s (sortie du comparateur)', C.accent], [ast ? 'tension uC du condensateur' : 'triangle (sortie de l\'intégrateur)', T.chap], ['seuils de basculement', C.muted, true]]);
        const g2 = { x: gx, y: 30 + h1 + 40, l: gl, h: H - 30 - h1 - 70 };
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 10, ymin: 0, ymax: 1.1, nx: 10, ny: 1, fmtX: v => v > 0 && v < 10 ? 'h' + v : '', fmtY: null, titreY: 'spectres (rapportés au fondamental)', titreX: '' });
        const cs = harmoniques(ts, ss, Tth, 9), cu = harmoniques(ts, us, Tth, 9);
        cs.forEach((v, i) => { ctx.strokeStyle = C.accent; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(G2.X(i + 1) - 3, G2.Y(0)); ctx.lineTo(G2.X(i + 1) - 3, G2.Y(v / cs[0])); ctx.stroke(); });
        cu.forEach((v, i) => { ctx.strokeStyle = T.chap; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(G2.X(i + 1) + 3, G2.Y(0)); ctx.lineTo(G2.X(i + 1) + 3, G2.Y(v / cu[0])); ctx.stroke(); });
        badge(ast ? 'Multivibrateur astable : T = 2RC ln((1 + α)/(1 − α))' : 'Triangle et créneau : T = 4RC·R₁/R₂ ; harmoniques impairs en 1/n² et 1/n');
        info([['Période calculée', nb(Tth * 1000, 3) + ' ms'], ['Fréquence', fq(1 / Tth)], [ast ? 'Seuils ±αV_sat, α = R₁/(R₁ + R₂)' : 'Amplitude du triangle V₁ = (R₁/R₂)V_sat', nb(seuil, 2) + ' V'],
          ['Harmonique 3 / fondamental (créneau)', nb(cs[2] / cs[0], 3) + ' (théorie 1/3)'], [ast ? 'Harmonique 3 / fondamental (u_C)' : 'Harmonique 3 / fondamental (triangle)', nb(cu[2] / cu[0], 3) + (ast ? '' : ' (théorie 1/9)')]]);
        dessiner.etat = { mode, Tth };
      }
    }
    window.drawOse = dessiner;

    document.querySelectorAll('#ose-simu [data-ose-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.oseMode;
      document.querySelectorAll('#ose-simu [data-ose-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#ose-simu .sim-controls input').forEach(inp => inp.addEventListener('input', () => dessiner()));
    lire();
  })();
})();
