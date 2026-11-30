/* ===== Optique ondulatoire, 1ʳᵉ année (optiqued, préfixe od) =====
   Schémas interactifs du cours (§3 : formule de Fresnel, intensité en fonction de la différence de marche
   pour deux intensités réglables ; §7 : lame de verre sur un des trajets, translation de la figure).
   Le simulateur du chapitre (drawYoung, fentes d'Young) reste dans index.html.
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');

  /* §3 — ℰ = ℰ₁ + ℰ₂ + 2√(ℰ₁ℰ₂) cos(2π δ/λ₀) ; contraste 2√(ℰ₁ℰ₂)/(ℰ₁ + ℰ₂) */
  I.figure('od-fresnel', {
    titre: 'Formule de Fresnel : éclairement en fonction de la différence de marche',
    vue: [560, 280], vueEtroite: [360, 300],
    reglages: [{ id: 'r', lib: 'Rapport des éclairements ℰ₂/ℰ₁', min: 0, max: 1, pas: 0.01, val: 0.25, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, e1 = 1, e2 = P.r, pm = 3, x0 = N ? 36 : 46, x1 = f.W - 14, y0 = f.H - 70, y1 = 70;
      const emax = (Math.sqrt(e1) + 1) ** 2, X = p => x0 + (x1 - x0) * (p + pm) / (2 * pm), Y = e => y0 - (y0 - y1) * e / emax;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: X(0), y1: y0, x2: X(0), y2: y1 - 6, class: 'sk-axis' });
      for(let p = -pm; p <= pm; p++) texte(f.svg, X(p), y0 + 16, moins(String(p)), { class: 'lab-muted', 'text-anchor': 'middle' });
      texte(f.svg, x1, y0 - 6, 'δ/λ₀', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, X(0) + 6, y1 - 8, 'éclairement', { class: 'lab-muted' });
      el('line', { x1: x0, y1: Y(e1 + e2), x2: x1, y2: Y(e1 + e2), class: 'sk-dash' });
      const c = []; for(let i = 0; i <= 600; i++){ const p = -pm + 2 * pm * i / 600; c.push([X(p), Y(e1 + e2 + 2 * Math.sqrt(e1 * e2) * Math.cos(TAU * p))]); }
      el('polyline', { points: I.pts(c), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      // bande de franges sous le graphe (gris : éclairement relatif)
      const n = 120, bh = 22, by = y0 + 26; for(let i = 0; i < n; i++){ const p = -pm + 2 * pm * (i + 0.5) / n, e = (e1 + e2 + 2 * Math.sqrt(e1 * e2) * Math.cos(TAU * p)) / emax; el('rect', { x: X(-pm) + (x1 - x0) * i / n, y: by, width: (x1 - x0) / n + 0.6, height: bh, class: 'fl-ink', opacity: (1 - e).toFixed(3) }); }
      const Cn = (e1 + e2) > 0 ? 2 * Math.sqrt(e1 * e2) / (e1 + e2) : 0;
      texte(f.svg, 12, 22, 'contraste 2√(ℰ₁ℰ₂)/(ℰ₁ + ℰ₂) = ' + nb(Cn, 2), { class: 'lab-b' });
      texte(f.svg, 12, 40, e2 === 0 ? 'une seule onde : éclairement uniforme, pas de franges' : (Math.abs(e2 - 1) < 0.005 ? 'intensités égales : minima noirs, contraste maximal' : 'minima à (√ℰ₁ − √ℰ₂)² = ' + nb((1 - Math.sqrt(e2)) ** 2, 2) + ' ℰ₁'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — lame d'épaisseur e et d'indice n devant S₁ : δ augmente de (n − 1)e, figure translatée de (n − 1)eD/a */
  I.figure('od-lame', {
    titre: 'Une lame sur un des trajets translate la figure d\'interférences sans changer l\'interfrange',
    vue: [560, 260], vueEtroite: [360, 280],
    reglages: [{ id: 'e', lib: 'Épaisseur de la lame (n = 1,5)', min: 0, max: 5, pas: 0.05, val: 1.6, fmt: v => nb(v, 2) + ' µm' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, lam = 0.589, n = 1.5, dp = (n - 1) * P.e / lam;     // décalage en nombre d'interfranges
      const x0 = 20, x1 = f.W - 14, y0 = f.H - 60, y1 = 74, pm = 4, X = p => x0 + (x1 - x0) * (p + pm) / (2 * pm), Y = e => y0 - (y0 - y1) * e / 4.2;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: X(0), y1: y0, x2: X(0), y2: y1 - 6, class: 'sk-axis' });
      texte(f.svg, x1, y0 + 16, 'x (en interfranges)', { class: 'lab-muted', 'text-anchor': 'end' });
      // convention du cours : la figure se décale du côté de la lame (S₁ en haut : vers x > 0 ici)
      const c = (d, cls, w, tiret) => { const q = []; for(let i = 0; i <= 600; i++){ const p = -pm + 2 * pm * i / 600; q.push([X(p), Y(2 + 2 * Math.cos(TAU * (p - d)))]); } el('polyline', { points: I.pts(q), class: cls, 'stroke-width': w, fill: 'none', 'stroke-dasharray': tiret ? '5 4' : null }); };
      c(0, 'sk-muted', 1.4, true); c(dp, 'sk-chap', 2.6);
      if(dp > 0.02 && dp < pm){ el('line', { x1: X(0), y1: Y(4.1), x2: X(dp), y2: Y(4.1), class: 'sk-accent', 'stroke-width': 2, 'marker-end': 'url(#sk-arrow-accent)' }); }
      if(dp < pm) el('circle', { cx: X(dp), cy: Y(4), r: 4.5, class: 'fl-accent' });
      texte(f.svg, 12, 22, 'frange centrale décalée de (n − 1)e/λ₀ = ' + nb(dp, 2) + ' interfrange' + (dp >= 2 ? 's' : ''), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'λ₀ = 589 nm ; tirets : sans lame' + (N ? '' : ' ; en lumière blanche, seule la frange centrale (achromatique) repère le décalage'), { class: 'lab-muted' });
      return {};
    }
  });
})();
