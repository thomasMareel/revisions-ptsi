/* ===== Équilibres chimiques, 1ʳᵉ année (equilchim, préfixe eq) =====
   Schémas interactifs du cours (§7 : sens d'évolution, quotient de réaction en fonction de l'avancement
   pour CO + H₂O = CO₂ + H₂ ; §9 : taux d'avancement final en fonction de log K° et de la dilution).
   Simulateur (drawEq, panneau eq-simu d'index.html) : quatre cas résolus exactement par dichotomie sur
   l'avancement (gaz à l'eau, N₂O₄ sous pression avec un gaz inerte, rupture d'équilibre du calcaire,
   dichotomie du §11 pas à pas). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb;
  const moins = t => String(t).replace(/-/g, '−');

  /* §7 — n(CO) = n(H₂O) = 1 mol, n(CO₂) = n(H₂) = n₀ ; Q(ξ) = ((n₀ + ξ)/(1 − ξ))², K° = 1,4 */
  I.figure('eq-sens', {
    titre: 'Sens d\'évolution : le quotient de réaction rejoint la constante d\'équilibre',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [{ id: 'n0', lib: 'Quantités initiales de CO₂ et de H₂', min: 0.05, max: 3, pas: 0.05, val: 0.2, fmt: v => nb(v, 2) + ' mol' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, K = 1.4, n0 = P.n0, Q = x => ((n0 + x) / (1 - x)) ** 2, xa = -n0 + 0.002, xb = 0.998, xe = (Math.sqrt(K) - n0) / (1 + Math.sqrt(K)), Qi = n0 * n0;
      const la = -3, lb = 3, x0 = N ? 40 : 50, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = x => x0 + (x1 - x0) * (x + 3) / 4, Y = l => y0 - (y0 - y1) * (Math.max(la, Math.min(lb, l)) - la) / (lb - la);
      el('line', { x1: x0, y1: Y(0), x2: x1, y2: Y(0), class: 'sk-axis' }); el('line', { x1: X(0), y1: y0, x2: X(0), y2: y1 - 6, class: 'sk-axis' });
      [-3, -2, -1, 1].forEach(x => texte(f.svg, X(x), Y(0) + 16, moins(String(x)), { class: 'lab-muted', 'text-anchor': 'middle' })); [-2, 2].forEach(l => texte(f.svg, X(0) - 4, Y(l) + 4, moins(String(l)), { class: 'lab-muted', 'text-anchor': 'end' }));
      texte(f.svg, x1, Y(0) - 6, 'ξ (mol)', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, X(0) + 6, y1 - 8, 'log Q', { class: 'lab-it' });
      el('line', { x1: x0, y1: Y(Math.log10(K)), x2: x1, y2: Y(Math.log10(K)), class: 'sk-green', 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }); texte(f.svg, x0 + 4, Y(Math.log10(K)) - 6, 'log K° = ' + nb(Math.log10(K), 2), { class: 'lab-green' });
      const q = []; for(let i = 0; i <= 300; i++){ const x = xa + (xb - xa) * i / 300; q.push([X(x), Y(Math.log10(Q(x)))]); }
      el('polyline', { points: I.pts(q), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      el('circle', { cx: X(0), cy: Y(Math.log10(Qi)), r: 5, class: 'fl-accent' }); el('circle', { cx: X(xe), cy: Y(Math.log10(K)), r: 6, class: 'fl-green' });
      el('line', { x1: X(0), y1: Y(Math.log10(Qi)) + (xe > 0 ? 0 : 0), x2: X(xe), y2: Y(Math.log10(K)), class: 'sk-accent', 'stroke-width': 1.6, 'marker-end': 'url(#sk-arrow-accent)' });
      texte(f.svg, 12, 22, Qi < K ? 'Qi = ' + nb(Qi, 3) + ' < K° : sens direct' + (N ? '' : ' (ξ > 0)') : Qi > K ? 'Qi = ' + nb(Qi, 2) + ' > K° : sens inverse' + (N ? '' : ' (ξ < 0)') : 'Qi = K° : déjà à l\'équilibre', { class: 'lab-b' });
      texte(f.svg, 12, 40, (N ? 'ξ à l\'équilibre = ' : 'avancement à l\'équilibre ξ = ') + moins(nb(xe, 3)) + ' mol' + (N ? '' : ' (CO₂ et H₂ : ' + nb(n0 + xe, 3) + ' mol)'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §9 — τ en fonction de log K° : A = B (τ = K/(1 + K)) et A + B = C à c₀ (c₀K (1 − τ)² = τ) */
  I.figure('eq-tau', {
    titre: 'Taux d\'avancement final : « K° grand » ne suffit pas, la dilution compte',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'lc', lib: 'Concentration initiale c₀ de A et B (échelle logarithmique)', min: -4, max: 0, pas: 0.1, val: -2, fmt: v => I.sci(Math.pow(10, v), 2) + ' mol/L' },
      { id: 'lk', lib: 'log K°', min: -4, max: 8, pas: 0.1, val: 3, fmt: v => moins(nb(v, 1)) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, c0 = Math.pow(10, P.lc);
      const tAB = K => K / (1 + K), tC = K => { const a = c0 * K; if(a < 1e-12) return a; return ((2 * a + 1) - Math.sqrt(4 * a + 1)) / (2 * a); };
      const x0 = N ? 36 : 46, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = l => x0 + (x1 - x0) * (l + 4) / 12, Y = t => y0 - (y0 - y1) * t;
      el('rect', { x: x0, y: Y(1), width: x1 - x0, height: Y(0.99) - Y(1) + 6, class: 'fl-green', opacity: 0.18 });
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [-4, -2, 0, 2, 4, 6, 8].forEach(l => texte(f.svg, X(l), y0 + 16, moins(String(l)), { class: 'lab-muted', 'text-anchor': 'middle' })); [0.5, 1].forEach(t => texte(f.svg, x0 - 4, Y(t) + 4, nb(100 * t, 0) + ' %', { class: 'lab-muted', 'text-anchor': 'end' }));
      texte(f.svg, x1, y0 - 6, 'log K°', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, x0 + 6, y1 - 8, 'taux d\'avancement final', { class: 'lab-muted' });
      const c = (fn, cls, w) => { const q = []; for(let i = 0; i <= 300; i++){ const l = -4 + 12 * i / 300; q.push([X(l), Y(fn(Math.pow(10, l)))]); } el('polyline', { points: I.pts(q), class: cls, 'stroke-width': w, fill: 'none' }); };
      c(tAB, 'sk-ink', 1.8); c(tC, 'sk-chap', 2.6);
      const K = Math.pow(10, P.lk); el('circle', { cx: X(P.lk), cy: Y(tC(K)), r: 6, class: 'fl-accent' }); el('circle', { cx: X(P.lk), cy: Y(tAB(K)), r: 4, class: 'fl-ink' });
      let l99 = null; for(let l = -4; l <= 12; l += 0.01){ if(tC(Math.pow(10, l)) >= 0.99){ l99 = l; break; } }
      texte(f.svg, 12, 22, (N ? 'A + B = C : τ = ' : 'A + B = C à ' + I.sci(c0, 1) + ' mol/L : τ = ') + nb(100 * tC(K), 1) + ' % ; A = B : ' + nb(100 * tAB(K), 1) + ' %', { class: 'lab-b' });
      texte(f.svg, 12, 40, (N ? 'τ > 99 % si log K° > ' : 'réaction quasi totale (τ > 99 %) pour log K° > ') + (l99 !== null ? nb(l99, 1) : '12') + (N ? '' : ' à cette dilution'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('eq-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'eau';
    const P = {};
    const CTRL = { eau: ['lk', 'nco', 'nh2o', 'np'], gaz: ['lp', 'nar', 'vfix'], rupture: ['n0', 'V'], dicho: ['it', 'lp'] };
    const TOUS = ['lk', 'nco', 'nh2o', 'np', 'lp', 'nar', 'vfix', 'n0', 'V', 'it'];
    const R = 8.314, KN = 0.15, TN = 298, KC = 0.20, TC = 1073;
    // trois chiffres significatifs (notation scientifique hors de [0,01 ; 1 000[)
    const sig = x => !isFinite(x) ? '∞' : x === 0 ? '0' : (Math.abs(x) >= 1000 || Math.abs(x) < 0.01) ? I.sci(x, 2) : moins(nb(x, Math.abs(x) < 1 ? 3 : Math.abs(x) < 10 ? 2 : Math.abs(x) < 100 ? 1 : 0));
    // zéro d'une fonction croissante sur ]a, b[ (négative près de a, positive près de b) : milieux seulement
    function dicho(f, a, b, n){ for(let k = 0; k < (n || 200); k++){ const m = (a + b) / 2; if(f(m) >= 0) b = m; else a = m; } return (a + b) / 2; }
    // N₂O₄ = 2 NO₂, 1 mol de N₂O₄ au départ, sous P (bar) sans gaz inerte : ξ_f = √(K°/(K° + 4P/P°))
    const alpha0 = Pb => Math.sqrt(KN / (KN + 4 * Pb));

    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      const K = Math.pow(10, P.lk);
      $('lk-val').textContent = moins(nb(P.lk, 3)) + ' (K° = ' + sig(K) + ')';
      $('nco-val').textContent = nb(P.nco, 1) + ' mol'; $('nh2o-val').textContent = nb(P.nh2o, 1) + ' mol'; $('np-val').textContent = nb(P.np, 1) + ' mol';
      $('lp-val').textContent = sig(Math.pow(10, P.lp)) + ' bar';
      $('nar-val').textContent = nb(P.nar, 2) + ' mol';
      $('vfix-val').textContent = P.vfix ? 'volume fixé' : 'pression fixée';
      $('n0-val').textContent = nb(P.n0, 1) + ' mmol'; $('V-val').textContent = nb(P.V, 1) + ' L';
      $('it-val').textContent = String(P.it);
      $('lp-lab').textContent = mode === 'gaz' ? 'Pression P de l\'équilibre de départ, sans argon (échelle log)' : 'Pression totale P (échelle log)';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const police = px => px + 'px "Source Sans 3", system-ui, sans-serif';
    // texte mêlant mots (romain) et grandeurs (italique, indice par « _ ») : morceaux [[texte, grandeur?]…]
    function ecrire(ctx, morceaux, x, y, al, taille){
      ctx.save(); ctx.textBaseline = 'bottom';
      const seq = al === 'right' ? morceaux.slice().reverse() : morceaux;
      let px = x;
      seq.forEach(([t, g]) => {
        ctx.textAlign = al; let w;
        if(g && typeof __grandeur === 'function') w = __grandeur(ctx, t, px, y, (taille || 13) + 1);
        else { ctx.font = police(taille || 13); ctx.fillText(t.replace(/_/g, ''), px, y); w = ctx.measureText(t.replace(/_/g, '')).width; }
        px += al === 'right' ? -w : w;
      });
      ctx.restore();
    }
    // titre d'abscisse dans le cadre, en bas à droite, sur un fond de papier
    function titreX(T, g, morceaux){
      const { ctx, C } = T; ctx.save(); ctx.font = police(13);
      let w = 0; morceaux.forEach(([t]) => { w += ctx.measureText(t.replace(/_/g, '')).width + 2; });
      ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(g.x + g.l - w - 10, g.y + g.h - 22, w + 8, 19); ctx.globalAlpha = 1;
      ctx.fillStyle = C.ink; ecrire(ctx, morceaux, g.x + g.l - 5, g.y + g.h - 5, 'right'); ctx.restore();
    }
    function titreY(T, g, morceaux){ T.ctx.fillStyle = T.C.ink; ecrire(T.ctx, morceaux, g.x, g.y - 6, 'left'); }
    function legende(T, x, y, items, enLigne){
      const { ctx, C } = T; ctx.save(); ctx.font = police(12); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, style]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        if(style === 'case'){ ctx.fillStyle = c; ctx.globalAlpha = c === C.muted ? 0.35 : 0.8; ctx.fillRect(x + 4, y - 6, 12, 12); ctx.globalAlpha = 1; }
        else { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(style ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); }
        ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); if(enLigne) x += tw + 44; else y += 16; });
      ctx.restore();
    }
    // courbe y = fn(x) dans le cadre g (coupée au cadre)
    function courbe(T, G, fn, a, b, couleur, lw, tiret){
      const { ctx } = T, g = G.cadre; ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
      ctx.strokeStyle = couleur; ctx.lineWidth = lw; ctx.setLineDash(tiret ? [6, 4] : []); ctx.beginPath();
      let debut = true;
      for(let i = 0; i <= 400; i++){ const x = a + (b - a) * (i + 0.5) / 401, y = fn(x); if(!isFinite(y)){ debut = true; continue; } const py = Math.max(g.y - 50, Math.min(g.y + g.h + 50, G.Y(y))); if(debut){ ctx.moveTo(G.X(x), py); debut = false; } else ctx.lineTo(G.X(x), py); }
      ctx.stroke(); ctx.restore();
    }
    function horizontale(T, G, y, couleur, tiret){ const { ctx } = T, g = G.cadre; ctx.save(); ctx.strokeStyle = couleur; ctx.lineWidth = 1.8; ctx.setLineDash(tiret ? [6, 4] : []); ctx.beginPath(); ctx.moveTo(g.x, G.Y(y)); ctx.lineTo(g.x + g.l, G.Y(y)); ctx.stroke(); ctx.restore(); }
    function verticale(T, G, x, couleur){ const { ctx } = T, g = G.cadre; ctx.save(); ctx.strokeStyle = couleur; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G.X(x), g.y); ctx.lineTo(G.X(x), g.y + g.h); ctx.stroke(); ctx.restore(); }
    function point(T, G, x, y, couleur, r, creux){
      const { ctx } = T, g = G.cadre, px = G.X(x), py = Math.max(g.y, Math.min(g.y + g.h, G.Y(y)));
      ctx.beginPath(); ctx.arc(px, py, r || 6, 0, 2 * Math.PI);
      if(creux){ ctx.fillStyle = T.C.paper; ctx.fill(); ctx.strokeStyle = couleur; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = couleur; ctx.fill(); }
    }
    // étiquette de la constante au-dessus de sa droite, à gauche
    function etiquetteK(T, G, y, morceaux){ const g = G.cadre; T.ctx.fillStyle = T.C.green; ecrire(T.ctx, morceaux, g.x + 6, G.Y(y) - 4, 'left', 12); }
    // flèche du sens d'évolution, au bas du cadre, de ξ = a à ξ = b
    function flecheSens(T, G, a, b, txt){
      const g = G.cadre, y = g.y + g.h - 34; if(Math.abs(G.X(b) - G.X(a)) < 8) return;
      I.fleche(T.ctx, G.X(a), y, G.X(b), y, T.C.accent, 2, 9);
      const { ctx } = T; ctx.save(); ctx.font = police(12); ctx.fillStyle = T.C.accent; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      const xm = Math.max(g.x + 70, Math.min(g.x + g.l - 70, (G.X(a) + G.X(b)) / 2)), tw = ctx.measureText(txt).width;
      ctx.fillStyle = T.C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(xm - tw / 2 - 3, y - 20, tw + 6, 15); ctx.globalAlpha = 1; ctx.fillStyle = T.C.accent; ctx.fillText(txt, xm, y - 5); ctx.restore();
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 46 : 62, gl = W - gx - 16;
      const g1 = { x: gx, y: 30, l: gl, h: Math.round(H * 0.47) - 30 }, y2 = g1.y + g1.h + 50, g2 = { x: gx, y: y2, l: gl, h: H - y2 - 24 };
      const fmtLog = v => moins(nb(v, 0));

      if(mode === 'eau'){
        // CO + H₂O = CO₂ + H₂ (gaz, Δν = 0) : Q_r = (n_p + ξ)² / ((n_CO − ξ)(n_H₂O − ξ)), indépendant de P et de V
        const K = Math.pow(10, P.lk), a = P.nco, b = P.nh2o, c = P.np, xmin = -c, xmax = Math.min(a, b);
        const lnQ = x => 2 * Math.log(c + x) - Math.log(a - x) - Math.log(b - x), Qi = c * c / (a * b);
        const xf = dicho(x => lnQ(x) - Math.log(K), xmin, xmax), sens = Qi < K * (1 - 1e-9) ? 1 : Qi > K * (1 + 1e-9) ? -1 : 0;
        const tau = sens >= 0 ? xf / xmax : xf / xmin;
        const pas = [0.02, 0.05, 0.1, 0.2, 0.25, 0.5, 1].find(s => (xmax - xmin) / s <= (compact ? 5 : 8) + 1e-9) || 1;
        const ax0 = Math.floor(xmin / pas + 1e-9) * pas, ax1 = Math.ceil(xmax / pas - 1e-9) * pas, dx = pas < 0.1 || pas === 0.25 ? 2 : pas < 1 ? 1 : 0;
        const G = I.graphe(T, g1, { xmin: ax0, xmax: ax1, ymin: -4, ymax: 4, nx: Math.round((ax1 - ax0) / pas), ny: 4, fmtX: v => moins(nb(Math.abs(v) < 1e-9 ? 0 : v, dx)), fmtY: fmtLog });
        ctx.save(); ctx.fillStyle = C.muted; ctx.globalAlpha = 0.14;
        if(xmin > ax0 + 1e-9) ctx.fillRect(G.X(ax0), g1.y, G.X(xmin) - G.X(ax0), g1.h);
        if(xmax < ax1 - 1e-9) ctx.fillRect(G.X(xmax), g1.y, G.X(ax1) - G.X(xmax), g1.h);
        ctx.restore();
        titreY(T, g1, [['log ', 0], ['Q_r', 1], [compact ? '' : ' (zone grisée : une quantité serait négative)', 0]]); titreX(T, g1, [['ξ', 1], [' (mol)', 0]]);
        horizontale(T, G, P.lk, C.green, true); etiquetteK(T, G, P.lk, [['log ', 0], ['K°', 1]]);
        if(xmin < 0) verticale(T, G, 0, C.muted);
        courbe(T, G, x => lnQ(x) / Math.LN10, xmin, xmax, T.chap, 2.6);
        point(T, G, 0, c > 0 ? Math.log10(Qi) : -99, C.accent, 6); point(T, G, xf, P.lk, C.green, 7);
        if(sens) flecheSens(T, G, 0, xf, sens > 0 ? 'sens direct' : 'sens indirect');
        // quantités initiales et finales
        const ni = [a, b, c, c], nf = [a - xf, b - xf, c + xf, c + xf], noms = ['CO', 'H₂O', 'CO₂', 'H₂'];
        const haut = [1, 2, 3, 4, 5, 6, 8].find(v => v >= 1.4 * Math.max(...ni, ...nf) - 1e-9) || 8;
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 4, ymin: 0, ymax: haut, nx: 4, ny: haut <= 4 ? haut * 2 : haut, fmtX: null, fmtY: v => nb(v, v % 1 ? 1 : 0) });
        titreY(T, g2, [['quantités de matière ', 0], ['n', 1], [' (mol)', 0]]);
        const lb = Math.min(34, gl / 12);
        noms.forEach((s, k) => {
          const xc = G2.X(k + 0.5);
          ctx.fillStyle = C.muted; ctx.globalAlpha = 0.35; ctx.fillRect(xc - lb - 2, G2.Y(ni[k]), lb, G2.Y(0) - G2.Y(ni[k])); ctx.globalAlpha = 1;
          ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.strokeRect(xc - lb - 2, G2.Y(ni[k]), lb, G2.Y(0) - G2.Y(ni[k]));
          ctx.fillStyle = T.chap; ctx.globalAlpha = 0.8; ctx.fillRect(xc + 2, G2.Y(nf[k]), lb, G2.Y(0) - G2.Y(nf[k])); ctx.globalAlpha = 1;
          ctx.fillStyle = C.ink; ctx.font = police(13); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(s, xc, g2.y + g2.h + 4);
        });
        ctx.font = police(12); const wl = ctx.measureText('initiales').width + ctx.measureText('à l\'équilibre').width + 88;
        legende(T, g2.x + g2.l - wl, g2.y + 14, [['initiales', C.muted, 'case'], ['à l\'équilibre', T.chap, 'case']], true);
        badge(sens > 0 ? 'Q_{r,i} < K° : évolution dans le sens direct jusqu\'à Q_r = K°' : sens < 0 ? 'Q_{r,i} > K° : évolution dans le sens indirect jusqu\'à Q_r = K°' : 'Q_{r,i} = K° : le système est déjà à l\'équilibre', sens < 0 ? 'critique' : '');
        info([['Quotient initial Q_{r,i}', c > 0 ? sig(Qi) : '0'], ['Constante K°', sig(K)], ['Avancement final ξ_f', moins(nb(xf, 3)) + ' mol'], [sens < 0 ? 'Taux d\'avancement (sens indirect)' : 'Taux d\'avancement τ', nb(100 * tau, 1) + ' %'], ['CO, H₂O, CO₂, H₂ à l\'équilibre (mol)', nf.map(v => nb(v, 2)).join(' ; ')]]);
        dessiner.etat = { mode, xf, tau, Qi, K };
      }

      if(mode === 'gaz'){
        // N₂O₄ = 2 NO₂ (K° = 0,15 à 298 K), 1 mol de N₂O₄ : équilibre sous P sans argon, puis ajout de n_Ar
        const Pb = Math.pow(10, P.lp), nAr = P.nar, a0 = alpha0(Pb);
        let Qavant, al, Pf = Pb, V;
        if(P.vfix){
          // récipient rigide : V fixé par l'équilibre de départ ; Q_r = 4ξ²/(1 − ξ) · RT/(V P°) ne dépend pas de l'argon
          V = (1 + a0) * R * TN / (Pb * 1e5) * 1000;
          Qavant = x => 4 * x * x * Pb / ((1 - x) * (1 + a0));
          al = a0; Pf = Pb * (1 + a0 + nAr) / (1 + a0);
        } else {
          Qavant = x => 4 * x * x * Pb / ((1 - x) * (1 + x + nAr));
          al = dicho(x => Math.log(Qavant(x)) - Math.log(KN), 0, 1);
          V = (1 + al + nAr) * R * TN / (Pb * 1e5) * 1000;
        }
        const Qi = Qavant(a0), xNO2 = 2 * al / (1 + al + nAr);
        const G = I.graphe(T, g1, { xmin: 0, xmax: 1, ymin: -4, ymax: 4, nx: 5, ny: 4, fmtX: v => nb(v, 1), fmtY: fmtLog });
        titreY(T, g1, [['log ', 0], ['Q_r', 1]]); titreX(T, g1, [['ξ', 1], [' (mol)', 0]]);
        horizontale(T, G, Math.log10(KN), C.green, true); etiquetteK(T, G, Math.log10(KN), [['log ', 0], ['K°', 1], [' (298 K)', 0]]);
        if(nAr > 0) courbe(T, G, x => Math.log10(4 * x * x * Pb / (1 - x * x)), 0, 1, C.muted, 1.6, true);
        courbe(T, G, x => Math.log10(Qavant(x)), 0, 1, T.chap, 2.6);
        verticale(T, G, a0, C.muted);
        if(nAr > 0) point(T, G, a0, Math.log10(KN), C.muted, 5, true);
        point(T, G, a0, Math.log10(Qi), C.accent, 6); point(T, G, al, Math.log10(KN), C.green, 7);
        if(Math.abs(al - a0) > 0.003) flecheSens(T, G, a0, al, 'la dissociation progresse');
        if(nAr > 0) legende(T, g1.x + g1.l - (compact ? 150 : 220), g1.y + 14, P.vfix ? [[compact ? 'V fixé' : 'V fixé (argon sans effet)', T.chap], [compact ? 'P fixée, sans argon' : 'P fixée, sans argon', C.muted, true]] : [[compact ? 'avec argon' : 'après l\'ajout d\'argon', T.chap], ['sans argon', C.muted, true]]);
        // ξ_f en fonction de P (échelle log), sans argon et avec l'argon choisi
        const G2 = I.graphe(T, g2, { xmin: -2, xmax: 2, ymin: 0, ymax: 1, nx: 4, ny: 4, fmtX: v => ['0,01', '0,1', '1', '10', '100'][Math.round(v) + 2], fmtY: v => nb(v, 2) });
        titreY(T, g2, [['ξ_f', 1], [' (mol) en fonction de ', 0], ['P', 1], [' (bar, échelle log)', 0]]);
        courbe(T, G2, l => alpha0(Math.pow(10, l)), -2, 2, T.chap, 2.6);
        if(nAr > 0 && !P.vfix) courbe(T, G2, l => { const p = Math.pow(10, l); return dicho(x => Math.log(4 * x * x * p / ((1 - x) * (1 + x + nAr))) - Math.log(KN), 0, 1, 50); }, -2, 2, C.amber, 2, true);
        point(T, G2, P.lp, al, C.green, 6);
        legende(T, g2.x + g2.l - (compact ? 132 : 200), g2.y + 14, nAr > 0 && !P.vfix ? [['sans argon', T.chap], [compact ? 'avec argon' : 'avec argon, P fixée', C.amber, true]] : [['sans argon', T.chap]]);
        badge(nAr <= 0 ? 'Pas d\'argon : équilibre sous P, ξ_f = ' + nb(a0, 3) + ' mol' : P.vfix ? 'Argon à volume fixé : Q_r ne change pas, aucune évolution' : 'Argon à pression fixée : Q_r passe sous K°, la dissociation progresse', '');
        info([[nAr > 0 ? 'Q_r juste après l\'ajout d\'argon' : 'Q_r à l\'équilibre de départ', sig(Qi)], ['Avancement final ξ_f', nb(al, 3) + ' mol'], ['ξ_f sans argon (même P)', nb(a0, 3) + ' mol'], ['Fraction molaire de NO₂', nb(xNO2, 3)], P.vfix ? ['Pression finale', sig(Pf) + ' bar'] : ['Volume du mélange (298 K)', sig(V) + ' L']]);
        dessiner.etat = { mode, al, a0, Qi, Pf, V };
      }

      if(mode === 'rupture'){
        // CaCO₃(s) = CaO(s) + CO₂(g), K° = 0,20 à 1 073 K, récipient rigide de volume V initialement vide
        const n0 = P.n0, Vl = P.V, kq = R * TC / (Vl * 1e-3 * 1e5) / 1000;   // Q_r = kq · ξ (ξ en mmol)
        const xeq = KC / kq, rupt = n0 < xeq, xf = rupt ? n0 : xeq, Qf = kq * xf;
        const G = I.graphe(T, g1, { xmin: 0, xmax: 60, ymin: 0, ymax: 0.5, nx: 6, ny: 5, fmtX: v => nb(v, 0), fmtY: v => nb(v, 1) });
        titreY(T, g1, [['Q_r', 1], [' = ', 0], ['P', 1], ['(CO₂)/', 0], ['P°', 1]]); titreX(T, g1, [['ξ', 1], [' (mmol)', 0]]);
        horizontale(T, G, KC, C.green, true); etiquetteK(T, G, KC, [['K°', 1], [' = 0,20 (1 073 K)', 0]]);
        courbe(T, G, x => kq * x, n0, 60, C.muted, 1.6, true);
        courbe(T, G, x => kq * x, 0, n0, T.chap, 2.6);
        verticale(T, G, n0, C.muted);
        point(T, G, 0, 0, C.accent, 6); point(T, G, xf, Qf, rupt ? C.accent : C.green, 7);
        flecheSens(T, G, 0, xf, rupt ? 'tout le CaCO₃ se décompose' : 'jusqu\'à Q_r = K°');
        ctx.save(); ctx.font = police(12); ctx.fillStyle = C.muted; ctx.textAlign = G.X(n0) > g1.x + g1.l - 120 ? 'right' : 'left'; ctx.textBaseline = 'top';
        ctx.fillText('plus de CaCO₃', G.X(n0) + (ctx.textAlign === 'right' ? -4 : 4), g1.y + 6); ctx.restore();
        // pression finale de CO₂ en fonction de n₀
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 60, ymin: 0, ymax: 0.3, nx: 6, ny: 3, fmtX: v => nb(v, 0), fmtY: v => nb(v, 1) });
        titreY(T, g2, [['pression finale de CO₂ (bar) en fonction de ', 0], ['n_0', 1], [compact ? ' (mmol)' : ' (mmol de CaCO₃)', 0]]);
        courbe(T, G2, x => kq * Math.min(x, xeq), 0, 60, T.chap, 2.6);
        horizontale(T, G2, KC, C.green, true);
        point(T, G2, n0, Qf, rupt ? C.accent : C.green, 6);
        badge(rupt ? 'Rupture d\'équilibre : tout le CaCO₃ disparaît avant que Q_r atteigne K°' : 'Équilibre : Q_r = K°, la pression de CO₂ vaut 0,20 bar', rupt ? 'critique' : '');
        info([['Avancement d\'équilibre ξ_éq', nb(xeq, 1) + ' mmol'], ['Avancement maximal ξ_max = n₀', nb(n0, 1) + ' mmol'], ['Avancement final ξ_f', nb(xf, 1) + ' mmol'], ['Pression finale de CO₂', sig(Qf) + ' bar'], ['CaCO₃ restant', rupt ? '0 (tout a réagi)' : nb(n0 - xeq, 1) + ' mmol, ' + nb((n0 - xeq) * 0.1001, 2) + ' g']]);
        dessiner.etat = { mode, rupt, xeq, xf, Qf };
      }

      if(mode === 'dicho'){
        // f(ξ) = ln Q_r − ln K° pour N₂O₄ = 2 NO₂ sous P, 1 mol de N₂O₄ ; intervalle de départ [0 ; 1] (§11)
        const Pb = Math.pow(10, P.lp), n = Math.round(P.it), f = x => Math.log(4 * x * x * Pb / (1 - x * x)) - Math.log(KN);
        let a = 0, b = 1; const milieux = [];
        for(let k = 0; k < n; k++){ const m = (a + b) / 2; milieux.push(m); if(f(m) >= 0) b = m; else a = m; }
        const exact = alpha0(Pb), larg = b - a, mil = (a + b) / 2, dec = Math.min(10, Math.max(4, Math.ceil(-Math.log10(larg)) + 1));
        const G = I.graphe(T, g1, { xmin: 0, xmax: 1, ymin: -6, ymax: 6, nx: 5, ny: 4, fmtX: v => nb(v, 1), fmtY: fmtLog });
        titreY(T, g1, [['f(ξ)', 1], [' = ln ', 0], ['Q_r', 1], [' − ln ', 0], ['K°', 1]]); titreX(T, g1, [['ξ', 1], [' (mol)', 0]]);
        ctx.save(); ctx.fillStyle = T.chap; ctx.globalAlpha = 0.14; ctx.fillRect(G.X(a), g1.y, Math.max(1.5, G.X(b) - G.X(a)), g1.h); ctx.restore();
        verticale(T, G, a, T.chap); verticale(T, G, b, T.chap);
        horizontale(T, G, 0, C.ink, false);
        courbe(T, G, f, 0, 1, T.chap, 2.6);
        milieux.forEach((m, k) => point(T, G, m, f(m), C.accent, k === milieux.length - 1 ? 6 : 3.5));
        point(T, G, exact, 0, C.green, 5, true);
        ctx.save(); ctx.font = police(12); ctx.fillStyle = T.chap; ctx.textBaseline = 'top'; ctx.textAlign = 'center';
        const xa = G.X(a), xb = G.X(b);
        if(xb - xa > 30){ ctx.fillText('a', xa + 8, g1.y + 6); ctx.fillText('b', xb - 8, g1.y + 6); } else ctx.fillText('[a ; b]', Math.min(g1.x + g1.l - 24, Math.max(g1.x + 24, (xa + xb) / 2)), g1.y + 6);
        ctx.restore();
        // largeur de l'intervalle : divisée par 2 à chaque étape
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 30, ymin: -10, ymax: 0, nx: 6, ny: 5, fmtX: v => nb(v, 0), fmtY: fmtLog });
        titreY(T, g2, [['log(', 0], ['b', 1], [' − ', 0], ['a', 1], [') en fonction de l\'étape ', 0], ['k', 1]]);
        horizontale(T, G2, -9, C.green, true); etiquetteK(T, G2, -9, [['précision 10⁻⁹ du programme du §11', 0]]);
        for(let k = 0; k <= 30; k++) point(T, G2, k, -k * Math.log10(2), k <= n ? T.chap : C.muted, k === n ? 6 : 3, k > n);
        badge(n >= 30 ? '30 étapes : largeur 2⁻³⁰ < 10⁻⁹, la boucle du §11 s\'arrête' : n + (n > 1 ? ' étapes' : ' étape') + ' : ξ_f est encadré à ' + I.sci(larg, 1) + ' près', n >= 30 ? 'pseudo' : '');
        info([['Intervalle [a ; b] (mol)', '[' + nb(a, dec) + ' ; ' + nb(b, dec) + ']'], ['Largeur b − a', I.sci(larg, 2) + ' mol'], ['Milieu (valeur rendue)', nb(mil, dec) + ' mol'], ['Valeur exacte de ξ_f', nb(exact, dec) + ' mol'], ['Écart milieu − valeur exacte', I.sci(Math.abs(mil - exact), 1) + ' mol']]);
        dessiner.etat = { mode, a, b, exact };
      }
    }
    window.drawEq = dessiner;

    document.querySelectorAll('#eq-simu [data-eq-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.eqMode;
      document.querySelectorAll('#eq-simu [data-eq-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#eq-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', dessiner));
    lire();
  })();
})();
