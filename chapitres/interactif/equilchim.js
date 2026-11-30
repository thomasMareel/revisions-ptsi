/* ===== Équilibres chimiques, 1ʳᵉ année (equilchim, préfixe eq) =====
   Schémas interactifs du cours (§7 : sens d'évolution, quotient de réaction en fonction de l'avancement
   pour CO + H₂O = CO₂ + H₂ ; §9 : taux d'avancement final en fonction de log K° et de la dilution).
   Pas de simulateur (chapitre de méthode). Socle : chapitres/interactif/commun.js. */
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
})();
