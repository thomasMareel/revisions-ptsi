/* ===== Premier principe, 1ʳᵉ année (thermo2, préfixe th2) =====
   Schémas interactifs du cours (§3 : travail des forces de pression, aire sous la courbe pour une
   isobare, une isotherme ou une adiabatique réversible ; §7 : deux chemins entre les mêmes états, même
   ΔU, travaux et transferts thermiques différents). Le simulateur du chapitre (drawTh2) reste dans
   index.html. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, R = 8.314;
  const moins = t => String(t).replace(/-/g, '−');

  /* §3 — 0,080 mol d'air depuis A (1 bar, 2 L, 300 K) jusqu'au volume V : W = −∫P dV */
  I.figure('th2-travail', {
    titre: 'Travail des forces de pression : l\'aire sous la courbe dépend de la transformation',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'tr', lib: 'Transformation', type: 'choix', options: [['iso', 'isotherme'], ['ad', 'adiabatique réversible'], ['p', 'isobare']], val: 'iso' },
      { id: 'V', lib: 'Volume final', min: 0.5, max: 4, pas: 0.05, val: 1, fmt: v => nb(v, 2) + ' L' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, n = 0.08, g = 1.4, P0 = 1e5, V0 = 2e-3, T0 = 300, V1 = P.V * 1e-3, cv = R / (g - 1);
      const Pf = { iso: V => P0 * V0 / V, ad: V => P0 * Math.pow(V0 / V, g), p: () => P0 }[P.tr];
      const x0 = N ? 40 : 50, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = V => x0 + (x1 - x0) * V / 4.2e-3, Y = p => y0 - (y0 - y1) * p / 7.5e5;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [1, 2, 3, 4].forEach(v => texte(f.svg, X(v * 1e-3), y0 + 16, v + ' L', { class: 'lab-muted', 'text-anchor': 'middle' })); [2, 4, 6].forEach(p => texte(f.svg, x0 - 4, Y(p * 1e5) + 4, p + ' bar', { class: 'lab-muted', 'text-anchor': 'end' }));
      // aire sous la courbe de V0 à V1
      const a = Math.min(V0, V1), b = Math.max(V0, V1), aire = [[X(a), y0]]; for(let i = 0; i <= 120; i++){ const V = a + (b - a) * i / 120; aire.push([X(V), Y(Math.min(7.5e5, Pf(V)))]); } aire.push([X(b), y0]);
      el('polygon', { points: I.pts(aire), class: V1 < V0 ? 'fl-accent' : 'fl-accent2', opacity: 0.22 });
      // les trois courbes en fond, la transformation choisie en trait plein
      [['iso', V => P0 * V0 / V, 'sk-chap'], ['ad', V => P0 * Math.pow(V0 / V, g), 'sk-accent'], ['p', () => P0, 'sk-green']].forEach(([k, fn, cl]) => { const q = []; for(let i = 0; i <= 200; i++){ const V = 0.45e-3 + 3.7e-3 * i / 200, p = fn(V); if(p <= 7.5e5) q.push([X(V), Y(p)]); } el('polyline', { points: I.pts(q), class: cl, 'stroke-width': k === P.tr ? 2.8 : 1, fill: 'none', opacity: k === P.tr ? 1 : 0.45 }); });
      el('circle', { cx: X(V0), cy: Y(P0), r: 5, class: 'fl-ink' }); texte(f.svg, X(V0) + 6, Y(P0) - 8, 'A', { class: 'lab-it' });
      el('circle', { cx: X(V1), cy: Y(Math.min(7.5e5, Pf(V1))), r: 5, class: 'fl-ink' });
      const W = P.tr === 'iso' ? -n * R * T0 * Math.log(V1 / V0) : P.tr === 'ad' ? (Pf(V1) * V1 - P0 * V0) / (g - 1) : -P0 * (V1 - V0);
      const T1 = Pf(V1) * V1 / (n * R), dU = n * cv * (T1 - T0), Q = dU - W;
      texte(f.svg, 12, 22, 'W = ' + moins(nb(W, 1)) + ' J ' + (W > 0 ? '(compression : le gaz reçoit du travail)' : W < 0 ? '(détente : le gaz fournit du travail)' : ''), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'température finale ' + nb(T1, 0) + ' K ; ΔU = ' + moins(nb(dU, 1)) + ' J ; Q = ΔU − W = ' + moins(nb(Q, 1)) + ' J', { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — de A (10 L, 1 bar, 300 K) à B (V, P) : chemin 1 isochore puis isobare, chemin 2 isobare puis isochore */
  I.figure('th2-chemins', {
    titre: 'Deux chemins entre les mêmes états : même ΔU, travaux et transferts thermiques différents',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'VB', lib: 'Volume de B', min: 5, max: 25, pas: 0.5, val: 20, fmt: v => nb(v, 1) + ' L' },
      { id: 'PB', lib: 'Pression de B', min: 0.5, max: 3, pas: 0.05, val: 2, fmt: v => nb(v, 2) + ' bar' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, n = 0.4, cv = 2.5 * R, VA = 10, PA = 1, VB = P.VB, PB = P.PB;   // L, bar ; 1 bar·L = 100 J
      const TA = PA * VA * 100 / (n * R), TB = PB * VB * 100 / (n * R), dU = n * cv * (TB - TA);
      const W1 = -PB * (VB - VA) * 100, W2 = -PA * (VB - VA) * 100, Q1 = dU - W1, Q2 = dU - W2;
      const x0 = N ? 40 : 50, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = V => x0 + (x1 - x0) * V / 27, Y = p => y0 - (y0 - y1) * p / 3.3;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [10, 20].forEach(v => texte(f.svg, X(v), y0 + 16, v + ' L', { class: 'lab-muted', 'text-anchor': 'middle' })); [1, 2, 3].forEach(p => texte(f.svg, x0 - 4, Y(p) + 4, p + ' bar', { class: 'lab-muted', 'text-anchor': 'end' }));
      // aires (travaux) sous les isobares
      el('rect', { x: X(Math.min(VA, VB)), y: Y(PB), width: Math.abs(X(VB) - X(VA)), height: y0 - Y(PB), class: 'fl-accent', opacity: 0.14 });
      el('rect', { x: X(Math.min(VA, VB)), y: Y(PA), width: Math.abs(X(VB) - X(VA)), height: y0 - Y(PA), class: 'fl-accent2', opacity: 0.2 });
      // isothermes de A et de B
      [TA, TB].forEach(TT => { const q = []; for(let i = 0; i <= 200; i++){ const V = 2 + 24 * i / 200, p = n * R * TT / (V * 100); if(p <= 3.3) q.push([X(V), Y(p)]); } el('polyline', { points: I.pts(q), class: 'sk-muted', 'stroke-width': 1, fill: 'none', 'stroke-dasharray': '4 4' }); });
      el('polyline', { points: I.pts([[X(VA), Y(PA)], [X(VA), Y(PB)], [X(VB), Y(PB)]]), class: 'sk-accent', 'stroke-width': 2.6, fill: 'none' });
      el('polyline', { points: I.pts([[X(VA), Y(PA)], [X(VB), Y(PA)], [X(VB), Y(PB)]]), class: 'sk-accent2', 'stroke-width': 2.6, fill: 'none' });
      el('circle', { cx: X(VA), cy: Y(PA), r: 5, class: 'fl-ink' }); el('circle', { cx: X(VB), cy: Y(PB), r: 5, class: 'fl-ink' });
      texte(f.svg, X(VA) - 8, Y(PA) + 16, 'A', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, X(VB) + 8, Y(PB) - 6, 'B', { class: 'lab-it' });
      texte(f.svg, 12, 22, 'ΔU = ' + moins(nb(dU / 1000, 2)) + ' kJ pour les deux chemins (TB = ' + nb(TB, 0) + ' K)', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'rouge : W = ' + moins(nb(W1 / 1000, 2)) + ' kJ, Q = ' + moins(nb(Q1 / 1000, 2)) + ' kJ ; bleu : W = ' + moins(nb(W2 / 1000, 2)) + ' kJ, Q = ' + moins(nb(Q2 / 1000, 2)) + ' kJ', { class: 'lab-muted' });
      return {};
    }
  });
})();
