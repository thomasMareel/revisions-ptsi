/* ===== Dynamique des fluides, 1ʳᵉ année (fluiddyn, préfixe fd) =====
   Schéma interactif du cours (§2 : vidange d'un réservoir, formule de Torricelli v = √(2gh), jet
   horizontal qui retombe en parabole). Pas de simulateur (aperçu de la 2ᵉ année). Socle : commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, g = 9.81;
  I.figure('fd-vidange', {
    titre: 'Vidange d\'un réservoir : vitesse de Torricelli et portée du jet',
    vue: [560, 320], vueEtroite: [360, 340],
    reglages: [
      { id: 'h', lib: 'Hauteur d\'eau au-dessus de l\'orifice', min: 0.05, max: 1.5, pas: 0.01, val: 0.8, fmt: v => nb(v, 2) + ' m' },
      { id: 'z', lib: 'Hauteur de l\'orifice au-dessus du sol', min: 0.1, max: 1.5, pas: 0.01, val: 0.6, fmt: v => nb(v, 2) + ' m' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, h = P.h, z = P.z, v = Math.sqrt(2 * g * h), tc = Math.sqrt(2 * z / g), D = v * tc;
      const k = Math.min((f.H - 80) / 3.1, (f.W - 140) / 3.4), x0 = N ? 30 : 50, y0 = f.H - 20, X = x => x0 + 60 + k * x, Y = y => y0 - k * y;
      el('line', { x1: 10, y1: y0, x2: f.W - 10, y2: y0, class: 'sk-ink' });
      el('rect', { x: x0, y: Y(z + h + 0.15), width: 60, height: Y(0) - Y(z + h + 0.15), class: 'sk-ink', fill: 'none', 'stroke-width': 2 });
      el('rect', { x: x0 + 2, y: Y(z + h), width: 56, height: Y(z - 0.05) - Y(z + h), class: 'fl-accent2', opacity: 0.3 });
      el('line', { x1: x0 + 60, y1: Y(z + h), x2: x0 + 90, y2: Y(z + h), class: 'sk-dash' }); el('line', { x1: x0 + 75, y1: Y(z + h), x2: x0 + 75, y2: Y(z), class: 'sk-green', 'stroke-width': 1.6 }); texte(f.svg, x0 + 80, (Y(z + h) + Y(z)) / 2, 'h', { class: 'lab-it lab-green' });
      const q = []; for(let i = 0; i <= 80; i++){ const t = tc * i / 80; q.push([X(v * t), Y(z - g * t * t / 2)]); }
      el('polyline', { points: I.pts(q), class: 'sk-accent2', 'stroke-width': 3, fill: 'none' });
      el('line', { x1: X(0), y1: Y(z), x2: X(0) + 40, y2: Y(z), class: 'sk-accent', 'stroke-width': 2.2, 'marker-end': 'url(#sk-arrow-accent)' }); texte(f.svg, X(0) + 44, Y(z) - 6, 'v', { class: 'lab-b lab-accent' });
      el('circle', { cx: X(D), cy: y0, r: 4.5, class: 'fl-ink' });
      texte(f.svg, 12, 22, 'v = √(2gh) = ' + nb(v, 2) + ' m/s ; ' + (N ? 'portée ' : 'le jet touche le sol à ') + nb(D, 2) + ' m' + (N ? '' : ' de l\'orifice'), { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'portée 2√(hz)' : 'portée 2√(hz) : maximale pour h = z quand h + z est fixé', { class: 'lab-muted' });
      return {};
    }
  });
})();
