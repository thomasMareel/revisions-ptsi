/* ===== Deuxième principe, 1ʳᵉ année (thermo3, préfixe th3) =====
   Schémas interactifs du cours (§3 : distribution de la fraction de molécules dans une moitié de
   l'enceinte, resserrement en 1/√N ; §7 : chauffage par N thermostats successifs, entropie créée en 1/N)
   et simulateur « Deuxième principe » : détente de Joule-Gay-Lussac vue à l'échelle des molécules,
   contact avec un thermostat (entropie créée), compressions isotherme, adiabatique réversible et brutale
   d'un gaz parfait (loi de Laplace), mélange de deux masses d'eau. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, R = 8.314;
  const moins = t => String(t).replace(/-/g, '−');
  // ln C(N, n) par la fonction gamma (Stirling avec correction)
  const lnfact = n => n < 2 ? 0 : (n + 0.5) * Math.log(n) - n + 0.5 * Math.log(TAU) + 1 / (12 * n) - 1 / (360 * n ** 3);

  /* ================= Schémas du cours ================= */

  /* §3 — P(n) = C(N, n)/2^N, tracé en fonction de n/N ; écart-type 1/(2√N) */
  I.figure('th3-stat', {
    titre: 'Répartition des molécules entre deux moitiés : la distribution se resserre quand N augmente',
    vue: [560, 280], vueEtroite: [360, 300],
    reglages: [{ id: 'lN', lib: 'Nombre de molécules N (échelle logarithmique)', min: 1, max: 5, pas: 0.05, val: 2, fmt: v => nb(Math.round(Math.pow(10, v)), 0) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, n = Math.round(Math.pow(10, P.lN)), x0 = N ? 30 : 40, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = u => x0 + (x1 - x0) * u, sig = 0.5 / Math.sqrt(n);
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); [0, 0.25, 0.5, 0.75, 1].forEach(u => texte(f.svg, X(u), y0 + 16, nb(u, 2), { class: 'lab-muted', 'text-anchor': 'middle' }));
      texte(f.svg, x1, y0 - 6, 'n/N', { class: 'lab-it', 'text-anchor': 'end' });
      // densité de probabilité de n/N (normalisée à son maximum)
      const lp = k => lnfact(n) - lnfact(k) - lnfact(n - k), lmax = lp(Math.floor(n / 2));
      if(n <= 120){ const w = Math.max(1.5, (x1 - x0) / (n + 1) * 0.7); for(let k = 0; k <= n; k++){ const h = Math.exp(lp(k) - lmax); if(h < 1e-3) continue; el('rect', { x: X(k / n) - w / 2, y: y0 - (y0 - y1) * h, width: w, height: (y0 - y1) * h, class: 'fl-chap', opacity: 0.8 }); } }
      else { const q = []; for(let i = 0; i <= 400; i++){ const u = i / 400, k = Math.round(u * n); q.push([X(u), y0 - (y0 - y1) * Math.exp(lp(k) - lmax)]); } el('polyline', { points: I.pts(q), class: 'sk-chap', 'stroke-width': 2.4, fill: 'none' }); }
      el('line', { x1: X(0.5), y1: y0, x2: X(0.5), y2: y1 - 4, class: 'sk-dash' });
      texte(f.svg, 12, 22, 'N = ' + nb(n, 0) + ' : écart-type de n/N = 1/(2√N) = ' + nb(sig, sig < 0.01 ? 4 : 3), { class: 'lab-b' });
      texte(f.svg, 12, 40, (N ? 'toutes à gauche : ' : 'probabilité que toutes soient à gauche : (1/2) puissance N = ') + (n * Math.log10(2) > 300 ? '10 puissance (−' + nb(n * Math.log10(2), 0) + ')' : I.sci(Math.pow(2, -n), 2)), { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — 1 kg d'eau chauffé de 20 à 80 °C par N thermostats régulièrement espacés : S créée ≈ 1/N */
  I.figure('th3-etapes', {
    titre: 'Chauffage par étapes : plus les écarts de température sont petits, moins on crée d\'entropie',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [{ id: 'n', lib: 'Nombre de thermostats N', min: 1, max: 30, pas: 1, val: 3, fmt: v => nb(v, 0) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = Math.round(P.n), Nr = f.etroit, C = 4180, T1 = 293.15, T2 = 353.15;
      const scree = n => { let s = 0; for(let k = 1; k <= n; k++){ const Ta = T1 + (T2 - T1) * (k - 1) / n, Tb = T1 + (T2 - T1) * k / n; s += C * (Math.log(Tb / Ta) - (Tb - Ta) / Tb); } return s; };
      // marches de température (à gauche) et S créée en fonction de N (à droite)
      const g1 = Nr ? { x0: 40, x1: f.W - 14, y0: 160, y1: 70 } : { x0: 50, x1: 270, y0: f.H - 30, y1: 76 }, g2 = Nr ? { x0: 46, x1: f.W - 14, y0: f.H - 26, y1: 200 } : { x0: 330, x1: f.W - 14, y0: f.H - 30, y1: 76 };
      const X1 = u => g1.x0 + (g1.x1 - g1.x0) * u, Y1 = T => g1.y0 - (g1.y0 - g1.y1) * (T - T1) / (T2 - T1);
      el('line', { x1: g1.x0, y1: g1.y0, x2: g1.x1, y2: g1.y0, class: 'sk-axis' }); el('line', { x1: g1.x0, y1: g1.y0, x2: g1.x0, y2: g1.y1 - 6, class: 'sk-axis' });
      texte(f.svg, g1.x0 - 4, Y1(T1) + 4, '20 °C', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, g1.x0 - 4, Y1(T2) + 4, '80 °C', { class: 'lab-muted', 'text-anchor': 'end' });
      const q = [[X1(0), Y1(T1)]]; for(let k = 1; k <= Nn; k++){ const Tb = T1 + (T2 - T1) * k / Nn; q.push([X1((k - 1) / Nn), Y1(Tb)], [X1(k / Nn), Y1(Tb)]); }
      el('polyline', { points: I.pts(q), class: 'sk-accent', 'stroke-width': 2, fill: 'none' });
      texte(f.svg, g1.x0 + 4, g1.y1 - 8, 'températures des thermostats', { class: 'lab-muted' });
      const la = 0, lb = Math.log10(30), sa = Math.log10(scree(30) * 0.8), sb = Math.log10(scree(1) * 1.2);
      const X2 = n => g2.x0 + (g2.x1 - g2.x0) * (Math.log10(n) - la) / (lb - la), Y2 = s => g2.y0 - (g2.y0 - g2.y1) * (Math.log10(s) - sa) / (sb - sa);
      el('line', { x1: g2.x0, y1: g2.y0, x2: g2.x1, y2: g2.y0, class: 'sk-axis' }); el('line', { x1: g2.x0, y1: g2.y0, x2: g2.x0, y2: g2.y1 - 6, class: 'sk-axis' });
      [1, 3, 10, 30].forEach(n => texte(f.svg, X2(n), g2.y0 + 16, String(n), { class: 'lab-muted', 'text-anchor': 'middle' }));
      texte(f.svg, g2.x1, g2.y0 - 6, 'N', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, g2.x0 + 6, g2.y1 - 8, 'entropie créée (J/K), échelles log', { class: 'lab-muted' });
      const pts = []; for(let n = 1; n <= 30; n++) pts.push([X2(n), Y2(scree(n))]);
      el('polyline', { points: I.pts(pts), class: 'sk-chap', 'stroke-width': 2.4, fill: 'none' });
      el('polyline', { points: I.pts([[X2(1), Y2(scree(1))], [X2(30), Y2(scree(1) / 30)]]), class: 'sk-muted', 'stroke-width': 1.2, fill: 'none', 'stroke-dasharray': '5 4' });
      el('circle', { cx: X2(Nn), cy: Y2(scree(Nn)), r: 5.5, class: 'fl-accent' });
      texte(f.svg, 12, 22, 'N = ' + Nn + ' : entropie créée ' + nb(scree(Nn), 2) + ' J/K', { class: 'lab-b' });
      texte(f.svg, 12, 40, (Nr ? 'ΔS de l\'eau : ' : 'variation d\'entropie de l\'eau (la même pour tout N) : C ln(T₂/T₁) = ') + nb(C * Math.log(T2 / T1), 1) + ' J/K', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('th3-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'detente', st = null, cle = '';
    const P = {};
    const CTRL = { detente: ['N', 'anim'], contact: ['Ti', 'T0'], compression: ['r', 'gam'], melange: ['m1', 'T1', 'T2'] };
    const TOUS = ['N', 'Ti', 'T0', 'r', 'gam', 'm1', 'T1', 'T2', 'anim'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('N-val').textContent = nb(P.N, 0); $('Ti-val').textContent = nb(P.Ti, 0) + ' K'; $('T0-val').textContent = nb(P.T0, 0) + ' K'; $('r-val').textContent = nb(P.r, 1);
      $('gam-val').textContent = nb(P.gam, 2); $('m1-val').textContent = nb(P.m1, 2) + ' kg'; $('T1-val').textContent = nb(P.T1, 0) + ' °C'; $('T2-val').textContent = nb(P.T2, 0) + ' °C'; $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 640, gx = compact ? 50 : 64;

      if(mode === 'detente'){
        // N molécules libres (sans chocs entre elles) dans une enceinte ; à t = 0, toutes à gauche, cloison retirée
        const N = Math.round(P.N), k = mode + N;
        if(k !== cle || !st){ cle = k; st = []; for(let i = 0; i < N; i++){ const a = Math.random() * TAU; st.push({ x: Math.random() * 0.5, y: Math.random(), vx: Math.cos(a) * 0.35, vy: Math.sin(a) * 0.35 }); } dessiner.hist = []; dessiner.t = 0; }
        const bw = compact ? W - 40 : W * 0.55, bh = compact ? H * 0.45 : H - 80, bx = 20, by = 40;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, bh); ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(bx + bw / 2, by); ctx.lineTo(bx + bw / 2, by + bh); ctx.stroke(); ctx.setLineDash([]);
        let ng = 0; ctx.fillStyle = T.chap; st.forEach(p => { if(p.x < 0.5) ng++; ctx.beginPath(); ctx.arc(bx + p.x * bw, by + p.y * bh, N > 200 ? 2 : 3.5, 0, TAU); ctx.fill(); });
        const g = compact ? { x: gx, y: H * 0.45 + 70, l: W - gx - 18, h: H * 0.55 - 110 } : { x: W * 0.55 + 70, y: 40, l: W * 0.45 - 86, h: H - 90 };
        const hist = dessiner.hist || [], tm = Math.max(10, (hist.length ? hist[hist.length - 1][0] : 0));
        const G = I.graphe(T, g, { xmin: 0, xmax: tm, ymin: 0, ymax: 1, nx: 4, ny: 4, fmtX: v => nb(v, 0), fmtY: v => nb(v, 2), titreY: 'fraction à gauche', titreX: 't' });
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); hist.forEach((q, i) => i ? ctx.lineTo(G.X(q[0]), G.Y(q[1])) : ctx.moveTo(G.X(q[0]), G.Y(q[1]))); ctx.stroke();
        ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(g.x, G.Y(0.5)); ctx.lineTo(g.x + g.l, G.Y(0.5)); ctx.stroke(); ctx.setLineDash([]);
        const Sc = N * Math.log(2);
        badge('Détente irréversible : la répartition uniforme est atteinte et n\'est plus jamais quittée (à quelques fluctuations près)');
        info([['Fraction à gauche maintenant', nb(ng / N, 3)], ['Fluctuation typique 1/(2√N)', nb(0.5 / Math.sqrt(N), 3)], ['Entropie créée (gaz parfait) n R ln 2', 'k ln 2 par molécule, soit ' + nb(Sc, 1) + ' k ici'], ['Probabilité d\'un retour de toutes les molécules à gauche', N * Math.log10(2) > 300 ? 'négligeable' : I.sci(Math.pow(2, -N), 2)], ['Nombre de molécules', String(N)]]);
        dessiner.etat = { mode, frac: ng / N };
      }

      if(mode === 'contact'){
        // corps de capacité C (1 kJ/K) à Ti au contact d'un thermostat T0 : S créée = C (x − 1 − ln x), x = Ti/T0
        const Cc = 1000, Ti = P.Ti, T0 = P.T0, x = Ti / T0, Sc = Cc * (x - 1 - Math.log(x)), dS = Cc * Math.log(T0 / Ti), Se = Cc * (T0 - Ti) / T0;
        const g = { x: gx, y: 30, l: W - gx - 18, h: H - 80 };
        const G = I.graphe(T, g, { xmin: 0.2, xmax: 4, ymin: 0, ymax: Cc * (4 - 1 - Math.log(4)) * 1.1, nx: 6, ny: 4, fmtX: v => nb(v, 1), fmtY: v => nb(v, 0), titreY: 'entropie créée (J/K)', titreX: 'Ti/T0' });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 0; i <= 300; i++){ const u = 0.2 + 3.8 * i / 300; i ? ctx.lineTo(G.X(u), G.Y(Cc * (u - 1 - Math.log(u)))) : ctx.moveTo(G.X(u), G.Y(Cc * (u - 1 - Math.log(u)))); } ctx.stroke();
        ctx.strokeStyle = C.muted; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); for(let i = 0; i <= 300; i++){ const u = 0.2 + 3.8 * i / 300, v = Cc * (u - 1) ** 2 / 2; if(v > Cc * 0.95) continue; ctx.lineTo(G.X(u), G.Y(v)); } ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(Math.min(4, Math.max(0.2, x))), G.Y(Sc), 6, 0, TAU); ctx.fill();
        legende(ctx, C, g.x + 12, g.y + 14, [['C (x − 1 − ln x)', T.chap], ['approximation C (x − 1)²/2 près de x = 1', C.muted, true]]);
        badge(Math.abs(x - 1) < 0.01 ? 'Pas d\'écart de température : pas d\'entropie créée' : 'Échange thermique sous un écart de température fini : entropie créée positive');
        info([['Variation d\'entropie du corps C ln(T0/Ti)', moins(nb(dS, 2)) + ' J/K'], ['Entropie échangée Q/T0', moins(nb(Se, 2)) + ' J/K'], ['Entropie créée (différence)', nb(Sc, 2) + ' J/K'], ['Transfert thermique reçu par le corps', moins(nb(Cc * (T0 - Ti) / 1000, 2)) + ' kJ'], ['Capacité thermique du corps', '1,0 kJ/K']]);
        dessiner.etat = { mode, Sc };
      }

      if(mode === 'compression'){
        // 1 mol de gaz parfait (1 bar, 293 K) comprimée jusqu'à r bar : isotherme, adiabatique réversible, adiabatique brutale
        const r = P.r, g = P.gam, P0 = 1e5, T0 = 293, V0 = R * T0 / P0, P1 = r * P0, cv = R / (g - 1);
        const Va = V0 / r, Tl = T0 * Math.pow(r, (g - 1) / g), Vl = R * Tl / P1;
        // brutale : ΔU = W = −P1 (V − V0), d'où cv (T − T0) = −P1 (R T/P1 − V0) → T = (cv T0 + P1 V0)/(cv + R)
        const Tb = (cv * T0 + P1 * V0) / (cv + R), Vb = R * Tb / P1, Sb = cv * Math.log(Tb / T0) + R * Math.log(Vb / V0);
        const gr = { x: gx, y: 30, l: W - gx - 18, h: H - 80 }, vm = V0 * 1.1 * 1000;
        const G = I.graphe(T, gr, { xmin: 0, xmax: vm, ymin: 0, ymax: r * 1.15, nx: 5, ny: 4, fmtX: v => nb(v, 0) + ' L', fmtY: v => nb(v, 1), titreY: 'P (bar)', titreX: 'V' });
        const crb = (fn, va, vb, c, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); for(let i = 0; i <= 200; i++){ const V = va + (vb - va) * i / 200; i ? ctx.lineTo(G.X(V * 1000), G.Y(fn(V) / 1e5)) : ctx.moveTo(G.X(V * 1000), G.Y(fn(V) / 1e5)); } ctx.stroke(); ctx.setLineDash([]); };
        crb(V => P0 * V0 / V, V0, Va, C.accent2); crb(V => P0 * Math.pow(V0 / V, g), V0, Vl, C.accent);
        ctx.strokeStyle = C.green; ctx.lineWidth = 2.4; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(G.X(V0 * 1000), G.Y(1)); ctx.lineTo(G.X(V0 * 1000), G.Y(r)); ctx.lineTo(G.X(Vb * 1000), G.Y(r)); ctx.stroke(); ctx.setLineDash([]);
        [[V0, 1, C.ink], [Va, r, C.accent2], [Vl, r, C.accent], [Vb, r, C.green]].forEach(([V, p, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(G.X(V * 1000), G.Y(p), 5, 0, TAU); ctx.fill(); });
        legende(ctx, C, gr.x + gr.l - 260, gr.y + 14, [['isotherme réversible', C.accent2], ['adiabatique réversible (Laplace)', C.accent], ['adiabatique brutale (P ext = P final)', C.green, true]]);
        badge('Même pression finale : la compression brutale reçoit plus de travail, finit plus chaude et crée de l\'entropie');
        info([['Isotherme : volume et température finaux', nb(Va * 1000, 2) + ' L ; ' + nb(T0, 0) + ' K'], ['Loi de Laplace : V et T finaux', nb(Vl * 1000, 2) + ' L ; ' + nb(Tl, 0) + ' K'], ['Brutale : V et T finaux', nb(Vb * 1000, 2) + ' L ; ' + nb(Tb, 0) + ' K'], ['Entropie créée par la compression brutale', nb(Sb, 2) + ' J/K'], ['Travail reçu : réversible ; brutal', nb(cv * (Tl - T0) / 1000, 2) + ' ; ' + nb(cv * (Tb - T0) / 1000, 2) + ' kJ']]);
        dessiner.etat = { mode, Tl, Tb, Sb };
      }

      if(mode === 'melange'){
        // m₁ d'eau à T₁ et m₂ = 1 − m₁ ... ici m₂ = 1 kg à T₂ ; enceinte calorifugée
        const c = 4180, m1 = P.m1, m2 = 1, T1 = P.T1 + 273.15, T2 = P.T2 + 273.15, Tf = (m1 * T1 + m2 * T2) / (m1 + m2);
        const S1 = m1 * c * Math.log(Tf / T1), S2 = m2 * c * Math.log(Tf / T2), Sc = S1 + S2;
        const bx = W / 2 - 230, by = 60, bw = 120, bh = Math.min(220, H - 150);
        const verre = (x, m, Tk, lib) => { ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x, by + bh); ctx.lineTo(x + bw, by + bh); ctx.lineTo(x + bw, by); ctx.stroke(); const h = bh * Math.min(0.9, m / 2.2); const u = Math.max(0, Math.min(1, (Tk - 273.15) / 100)); ctx.fillStyle = u > 0.5 ? C.accent : C.accent2; ctx.globalAlpha = 0.2 + 0.5 * Math.abs(u - 0.5); ctx.fillRect(x + 2, by + bh - h, bw - 4, h); ctx.globalAlpha = 1; ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(lib, x + bw / 2, by + bh + 8); };
        verre(bx, m1, T1, nb(m1, 2) + ' kg à ' + nb(P.T1, 0) + ' °C'); verre(bx + 150, m2, T2, '1 kg à ' + nb(P.T2, 0) + ' °C'); verre(bx + 340, m1 + m2, Tf, nb(m1 + m2, 2) + ' kg à ' + nb(Tf - 273.15, 1) + ' °C');
        I.fleche(ctx, bx + 290, by + bh / 2, bx + 330, by + bh / 2, C.muted, 2, 9);
        badge(Math.abs(T1 - T2) < 0.5 ? 'Mêmes températures : mélange sans création d\'entropie (thermique)' : 'Mélange de deux eaux à températures différentes : irréversible, entropie créée positive');
        info([['Température finale (moyenne pondérée)', nb(Tf - 273.15, 2) + ' °C'], ['Variation d\'entropie de l\'eau 1', moins(nb(S1, 2)) + ' J/K'], ['Variation d\'entropie de l\'eau 2', moins(nb(S2, 2)) + ' J/K'], ['Entropie créée (enceinte calorifugée)', nb(Sc, 3) + ' J/K'], ['Énergie échangée entre les deux eaux', nb(m1 * c * Math.abs(Tf - T1) / 1000, 2) + ' kJ']]);
        dessiner.etat = { mode, Sc };
      }
    }
    window.drawTh3 = dessiner;

    function avancer(dt){
      if(mode !== 'detente' || !st) return;
      st.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; if(p.x < 0){ p.x = -p.x; p.vx = -p.vx; } if(p.x > 1){ p.x = 2 - p.x; p.vx = -p.vx; } if(p.y < 0){ p.y = -p.y; p.vy = -p.vy; } if(p.y > 1){ p.y = 2 - p.y; p.vy = -p.vy; } });
      dessiner.t = (dessiner.t || 0) + dt; const ng = st.reduce((s, p) => s + (p.x < 0.5 ? 1 : 0), 0); (dessiner.hist = dessiner.hist || []).push([dessiner.t, ng / st.length]); if(dessiner.hist.length > 1500) dessiner.hist.shift();
    }
    document.querySelectorAll('#th3-simu [data-th3-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.th3Mode; cle = '';
      document.querySelectorAll('#th3-simu [data-th3-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#th3-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && mode === 'detente' && I.affiche(canvas), avance: dt => { avancer(dt); dessiner(); } });
    lire();
  })();
})();
