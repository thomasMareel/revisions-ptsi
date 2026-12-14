/* ===== Deuxième principe, 1ʳᵉ année (thermo3, préfixe th3) =====
   Schémas interactifs du cours (§3 : distribution de la fraction de molécules dans une moitié de
   l'enceinte, resserrement en 1/√N ; §7 : chauffage par N thermostats successifs, entropie créée en 1/N)
   et simulateur « Deuxième principe » : détente de Joule-Gay-Lussac vue à l'échelle des molécules,
   contact avec un thermostat (entropie créée et bilan en barres), compressions isotherme réversible ou brutale,
   adiabatique réversible (loi de Laplace) ou brutale d'un gaz parfait jusqu'à la même pression (tableau des
   bilans d'entropie), mélange de deux masses d'eau (bilan en barres). Socle : chapitres/interactif/commun.js. */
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
    const P = {}, KB = 1.380649e-23;
    const SANS = '"Source Sans 3", system-ui, sans-serif', SERIF = '"Source Serif 4", Georgia, serif', MONO = '"JetBrains Mono", ui-monospace, monospace';
    const CTRL = { detente: ['N', 'anim'], contact: ['Ti', 'T0'], compression: ['r', 'gam'], melange: ['m1', 'T1', 'T2'] };
    const TOUS = ['N', 'Ti', 'T0', 'r', 'gam', 'm1', 'T1', 'T2', 'anim'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('N-val').textContent = nb(P.N, 0); $('Ti-val').textContent = nb(P.Ti, 0) + ' K'; $('T0-val').textContent = nb(P.T0, 0) + ' K'; $('r-val').textContent = nb(P.r, 1) + ' bar';
      $('gam-val').textContent = nb(P.gam, 2); $('m1-val').textContent = nb(P.m1, 2) + ' kg'; $('T1-val').textContent = nb(P.T1, 0) + ' °C'; $('T2-val').textContent = nb(P.T2, 0) + ' °C'; $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    // légende : trait plein, tirets (« tirets ») ou point (« point »)
    function legende(ctx, C, x, y, items, aDroite){
      ctx.font = '12px ' + SANS; ctx.textBaseline = 'middle';
      const lmax = Math.max(...items.map(it => ctx.measureText(it[0]).width)) + 30;
      if(aDroite) x -= lmax;
      ctx.fillStyle = C.paper; ctx.globalAlpha = 0.88; ctx.fillRect(x - 4, y - 9, lmax + 6, 16 * items.length + 2); ctx.globalAlpha = 1;
      items.forEach(([lib, c, style]) => {
        ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 2;
        if(style === 'point'){ ctx.beginPath(); ctx.arc(x + 10, y, 4.5, 0, TAU); ctx.fill(); }
        else { ctx.setLineDash(style === 'tirets' ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); }
        ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.fillText(lib, x + 26, y); y += 16;
      });
    }
    // légende en lignes (sous un graphe) : éléments placés de gauche à droite, retour à la ligne si besoin ; renvoie la hauteur
    function legendeFlux(ctx, C, x, y, l, items, dessine){
      ctx.font = '12px ' + SANS; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      let u = x, v = y + 8;
      items.forEach(([lib, c, style]) => {
        const w = ctx.measureText(lib).width + 26;
        if(u > x && u + w > x + l){ u = x; v += 17; }
        if(dessine){
          ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 2;
          if(style === 'point'){ ctx.beginPath(); ctx.arc(u + 10, v, 4.5, 0, TAU); ctx.fill(); }
          else { ctx.setLineDash(style === 'tirets' ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(u, v); ctx.lineTo(u + 20, v); ctx.stroke(); ctx.setLineDash([]); }
          ctx.fillStyle = C.ink; ctx.fillText(lib, u + 26, v);
        }
        u += w + 18;
      });
      return v - y + 9;
    }
    // grandeur à indice de plusieurs lettres (S_éch, S_créée, ΔS₁) : Δ droit, lettre en italique, indice droit
    function grandeur(ctx, C, base, ind, x, y, suite){
      const delta = base[0] === 'Δ', lettre = delta ? base.slice(1) : base;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink;
      let u = x;
      if(delta){ ctx.font = '15px ' + SERIF; ctx.fillText('Δ', u, y); u += ctx.measureText('Δ').width; }
      ctx.font = 'italic 15px ' + SERIF; ctx.fillText(lettre, u, y); u += ctx.measureText(lettre).width + 1;
      if(ind){ ctx.font = '12px ' + SANS; ctx.fillText(ind, u, y + 5); u += ctx.measureText(ind).width; }
      if(suite){ ctx.font = '13px ' + SANS; ctx.fillStyle = C.muted; ctx.fillText(' ' + suite, u, y); u += ctx.measureText(' ' + suite).width; }
      return u - x;
    }
    // bilan d'entropie en barres horizontales (J/K) : chaque barre va de « de » à « de + v » ; « repere » : trait vertical commun
    function bilan(T, b, titre, lignes, repere){
      const { ctx, C } = T;
      ctx.save();
      ctx.font = '13px ' + SANS; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(titre, b.x, b.y);
      const y0 = b.y + 24, hl = Math.min(34, (b.h - 24) / lignes.length), marge = 56;
      const lw = Math.max(...lignes.map(l => grandeurLargeur(ctx, l))) + 10;
      const x0 = b.x + lw + marge, x1 = b.x + b.l - marge, xz = (x0 + x1) / 2;
      const vmax = Math.max(1e-6, ...lignes.map(l => Math.max(Math.abs(l.de || 0), Math.abs((l.de || 0) + l.v))));
      const X = v => xz + v / vmax * (x1 - xz);
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xz + 0.5, y0 - 2); ctx.lineTo(xz + 0.5, y0 + hl * lignes.length + 2); ctx.stroke();
      if(repere !== undefined){ ctx.strokeStyle = C.ink; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(repere), y0 - 2); ctx.lineTo(X(repere), y0 + hl * lignes.length + 2); ctx.stroke(); ctx.setLineDash([]); }
      lignes.forEach((l, i) => {
        const yc = y0 + hl * (i + 0.5), a = X(l.de || 0), z = X((l.de || 0) + l.v), e = Math.min(18, hl * 0.6);
        grandeur(ctx, C, l.base, l.ind, b.x, yc, l.suite);
        ctx.fillStyle = l.c; ctx.globalAlpha = 0.85; ctx.fillRect(Math.min(a, z), yc - e / 2, Math.max(2, Math.abs(z - a)), e); ctx.globalAlpha = 1;
        ctx.font = '12px ' + MONO; ctx.fillStyle = C.ink; ctx.textBaseline = 'middle';
        const pos = l.v >= 0; ctx.textAlign = pos ? 'left' : 'right';
        ctx.fillText(moins(nb(l.v, l.d === undefined ? 1 : l.d)), pos ? Math.max(a, z) + 5 : Math.min(a, z) - 5, yc);
      });
      ctx.restore();
    }
    function grandeurLargeur(ctx, l){
      let w = 0;
      ctx.font = 'italic 15px ' + SERIF; w += ctx.measureText(l.base).width + 1;
      if(l.ind){ ctx.font = '12px ' + SANS; w += ctx.measureText(l.ind).width; }
      if(l.suite){ ctx.font = '13px ' + SANS; w += ctx.measureText(' ' + l.suite).width; }
      return w;
    }
    // tableau de nombres : colonnes alignées à droite, en-têtes = grandeurs
    function tableau(T, b, titre, cols, lignes){
      const { ctx, C } = T;
      ctx.save();
      ctx.font = '13px ' + SANS; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(titre, b.x, b.y);
      const hl = b.hl, yh = b.y + 32, lc = (b.l - b.lw) / cols.length;
      cols.forEach((c, j) => { const xr = b.x + b.lw + lc * (j + 1) - 4; const w = grandeurLargeur(ctx, c); grandeur(ctx, C, c.base, c.ind, xr - w, yh); });
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(b.x, yh + 12.5); ctx.lineTo(b.x + b.l, yh + 12.5); ctx.stroke();
      lignes.forEach((l, i) => {
        const yc = yh + 14 + hl * (i + 0.5);
        ctx.fillStyle = l.c; ctx.beginPath(); ctx.arc(b.x + 5, yc, 4.5, 0, TAU); ctx.fill();
        ctx.font = '13px ' + SANS; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(l.lib, b.x + 15, yc);
        ctx.font = '13px ' + MONO; ctx.textAlign = 'right';
        l.v.forEach((v, j) => { ctx.fillStyle = (j === cols.length - 1 && v > 0.005) ? C.accent : C.ink; ctx.fillText(Math.abs(v) < 0.005 ? '0' : moins(nb(v, 2)), b.x + b.lw + lc * (j + 1) - 4, yc); });
      });
      ctx.restore();
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 640, gx = compact ? 46 : 64;

      if(mode === 'detente'){
        // N molécules libres (sans chocs entre elles) dans une enceinte ; à t = 0, toutes à gauche, cloison retirée.
        // Vitesses de directions aléatoires et de normes tirées selon une loi de Rayleigh (vitesses dans un plan), moyenne 0,35
        const N = Math.round(P.N), k = mode + N;
        if(k !== cle || !st){ cle = k; st = []; for(let i = 0; i < N; i++){ const a = Math.random() * TAU, v = Math.min(1, 0.28 * Math.sqrt(-2 * Math.log(1 - Math.random()))); st.push({ x: Math.random() * 0.5, y: Math.random(), vx: Math.cos(a) * v, vy: Math.sin(a) * v }); } dessiner.hist = []; dessiner.t = 0; dessiner.atteint = false; }
        if(!P.anim && dessiner.t < 11.9) while(dessiner.t < 11.98) avancer(1 / 30);       // sans animation : état atteint après 12 s
        const by = 34, bx = 20, bw = compact ? W - 40 : W * 0.5 - 30, bh = compact ? H * 0.38 : H - by - 50;
        ctx.font = '12px ' + SANS; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText('enceinte calorifugée ; cloison ôtée à t = 0', bx, by - 6);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, bh); ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(bx + bw / 2, by); ctx.lineTo(bx + bw / 2, by + bh); ctx.stroke(); ctx.setLineDash([]);
        let ng = 0; ctx.fillStyle = T.chap; st.forEach(p => { if(p.x < 0.5) ng++; ctx.beginPath(); ctx.arc(bx + 4 + p.x * (bw - 8), by + 4 + p.y * (bh - 8), N > 200 ? 2 : 3.5, 0, TAU); ctx.fill(); });
        const g = compact ? { x: gx, y: by + bh + 50, l: W - gx - 18, h: H - (by + bh + 50) - 26 } : { x: W * 0.5 + 56, y: by + 10, l: W * 0.5 - 74, h: H - by - 60 };
        const t = dessiner.t || 0, span = t <= 12.01 ? 12 : t <= 24 ? 24 : 48, xmin = t <= 48 ? 0 : Math.ceil(t - 48);
        const hist = (dessiner.hist || []).filter(q => q[0] >= xmin);
        dessiner.hist = hist;
        const G = I.graphe(T, g, { xmin, xmax: xmin + span, ymin: 0, ymax: 1, nx: 4, ny: 4, fmtX: v => nb(v, 0), fmtY: v => nb(v, 2), titreY: 'fraction à gauche', titreX: 't (s)' });
        const sig = 0.5 / Math.sqrt(N);
        ctx.fillStyle = C.muted; ctx.globalAlpha = 0.18; ctx.fillRect(g.x, G.Y(0.5 + 2 * sig), g.l, G.Y(0.5 - 2 * sig) - G.Y(0.5 + 2 * sig)); ctx.globalAlpha = 1;
        ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(g.x, G.Y(0.5)); ctx.lineTo(g.x + g.l, G.Y(0.5)); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); hist.forEach((q, i) => i ? ctx.lineTo(G.X(q[0]), G.Y(q[1])) : ctx.moveTo(G.X(q[0]), G.Y(q[1]))); ctx.stroke();
        const frac = ng / N;
        if(t > 0.5 && Math.abs(frac - 0.5) < 2 * sig) dessiner.atteint = true;
        badge(dessiner.atteint ? 'Répartition uniforme atteinte : elle n\'est plus quittée, aux fluctuations près (bande grisée) ; l\'évolution est irréversible' : 'Cloison ôtée : les molécules envahissent tout le volume');
        const Sc = N * Math.log(2);
        info([['Fraction des molécules à gauche', nb(frac, 3)], ['Molécules à gauche ; à droite', ng + ' ; ' + (N - ng)], ['Fluctuation typique 1/(2√N)', nb(sig, 3)], ['Entropie créée n R ln 2, soit N kB ln 2', I.sci(Sc * KB, 2) + ' J/K'], ['Probabilité de les trouver toutes à gauche, (1/2) puissance N', N * Math.log10(2) > 300 ? 'négligeable' : I.sci(Math.pow(2, -N), 2)]]);
        dessiner.etat = { mode, frac };
      }

      if(mode === 'contact'){
        // corps de capacité C (1 kJ/K) à Ti au contact d'un thermostat T0 : S créée = C (x − 1 − ln x), x = Ti/T0
        const Cc = 1000, Ti = P.Ti, T0 = P.T0, x = Ti / T0, Sc = Cc * (x - 1 - Math.log(x)), dS = Cc * Math.log(T0 / Ti), Se = Cc * (T0 - Ti) / T0;
        const fr = compact ? 0.5 : 0.62, g = { x: gx, y: 34, l: W - gx - 18, h: H * fr - 34 };
        const G = I.graphe(T, g, { xmin: 0, xmax: 4, ymin: 0, ymax: 1500, nx: compact ? 4 : 8, ny: 3, fmtX: v => nb(v, compact ? 0 : 1), fmtY: v => nb(v, 0), titreY: 'entropie créée (J/K)', titreX: 'T_i/T_0' });
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 0; i <= 300; i++){ const u = 0.2 + 3.8 * i / 300; i ? ctx.lineTo(G.X(u), G.Y(Cc * (u - 1 - Math.log(u)))) : ctx.moveTo(G.X(u), G.Y(Cc * (u - 1 - Math.log(u)))); } ctx.stroke();
        ctx.strokeStyle = C.muted; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.4; ctx.beginPath(); for(let i = 0; i <= 300; i++){ const u = 0.2 + 3.8 * i / 300, v = Cc * (u - 1) ** 2 / 2; i ? ctx.lineTo(G.X(u), G.Y(v)) : ctx.moveTo(G.X(u), G.Y(v)); } ctx.stroke(); ctx.setLineDash([]);
        ctx.restore();
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(x), G.Y(Sc), 6, 0, TAU); ctx.fill();
        legende(ctx, C, g.x + 12, g.y + 14, [['C (x − 1 − ln x), x = Ti/T0', T.chap], ['C (x − 1)²/2 (petit écart)', C.muted, 'tirets'], ['état choisi', C.accent, 'point']]);
        const yb = H * fr + 34;
        bilan(T, { x: 14, y: yb, l: W - 28, h: H - yb - 8 }, 'Bilan d\'entropie du corps (J/K) : ΔS = S éch + S créée', [
          { base: 'ΔS', v: dS, c: T.chap },
          { base: 'S', ind: 'éch', v: Se, c: C.accent2 },
          { base: 'S', ind: 'créée', de: Se, v: Sc, c: C.accent }], dS);
        badge(Math.abs(x - 1) < 0.01 ? 'Pas d\'écart de température : pas d\'entropie créée' : 'Échange thermique sous un écart de température fini : entropie créée positive, que le corps se refroidisse ou se réchauffe');
        info([['Variation d\'entropie du corps C ln(T0/Ti)', moins(nb(dS, 1)) + ' J/K'], ['Entropie échangée Q/T0', moins(nb(Se, 1)) + ' J/K'], ['Entropie créée ΔS − S éch', nb(Sc, 1) + ' J/K'], ['Transfert thermique reçu par le corps Q = C (T0 − Ti)', moins(nb(Cc * (T0 - Ti) / 1000, 2)) + ' kJ'], ['Capacité thermique du corps', '1,0 kJ/K']]);
        dessiner.etat = { mode, Sc };
      }

      if(mode === 'compression'){
        // 1 mol de gaz parfait (1 bar, 293 K) amenée à r bar : isotherme réversible ou brutale (thermostat à T0),
        // adiabatique réversible (Laplace) ou brutale (pression extérieure P1 dès le départ)
        const r = P.r, g = P.gam, P0 = 1e5, T0 = 293, V0 = R * T0 / P0, P1 = r * P0, cv = R / (g - 1);
        const Va = V0 / r, Tl = T0 * Math.pow(r, (g - 1) / g), Vl = R * Tl / P1;
        // adiabatique brutale : ΔU = W = −P1 (V − V0), d'où cv (T − T0) = −P1 (R T/P1 − V0) → T = (cv T0 + P1 V0)/(cv + R)
        const Tb = (cv * T0 + P1 * V0) / (cv + R), Vb = R * Tb / P1, Sb = cv * Math.log(Tb / T0) + R * Math.log(Vb / V0);
        const dSiso = -R * Math.log(r), Wrev = R * T0 * Math.log(r), Wbru = R * T0 * (r - 1);
        const leg = [['isotherme réversible', C.accent2], ['adiabatique réversible', C.accent], [compact ? 'P ext (brutales)' : 'P ext des évolutions brutales', C.muted, 'tirets'], [compact ? 'fin adiab. brutale' : 'fin de l\'adiabatique brutale', C.green, 'point']];
        const hlT = compact ? 22 : 24, tH = 48 + 4 * hlT, lh = legendeFlux(ctx, C, 14, 0, W - 28, leg, false);
        const gr = { x: gx, y: 34, l: W - gx - 18, h: H - 34 - 20 - 8 - lh - 10 - tH - 6 }, hg = gr.y + gr.h + 20;
        let ym = Math.ceil(r * 1.12); if(ym > 6 && ym % 2) ym++;
        const G = I.graphe(T, gr, { xmin: 0, xmax: 30, ymin: 0, ymax: ym, nx: compact ? 3 : 6, ny: ym > 6 ? ym / 2 : ym, fmtX: v => nb(v, 0), fmtY: v => nb(v, 0), titreY: 'P (bar)', titreX: 'V (L)' });
        const crb = (fn, va, vb, c) => { ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.beginPath(); for(let i = 0; i <= 200; i++){ const V = va + (vb - va) * i / 200; i ? ctx.lineTo(G.X(V * 1000), G.Y(fn(V) / 1e5)) : ctx.moveTo(G.X(V * 1000), G.Y(fn(V) / 1e5)); } ctx.stroke(); };
        ctx.strokeStyle = C.muted; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(G.X(V0 * 1000), G.Y(1)); ctx.lineTo(G.X(V0 * 1000), G.Y(r)); ctx.lineTo(G.X(Va * 1000), G.Y(r)); ctx.stroke(); ctx.setLineDash([]);
        crb(V => P0 * V0 / V, V0, Va, C.accent2); crb(V => P0 * Math.pow(V0 / V, g), V0, Vl, C.accent);
        [[V0, 1, C.ink], [Va, r, C.accent2], [Vl, r, C.accent], [Vb, r, C.green]].forEach(([V, p, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(G.X(V * 1000), G.Y(p), 5, 0, TAU); ctx.fill(); });
        legendeFlux(ctx, C, 14, hg + 8, W - 28, leg, true);
        tableau(T, { x: 14, y: hg + 8 + lh + 10, l: W - 28, lw: compact ? 128 : 220, hl: hlT }, 'Bilan d\'entropie du gaz (J/K)', [{ base: 'ΔS' }, { base: 'S', ind: 'éch' }, { base: 'S', ind: 'créée' }], [
          { lib: compact ? 'isoth. réversible' : 'isotherme réversible', c: C.accent2, v: [dSiso, dSiso, 0] },
          { lib: compact ? 'isoth. brutale' : 'isotherme brutale (monotherme)', c: C.accent2, v: [dSiso, -R * (r - 1), R * (r - 1 - Math.log(r))] },
          { lib: compact ? 'adiab. réversible' : 'adiabatique réversible', c: C.accent, v: [0, 0, 0] },
          { lib: compact ? 'adiab. brutale' : 'adiabatique brutale', c: C.green, v: [Sb, 0, Sb] }]);
        badge('Même pression finale : les évolutions brutales reçoivent plus de travail et créent de l\'entropie ; l\'adiabatique réversible est isentropique (Laplace)');
        info([['Isotherme, réversible ou brutale : V et T finaux', nb(Va * 1000, 2) + ' L ; ' + nb(T0, 0) + ' K'], ['Adiabatique réversible (Laplace) : V et T finaux', nb(Vl * 1000, 2) + ' L ; ' + nb(Tl, 0) + ' K'], ['Adiabatique brutale : V et T finaux', nb(Vb * 1000, 2) + ' L ; ' + nb(Tb, 0) + ' K'], ['Travail reçu, isotherme : réversible ; brutale', nb(Wrev / 1000, 2) + ' ; ' + nb(Wbru / 1000, 2) + ' kJ'], ['Travail reçu, adiabatique : réversible ; brutale', nb(cv * (Tl - T0) / 1000, 2) + ' ; ' + nb(cv * (Tb - T0) / 1000, 2) + ' kJ']]);
        dessiner.etat = { mode, Tl, Tb, Sb };
      }

      if(mode === 'melange'){
        // m₁ d'eau à T₁ et 1 kg d'eau à T₂ mélangés dans une enceinte calorifugée (capacité négligée)
        const c = 4180, m1 = P.m1, m2 = 1, T1 = P.T1 + 273.15, T2 = P.T2 + 273.15, Tf = (m1 * T1 + m2 * T2) / (m1 + m2);
        const S1 = m1 * c * Math.log(Tf / T1), S2 = m2 * c * Math.log(Tf / T2), Sc = S1 + S2;
        const bw = Math.min(120, (W - 40) / 4.2), s = (W - 4.2 * bw) / 2, by = 40, bh = Math.min(220, H * 0.38);
        const verre = (x, m, Tk, l1, l2) => {
          const h = (bh - 8) * 0.9 * m / (m1 + m2), u = Math.max(0, Math.min(1, (Tk - 273.15) / 100));
          ctx.fillStyle = u > 0.5 ? C.accent : C.accent2; ctx.globalAlpha = 0.2 + 0.5 * Math.abs(u - 0.5); ctx.fillRect(x + 2, by + bh - h, bw - 4, h); ctx.globalAlpha = 1;
          ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x, by + bh); ctx.lineTo(x + bw, by + bh); ctx.lineTo(x + bw, by); ctx.stroke();
          ctx.font = '13px ' + SANS; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(l1, x + bw / 2, by + bh + 8); ctx.fillText(l2, x + bw / 2, by + bh + 26);
        };
        ctx.font = '12px ' + SANS; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText('eau 1 + eau 2 → mélange (enceinte calorifugée)', Math.max(14, s), by - 8);
        verre(s, m1, T1, nb(m1, 2) + ' kg', nb(P.T1, 0) + ' °C');
        ctx.font = '22px ' + SANS; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+', s + 1.15 * bw, by + bh / 2);
        verre(s + 1.3 * bw, m2, T2, '1,00 kg', nb(P.T2, 0) + ' °C');
        I.fleche(ctx, s + 2.4 * bw, by + bh / 2, s + 3.1 * bw, by + bh / 2, C.muted, 2, 9);
        verre(s + 3.2 * bw, m1 + m2, Tf, nb(m1 + m2, 2) + ' kg', nb(Tf - 273.15, 1) + ' °C');
        const yb = by + bh + 58;
        bilan(T, { x: 14, y: yb, l: W - 28, h: H - yb - 8 }, compact ? 'Bilan d\'entropie (J/K), S éch = 0' : 'Bilan d\'entropie (J/K) : enceinte calorifugée, donc S éch = 0 et S créée = ΔS₁ + ΔS₂', [
          { base: 'ΔS', ind: '1', suite: 'eau 1', v: S1, c: C.accent2 },
          { base: 'ΔS', ind: '2', suite: 'eau 2', de: S1, v: S2, c: T.chap },
          { base: 'S', ind: 'créée', v: Sc, c: C.accent, d: 2 }], Sc);
        badge(Math.abs(T1 - T2) < 0.5 ? 'Mêmes températures : mélange sans création d\'entropie' : 'Mélange de deux eaux à températures différentes : irréversible, entropie créée positive');
        info([['Température finale (moyenne pondérée par les masses)', nb(Tf - 273.15, 2) + ' °C'], ['Variation d\'entropie de l\'eau 1', moins(nb(S1, 2)) + ' J/K'], ['Variation d\'entropie de l\'eau 2', moins(nb(S2, 2)) + ' J/K'], ['Entropie créée (enceinte calorifugée)', nb(Sc, 2) + ' J/K'], ['Énergie transférée de l\'eau chaude à l\'eau froide', nb(m1 * c * Math.abs(Tf - T1) / 1000, 1) + ' kJ']]);
        dessiner.etat = { mode, Sc };
      }
    }
    window.drawTh3 = dessiner;

    function avancer(dt){
      if(mode !== 'detente' || !st) return;
      st.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; if(p.x < 0){ p.x = -p.x; p.vx = -p.vx; } if(p.x > 1){ p.x = 2 - p.x; p.vx = -p.vx; } if(p.y < 0){ p.y = -p.y; p.vy = -p.vy; } if(p.y > 1){ p.y = 2 - p.y; p.vy = -p.vy; } });
      dessiner.t = (dessiner.t || 0) + dt; const ng = st.reduce((s, p) => s + (p.x < 0.5 ? 1 : 0), 0); (dessiner.hist = dessiner.hist || []).push([dessiner.t, ng / st.length]);
    }
    document.querySelectorAll('#th3-simu [data-th3-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.th3Mode; cle = '';
      document.querySelectorAll('#th3-simu [data-th3-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    // cocher « Animation » rejoue la détente depuis t = 0
    document.querySelectorAll('#th3-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { if(inp.id === 'th3-anim' && inp.checked) cle = ''; dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && mode === 'detente' && I.affiche(canvas), avance: dt => { avancer(dt); dessiner(); } });
    lire();
  })();
})();
