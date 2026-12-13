/* ===== Mesures et incertitudes (incertitudes, préfixe inc) =====
   Schémas interactifs du cours (§1 : séries de mesures simulées, dispersion et moyenne, l'incertitude sur
   la moyenne diminue en 1/√N ; §4 : loi normale, niveau de confiance d'un intervalle [x − ku ; x + ku])
   et simulateur « Incertitudes », quatre cas : type A (histogramme d'une série de chronométrages, ± s et
   moyenne ± 2u, 50 séries pour lire le niveau de confiance) ; Monte-Carlo (focométrie du §6, lois uniformes,
   bilan d'incertitude source par source) ; régression linéaire (pendule : T² ou T en fonction de L, barres
   ± 2u, écarts normalisés, u(a), u(b) et g par Monte-Carlo) ; écart normalisé (célérité du son, loi de
   l'écart attendu si compatibles). Tirages pseudo-aléatoires reproductibles. Socle : commun.js. */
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
    const CTRL = { typeA: ['N', 'serie'], montecarlo: ['aI', 'aO', 'serie'], regression: ['modele', 'uT', 'serie'], ecart: ['u1', 'u2', 'd'] };
    const TOUS = ['N', 'serie', 'aI', 'aO', 'modele', 'uT', 'u1', 'u2', 'd'];
    const POLICE = '"Source Sans 3", system-ui, sans-serif';
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.tagName === 'SELECT' ? e.value : +e.value; });
      $('N-val').textContent = nb(P.N, 0); $('serie-val').textContent = 'n° ' + nb(P.serie, 0);
      $('aI-val').textContent = '± ' + nb(P.aI, 1) + ' cm'; $('aO-val').textContent = '± ' + nb(P.aO, 1) + ' cm';
      $('uT-val').textContent = nb(P.uT, 3) + ' s';
      $('u1-val').textContent = nb(P.u1, 1) + ' m/s'; $('u2-val').textContent = nb(P.u2, 1) + ' m/s'; $('d-val').textContent = moins(nb(P.d, 1)) + ' m/s';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function ecrire(ctx, C, txt, x, y, o){ o = o || {}; ctx.font = (o.gras ? '600 ' : '') + (o.taille || 13) + 'px ' + POLICE; ctx.fillStyle = o.c || C.ink; ctx.textAlign = o.al || 'left'; ctx.textBaseline = o.bl || 'alphabetic'; ctx.fillText(txt, x, y); }
    // légende sur fond de papier : [libellé, couleur, 'tirets' | 'bande' | 'point']
    function legende(ctx, C, x, y, items){
      ctx.font = '12px ' + POLICE; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, genre]) => {
        const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.88; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        if(genre === 'bande'){ ctx.fillStyle = c; ctx.globalAlpha = 0.22; ctx.fillRect(x, y - 6, 20, 12); ctx.globalAlpha = 1; }
        else if(genre === 'point'){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 10, y, 4, 0, TAU); ctx.fill(); }
        else { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(genre === 'tirets' ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); }
        ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 17;
      });
    }
    // écriture d'un résultat (§7) : incertitude-type à deux chiffres significatifs, valeur arrondie au même rang
    function resultat(x, u){ const e = Math.floor(Math.log10(u)) - 1, p = Math.pow(10, e), d = Math.max(0, -e); return [nb(Math.round(x / p) * p, d), nb(Math.round(u / p) * p, d)]; }
    // droite des moindres carrés y = a x + b (ce que renvoie np.polyfit(x, y, 1))
    function ajuste(xs, ys){ const mx = moy(xs), my = moy(ys); let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; }); const a = sxy / sxx; return [a, my - a * mx]; }
    const joli = v => { const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; };
    function histo(T, g, xs, xmin, xmax, nbins, c, o){
      const { ctx } = T, h = new Array(nbins).fill(0);
      xs.forEach(x => { const k = Math.floor((x - xmin) / (xmax - xmin) * nbins); if(k >= 0 && k < nbins) h[k]++; });
      const pas = joli(Math.max(1, Math.max(...h) * 1.12 / 4));
      const G = I.graphe(T, g, { xmin, xmax, ymin: 0, ymax: 4 * pas, nx: o.nx || 4, ny: 4, fmtX: o.fmtX, fmtY: v => nb(v, 0), titreY: o.titreY, titreX: o.titreX });
      ctx.fillStyle = c; ctx.globalAlpha = 0.55;
      h.forEach((n, k) => { if(!n) return; const xa = G.X(xmin + (xmax - xmin) * k / nbins), xb = G.X(xmin + (xmax - xmin) * (k + 1) / nbins); ctx.fillRect(xa + 0.5, G.Y(n), xb - xa - 1, G.Y(0) - G.Y(n)); });
      ctx.globalAlpha = 1;
      return G;
    }
    const verticale = (ctx, G, g, x, c, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(G.X(x), g.y); ctx.lineTo(G.X(x), g.y + g.h); ctx.stroke(); ctx.setLineDash([]); };
    const bande = (ctx, G, g, a, b, c, op) => { ctx.fillStyle = c; ctx.globalAlpha = op || 0.14; ctx.fillRect(G.X(a), g.y, G.X(b) - G.X(a), g.h); ctx.globalAlpha = 1; };
    const cadrer = (ctx, g) => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip(); };

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560, gx = compact ? 46 : 64, gl = W - gx - 16;

      if(mode === 'typeA'){
        // §2, §4 : N chronométrages à la main de dix périodes d'un pendule ; valeur vraie 10T = 15,50 s,
        // dispersion d'un chronométrage σ = 0,12 s (temps de réaction) ; 50 séries pour lire le niveau de confiance
        const V = 15.5, sig = 0.12, n = Math.round(P.N), NS = 50, series = [];
        for(let k = 1; k <= NS; k++){ const r = hasard(7 + 101 * k), xs = []; for(let i = 0; i < n; i++) xs.push(V + sig * gauss(r)); const m = moy(xs), s = ecart(xs), u = s / Math.sqrt(n); series.push({ xs, m, s, u, ok: Math.abs(m - V) <= 2 * u }); }
        const S = series[Math.round(P.serie) - 1], { m, s, u } = S, dedans = series.filter(q => q.ok).length;
        const g1 = { x: gx, y: 34, l: gl, h: (H - 134) * 0.56 }, g2 = { x: gx, y: g1.y + g1.h + 58, l: gl, h: (H - 134) * 0.44 };
        const G = histo(T, g1, S.xs, 15, 16, 20, T.chap, { nx: 5, fmtX: v => nb(v, 1), titreY: 'nombre de chronométrages', titreX: compact ? '10 T (s)' : 'durée de 10 T (s)' });
        bande(ctx, G, g1, m - 2 * u, m + 2 * u, C.accent, 0.16); verticale(ctx, G, g1, V, C.green, true); verticale(ctx, G, g1, m, C.accent);
        // flèche ± s : dispersion d'un chronométrage isolé
        const ya = g1.y + g1.h * 0.42; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(G.X(m - s), ya); ctx.lineTo(G.X(m + s), ya); [m - s, m + s].forEach(x => { ctx.moveTo(G.X(x), ya - 6); ctx.lineTo(G.X(x), ya + 6); }); ctx.stroke();
        ecrire(ctx, C, '± s', G.X(m + s) + 5, ya + 5);
        legende(ctx, C, g1.x + 10, g1.y + 14, compact ? [['moyenne', C.accent], ['valeur vraie', C.green, 'tirets'], ['± 2u', C.accent, 'bande']] : [['moyenne de la série', C.accent], ['valeur vraie (simulation)', C.green, 'tirets'], ['moyenne ± 2u (95 %)', C.accent, 'bande']]);
        // 50 séries : intervalles moyenne ± 2u ; ceux qui manquent la valeur vraie en rouge
        const lim = Math.min(0.8, Math.max(0.3, ...series.map(q => Math.abs(q.m - V) + 2 * q.u)) * 1.08);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: NS, ymin: V - lim, ymax: V + lim, nx: 5, ny: 2, fmtX: v => v ? nb(v, 0) : '', fmtY: v => nb(v, 2), titreY: compact ? '50 séries : moyenne ± 2u' : '50 séries de N chronométrages : intervalles moyenne ± 2u (en rouge, ceux qui manquent la valeur vraie)' });
        cadrer(ctx, g2);
        ctx.strokeStyle = C.green; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(g2.x, G2.Y(V)); ctx.lineTo(g2.x + g2.l, G2.Y(V)); ctx.stroke(); ctx.setLineDash([]);
        series.forEach((q, k) => {
          const x = G2.X(k + 0.5), cur = k === Math.round(P.serie) - 1;
          ctx.strokeStyle = ctx.fillStyle = q.ok ? (cur ? C.ink : T.chap) : C.accent; ctx.globalAlpha = q.ok && !cur ? 0.55 : 1; ctx.lineWidth = cur ? 3.2 : 1.8;
          ctx.beginPath(); ctx.moveTo(x, G2.Y(q.m - 2 * q.u)); ctx.lineTo(x, G2.Y(q.m + 2 * q.u)); ctx.stroke(); ctx.beginPath(); ctx.arc(x, G2.Y(q.m), cur ? 4 : 2.6, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
        });
        ctx.restore();
        ecrire(ctx, C, compact ? 'n° de série' : 'numéro de la série', g2.x + g2.l, g2.y + g2.h + 30, { c: C.muted, al: 'right', taille: 12 });
        const [vT, uTx] = resultat(m / 10, u / 10);
        badge(S.ok ? 'Type A : u = s/√N ; l\'intervalle moyenne ± 2u de la série n° ' + nb(P.serie, 0) + ' contient la valeur vraie' : 'Type A : la série n° ' + nb(P.serie, 0) + ' fait partie des séries (environ une sur vingt) dont l\'intervalle ± 2u manque la valeur vraie', S.ok ? '' : 'critique');
        info([['Moyenne des N chronométrages de 10 T', nb(m, 3) + ' s'], ['Écart-type expérimental s (une mesure)', nb(s, 3) + ' s'], ['Incertitude-type de la moyenne u = s/√N', nb(u, 3) + ' s'], ['Résultat écrit pour T (on divise par 10)', 'T = ' + vT + ' s ; u(T) = ' + uTx + ' s'], ['Intervalles ± 2u contenant la valeur vraie', nb(dedans, 0) + ' séries sur 50']]);
        dessiner.etat = { mode, m, s, u, dedans };
      }

      if(mode === 'montecarlo'){
        // §5, §6 : focométrie par la relation de conjugaison ; objet en 0,0 cm (à 1 mm près), lentille en 30,0 cm
        // (à ± aO près), image nette en 90,0 cm (à ± aI près) ; lois uniformes, f′ = OA·OA′/(OA − OA′)
        const Nt = 6000, r = hasard(11 + 97 * P.serie), U = a => a * (2 * r() - 1);
        const tirer = (aA, aO, aI, deux) => { const fs = new Array(Nt); for(let i = 0; i < Nt; i++){ const xA = U(aA), xO = 30 + U(aO), xI = 90 + U(aI), OA = xA - xO, OAp = xI - (deux ? 30 + U(aO) : xO); fs[i] = OA * OAp / (OA - OAp); } return fs; };
        const fs = tirer(0.1, P.aO, P.aI), m = moy(fs), s = ecart(fs);
        const cI = ecart(tirer(0, 0, P.aI)), cO = ecart(tirer(0, P.aO, 0)), cA = ecart(tirer(0.1, 0, 0)), sF = ecart(tirer(0.1, P.aO, P.aI, true));
        const gH = compact ? { x: gx, y: 34, l: gl, h: (H - 116) * 0.56 } : { x: gx, y: 34, l: gl * 0.58, h: H - 84 };
        const gB = compact ? { x: 12, y: gH.y + gH.h + 64, l: W - 24, h: (H - 116) * 0.44 } : { x: gx + gl * 0.58 + 34, y: 34, l: gl * 0.42 - 34, h: H - 84 };
        // graduations rondes : pas de 1, 2 ou 5 × 10ⁿ, autour de ± 4 écarts-types
        const e = Math.max(s, 0.01), st = joli(1.6 * e), lo = Math.floor((m - 4 * e) / st) * st, hi = Math.ceil((m + 4 * e) / st) * st, dec = Math.max(0, -Math.floor(Math.log10(st) + 1e-9));
        const G = histo(T, gH, fs, lo, hi, 36, C.accent2, { nx: Math.round((hi - lo) / st), fmtX: v => nb(v, dec), titreY: compact ? 'tirages de f′' : 'nombre de tirages (sur 6 000)', titreX: 'f′ (cm)' });
        bande(ctx, G, gH, m - s, m + s, C.accent, 0.16); verticale(ctx, G, gH, m, C.accent);
        legende(ctx, C, gH.x + 10, gH.y + 14, [['moyenne', C.accent], ['moyenne ± u(f′)', C.accent, 'bande']]);
        // bilan d'incertitude : une source à la fois, puis toutes ensemble
        const lignes = [[compact ? 'image' : 'image (± ' + nb(P.aI, 1) + ' cm)', cI, T.chap], [compact ? 'lentille' : 'lentille (± ' + nb(P.aO, 1) + ' cm)', cO, T.chap], [compact ? 'objet' : 'objet (± 0,1 cm)', cA, T.chap], [compact ? 'total' : 'total : toutes les sources', s, C.accent], [compact ? 'somme simple' : 'somme simple (surestime)', cI + cO + cA, C.muted]];
        const vmax = (cI + cO + cA) * 1.04, rh = gB.h / lignes.length, lw = compact ? 92 : 0, xb = gB.x + lw, lb = gB.l - lw - (compact ? 52 : 58);
        ecrire(ctx, C, compact ? 'Bilan d\'incertitude sur f′ (cm)' : 'Bilan d\'incertitude sur f′ (en cm)', gB.x, gB.y - 6, { gras: true });
        lignes.forEach(([lib, v, c], j) => {
          const y0 = gB.y + j * rh, yb = compact ? y0 + rh / 2 - 6 : y0 + rh / 2 - 2, hb = compact ? 12 : 16;
          if(compact) ecrire(ctx, C, lib, gB.x, yb + 6, { bl: 'middle' }); else ecrire(ctx, C, lib, gB.x, yb - 6);
          ctx.fillStyle = c; ctx.globalAlpha = j === 4 ? 0.45 : 0.75; ctx.fillRect(xb, yb, Math.max(1, lb * v / vmax), hb); ctx.globalAlpha = 1;
          ecrire(ctx, C, nb(v, 3), xb + lb * v / vmax + 6, yb + hb / 2, { bl: 'middle', c: C.ink, taille: 12 });
        });
        const dom = [[cI, 'la position de l\'image (latitude de mise au point)'], [cO, 'le repérage de la lentille'], [cA, 'la position de l\'objet']].sort((p, q) => q[0] - p[0])[0][1];
        badge('Monte-Carlo : la dispersion des 6 000 valeurs de f′ donne u(f′) ; contribution dominante : ' + dom);
        info([['f′ (moyenne des tirages)', nb(m, 2) + ' cm'], ['u(f′) (écart-type des tirages)', nb(s, 3) + ' cm (' + nb(100 * s / m, 1) + ' %)'], ['Contributions : image / lentille / objet', nb(cI, 3) + ' / ' + nb(cO, 3) + ' / ' + nb(cA, 3) + ' cm'], ['Somme quadratique des contributions', nb(Math.hypot(cI, cO, cA), 3) + ' cm'], ['Erreur : lentille tirée deux fois (OA et OA′)', nb(sF, 3) + ' cm au lieu de ' + nb(s, 3)]]);
        dessiner.etat = { mode, m, s, cI, cO, cA, sF };
      }

      if(mode === 'regression'){
        // §9, §10 : pendule simple, huit longueurs ; T = 2π√(L/g) avec g = 9,81 m/s² ; chaque période mesurée
        // avec l'incertitude-type u(T) ; on porte T² (modèle affine) ou T (modèle faux) en fonction de L
        const g0 = 9.81, Ls = [0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0], uT = P.uT, carre = P.modele !== 'T', r = hasard(51 + 71 * P.serie);
        const Ts = Ls.map(L => TAU * Math.sqrt(L / g0) + uT * gauss(r));
        const ys = Ts.map(t => carre ? t * t : t), us = Ts.map(t => carre ? 2 * t * uT : uT);
        const [a, b] = ajuste(Ls, ys), zs = ys.map((y, i) => (y - (a * Ls[i] + b)) / us[i]), my = moy(ys);
        const R2 = 1 - ys.reduce((S, y, i) => S + (y - a * Ls[i] - b) ** 2, 0) / ys.reduce((S, y) => S + (y - my) ** 2, 0);
        const hors = zs.filter(z => Math.abs(z) > 2).length, zmax = Math.max(...zs.map(Math.abs));
        let paquets = 1; for(let i = 1; i < zs.length; i++) if(Math.sign(zs[i]) !== Math.sign(zs[i - 1])) paquets++;
        // signes groupés : une tendance (deux paquets) ou une arche (trois paquets, mêmes signes aux deux bouts)
        const groupes = paquets <= 2 || (paquets === 3 && Math.sign(zs[0]) === Math.sign(zs[zs.length - 1]));
        // Monte-Carlo (§10) : 400 jeux de périodes tirées autour des mesures, une droite par jeu
        let ua = 0, ub = 0, gm = 0, ug = 0;
        if(carre){ const r2 = hasard(99 + 13 * P.serie), as = [], bs = []; for(let k = 0; k < 400; k++){ const [ak, bk] = ajuste(Ls, Ts.map(t => (t + uT * gauss(r2)) ** 2)); as.push(ak); bs.push(bk); } ua = ecart(as); ub = ecart(bs); const gs = as.map(x => 4 * Math.PI ** 2 / x); gm = moy(gs); ug = ecart(gs); }
        const g1 = { x: gx, y: 34, l: gl, h: (H - 130) * 0.56 }, g2 = { x: gx, y: g1.y + g1.h + 56, l: gl, h: (H - 130) * 0.44 };
        const G = I.graphe(T, g1, { xmin: 0, xmax: 1.2, ymin: 0, ymax: carre ? 5 : 2.5, nx: 6, ny: 5, fmtX: v => nb(v, 1), fmtY: v => nb(v, carre ? 0 : 1), titreY: carre ? 'T² (s²)' : 'T (s)', titreX: 'L (m)' });
        cadrer(ctx, g1);
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(G.X(0), G.Y(b)); ctx.lineTo(G.X(1.2), G.Y(b + 1.2 * a)); ctx.stroke();
        Ls.forEach((L, i) => { const x = G.X(L), y1 = G.Y(ys[i] - 2 * us[i]), y2 = G.Y(ys[i] + 2 * us[i]); ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.moveTo(x - 4, y1); ctx.lineTo(x + 4, y1); ctx.moveTo(x - 4, y2); ctx.lineTo(x + 4, y2); ctx.stroke(); ctx.fillStyle = T.chap; ctx.beginPath(); ctx.arc(x, G.Y(ys[i]), 4, 0, TAU); ctx.fill(); });
        ctx.restore();
        legende(ctx, C, g1.x + 10, g1.y + 14, [[carre ? 'mesures et barres ± 2u(T²)' : 'mesures et barres ± 2u(T)', T.chap, 'point'], ['droite ajustée (polyfit)', C.accent]]);
        // écarts normalisés et zone ± 2
        const zl = zmax <= 2.6 ? 3 : Math.ceil(zmax * 1.15);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 1.2, ymin: -zl, ymax: zl, nx: 6, ny: 2, fmtX: v => nb(v, 1), fmtY: v => moins(nb(v, 0)), titreY: compact ? 'écarts normalisés z' : 'écarts normalisés z = (y − (a L + b)) / u(y), zone ± 2 en vert' });
        ctx.fillStyle = C.green; ctx.globalAlpha = 0.13; ctx.fillRect(g2.x, G2.Y(2), g2.l, G2.Y(-2) - G2.Y(2)); ctx.globalAlpha = 1;
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(g2.x, G2.Y(0)); ctx.lineTo(g2.x + g2.l, G2.Y(0)); ctx.stroke();
        zs.forEach((z, i) => { ctx.fillStyle = Math.abs(z) > 2 ? C.accent : T.chap; ctx.beginPath(); ctx.arc(G2.X(Ls[i]), G2.Y(z), 4.5, 0, TAU); ctx.fill(); });
        if(hors >= 2) badge('Modèle rejeté : ' + nb(hors, 0) + ' écarts normalisés sur 8 hors de ± 2, alors que R² = ' + nb(R2, 4), 'critique');
        else if(groupes) badge('Écarts dans ± 2 mais groupés par signe (tendance ou arche) : le modèle passe à cette précision, à confirmer par des mesures plus précises', 'aperiodique');
        else badge('Modèle validé à cette précision : écarts normalisés dans ± 2, de signes mêlés');
        const signes = zs.map(z => z >= 0 ? '+' : '−').join(' ');
        if(carre){
          const [vg, ugx] = resultat(gm, ug);
          info([['Droite ajustée T² = a L + b', 'a = ' + nb(a, 3) + ' s²/m ; b = ' + moins(nb(b, 3)) + ' s²'], ['u(a) ; u(b) par Monte-Carlo (400 jeux)', nb(ua, 3) + ' s²/m ; ' + nb(ub, 3) + ' s²'], ['g = 4π²/a', 'g = ' + vg + ' m/s² ; u(g) = ' + ugx + ' m/s²'], ['Écarts normalisés hors de ± 2', nb(hors, 0) + ' sur 8 (signes : ' + signes + ')'], ['Écarts normalisés : g à 9,81 m/s² ; b à 0', nb(Math.abs(gm - g0) / ug, 1) + ' ; ' + nb(Math.abs(b) / ub, 1)]]);
        } else {
          info([['Droite ajustée T = a L + b', 'a = ' + nb(a, 3) + ' s/m ; b = ' + moins(nb(b, 3)) + ' s'], ['Coefficient R²', nb(R2, 4)], ['Écarts normalisés hors de ± 2', nb(hors, 0) + ' sur 8 (le plus grand : ' + nb(zmax, 1) + ')'], ['Signes des écarts, de L = 0,3 m à 1 m', signes], ['Modèle physique', 'T = 2π√(L/g) : T² est affine en L, pas T']]);
        }
        dessiner.etat = { mode, a, b, R2, hors, paquets, groupes, gm, ug };
      }

      if(mode === 'ecart'){
        // §8 : célérité du son à 25 °C ; référence c = 331,3 √(1 + θ/273,15) = 346,1 m/s, comparée à une mesure
        const x1 = 346.1, u1 = P.u1, u2 = P.u2, x2 = x1 + P.d, sd = Math.hypot(u1, u2), EN = Math.abs(P.d) / sd, p = 1 - erf(EN / Math.SQRT2);
        const g1 = { x: gx, y: 34, l: gl, h: (H - 130) * 0.5 }, g2 = { x: gx, y: g1.y + g1.h + 56, l: gl, h: (H - 130) * 0.5 };
        // graduations rondes (pas de 1, 2 ou 5 × 10ⁿ)
        const lo0 = Math.min(x1 - 3.5 * Math.max(u1, 0.5), x2 - 3.5 * u2), hi0 = Math.max(x1 + 3.5 * Math.max(u1, 0.5), x2 + 3.5 * u2), st = joli((hi0 - lo0) / 4.5);
        const lo = Math.floor(lo0 / st) * st, hi = Math.ceil(hi0 / st) * st, dec = Math.max(0, -Math.floor(Math.log10(st) + 1e-9));
        const G = I.graphe(T, g1, { xmin: lo, xmax: hi, ymin: 0, ymax: 1.3, nx: Math.round((hi - lo) / st), ny: 1, fmtX: v => nb(v, dec), fmtY: null, titreY: compact ? 'les deux résultats' : 'les deux résultats (lois normales, hauteurs ramenées à 1)', titreX: 'c (m/s)' });
        const cloche = (m, u, c) => { ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.beginPath(); for(let i = 0; i <= 300; i++){ const x = lo + (hi - lo) * i / 300, y = Math.exp(-(((x - m) / u) ** 2) / 2); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); } ctx.stroke(); };
        if(u1 > 0) cloche(x1, u1, C.ink); else { ctx.strokeStyle = C.ink; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(G.X(x1), G.Y(0)); ctx.lineTo(G.X(x1), G.Y(1)); ctx.stroke(); }
        cloche(x2, u2, C.accent2);
        // étiquette du côté demandé, retournée si elle sortait du cadre
        const etiq = (x, txt, c, al) => { ctx.font = '600 13px ' + POLICE; const tw = ctx.measureText(txt).width, px = G.X(x);
          if(al === 'left' && px + 6 + tw > g1.x + g1.l - 4) al = 'right'; else if(al === 'right' && px - 6 - tw < g1.x + 4) al = 'left';
          ecrire(ctx, C, txt, px + (al === 'right' ? -6 : 6), G.Y(1.12), { c, al, taille: 13, gras: true }); };
        const droite1 = x1 >= x2;
        etiq(x1, u1 > 0 ? (compact ? 'référence' : 'référence c(25 °C)') : (compact ? 'référence (u₁ = 0)' : 'référence c(25 °C), u₁ négligeable'), C.ink, droite1 ? 'left' : 'right'); etiq(x2, 'mesure', C.accent2, droite1 ? 'right' : 'left');
        // loi de l'écart x₂ − x₁ si les deux valeurs portent sur la même grandeur
        const Lm0 = Math.max(4 * sd, Math.abs(P.d) * 1.2), st2 = joli(Lm0 / 2.2), Lm = Math.ceil(Lm0 / st2) * st2, dec2 = Math.max(0, -Math.floor(Math.log10(st2) + 1e-9));
        const G2 = I.graphe(T, g2, { xmin: -Lm, xmax: Lm, ymin: 0, ymax: 1.2, nx: Math.round(2 * Lm / st2), ny: 1, fmtX: v => moins(nb(v, dec2)), fmtY: null, titreY: compact ? 'écart attendu si compatibles' : 'écart mesure − référence attendu si les deux valeurs sont compatibles', titreX: 'écart (m/s)' });
        const dens = x => Math.exp(-((x / sd) ** 2) / 2);
        const aire = (a, b, c, op) => { ctx.fillStyle = c; ctx.globalAlpha = op; ctx.beginPath(); ctx.moveTo(G2.X(a), G2.Y(0)); for(let i = 0; i <= 100; i++){ const x = a + (b - a) * i / 100; ctx.lineTo(G2.X(x), G2.Y(dens(x))); } ctx.lineTo(G2.X(b), G2.Y(0)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; };
        // queues |écart| ≥ écart observé (probabilité d'un écart au moins aussi grand) ; seuil ± 2σ en tirets verts
        const ad = Math.abs(P.d), cE = EN > 2 ? C.accent : C.accent2; if(ad < Lm){ aire(ad, Lm, cE, 0.28); aire(-Lm, -ad, cE, 0.28); }
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); for(let i = 0; i <= 300; i++){ const x = -Lm + 2 * Lm * i / 300; i ? ctx.lineTo(G2.X(x), G2.Y(dens(x))) : ctx.moveTo(G2.X(x), G2.Y(dens(x))); } ctx.stroke();
        [-2 * sd, 2 * sd].forEach(x => { if(Math.abs(x) < Lm) verticale(ctx, G2, g2, x, C.green, true); });
        verticale(ctx, G2, g2, P.d, cE);
        ecrire(ctx, C, compact ? '± 2σ' : 'seuil ± 2σ, σ = √(u₁² + u₂²)', G2.X(-2 * sd) - 6, G2.Y(0.62), { al: 'right', c: C.green, taille: 12, gras: true });
        ecrire(ctx, C, 'écart observé', G2.X(P.d) + (P.d >= 0 ? -6 : 6), g2.y + 16, { al: P.d >= 0 ? 'right' : 'left', c: cE, taille: 12, gras: true });
        badge(EN <= 2 ? 'Écart normalisé ' + nb(EN, 2) + ' ≤ 2 : les deux valeurs sont compatibles' : 'Écart normalisé ' + nb(EN, 2) + ' > 2 : valeurs incompatibles, chercher la cause (faute, source oubliée, erreur systématique, modèle, référence)', EN <= 2 ? '' : 'critique');
        info([['Référence c(25 °C) et son incertitude-type', nb(x1, 1) + ' m/s ; u₁ = ' + nb(u1, 1) + ' m/s'], ['Mesure et son incertitude-type', nb(x2, 1) + ' m/s ; u₂ = ' + nb(u2, 1) + ' m/s'], ['Écart normalisé |x₂ − x₁| / √(u₁² + u₂²)', nb(EN, 2)], ['Probabilité d\'un écart au moins aussi grand si compatibles', (p < 0.001 ? 'moins de 0,1 %' : nb(100 * p, 1) + ' %')], ['Conclusion (seuil usuel 2)', EN <= 2 ? 'compatibles' : 'incompatibles']]);
        dessiner.etat = { mode, EN, p };
      }
    }
    window.drawInc = dessiner;

    document.querySelectorAll('#inc-simu [data-inc-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.incMode;
      document.querySelectorAll('#inc-simu [data-inc-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#inc-simu .sim-controls input, #inc-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', dessiner));
    lire();
  })();
})();
