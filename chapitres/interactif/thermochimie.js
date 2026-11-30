/* ===== Thermochimie, 2ᵉ année (thermochimie, préfixe thc) =====
   Schéma interactif du cours (§7 : enthalpie libre du système en fonction de l'avancement, pour l'équilibre
   A(g) = B(g) sous pression constante ; minimum à l'équilibre, pente ΔrG). Socle :
   chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, R = 8.314;
  const moins = t => String(t).replace(/-/g, '−');

  /* §7 — G(ξ) = ξ μ°_B + (1 − ξ) μ°_A + RT [ξ ln ξ + (1 − ξ) ln(1 − ξ)] (1 mol au total, gaz parfaits sous p°) */
  I.figure('thc-gxi', {
    titre: 'Enthalpie libre en fonction de l\'avancement : le minimum donne l\'équilibre, la pente est ΔrG',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'dg', lib: 'Enthalpie libre standard de réaction ΔrG°', min: -10, max: 10, pas: 0.5, val: -3, fmt: v => moins(nb(v, 1)) + ' kJ/mol' },
      { id: 'xi', lib: 'Avancement ξ (mol)', min: 0.01, max: 0.99, pas: 0.01, val: 0.3, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, T = 298, dg = P.dg * 1000, xi = P.xi;
      const G = x => x * dg + R * T * (x * Math.log(x) + (1 - x) * Math.log(1 - x));       // origine : μ°_A = 0
      const K = Math.exp(-dg / (R * T)), xe = K / (1 + K), drg = dg + R * T * Math.log(xi / (1 - xi));
      let gmin = Infinity, gmax = -Infinity; for(let i = 1; i < 200; i++){ const v = G(i / 200); gmin = Math.min(gmin, v); gmax = Math.max(gmax, v); }
      gmax = Math.max(gmax, 0, dg); const pad = 0.1 * (gmax - gmin);
      const x0 = N ? 46 : 60, x1 = f.W - 20, y0 = f.H - 40, y1 = 76, X = x => x0 + (x1 - x0) * x, Y = g => y0 - (y0 - y1) * (g - gmin + pad) / (gmax - gmin + 2 * pad);
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 10, class: 'sk-axis' });
      texte(f.svg, x0, y0 + 18, '0 (A pur)', { class: 'lab-muted' }); texte(f.svg, x1, y0 + 18, '1 (B pur)', { class: 'lab-muted', 'text-anchor': 'end' });
      texte(f.svg, (x0 + x1) / 2, y0 + 18, 'ξ', { class: 'lab-it', 'text-anchor': 'middle' }); texte(f.svg, x0 + 6, y1 - 8, 'G', { class: 'lab-it' });
      const pts = []; for(let i = 1; i < 300; i++){ const x = i / 300; pts.push([X(x), Y(G(x))]); }
      el('polyline', { points: I.pts(pts), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      el('line', { x1: X(0), y1: Y(0), x2: X(1), y2: Y(dg), class: 'sk-dash' });
      // tangente au point courant (pente ΔrG) et équilibre
      const d = 0.12, ga = G(xi);
      el('line', { x1: X(xi - d), y1: Y(ga - d * drg), x2: X(xi + d), y2: Y(ga + d * drg), class: 'sk-accent', 'stroke-width': 2 });
      el('circle', { cx: X(xi), cy: Y(ga), r: 5.5, class: 'fl-accent' });
      el('circle', { cx: X(xe), cy: Y(G(xe)), r: 5, class: 'fl-green' }); texte(f.svg, X(xe), Y(G(xe)) + 18, 'équilibre', { class: 'lab-green', 'text-anchor': 'middle' });
      const sens = Math.abs(drg) < 50 ? 'ΔrG ≈ 0 : équilibre' : (drg < 0 ? 'ΔrG < 0 : évolution dans le sens direct' : 'ΔrG > 0 : évolution dans le sens inverse');
      texte(f.svg, 12, 22, sens, { class: 'lab-b' });
      texte(f.svg, 12, 40, 'K° = ' + (K > 100 || K < 0.01 ? I.sci(K, 2) : nb(K, 2)) + ' ; à l\'équilibre, ξ = ' + nb(xe, 2) + (N ? '' : ' ; ΔrG = ' + moins(nb(drg / 1000, 2)) + ' kJ/mol'), { class: 'lab-muted' });
      return {};
    }
  });
})();
