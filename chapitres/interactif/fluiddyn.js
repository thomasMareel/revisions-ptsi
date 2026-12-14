/* ===== Dynamique des fluides, 1ʳᵉ année (fluiddyn, préfixe fd) =====
   Schéma interactif du cours (§2 et §5 : vidange d'un réservoir posé sur un support ; vitesse de
   Torricelli v = √(2gh), jet horizontal qui retombe en parabole à la distance d = 2√(hz) ; bouton
   Lecture : la vidange en temps accéléré, h(t) = h₀ (1 − t/tᵥ)² avec tᵥ = (S/s) √(2h₀/g), comparée à
   une vidange qui garderait son débit initial). Pas de simulateur (aperçu de la 2ᵉ année). Socle : commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, g = 9.81;
  const DUREE = 8, ARRET = 2;              // vidange montrée en 8 s, puis 2 s réservoir vide, et l'on recommence
  let t0 = 0, cle = '';
  I.figure('fd-vidange', {
    titre: 'Vidange d\'un réservoir : vitesse de Torricelli, portée du jet et hauteur d\'eau au cours du temps',
    vue: [560, 340], vueEtroite: [360, 520],
    reglages: [
      { id: 'h0', lib: 'Hauteur d\'eau initiale au-dessus de l\'orifice', min: 0.1, max: 1.2, pas: 0.01, val: 0.8, fmt: v => nb(v, 2) + ' m' },
      { id: 'z', lib: 'Hauteur de l\'orifice au-dessus du sol', min: 0.1, max: 1.2, pas: 0.01, val: 0.6, fmt: v => nb(v, 2) + ' m' },
      { id: 'r', lib: 'Section du réservoir / section de l\'orifice', type: 'choix', options: [['50', 'S = 50 s'], ['100', 'S = 100 s'], ['400', 'S = 400 s']], val: '100' }
    ],
    anim: { auto: false, vitesse: 1 },
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, h0 = P.h0, z = P.z, r = +P.r;
      // nouveau réglage : la vidange repart du début
      const c = h0 + '|' + z + '|' + r;
      if(c !== cle){ cle = c; t0 = f.t; }
      const tv = r * Math.sqrt(2 * h0 / g);
      const e = (f.t - t0) % (DUREE + ARRET), phi = Math.min(1, Math.max(0, e / DUREE));
      const tau = phi * tv, h = h0 * (1 - phi) * (1 - phi), v = Math.sqrt(2 * g * h), d = 2 * Math.sqrt(h * z);
      // ---- réservoir sur son support, jet ----
      const k = 90, y0 = 300, xR = 52, wR = 60, xO = xR + wR;
      const Y = m => y0 - k * m, X = m => xO + k * m, zb = z - 0.05, haut = z + h0 + 0.12;
      el('line', { x1: 8, y1: y0, x2: N ? f.W - 8 : 356, y2: y0, class: 'sk-ink' });
      // support : plateau et deux pieds
      el('line', { x1: xR - 6, y1: Y(zb), x2: xO + 6, y2: Y(zb), class: 'sk-ink', 'stroke-width': 2.4 });
      el('line', { x1: xR + 4, y1: Y(zb), x2: xR + 4, y2: y0, class: 'sk-ink', 'stroke-width': 1.6 });
      el('line', { x1: xO - 4, y1: Y(zb), x2: xO - 4, y2: y0, class: 'sk-ink', 'stroke-width': 1.6 });
      // eau, puis parois (ouvert en haut), orifice sur la paroi de droite
      if(h > 1e-4) el('rect', { x: xR, y: Y(z + h), width: wR, height: Y(zb) - Y(z + h), class: 'fl-accent2', opacity: 0.3 });
      el('line', { x1: xR, y1: Y(z) + 0.05 * k, x2: xO, y2: Y(z) + 0.05 * k, class: 'sk-ink', 'stroke-width': 2 });
      el('line', { x1: xR, y1: Y(haut), x2: xR, y2: Y(zb), class: 'sk-ink', 'stroke-width': 2 });
      el('line', { x1: xO, y1: Y(haut), x2: xO, y2: Y(z) - 4, class: 'sk-ink', 'stroke-width': 2 });
      el('line', { x1: xO, y1: Y(z) + 4, x2: xO, y2: Y(zb), class: 'sk-ink', 'stroke-width': 2 });
      if(h > 1e-4) el('line', { x1: xR, y1: Y(z + h), x2: xO, y2: Y(z + h), class: 'sk-accent2', 'stroke-width': 1.6 });
      // niveau de départ (tirets) et cotes h, z
      el('line', { x1: xR - 18, y1: Y(z + h0), x2: xO, y2: Y(z + h0), class: 'sk-dash' });
      const cote = (x, ya, yb, lab, cls) => {
        el('line', { x1: x, y1: ya, x2: x, y2: yb, class: cls, 'stroke-width': 1.6 });
        el('line', { x1: x - 4, y1: ya, x2: x + 4, y2: ya, class: cls, 'stroke-width': 1.6 });
        el('line', { x1: x - 4, y1: yb, x2: x + 4, y2: yb, class: cls, 'stroke-width': 1.6 });
        texte(f.svg, x - 7, (ya + yb) / 2 + 5, lab, { class: 'lab-it ' + (cls === 'sk-green' ? 'lab-green' : 'lab-amber'), 'text-anchor': 'end' });
      };
      if(h * k > 8) cote(xR - 10, Y(z + h), Y(z), 'h', 'sk-green');
      cote(xR - 30, Y(z), y0, 'z', 'sk-amber');
      if(h * k > 8) el('line', { x1: xR - 14, y1: Y(z), x2: xR, y2: Y(z), class: 'sk-dash' });
      if(h > 1e-4){
        const tc = Math.sqrt(2 * z / g), q = [];
        for(let i = 0; i <= 80; i++){ const t = tc * i / 80; q.push([X(v * t), Y(z - g * t * t / 2)]); }
        el('polyline', { points: I.pts(q), class: 'sk-accent2', 'stroke-width': 3, fill: 'none' });
        const lv = Math.max(10, 11 * v);
        el('line', { x1: xO, y1: Y(z), x2: xO + lv, y2: Y(z), class: 'sk-accent', 'stroke-width': 2.2, 'marker-end': 'url(#sk-arrow-accent)' });
        texte(f.svg, xO + lv / 2, Y(z) - 9, 'v', { class: 'lab-b lab-accent', 'text-anchor': 'middle' });
        el('circle', { cx: X(d), cy: y0, r: 4.5, class: 'fl-ink' });
        // portée d, cotée sous le sol
        if(d * k > 14){
          el('line', { x1: xO, y1: y0 + 12, x2: X(d), y2: y0 + 12, class: 'sk-ink', 'stroke-width': 1.2 });
          el('line', { x1: xO, y1: y0 + 7, x2: xO, y2: y0 + 17, class: 'sk-ink', 'stroke-width': 1.2 });
          el('line', { x1: X(d), y1: y0 + 7, x2: X(d), y2: y0 + 17, class: 'sk-ink', 'stroke-width': 1.2 });
          texte(f.svg, (xO + X(d)) / 2, y0 + 30, 'd', { class: 'lab-it', 'text-anchor': 'middle' });
        }
      }
      // ---- textes ----
      const l1 = h > 1e-4 ? 'h = ' + nb(h, 2) + ' m ; v = √(2gh) = ' + nb(v, 2) + ' m/s' : 'réservoir vide : h = 0, plus de jet';
      const l2 = h > 1e-4 ? 'portée d = 2√(hz) = ' + nb(d, 2) + ' m' : '';
      const l3 = 't = ' + nb(tau, tv < 100 ? 1 : 0) + ' s ; durée de la vidange (S/s)√(2h₀/g) = ' + nb(tv, tv < 100 ? 1 : 0) + ' s';
      if(N){
        texte(f.svg, 12, 20, l1, { class: 'lab-b' });
        if(l2) texte(f.svg, 12, 38, l2, { class: 'lab-b' });
        texte(f.svg, 12, 56, l3);
      } else {
        texte(f.svg, 12, 20, l1 + (l2 ? ' ; ' + l2 : ''), { class: 'lab-b' });
        texte(f.svg, 12, 40, l3 + ' (temps accéléré)');
      }
      // ---- graphe h(t) ----
      const gx0 = N ? 62 : 412, gx1 = N ? 340 : 546, gy1 = N ? 356 : 92, gy0 = N ? 466 : 262;
      const GX = t => gx0 + (gx1 - gx0) * t / tv, GY = m => gy0 - (gy0 - gy1) * m / h0;
      el('line', { x1: gx0, y1: gy0, x2: gx1 + 6, y2: gy0, class: 'sk-axis' });
      el('line', { x1: gx0, y1: gy0, x2: gx0, y2: gy1 - 8, class: 'sk-axis' });
      el('line', { x1: gx0 - 4, y1: gy1, x2: gx0, y2: gy1, class: 'sk-axis' });
      el('line', { x1: gx1, y1: gy0, x2: gx1, y2: gy0 + 4, class: 'sk-axis' });
      el('line', { x1: GX(tv / 2), y1: gy0, x2: GX(tv / 2), y2: gy0 + 4, class: 'sk-axis' });
      texte(f.svg, gx0 + 6, gy1 - 10, 'h(t)', { class: 'lab-it' });
      texte(f.svg, gx0 - 6, gy1 + 5, 'h₀', { class: 'lab-it', 'text-anchor': 'end' });
      texte(f.svg, gx0 - 6, gy0 + 5, '0', { 'text-anchor': 'end' });
      texte(f.svg, GX(tv / 2), gy0 + 19, 'tᵥ/2', { class: 'lab-it', 'text-anchor': 'middle' });
      texte(f.svg, gx1, gy0 + 19, 'tᵥ', { class: 'lab-it', 'text-anchor': 'middle' });
      texte(f.svg, gx1 + 8, gy0 - 6, 't', { class: 'lab-it', 'text-anchor': 'end' });
      el('line', { x1: GX(0), y1: GY(h0), x2: GX(tv / 2), y2: GY(0), class: 'sk-dash' });
      const q = []; for(let i = 0; i <= 80; i++){ const t = tv * i / 80; q.push([GX(t), GY(h0 * (1 - t / tv) * (1 - t / tv))]); }
      el('polyline', { points: I.pts(q), class: 'sk-accent2', 'stroke-width': 2.4, fill: 'none' });
      el('line', { x1: GX(tau), y1: gy0, x2: GX(tau), y2: GY(h), class: 'sk-grid' });
      el('circle', { cx: GX(tau), cy: GY(h), r: 4.5, class: 'fl-accent' });
      texte(f.svg, N ? 12 : gx0 - 30, N ? gy0 + 40 : gy0 + 58, 'tirets : débit initial gardé');
      return {};
    }
  });
})();
