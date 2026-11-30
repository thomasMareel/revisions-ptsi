/* ===== Régime continu, 1ʳᵉ année (regimecontinu, préfixe rco) =====
   Schéma interactif du cours (§7 : source réelle de Thévenin, point de fonctionnement avec une
   résistance de charge réglable, puissance reçue maximale pour R = r). Pas de simulateur.
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb;
  I.figure('rco-thevenin', {
    titre: 'Source réelle : point de fonctionnement et puissance reçue par la charge',
    vue: [560, 300], vueEtroite: [360, 340],
    reglages: [{ id: 'R', lib: 'Résistance de charge R', min: 1, max: 100, pas: 1, val: 20, fmt: v => nb(v, 0) + ' Ω' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, E = 6, r = 10, R = P.R, i = E / (R + r), u = R * i, Pw = u * i;
      // caractéristiques u(i) : source u = E − r i ; charge u = R i ; à droite, puissance P(R)
      const g1 = N ? { x0: 40, x1: f.W - 14, y0: 200, y1: 70 } : { x0: 46, x1: 300, y0: f.H - 30, y1: 70 }, g2 = N ? { x0: 40, x1: f.W - 14, y0: f.H - 26, y1: 240 } : { x0: 350, x1: f.W - 14, y0: f.H - 30, y1: 70 };
      const X1 = a => g1.x0 + (g1.x1 - g1.x0) * a / 0.65, Y1 = v => g1.y0 - (g1.y0 - g1.y1) * v / 6.6;
      el('line', { x1: g1.x0, y1: g1.y0, x2: g1.x1, y2: g1.y0, class: 'sk-axis' }); el('line', { x1: g1.x0, y1: g1.y0, x2: g1.x0, y2: g1.y1 - 6, class: 'sk-axis' });
      texte(f.svg, g1.x1, g1.y0 - 6, 'i (A)', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, g1.x0 + 6, g1.y1 - 8, 'u (V)', { class: 'lab-muted' });
      el('line', { x1: X1(0), y1: Y1(E), x2: X1(0.6), y2: Y1(0), class: 'sk-accent', 'stroke-width': 2.4 });
      const im = Math.min(0.65, 6.6 / R); el('line', { x1: X1(0), y1: Y1(0), x2: X1(im), y2: Y1(R * im), class: 'sk-green', 'stroke-width': 2.4 });
      el('circle', { cx: X1(i), cy: Y1(u), r: 5.5, class: 'fl-ink' });
      const X2 = v => g2.x0 + (g2.x1 - g2.x0) * v / 100, Y2 = p => g2.y0 - (g2.y0 - g2.y1) * p / 1;
      el('line', { x1: g2.x0, y1: g2.y0, x2: g2.x1, y2: g2.y0, class: 'sk-axis' }); el('line', { x1: g2.x0, y1: g2.y0, x2: g2.x0, y2: g2.y1 - 6, class: 'sk-axis' });
      texte(f.svg, g2.x1, g2.y0 - 6, 'R (Ω)', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, g2.x0 + 6, g2.y1 - 8, 'puissance reçue (W)', { class: 'lab-muted' });
      const q = []; for(let k = 1; k <= 200; k++){ const RR = 100 * k / 200; q.push([X2(RR), Y2(RR * (E / (RR + r)) ** 2)]); }
      el('polyline', { points: I.pts(q), class: 'sk-chap', 'stroke-width': 2.4, fill: 'none' });
      el('line', { x1: X2(r), y1: g2.y0, x2: X2(r), y2: Y2(E * E / (4 * r)), class: 'sk-dash' });
      el('circle', { cx: X2(R), cy: Y2(Pw), r: 5.5, class: 'fl-accent' });
      texte(f.svg, 12, 22, (N ? '' : 'point de fonctionnement : ') + 'i = ' + nb(i, 3) + ' A, u = ' + nb(u, 2) + ' V ; P = ' + nb(Pw, 3) + ' W', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'maximum 0,9 W pour R = r = 10 Ω' : 'E = 6 V, r = 10 Ω : puissance maximale E²/(4r) = 0,9 W pour R = r', { class: 'lab-muted' });
      return {};
    }
  });
})();
