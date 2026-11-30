/* ===== Mesures et incertitudes (incertitudes, préfixe inc) =====
   Schémas interactifs du cours (§2 : séries de mesures simulées, dispersion et moyenne, l'incertitude sur
   la moyenne diminue en 1/√N ; §4 : loi normale, niveau de confiance d'un intervalle [x − ku ; x + ku])
   et simulateur « Incertitudes » : évaluation de type A, propagation par la méthode de Monte-Carlo
   (focométrie), régression linéaire et incertitude sur la pente (pendule : g à partir de T² = 4π²L/g),
   écart normalisé entre deux résultats. Tirages pseudo-aléatoires reproductibles. Socle : commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');
  function hasard(graine){ let s = (graine >>> 0) || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return (s + 0.5) / 4294967296; }; }
  const gauss = r => Math.sqrt(-2 * Math.log(r())) * Math.cos(TAU * r());
  // fonction d'erreur (Abramowitz et Stegun 7.1.26)
  function erf(x){ const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); }
  const moy = a => a.reduce((s, x) => s + x, 0) / a.length, ecart = a => { const m = moy(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };

  /* ================= Schémas du cours ================= */

  /* §4 — densité de la loi normale, intervalle [x − ku ; x + ku] et sa probabilité */
  I.figure('inc-normale', {
    titre: 'Loi normale : probabilité qu\'une mesure tombe dans [x − ku ; x + ku]',
    vue: [560, 280], vueEtroite: [360, 300],
    reglages: [{ id: 'k', lib: 'Facteur d\'élargissement k', min: 0.2, max: 3.5, pas: 0.05, val: 2, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, k = P.k, x0 = 20, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = z => (x0 + x1) / 2 + (x1 - x0) / 9 * z, Y = d => y0 - (y0 - y1) * d / 0.42;
      const dens = z => Math.exp(-z * z / 2) / Math.sqrt(TAU);
      const aire = [[X(-k), y0]]; for(let i = 0; i <= 120; i++){ const z = -k + 2 * k * i / 120; aire.push([X(z), Y(dens(z))]); } aire.push([X(k), y0]);
      el('polygon', { points: I.pts(aire), class: 'fl-chap', opacity: 0.22 });
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' });
      const q = []; for(let i = 0; i <= 300; i++){ const z = -4.5 + 9 * i / 300; q.push([X(z), Y(dens(z))]); }
      el('polyline', { points: I.pts(q), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      [-3, -2, -1, 0, 1, 2, 3].forEach(z => texte(f.svg, X(z), y0 + 16, z === 0 ? 'x' : (z > 0 ? 'x + ' : 'x − ') + (Math.abs(z) > 1 ? Math.abs(z) : '') + 'u', { class: 'lab-muted', 'text-anchor': 'middle' }));
      [-k, k].forEach(z => el('line', { x1: X(z), y1: y0, x2: X(z), y2: Y(dens(z)), class: 'sk-accent', 'stroke-width': 1.6 }));
      const p = erf(k / Math.SQRT2);
      texte(f.svg, 12, 22, 'probabilité ' + nb(100 * p, 1) + ' % pour k = ' + nb(k, 2), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'k = 1 : 68,3 % ; k = 2 : 95,4 % ; k = 3 : 99,7 %' + (N ? '' : ' (aire colorée sous la courbe)'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §2 — quatre séries de N mesures ; la moyenne fluctue d'une série à l'autre de σ/√N */
  I.figure('inc-moyenne', {
    titre: 'Moyennes de séries de mesures : leur dispersion diminue en 1/√N',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'n', lib: 'Nombre de mesures par série N', min: 2, max: 60, pas: 1, val: 12, fmt: v => nb(v, 0) },
      { id: 'sys', lib: 'Erreur systématique (en écarts-types)', min: 0, max: 2, pas: 0.1, val: 0, fmt: v => nb(v, 1) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, n = Math.round(P.n), x0 = 20, x1 = f.W - 14, X = z => (x0 + x1) / 2 + (x1 - x0) / 8 * z;
      el('line', { x1: X(0), y1: 60, x2: X(0), y2: f.H - 26, class: 'sk-green', 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }); texte(f.svg, X(0), f.H - 10, 'valeur vraie', { class: 'lab-green', 'text-anchor': 'middle' });
      const ms = [];
      for(let s = 0; s < 4; s++){ const r = hasard(1000 + 37 * s + n), y = 80 + s * ((f.H - 120) / 4), xs = []; for(let i = 0; i < n; i++) xs.push(gauss(r) + P.sys);
        el('line', { x1: x0, y1: y, x2: x1, y2: y, class: 'sk-grid' }); xs.forEach(x => el('circle', { cx: X(Math.max(-4, Math.min(4, x))), cy: y, r: 3.5, class: 'fl-chap', opacity: 0.7 }));
        const m = moy(xs); ms.push(m); el('line', { x1: X(m), y1: y - 12, x2: X(m), y2: y + 12, class: 'sk-accent', 'stroke-width': 3 }); }
      texte(f.svg, 12, 22, (N ? 'u(moyenne) = σ/√N = ' : 'écart-type d\'une mesure σ = 1 ; incertitude sur la moyenne σ/√N = ') + nb(1 / Math.sqrt(n), 2), { class: 'lab-b' });
      texte(f.svg, 12, 40, P.sys > 0 ? (N ? 'erreur systématique : séries décalées' : 'erreur systématique : toutes les séries sont décalées, la moyenne ne la corrige pas') : (N ? 'traits rouges : moyennes' : 'traits rouges : moyennes des quatre séries'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('inc-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'typeA';
    const P = {};
    const CTRL = { typeA: ['N', 'serie'], montecarlo: ['u1', 'u2', 'serie'], regression: ['bruit', 'serie'], ecart: ['u1', 'u2', 'd'] };
    const TOUS = ['N', 'serie', 'u1', 'u2', 'bruit', 'd'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
      $('N-val').textContent = nb(P.N, 0); $('serie-val').textContent = 'n° ' + nb(P.serie, 0); $('u1-val').textContent = nb(P.u1, 1) + ' mm'; $('u2-val').textContent = nb(P.u2, 1) + ' mm'; $('bruit-val').textContent = nb(P.bruit, 1) + ' %'; $('d-val').textContent = nb(P.d, 1) + ' mm';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function histo(T, g, xs, xmin, xmax, nbins, c, titre){
      const { ctx, C } = T, h = new Array(nbins).fill(0); xs.forEach(x => { const k = Math.floor((x - xmin) / (xmax - xmin) * nbins); if(k >= 0 && k < nbins) h[k]++; });
      const hm = Math.max(...h, 1), G = I.graphe(T, g, { xmin, xmax, ymin: 0, ymax: hm * 1.1, nx: 4, ny: 2, fmtX: v => nb(v, 1), fmtY: null, titreY: titre });
      ctx.fillStyle = c; ctx.globalAlpha = 0.7; h.forEach((n, k) => { const xa = xmin + (xmax - xmin) * k / nbins, xb = xmin + (xmax - xmin) * (k + 1) / nbins; ctx.fillRect(G.X(xa) + 0.5, G.Y(n), G.X(xb) - G.X(xa) - 1, G.Y(0) - G.Y(n)); }); ctx.globalAlpha = 1;
      return G;
    }
    const vline = (ctx, G, g, x, c, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(G.X(x), g.y); ctx.lineTo(G.X(x), g.y + g.h); ctx.stroke(); ctx.setLineDash([]); };

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, gx = W < 600 ? 50 : 64, gl = W - gx - 18;

      if(mode === 'typeA'){
        // N chronométrages de 10 périodes d'un pendule (T vraie 1,800 s, écart-type 0,04 s)
        const r = hasard(7 + 101 * P.serie), n = Math.round(P.N), xs = []; for(let i = 0; i < n; i++) xs.push(18 + 0.4 * gauss(r));
        const m = moy(xs), s = n > 1 ? ecart(xs) : 0, u = s / Math.sqrt(n);
        const g = { x: gx, y: 30, l: gl, h: H - 80 }, G = histo(T, g, xs, 16.8, 19.2, 24, T.chap, 'nombre de mesures');
        vline(ctx, G, g, m, C.accent); ctx.fillStyle = C.accent; ctx.globalAlpha = 0.15; ctx.fillRect(G.X(m - u), g.y, G.X(m + u) - G.X(m - u), g.h); ctx.globalAlpha = 1; vline(ctx, G, g, 18, C.green, true);
        badge('Type A : écart-type expérimental s, incertitude-type sur la moyenne s/√N');
        info([['Moyenne de 10 T', nb(m, 3) + ' s'], ['Écart-type expérimental s', nb(s, 3) + ' s'], ['Incertitude-type sur la moyenne s/√N', nb(u, 3) + ' s'], ['Résultat pour T', nb(m / 10, 4) + ' s ± ' + nb(u / 10, 4) + ' s'], ['Valeur vraie (simulation)', '18,000 s (tirets verts)']]);
        dessiner.etat = { mode, u };
      }

      if(mode === 'montecarlo'){
        // focométrie : OA = −300 mm, OA′ = +150 mm mesurés avec u₁, u₂ ; f′ = OA·OA′/(OA − OA′)
        const r = hasard(11 + 97 * P.serie), Nt = 5000, fs = [];
        for(let i = 0; i < Nt; i++){ const oa = -300 + P.u1 * gauss(r), oap = 150 + P.u2 * gauss(r); fs.push(oa * oap / (oa - oap)); }
        const m = moy(fs), s = ecart(fs), g = { x: gx, y: 30, l: gl, h: H - 80 }, lo = 100 - 4 * Math.max(s, 0.5), hi = 100 + 4 * Math.max(s, 0.5);
        const G = histo(T, g, fs, lo, hi, 40, C.accent2, 'tirages de f′ (sur 5 000)'); vline(ctx, G, g, m, C.accent);
        // formule de propagation (dérivées partielles) pour comparaison
        const dA = (150 / (-450)) ** 2, dB = (-300 / (-450)) ** 2, uf = Math.sqrt(dA ** 2 * P.u1 ** 2 + dB ** 2 * P.u2 ** 2);
        badge('Monte-Carlo : on tire les mesures selon leurs lois, la dispersion des résultats donne u(f′)');
        info([['f′ = OA·OA′/(OA − OA′)', nb(m, 2) + ' mm'], ['Incertitude-type u(f′) (écart-type des tirages)', nb(s, 2) + ' mm'], ['Comparaison : formule des dérivées partielles', nb(uf, 2) + ' mm'], ['Entrées', 'OA = −300 mm ± ' + nb(P.u1, 1) + ' ; OA′ = 150 mm ± ' + nb(P.u2, 1)], ['Nombre de tirages', '5 000']]);
        dessiner.etat = { mode, s };
      }

      if(mode === 'regression'){
        // pendule : 8 longueurs, T² = (4π²/g) L, bruit relatif sur T ; pente → g, incertitude par Monte-Carlo
        const g0 = 9.81, Ls = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9], r = hasard(5 + 71 * P.serie), br = P.bruit / 100;
        const pts = Ls.map(L => { const Tt = TAU * Math.sqrt(L / g0) * (1 + br * gauss(r)); return [L, Tt * Tt]; });
        const fit = ps => { const n = ps.length, mx = moy(ps.map(p => p[0])), my = moy(ps.map(p => p[1])); let a = 0, b = 0; ps.forEach(([x, y]) => { a += (x - mx) * (y - my); b += (x - mx) ** 2; }); const pente = a / b; return [pente, my - pente * mx]; };
        const [a, b0] = fit(pts), gm = 4 * Math.PI ** 2 / a;
        // Monte-Carlo : on rejoue le bruit autour des points ajustés
        const r2 = hasard(99 + P.serie), gs = []; for(let k = 0; k < 800; k++){ const ps = Ls.map(L => { const Tt = Math.sqrt(a * L + b0) * (1 + br * gauss(r2)); return [L, Tt * Tt]; }); gs.push(4 * Math.PI ** 2 / fit(ps)[0]); }
        const ug = ecart(gs);
        const g1 = { x: gx, y: 30, l: gl, h: (H - 110) * 0.68 }, g2 = { x: gx, y: g1.y + g1.h + 44, l: gl, h: (H - 110) * 0.32 };
        const G = I.graphe(T, g1, { xmin: 0, xmax: 1, ymin: 0, ymax: 4, nx: 5, ny: 4, fmtX: v => nb(v, 1) + ' m', fmtY: v => nb(v, 0), titreY: 'T² (s²)', titreX: 'L' });
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(G.X(0), G.Y(b0)); ctx.lineTo(G.X(1), G.Y(b0 + a)); ctx.stroke();
        ctx.fillStyle = T.chap; pts.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(G.X(x), G.Y(y), 5, 0, TAU); ctx.fill(); });
        const res = pts.map(([x, y]) => y - (a * x + b0)), rm = Math.max(0.02, ...res.map(Math.abs)) * 1.3;
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 1, ymin: -rm, ymax: rm, nx: 5, ny: 2, fmtX: null, fmtY: v => moins(nb(v, 2)), titreY: 'résidus (s²)' });
        ctx.strokeStyle = C.muted; ctx.beginPath(); ctx.moveTo(g2.x, G2.Y(0)); ctx.lineTo(g2.x + g2.l, G2.Y(0)); ctx.stroke();
        ctx.fillStyle = C.accent2; pts.forEach(([x], i) => { ctx.beginPath(); ctx.arc(G2.X(x), G2.Y(res[i]), 4, 0, TAU); ctx.fill(); });
        badge('Régression linéaire : résidus répartis au hasard autour de 0, le modèle T² = 4π²L/g est validé');
        info([['Pente a', nb(a, 3) + ' s²/m'], ['Ordonnée à l\'origine', moins(nb(b0, 3)) + ' s²'], ['g = 4π²/a', nb(gm, 3) + ' m/s²'], ['u(g) par Monte-Carlo (800 jeux simulés)', nb(ug, 3) + ' m/s²'], ['Écart normalisé à 9,81 m/s²', nb(Math.abs(gm - 9.81) / ug, 2)]]);
        dessiner.etat = { mode, gm, ug };
      }

      if(mode === 'ecart'){
        // deux résultats : 100,0 mm ± u₁ et 100,0 + d mm ± u₂ ; z = |d|/√(u₁² + u₂²)
        const a = 100, b = 100 + P.d, z = Math.abs(P.d) / Math.sqrt(P.u1 ** 2 + P.u2 ** 2), g = { x: gx, y: 30, l: gl, h: H - 80 };
        const lo = Math.min(a - 4 * P.u1, b - 4 * P.u2), hi = Math.max(a + 4 * P.u1, b + 4 * P.u2);
        const G = I.graphe(T, g, { xmin: lo, xmax: hi, ymin: 0, ymax: 1.1, nx: 4, ny: 1, fmtX: v => nb(v, 1), fmtY: null, titreY: 'densités de probabilité (normalisées)', titreX: 'mm' });
        [[a, P.u1, T.chap], [b, P.u2, C.accent]].forEach(([m, u, c]) => { ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.beginPath(); for(let i = 0; i <= 300; i++){ const x = lo + (hi - lo) * i / 300, y = Math.exp(-(((x - m) / u) ** 2) / 2); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); } ctx.stroke(); });
        badge(z <= 2 ? 'Écart normalisé ≤ 2 : les deux résultats sont compatibles' : 'Écart normalisé > 2 : résultats incompatibles, chercher une erreur', z <= 2 ? '' : 'critique');
        info([['Résultat 1', nb(a, 1) + ' ± ' + nb(P.u1, 1) + ' mm'], ['Résultat 2', nb(b, 1) + ' ± ' + nb(P.u2, 1) + ' mm'], ['Écart normalisé |x₁ − x₂|/√(u₁² + u₂²)', nb(z, 2)], ['Seuil usuel', '2'], ['Conclusion', z <= 2 ? 'compatibles' : 'non compatibles']]);
        dessiner.etat = { mode, z };
      }
    }
    window.drawInc = dessiner;

    document.querySelectorAll('#inc-simu [data-inc-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.incMode;
      document.querySelectorAll('#inc-simu [data-inc-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#inc-simu .sim-controls input').forEach(inp => inp.addEventListener('input', dessiner));
    lire();
  })();
})();
