/* ===== Circuit RLC série, 1ʳᵉ année (rlc, préfixe rlc) =====
   Schémas interactifs du cours (§6 : résonance en intensité, bande passante et phase ; §7 : échanges
   d'énergie entre condensateur et bobine en régime libre). Le simulateur du chapitre (drawSim, régime
   libre, échelon, régime forcé) reste dans index.html : le cours cite ses réglages par défaut.
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');

  /* §6 — I/Imax = 1/√(1 + Q²(u − 1/u)²), φ = −arctan Q(u − 1/u) ; bande passante Δω = ω₀/Q */
  I.figure('rlc-intensite', {
    titre: 'Résonance en intensité : toujours en ω₀, d\'autant plus aiguë que Q est grand',
    vue: [560, 360], vueEtroite: [360, 400],
    reglages: [
      { id: 'q', lib: 'Facteur de qualité Q', min: 0.3, max: 12, pas: 0.1, val: 3.5, fmt: v => nb(v, 1) },
      { id: 'u', lib: 'Pulsation réduite ω/ω₀', min: 0.1, max: 3, pas: 0.01, val: 1.2, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Q = P.q, u = P.u, um = 3;
      const A = v => 1 / Math.sqrt(1 + Q * Q * (v - 1 / v) ** 2), ph = v => -Math.atan(Q * (v - 1 / v));
      const x0 = N ? 40 : 52, x1 = f.W - 14, ya0 = f.H * 0.6, ya1 = 66, yp1 = f.H * 0.6 + 26, yp0 = f.H - 24;
      const X = v => x0 + (x1 - x0) * v / um, YA = a => ya0 - (ya0 - ya1) * a / 1.1, YP = p => (yp0 + yp1) / 2 - (yp0 - yp1) / 2 * p / (Math.PI / 2);
      el('line', { x1: x0, y1: ya0, x2: x1, y2: ya0, class: 'sk-axis' }); el('line', { x1: x0, y1: ya0, x2: x0, y2: ya1 - 6, class: 'sk-axis' });
      el('line', { x1: x0, y1: YP(0), x2: x1, y2: YP(0), class: 'sk-axis' }); el('line', { x1: x0, y1: yp1, x2: x0, y2: yp0, class: 'sk-axis' });
      texte(f.svg, x0 + 6, ya1 - 8, 'I/Imax', { class: 'lab-muted' }); texte(f.svg, x1, ya0 + 14, 'ω/ω₀', { class: 'lab-it', 'text-anchor': 'end' });
      texte(f.svg, x0 - 4, YP(Math.PI / 2) + 4, 'π/2', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, x0 - 4, YP(-Math.PI / 2) + 4, '−π/2', { class: 'lab-muted', 'text-anchor': 'end' });
      texte(f.svg, x0 - 4, YA(1) + 4, '1', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, X(1), ya0 + 14, '1', { class: 'lab-muted', 'text-anchor': 'middle' });
      el('line', { x1: x0, y1: YA(1 / Math.SQRT2), x2: x1, y2: YA(1 / Math.SQRT2), class: 'sk-dash' }); texte(f.svg, x1 - 2, YA(1 / Math.SQRT2) - 4, '1/√2', { class: 'lab-muted', 'text-anchor': 'end' });
      // bande passante : u₁, u₂ = ∓1/(2Q) + √(1 + 1/(4Q²))
      const b = 1 / (2 * Q), u1 = -b + Math.sqrt(1 + b * b), u2 = b + Math.sqrt(1 + b * b);
      el('rect', { x: X(u1), y: ya1, width: X(Math.min(um, u2)) - X(u1), height: ya0 - ya1, class: 'fl-amber', opacity: 0.14 });
      const pa = [], pp = []; for(let i = 1; i <= 400; i++){ const v = um * i / 400; pa.push([X(v), YA(A(v))]); pp.push([X(v), YP(ph(v))]); }
      el('polyline', { points: I.pts(pa), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' }); el('polyline', { points: I.pts(pp), class: 'sk-accent2', 'stroke-width': 2.2, fill: 'none' });
      el('circle', { cx: X(u), cy: YA(A(u)), r: 5.5, class: 'fl-accent' }); el('circle', { cx: X(u), cy: YP(ph(u)), r: 5, class: 'fl-accent' });
      texte(f.svg, 12, 22, 'bande passante Δω = ω₀/Q = ' + nb(1 / Q, 3) + ' ω₀ (de ' + nb(u1, 2) + ' à ' + nb(u2, 2) + ' ω₀)', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'en ' + nb(u, 2) + ' ω₀ : I = ' + nb(A(u), 2) + ' Imax, courant ' + (Math.abs(u - 1) < 0.005 ? 'en phase avec e' : (u < 1 ? 'en avance' : 'en retard') + ' de ' + nb(Math.abs(ph(u)) * 180 / Math.PI, 0) + '° sur e'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — régime libre (condensateur chargé sous U₀) : énergies ½Cu², ½Li², totale ; Q ≈ 2π E/|ΔE| */
  I.figure('rlc-energie', {
    titre: 'Énergie en régime libre : échanges entre condensateur et bobine, pertes par effet Joule',
    vue: [560, 290], vueEtroite: [360, 310],
    reglages: [{ id: 'q', lib: 'Facteur de qualité Q', min: 0.6, max: 15, pas: 0.1, val: 3.5, fmt: v => nb(v, 1) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Q = P.q, sm = 5;      // temps en périodes propres T₀
      const a = 1 / (2 * Q), wp = Math.sqrt(1 - a * a);
      // q(s)/q₀ (lâché sans courant), i en unités de q₀ω₀ ; énergies en unités de E₀ = q₀²/(2C)
      const q = s => { const w = TAU * s; return Math.exp(-a * w) * (Math.cos(wp * w) + a / wp * Math.sin(wp * w)); };
      const i = s => { const w = TAU * s; return -Math.exp(-a * w) * Math.sin(wp * w) / wp; };
      const x0 = N ? 36 : 46, x1 = f.W - 14, y0 = f.H - 28, y1 = 70, X = s => x0 + (x1 - x0) * s / sm, Y = e => y0 - (y0 - y1) * e / 1.05;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [1, 2, 3, 4].forEach(s => texte(f.svg, X(s), y0 + 16, s + ' T₀', { class: 'lab-muted', 'text-anchor': 'middle' }));
      texte(f.svg, x0 - 4, Y(1) + 4, 'E₀', { class: 'lab-muted', 'text-anchor': 'end' });
      const c = (fn, cls, w, tiret) => { const p = []; for(let k = 0; k <= 500; k++){ const s = sm * k / 500; p.push([X(s), Y(fn(s))]); } el('polyline', { points: I.pts(p), class: cls, 'stroke-width': w, fill: 'none', 'stroke-dasharray': tiret ? '5 4' : null }); };
      c(s => q(s) ** 2, 'sk-accent2', 1.8); c(s => i(s) ** 2, 'sk-accent', 1.8); c(s => q(s) ** 2 + i(s) ** 2, 'sk-chap', 2.8); c(s => Math.exp(-2 * a * TAU * s), 'sk-muted', 1.2, true);
      // perte relative sur la première période
      const E1 = q(1) ** 2 + i(1) ** 2, perte = 1 - E1;
      texte(f.svg, 12, 22, N ? 'C (bleu), L (rouge), totale (épais)' : 'condensateur (bleu), bobine (rouge), énergie totale (trait épais) ; tirets : décroissance moyenne', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'perte sur une période : ' + nb(100 * perte, 1) + ' % (1 − exp(−2π/Q) = ' + nb(100 * (1 - Math.exp(-TAU / Q)), 1) + ' %)' + (N ? '' : ' ; si Q ≫ 1, environ 2π/Q = ' + nb(100 * TAU / Q, 1) + ' %'), { class: 'lab-muted' });
      return {};
    }
  });
})();
