/* ===== Thermodynamique des fluides réels, 2ᵉ année (thermodiff, préfixe tdf) =====
   Schéma interactif du cours (§6 : titre et règle des moments sur le palier de changement d'état, dans le
   diagramme (T, s) de l'eau). Données de saturation de l'eau (tables usuelles, valeurs IAPWS arrondies),
   interpolées linéairement entre les températures du tableau. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb;
  // T (°C), p_sat (bar), s_L, s_V (kJ·kg⁻¹·K⁻¹), h_L, h_V (kJ·kg⁻¹)
  const SAT = [
    [0.01, 0.006117, 0.000, 9.155, 0.0, 2500.9], [20, 0.02339, 0.2965, 8.666, 83.9, 2537.4], [40, 0.07385, 0.5724, 8.257, 167.5, 2573.5],
    [60, 0.1995, 0.8312, 7.908, 251.2, 2608.8], [80, 0.4741, 1.0754, 7.611, 335.0, 2643.0], [100, 1.0142, 1.3069, 7.354, 419.2, 2675.6],
    [120, 1.9867, 1.5279, 7.129, 503.8, 2706.0], [150, 4.7616, 1.8418, 6.837, 632.2, 2745.9], [200, 15.547, 2.3305, 6.430, 852.3, 2792.0],
    [250, 39.762, 2.7935, 6.072, 1085.8, 2800.9], [300, 85.877, 3.2552, 5.705, 1344.8, 2749.6], [350, 165.29, 3.7783, 5.211, 1671.0, 2563.6],
    [373.95, 220.64, 4.407, 4.407, 2084.3, 2084.3]
  ];
  function sat(T){
    for(let i = 0; i < SAT.length - 1; i++){ const a = SAT[i], b = SAT[i + 1]; if(T <= b[0]){ const u = (T - a[0]) / (b[0] - a[0]); return a.map((v, k) => k === 1 ? Math.exp(Math.log(v) + u * (Math.log(b[k]) - Math.log(v))) : v + u * (b[k] - v)); } }
    return SAT[SAT.length - 1];
  }

  /* §6 — sur le palier à T, le point M (titre x) partage LV : x = LM/LV = (s − s_L)/(s_V − s_L) */
  I.figure('tdf-moments', {
    titre: 'Titre en vapeur et règle des moments sur le palier de changement d\'état (eau, diagramme (T, s))',
    vue: [560, 320], vueEtroite: [360, 340],
    reglages: [
      { id: 'T', lib: 'Température du palier', min: 20, max: 350, pas: 5, val: 100, fmt: v => nb(v, 0) + ' °C' },
      { id: 'x', lib: 'Titre massique en vapeur x', min: 0, max: 1, pas: 0.01, val: 0.3, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, [Tc, ps, sL, sV, hL, hV] = sat(P.T), x = P.x;
      const x0 = N ? 46 : 60, x1 = f.W - 20, y0 = f.H - 40, y1 = 84, X = v => x0 + (x1 - x0) * v / 9.5, Y = T => y0 - (y0 - y1) * T / 400;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 14, class: 'sk-axis' });
      texte(f.svg, x1, y0 + 18, 's (kJ·kg⁻¹·K⁻¹)', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, x0 + 6, y1 - 12, 'T (°C)', { class: 'lab-muted' });
      [0, 2, 4, 6, 8].forEach(v => texte(f.svg, X(v), y0 + 18, nb(v, 0), { class: 'lab-muted', 'text-anchor': 'middle' }));
      [0, 100, 200, 300, 400].forEach(T => texte(f.svg, x0 - 6, Y(T) + 4, nb(T, 0), { class: 'lab-muted', 'text-anchor': 'end' }));
      // courbe de saturation (liquide saturant à gauche, vapeur saturante à droite)
      const cl = SAT.map(r => [X(r[2]), Y(r[0])]), cv = SAT.slice().reverse().map(r => [X(r[3]), Y(r[0])]);
      el('polygon', { points: I.pts(cl.concat(cv)), class: 'fl-chap', opacity: 0.08 });
      el('polyline', { points: I.pts(cl.concat(cv)), class: 'sk-chap', 'stroke-width': 2.2, fill: 'none' });
      texte(f.svg, X(0.6), Y(250), 'liquide', { class: 'lab-muted', 'text-anchor': 'middle' }); texte(f.svg, X(8.6), Y(250), 'vapeur', { class: 'lab-muted', 'text-anchor': 'middle' });
      texte(f.svg, X(4.4), Y(30), 'mélange', { class: 'lab-muted', 'text-anchor': 'middle' });
      // palier et point M
      const sM = sL + x * (sV - sL), hM = hL + x * (hV - hL);
      el('line', { x1: X(sL), y1: Y(Tc), x2: X(sV), y2: Y(Tc), class: 'sk-ink', 'stroke-width': 1.6 });
      el('line', { x1: X(sL), y1: Y(Tc) + 12, x2: X(sM), y2: Y(Tc) + 12, class: 'sk-accent', 'stroke-width': 3 });
      el('line', { x1: X(sM), y1: Y(Tc) + 12, x2: X(sV), y2: Y(Tc) + 12, class: 'sk-green', 'stroke-width': 3 });
      [[sL, 'L'], [sV, 'V'], [sM, 'M']].forEach(([sv, lib]) => { el('circle', { cx: X(sv), cy: Y(Tc), r: lib === 'M' ? 6 : 4.5, class: lib === 'M' ? 'fl-accent' : 'fl-ink' }); texte(f.svg, X(sv), Y(Tc) - 10, lib, { class: 'lab-it lab-b', 'text-anchor': 'middle' }); });
      texte(f.svg, 12, 22, 'titre x = LM/LV = ' + nb(x, 2) + ' à ' + nb(Tc, 0) + ' °C, sous ' + (ps < 1 ? nb(ps * 1000, 0) + ' mbar' : nb(ps, 2) + ' bar'), { class: 'lab-b' });
      texte(f.svg, 12, 40, 's = ' + nb(sM, 3) + ' kJ·kg⁻¹·K⁻¹ ; h = ' + nb(hM, 0) + ' kJ/kg', { class: 'lab-muted' });
      return {};
    }
  });
})();
