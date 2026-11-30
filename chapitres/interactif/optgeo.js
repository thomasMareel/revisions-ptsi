/* ===== Optique géométrique, 1ʳᵉ année (optgeo, préfixe og) =====
   Schémas interactifs du cours (§3 : réflexion et réfraction à un dioptre plan, lois de Snell-Descartes ;
   §8 : fibre optique à saut d'indice, angle d'acceptance) et simulateur « Rayons lumineux » : dioptre plan
   (incidence, indices, réflexion totale), image d'un point sous l'eau et stigmatisme approché, miroir
   plan et champ de vision, fibre optique (rayons guidés, dispersion intermodale). Socle : commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAD = Math.PI / 180;
  const moins = t => String(t).replace(/-/g, '−');

  /* ================= Schémas du cours ================= */

  /* §3 — rayon incident, réfléchi, réfracté ; réflexion totale si n₁ sin i₁ > n₂ */
  I.figure('og-snell', {
    titre: 'Lois de Snell-Descartes : réflexion et réfraction à un dioptre plan',
    vue: [560, 320], vueEtroite: [360, 360],
    reglages: [
      { id: 'i1', lib: 'Angle d\'incidence i₁', min: 0, max: 89, pas: 1, val: 50, fmt: v => nb(v, 0) + '°' },
      { id: 'n1', lib: 'Indice n₁ (milieu d\'incidence, en haut)', min: 1, max: 2, pas: 0.01, val: 1, fmt: v => nb(v, 2) },
      { id: 'n2', lib: 'Indice n₂ (en bas)', min: 1, max: 2, pas: 0.01, val: 1.5, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, i1 = P.i1 * RAD, n1 = P.n1, n2 = P.n2, cx = f.W / 2, cy = (f.H + 50) / 2 + 6, L = Math.min(f.W / 2 - 20, (f.H - 70) / 2);
      el('rect', { x: 0, y: cy, width: f.W, height: f.H - cy, class: 'fl-accent2', opacity: 0.05 + 0.12 * (n2 - 1) });
      el('rect', { x: 0, y: 52, width: f.W, height: cy - 52, class: 'fl-accent2', opacity: 0.12 * (n1 - 1) });
      el('line', { x1: 0, y1: cy, x2: f.W, y2: cy, class: 'sk-ink' }); el('line', { x1: cx, y1: cy - L, x2: cx, y2: cy + L, class: 'sk-dash' });
      texte(f.svg, 10, cy - 8, 'n₁ = ' + nb(n1, 2), { class: 'lab-muted' }); texte(f.svg, 10, cy + 20, 'n₂ = ' + nb(n2, 2), { class: 'lab-muted' });
      const s2 = n1 * Math.sin(i1) / n2, total = s2 > 1;
      // incident (venant d'en haut à gauche), réfléchi, réfracté
      el('line', { x1: cx - L * Math.sin(i1), y1: cy - L * Math.cos(i1), x2: cx, y2: cy, class: 'sk-accent', 'stroke-width': 2.6, 'marker-end': 'url(#sk-arrow-accent)' });
      // intensité réfléchie (Fresnel, moyenne des deux polarisations : hors programme, pour l'épaisseur du trait)
      let R = 1; if(!total){ const ct = Math.cos(i1), c2 = Math.sqrt(1 - s2 * s2), rs = (n1 * ct - n2 * c2) / (n1 * ct + n2 * c2), rp = (n2 * ct - n1 * c2) / (n2 * ct + n1 * c2); R = (rs * rs + rp * rp) / 2; }
      el('line', { x1: cx, y1: cy, x2: cx + L * Math.sin(i1), y2: cy - L * Math.cos(i1), class: 'sk-accent', 'stroke-width': Math.max(0.8, 3 * R), opacity: 0.4 + 0.6 * R, 'marker-end': 'url(#sk-arrow-accent)' });
      if(!total){ const i2 = Math.asin(s2); el('line', { x1: cx, y1: cy, x2: cx + L * Math.sin(i2), y2: cy + L * Math.cos(i2), class: 'sk-chap', 'stroke-width': 2.6, 'marker-end': 'url(#sk-arrow-accent2)' });
        el('path', { d: `M ${cx} ${cy + 46} A 46 46 0 0 0 ${cx + 46 * Math.sin(i2)} ${cy + 46 * Math.cos(i2)}`, class: 'sk-chap', fill: 'none' }); texte(f.svg, cx + 14, cy + 70, 'i₂', { class: 'lab-it lab-chap' }); }
      el('path', { d: `M ${cx} ${cy - 50} A 50 50 0 0 0 ${cx - 50 * Math.sin(i1)} ${cy - 50 * Math.cos(i1)}`, class: 'sk-accent', fill: 'none' }); texte(f.svg, cx - 26, cy - 58, 'i₁', { class: 'lab-it lab-accent' });
      const il = n2 < n1 ? Math.asin(n2 / n1) / RAD : null;
      texte(f.svg, 12, 22, total ? 'Réflexion totale : n₁ sin i₁ > n₂, pas de rayon réfracté' : 'n₁ sin i₁ = n₂ sin i₂ : i₂ = ' + nb(Math.asin(s2) / RAD, 1) + '°', { class: 'lab-b' });
      texte(f.svg, 12, 40, (il !== null ? 'angle limite ' + nb(il, 1) + '° ; ' : (n2 > n1 ? 'le rayon se rapproche de la normale ; ' : '')) + 'réfléchi : ' + nb(100 * R, 0) + ' % de la puissance' + (N ? '' : ' (épaisseur du trait)'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §8 — fibre à saut d'indice : rayon entrant sous θ, guidé si sin θ ≤ √(n₁² − n₂²) (ouverture numérique) */
  I.figure('og-fibre', {
    titre: 'Fibre optique à saut d\'indice : seuls les rayons entrés dans le cône d\'acceptance sont guidés',
    vue: [600, 260], vueEtroite: [360, 300],
    reglages: [
      { id: 'th', lib: 'Angle d\'entrée θ (dans l\'air)', min: 0, max: 80, pas: 1, val: 28, fmt: v => nb(v, 0) + '°' },
      { id: 'n2', lib: 'Indice de la gaine n₂ (cœur : 1,50)', min: 1.3, max: 1.49, pas: 0.01, val: 1.4, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, n1 = 1.5, n2 = P.n2, th = P.th * RAD, x0 = 40, x1 = f.W - 10, cy = (f.H + 50) / 2 + 6, h = N ? 46 : 54;
      el('rect', { x: x0, y: cy - h - 22, width: x1 - x0, height: 2 * h + 44, class: 'fl-muted-soft' });
      el('rect', { x: x0, y: cy - h, width: x1 - x0, height: 2 * h, class: 'fl-accent2', opacity: 0.14 });
      el('line', { x1: x0, y1: cy - h, x2: x1, y2: cy - h, class: 'sk-ink' }); el('line', { x1: x0, y1: cy + h, x2: x1, y2: cy + h, class: 'sk-ink' });
      el('line', { x1: 0, y1: cy, x2: f.W, y2: cy, class: 'sk-dash' });
      const ON = Math.sqrt(n1 * n1 - n2 * n2), ta = Math.asin(Math.min(1, ON)), r = Math.asin(Math.sin(th) / n1), inc = Math.PI / 2 - r, il = Math.asin(n2 / n1), guide = inc >= il;
      // cône d'acceptance
      el('path', { d: `M ${x0} ${cy} L ${x0 - 36} ${cy - 36 * Math.tan(ta)} L ${x0 - 36} ${cy + 36 * Math.tan(ta)} Z`, class: 'fl-green', opacity: 0.18 });
      // rayon : entrée en (x0, cy) depuis l'air, puis zigzag dans le cœur
      el('line', { x1: x0 - 36, y1: cy + 36 * Math.tan(th), x2: x0, y2: cy, class: 'sk-accent', 'stroke-width': 2.2 });
      let x = x0, y = cy, dir = -1, n = 0; const tr = Math.tan(r), pts = [[x, y]];
      while(x < x1 && n < 60 && tr > 1e-6){ const yc = dir < 0 ? cy - h : cy + h, dx = Math.abs(yc - y) / tr; let xn = x + dx, yn = yc; if(xn > x1){ yn = y + dir * (x1 - x) * tr; xn = x1; }
        pts.push([xn, yn]); if(xn >= x1) break;
        if(!guide){ el('line', { x1: xn, y1: yn, x2: xn + 30 * Math.tan(Math.asin(Math.min(1, n1 * Math.sin(inc) / n2))), y2: yn + dir * 30, class: 'sk-accent', 'stroke-width': 1.6, opacity: 0.7 }); break; }
        x = xn; y = yn; dir = -dir; n++; }
      if(tr <= 1e-6) pts.push([x1, cy]);
      el('polyline', { points: I.pts(pts), class: 'sk-accent', 'stroke-width': 2.2, fill: 'none' });
      texte(f.svg, x0 + 6, cy - h - 6, 'gaine n₂', { class: 'lab-muted' }); texte(f.svg, x0 + 6, cy + h - 6, 'cœur n₁ = 1,50', { class: 'lab-muted' });
      texte(f.svg, 12, 22, N ? (guide ? 'Rayon guidé (réflexions totales)' : 'Rayon perdu dans la gaine') : guide ? 'Rayon guidé : réflexions totales sur la gaine (incidence ' + nb(inc / RAD, 1) + '° > ' + nb(il / RAD, 1) + '°)' : 'Rayon perdu : il passe dans la gaine (incidence ' + nb(inc / RAD, 1) + '° < angle limite)', { class: 'lab-b' });
      texte(f.svg, 12, 40, (N ? 'ouverture ' : 'ouverture numérique √(n₁² − n₂²) = ') + nb(ON, 3) + (N ? ', acceptance ' : ', demi-angle d\'acceptance ') + nb(ta / RAD, 1) + '°', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('og-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'dioptre';
    const P = {};
    const CTRL = { dioptre: ['inc', 'n1', 'n2'], profondeur: ['h', 'n2', 'ouv'], miroir: ['xo', 'yo'], fibre: ['n2', 'L'] };
    const TOUS = ['inc', 'n1', 'n2', 'h', 'ouv', 'xo', 'yo', 'L'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
      $('inc-val').textContent = nb(P.inc, 0) + '°'; $('n1-val').textContent = nb(P.n1, 2); $('n2-val').textContent = nb(P.n2, 2); $('h-val').textContent = nb(P.h, 2) + ' m'; $('ouv-val').textContent = nb(P.ouv, 0) + '°';
      $('xo-val').textContent = nb(P.xo, 1) + ' m'; $('yo-val').textContent = nb(P.yo, 1) + ' m'; $('L-val').textContent = nb(P.L, 1) + ' km';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, C, s, x, y, c, al, bl) => { ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = c || C.ink; ctx.textAlign = al || 'left'; ctx.textBaseline = bl || 'middle'; ctx.fillText(s, x, y); };
    const seg = (ctx, x1, y1, x2, y2, c, w, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = w || 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.setLineDash([]); };

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T;

      if(mode === 'dioptre'){
        // faisceau de rayons parallèles et courbe i₂(i₁) ; réflexion totale au-delà de l'angle limite
        const n1 = P.n1, n2 = P.n2, i1 = P.inc * RAD, cx = W < 640 ? W / 2 : W * 0.3, cy = H * 0.5, L = Math.min(cx - 20, H * 0.42);
        ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.05 + 0.12 * (n2 - 1); ctx.fillRect(0, cy, W < 640 ? W : W * 0.6, H - cy); ctx.globalAlpha = 0.12 * (n1 - 1); ctx.fillRect(0, 0, W < 640 ? W : W * 0.6, cy); ctx.globalAlpha = 1;
        seg(ctx, 0, cy, W < 640 ? W : W * 0.6, cy, C.ink, 1.6); seg(ctx, cx, cy - L, cx, cy + L, C.muted, 1, true);
        const s2 = n1 * Math.sin(i1) / n2, total = s2 > 1;
        for(let k = -2; k <= 2; k++){ const ox = cx + k * 14 / Math.cos(i1); seg(ctx, ox - L * Math.sin(i1), cy - L * Math.cos(i1), ox, cy, C.accent, 1.6);
          seg(ctx, ox, cy, ox + L * Math.sin(i1), cy - L * Math.cos(i1), C.accent, total ? 1.6 : 0.8);
          if(!total){ const i2 = Math.asin(s2); seg(ctx, ox, cy, ox + L * Math.sin(i2), cy + L * Math.cos(i2), T.chap, 1.8); } }
        txt(ctx, C, 'n₁ = ' + nb(n1, 2), 10, cy - 14, C.muted); txt(ctx, C, 'n₂ = ' + nb(n2, 2), 10, cy + 16, C.muted);
        if(W >= 640){
          const g = { x: W * 0.64, y: 40, l: W * 0.34 - 16, h: H - 90 };
          const G = I.graphe(T, g, { xmin: 0, xmax: 90, ymin: 0, ymax: 90, nx: 3, ny: 3, fmtX: v => nb(v, 0) + '°', fmtY: v => nb(v, 0) + '°', titreY: 'angle de réfraction', titreX: 'i₁' });
          ctx.strokeStyle = T.chap; ctx.lineWidth = 2.4; ctx.beginPath(); let on = false; for(let k = 0; k <= 300; k++){ const a = 90 * k / 300, s = n1 * Math.sin(a * RAD) / n2; if(s > 1){ on = false; continue; } const b = Math.asin(s) / RAD; on ? ctx.lineTo(G.X(a), G.Y(b)) : ctx.moveTo(G.X(a), G.Y(b)); on = true; } ctx.stroke();
          if(!total){ ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(P.inc), G.Y(Math.asin(s2) / RAD), 5, 0, TAU); ctx.fill(); }
          if(n2 < n1){ const il = Math.asin(n2 / n1) / RAD; seg(ctx, G.X(il), g.y, G.X(il), g.y + g.h, C.accent, 1, true); txt(ctx, C, 'angle limite', G.X(il) + 4, g.y + 12, C.accent); }
        }
        const il = n2 < n1 ? Math.asin(n2 / n1) / RAD : null;
        badge(total ? 'Réflexion totale : toute la lumière est réfléchie' : n2 > n1 ? 'Vers un milieu plus réfringent : le rayon se rapproche de la normale' : n2 < n1 ? 'Vers un milieu moins réfringent : le rayon s\'écarte de la normale' : 'Mêmes indices : pas de déviation', total ? 'critique' : '');
        info([['Incidence i₁', nb(P.inc, 0) + '°'], ['Réfraction i₂', total ? 'aucune (réflexion totale)' : nb(Math.asin(s2) / RAD, 2) + '°'], ['Angle limite', il !== null ? nb(il, 2) + '°' : 'aucun (n₂ ≥ n₁)'], ['Angle maximal de réfraction (i₁ = 90°)', n2 >= n1 ? nb(Math.asin(n1 / n2) / RAD, 2) + '°' : '—'], ['Déviation du rayon réfracté', total ? '—' : nb(Math.abs(P.inc - Math.asin(s2) / RAD), 2) + '°']]);
        dessiner.etat = { mode, total };
      }

      if(mode === 'profondeur'){
        // point A au fond (profondeur h) d'un liquide d'indice n, vu d'en haut : rayons d'inclinaisons croissantes, images A' et caustique
        const n = P.n2, h = P.h, amax = P.ouv * RAD, sc = Math.min((W - 40) / 3.2, (H - 80) / (1.3 * h)), sy = 60 + 0.25 * h * sc, ax = W / 2, ay = sy + h * sc;
        ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.12; ctx.fillRect(0, sy, W, H - sy); ctx.globalAlpha = 1; seg(ctx, 0, sy, W, sy, C.ink, 1.6);
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(ax, ay, 5, 0, TAU); ctx.fill(); txt(ctx, C, 'A', ax + 8, ay);
        const angles = []; for(let k = 1; k <= 6; k++) angles.push(amax * k / 6);
        let ymin = Infinity, ymax = -Infinity;
        angles.forEach(a => { const s = n * Math.sin(a); if(s >= 1) { const xs = ax + h * Math.tan(a) * sc; seg(ctx, ax, ay, xs, sy, C.accent, 1.2, true); return; }
          const xs = h * Math.tan(a), b = Math.asin(s), hp = xs / Math.tan(b);  // image : intersection du prolongement avec la verticale de A
          ymin = Math.min(ymin, hp); ymax = Math.max(ymax, hp);
          [1, -1].forEach(sg => { const X = ax + sg * xs * sc; seg(ctx, ax, ay, X, sy, T.chap, 1.6); seg(ctx, X, sy, X + sg * 80 * Math.sin(b), sy - 80 * Math.cos(b), T.chap, 1.6); seg(ctx, X, sy, ax, sy + hp * sc, C.muted, 1, true); }); });
        if(isFinite(ymin)){ ctx.strokeStyle = C.green; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ax, sy + ymin * sc); ctx.lineTo(ax, sy + ymax * sc); ctx.stroke(); txt(ctx, C, 'images A\'', ax - 10, sy + ymin * sc, C.green, 'right'); }
        const hg = h / n;
        seg(ctx, ax - 40, sy + hg * sc, ax + 40, sy + hg * sc, C.accent, 1.4, true); txt(ctx, C, 'h/n (conditions de Gauss)', ax + 46, sy + hg * sc, C.accent);
        const il = Math.asin(1 / n) / RAD;
        badge(P.ouv <= 15 ? 'Rayons peu inclinés : les images se superposent, stigmatisme approché' : 'Rayons inclinés : les images s\'étalent, pas de stigmatisme rigoureux', P.ouv <= 15 ? '' : 'critique');
        info([['Profondeur réelle h', nb(h, 2) + ' m'], ['Profondeur apparente (conditions de Gauss) h/n', nb(hg, 3) + ' m'], ['Étalement des images', isFinite(ymin) ? nb(100 * (ymax - ymin), 1) + ' cm' : '—'], ['Angle limite (sortie impossible au-delà)', nb(il, 1) + '°'], ['Indice du liquide', nb(n, 2)]]);
        dessiner.etat = { mode, etal: ymax - ymin };
      }

      if(mode === 'miroir'){
        // miroir plan vertical de hauteur 1 m (en x = 0, de y = 0 à 1) ; objet en (xo, yo) ; œil en (2, 1,6)
        const xo = P.xo, yo = P.yo, ex = 2.2, ey = 1.6, sc = Math.min((W - 60) / 6, (H - 80) / 3), ox = W / 2, oy = H - 40, X = x => ox + sc * x, Y = y => oy - sc * y, ym0 = 0.3, ym1 = 1.5;
        seg(ctx, X(0), Y(ym0), X(0), Y(ym1), C.ink, 4); seg(ctx, X(0), Y(-0.1), X(0), Y(2.8), C.grid, 1, true); seg(ctx, X(-3), oy, X(3), oy, C.grid, 1);
        // objet (réel, à droite du miroir) et image virtuelle symétrique
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(X(xo), Y(yo), 6, 0, TAU); ctx.fill(); txt(ctx, C, 'objet', X(xo) + 8, Y(yo) - 10, C.accent);
        ctx.strokeStyle = C.accent; ctx.lineWidth = 1.6; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(X(-xo), Y(yo), 6, 0, TAU); ctx.stroke(); ctx.setLineDash([]); txt(ctx, C, 'image (virtuelle)', X(-xo) - 8, Y(yo) - 10, C.accent, 'right');
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(X(ex), Y(ey), 6, 0, TAU); ctx.fill(); txt(ctx, C, 'œil', X(ex) + 8, Y(ey));
        // rayon qui atteint l'œil : droite image → œil, coupe le miroir en (0, yi)
        const yi = yo + (ey - yo) * (xo) / (xo + ex), vu = yi >= ym0 && yi <= ym1;
        seg(ctx, X(-xo), Y(yo), X(0), Y(yi), C.accent, 1.2, true);
        if(vu){ seg(ctx, X(xo), Y(yo), X(0), Y(yi), C.accent, 2); seg(ctx, X(0), Y(yi), X(ex), Y(ey), C.accent, 2); }
        // champ de vision : zone de l'espace réel visible dans le miroir (rayons de l'œil par les bords)
        ctx.fillStyle = C.green; ctx.globalAlpha = 0.1; ctx.beginPath(); ctx.moveTo(X(0), Y(ym0)); ctx.lineTo(X(3), Y(ym0 + (ym0 - ey) * 3 / ex)); ctx.lineTo(X(3), Y(ym1 + (ym1 - ey) * 3 / ex)); ctx.lineTo(X(0), Y(ym1)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        badge(vu ? 'L\'œil voit l\'image : le rayon réfléchi semble venir du symétrique de l\'objet' : 'Objet hors du champ de vision : le rayon utile tomberait à côté du miroir', vu ? '' : 'critique');
        info([['Distance objet-miroir', nb(xo, 2) + ' m'], ['Distance image-miroir (symétrique)', nb(xo, 2) + ' m'], ['Point de réflexion sur le miroir', nb(yi, 2) + ' m de hauteur'], ['Grandissement', '1 (image droite, de même taille)'], ['Zone verte', 'champ de vision du miroir pour cet œil']]);
        dessiner.etat = { mode, vu };
      }

      if(mode === 'fibre'){
        // n₁ = 1,50 ; rayon axial et rayon le plus incliné guidé : Δt = L n₁ (n₁ − n₂)/(n₂ c)
        const n1 = 1.5, n2 = Math.min(P.n2, 1.49), L = P.L * 1000, c = 3e8, ON = Math.sqrt(n1 * n1 - n2 * n2), ta = Math.asin(Math.min(1, ON)), dt = L * n1 * (n1 - n2) / (n2 * c);
        const x0 = 50, x1 = W - 20, cy = H * 0.42, h = Math.min(70, H * 0.16);
        ctx.fillStyle = C.grid; ctx.fillRect(x0, cy - h - 18, x1 - x0, 2 * h + 36); ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.14; ctx.fillRect(x0, cy - h, x1 - x0, 2 * h); ctx.globalAlpha = 1;
        seg(ctx, x0, cy - h, x1, cy - h, C.ink, 1.2); seg(ctx, x0, cy + h, x1, cy + h, C.ink, 1.2); seg(ctx, x0, cy, x1, cy, C.accent2, 2);
        const r = Math.asin(Math.sin(ta) / n1) * 0.999, tr = Math.tan(r); let x = x0, y = cy, dir = -1; ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y);
        while(x < x1){ const yc = dir < 0 ? cy - h : cy + h, dx = Math.abs(yc - y) / tr; let xn = x + dx, yn = yc; if(xn > x1){ yn = y + dir * (x1 - x) * tr; xn = x1; } ctx.lineTo(xn, yn); x = xn; y = yn; dir = -dir; } ctx.stroke();
        ctx.fillStyle = C.green; ctx.globalAlpha = 0.2; ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x0 - 40, cy - 40 * Math.tan(ta)); ctx.lineTo(x0 - 40, cy + 40 * Math.tan(ta)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        // impulsions : entrée fine, sortie élargie de Δt
        const gy = H * 0.72, gw = (W - 120) / 2, base = gy + 50;
        txt(ctx, C, 'impulsion émise', 60, gy - 10, C.muted); txt(ctx, C, 'impulsion reçue (étalée de Δt)', 60 + gw + 40, gy - 10, C.muted);
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2; ctx.beginPath(); for(let i = 0; i <= 100; i++){ const u = i / 100 - 0.5, v = Math.exp(-u * u / 0.002); i ? ctx.lineTo(60 + gw * (u + 0.5), base - 45 * v) : ctx.moveTo(60 + gw * (u + 0.5), base - 45 * v); } ctx.stroke();
        const s = Math.min(0.45, 0.045 + dt * 2e7); ctx.beginPath(); for(let i = 0; i <= 100; i++){ const u = i / 100 - 0.5, v = Math.abs(u) < s / 2 ? 0.045 / s : Math.exp(-((Math.abs(u) - s / 2) ** 2) / 0.002) * 0.045 / s; i ? ctx.lineTo(100 + gw + gw * (u + 0.5), base - 45 * Math.min(1, v)) : ctx.moveTo(100 + gw + gw * (u + 0.5), base - 45 * Math.min(1, v)); } ctx.stroke();
        badge('Dispersion intermodale : les rayons inclinés parcourent un chemin plus long, l\'impulsion s\'étale');
        info([['Ouverture numérique √(n₁² − n₂²)', nb(ON, 3)], ['Demi-angle d\'acceptance', nb(ta / RAD, 1) + '°'], ['Écart de durée Δt sur ' + nb(P.L, 1) + ' km', nb(dt * 1e9, 1) + ' ns'], ['Débit maximal (ordre de grandeur 1/(2Δt))', nb(1 / (2 * dt) / 1e6, 2) + ' Mbit/s'], ['Durée de parcours (rayon axial)', nb(L * n1 / c * 1e6, 2) + ' µs']]);
        dessiner.etat = { mode, dt };
      }
    }
    window.drawOg = dessiner;

    document.querySelectorAll('#og-simu [data-og-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.ogMode;
      // indice de départ propre au cas : verre, eau, gaine d'une fibre
      const n2 = { dioptre: 1.5, profondeur: 1.33, fibre: 1.4 }[mode]; if(n2 && $('n2')) $('n2').value = n2;
      document.querySelectorAll('#og-simu [data-og-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#og-simu .sim-controls input').forEach(inp => inp.addEventListener('input', dessiner));
    lire();
  })();
})();
