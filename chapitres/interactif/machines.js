/* ===== Machines thermiques, 1ʳᵉ année (machines, préfixe mth) =====
   Schémas interactifs du cours (§5 : diagramme de Raveau, domaines des moteurs et des récepteurs,
   inégalité de Clausius ; §7 : cycle de Carnot d'un gaz parfait dans les diagrammes de Clapeyron et
   entropique). Le simulateur du chapitre (drawCycle) reste dans index.html. Socle : commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, R = 8.314;
  const moins = t => String(t).replace(/-/g, '−');

  /* §5 — un cycle ditherme = un point (QF, QC) ; Clausius QC/TC + QF/TF ≤ 0 ; W = −(QC + QF) */
  I.figure('mth-raveau', {
    titre: 'Diagramme de Raveau : quels cycles dithermes sont possibles, et à quoi servent-ils ?',
    vue: [560, 340], vueEtroite: [360, 380],
    reglages: [
      { id: 'qf', lib: 'Transfert thermique reçu de la source froide QF', min: -10, max: 10, pas: 0.1, val: -6, fmt: v => moins(nb(v, 1)) + ' kJ' },
      { id: 'qc', lib: 'Transfert thermique reçu de la source chaude QC', min: -10, max: 10, pas: 0.1, val: 10, fmt: v => moins(nb(v, 1)) + ' kJ' },
      { id: 'r', lib: 'Rapport des températures TC/TF', min: 1.1, max: 4, pas: 0.05, val: 2, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, r = P.r, qf = P.qf, qc = P.qc, cx = f.W / 2, cy = (f.H + 56) / 2, s = Math.min(f.W - 40, f.H - 90) / 22;
      const X = q => cx + s * q, Y = q => cy - s * q, L = 11;
      // demi-plan interdit : QC + r QF > 0 (en multipliant Clausius par TC)
      // demi-plan interdit QC + r QF > 0 : carré [−L, L]² découpé par ce demi-plan (Sutherland-Hodgman)
      const h = ([a, b]) => b + r * a, carre = [[-L, -L], [L, -L], [L, L], [-L, L]], zone = [];
      carre.forEach((p, i) => { const q = carre[(i + 1) % 4], hp = h(p), hq = h(q); if(hp > 0) zone.push(p); if(hp * hq < 0){ const t = hp / (hp - hq); zone.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); } });
      el('polygon', { points: I.pts(zone.map(([a, b]) => [X(a), Y(b)])), class: 'fl-muted-soft' });
      // moteurs : QC > 0, QF < 0, W < 0 ; récepteurs utiles : QF > 0, QC < 0
      el('line', { x1: X(-L), y1: cy, x2: X(L), y2: cy, class: 'sk-axis' }); el('line', { x1: cx, y1: Y(-L), x2: cx, y2: Y(L), class: 'sk-axis' });
      el('line', { x1: X(-L / r), y1: Y(L), x2: X(L / r), y2: Y(-L), class: 'sk-ink', 'stroke-width': 1.6 });      // QC = −r QF, coupée au cadre (r > 1)
      el('line', { x1: X(-L), y1: Y(L), x2: X(L), y2: Y(-L), class: 'sk-dash' });
      texte(f.svg, X(L), cy + 16, 'QF', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, cx + 6, Y(L) + 4, 'QC', { class: 'lab-it' });
      if(!N){ texte(f.svg, X(-8), Y(9), 'moteurs', { class: 'lab-accent' }); texte(f.svg, X(5), Y(-9), 'réfrigérateurs, pompes à chaleur', { class: 'lab-accent2' }); texte(f.svg, X(6), Y(6), 'interdit (Clausius)', { class: 'lab-muted' }); }
      const permis = qc + r * qf <= 1e-9, W = -(qc + qf);
      el('circle', { cx: X(qf), cy: Y(qc), r: 7, class: permis ? 'fl-green' : 'fl-accent' });
      let nature = !permis ? 'cycle impossible : il violerait le deuxième principe' : (qc > 0 && qf < 0 && W < 0) ? 'moteur : rendement −W/QC = ' + nb(-W / qc, 3) + ' (Carnot : ' + nb(1 - 1 / r, 3) + ')' : (qf > 0 && qc < 0) ? 'récepteur : efficacité frigorifique QF/W = ' + nb(qf / W, 2) + ' (Carnot : ' + nb(1 / (r - 1), 2) + '), pompe à chaleur −QC/W = ' + nb(-qc / W, 2) : 'cycle possible mais sans intérêt pratique';
      texte(f.svg, 12, 22, N ? (permis ? (W < 0 ? 'moteur' : 'récepteur') : 'impossible') + ' : W = ' + moins(nb(W, 1)) + ' kJ' : nature, { class: 'lab-b' });
      texte(f.svg, 12, 40, 'W = −(QC + QF) = ' + moins(nb(W, 1)) + ' kJ ; QC/TC + QF/TF = ' + moins(nb((qc / r + qf), 2)) + ' kJ/TF', { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — cycle de Carnot de 0,1 mol d'air entre TC et TF, rapport de détente isotherme réglable : (P, V) et (T, S) */
  I.figure('mth-carnot', {
    titre: 'Cycle de Carnot d\'un gaz parfait dans les diagrammes de Clapeyron et entropique',
    vue: [600, 300], vueEtroite: [360, 480],
    reglages: [
      { id: 'tc', lib: 'Température de la source chaude TC', min: 350, max: 900, pas: 10, val: 600, fmt: v => nb(v, 0) + ' K' },
      { id: 'k', lib: 'Rapport de la détente isotherme V₂/V₁', min: 1.2, max: 4, pas: 0.05, val: 2, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, n = 0.1, g = 1.4, TC = P.tc, TF = 300, k = P.k, V1 = 1e-3, P1 = n * R * TC / V1;
      const V2 = k * V1, V3 = V2 * Math.pow(TC / TF, 1 / (g - 1)), V4 = V1 * Math.pow(TC / TF, 1 / (g - 1));
      const Pv = (V, seg) => seg === 0 ? n * R * TC / V : seg === 1 ? n * R * TC / V2 * Math.pow(V2 / V, g) : seg === 2 ? n * R * TF / V : n * R * TF / V4 * Math.pow(V4 / V, g);
      const dS = n * R * Math.log(k), W = -n * R * (TC - TF) * Math.log(k);
      // Clapeyron (échelles log pour voir le cycle entier)
      const g1 = N ? { x0: 46, x1: f.W - 14, y0: 250, y1: 80 } : { x0: 50, x1: 290, y0: f.H - 30, y1: 70 };
      const lva = Math.log10(V1 * 0.8), lvb = Math.log10(V3 * 1.25), lpa = Math.log10(Pv(V3, 2) * 0.7), lpb = Math.log10(P1 * 1.3);
      const X1 = V => g1.x0 + (g1.x1 - g1.x0) * (Math.log10(V) - lva) / (lvb - lva), Y1 = p => g1.y0 - (g1.y0 - g1.y1) * (Math.log10(p) - lpa) / (lpb - lpa);
      el('line', { x1: g1.x0, y1: g1.y0, x2: g1.x1, y2: g1.y0, class: 'sk-axis' }); el('line', { x1: g1.x0, y1: g1.y0, x2: g1.x0, y2: g1.y1 - 6, class: 'sk-axis' });
      texte(f.svg, g1.x1, g1.y0 + 16, 'V (log)', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, g1.x0 + 6, g1.y1 - 8, 'P (log)', { class: 'lab-muted' });
      const bornes = [[V1, V2], [V2, V3], [V3, V4], [V4, V1]], cls = ['sk-accent', 'sk-muted', 'sk-chap', 'sk-muted'];
      bornes.forEach(([a, b], s) => { const q = []; for(let i = 0; i <= 80; i++){ const V = a * Math.pow(b / a, i / 80); q.push([X1(V), Y1(Pv(V, s))]); } el('polyline', { points: I.pts(q), class: cls[s], 'stroke-width': 2.4, fill: 'none' }); });
      [[V1, 0, '1'], [V2, 0, '2'], [V3, 2, '3'], [V4, 2, '4']].forEach(([V, s, l]) => { el('circle', { cx: X1(V), cy: Y1(Pv(V, s)), r: 3.5, class: 'fl-ink' }); texte(f.svg, X1(V) + 5, Y1(Pv(V, s)) - 6, l, { class: 'lab-muted' }); });
      // diagramme entropique : rectangle
      const g2 = N ? { x0: 46, x1: f.W - 14, y0: f.H - 30, y1: 300 } : { x0: 350, x1: f.W - 14, y0: f.H - 30, y1: 70 };
      const X2 = S => g2.x0 + (g2.x1 - g2.x0) * (S + 0.1) / (n * R * Math.log(4) + 0.3), Y2 = T => g2.y0 - (g2.y0 - g2.y1) * (T - 200) / 750;
      el('line', { x1: g2.x0, y1: g2.y0, x2: g2.x1, y2: g2.y0, class: 'sk-axis' }); el('line', { x1: g2.x0, y1: g2.y0, x2: g2.x0, y2: g2.y1 - 6, class: 'sk-axis' });
      texte(f.svg, g2.x1, g2.y0 + 16, 'S − S₁ (J/K)', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, g2.x0 + 6, g2.y1 - 8, 'T (K)', { class: 'lab-muted' });
      el('rect', { x: X2(0), y: Y2(TC), width: X2(dS) - X2(0), height: Y2(TF) - Y2(TC), class: 'fl-accent', opacity: 0.15 });
      el('polyline', { points: I.pts([[X2(0), Y2(TC)], [X2(dS), Y2(TC)]]), class: 'sk-accent', 'stroke-width': 2.4 }); el('polyline', { points: I.pts([[X2(dS), Y2(TC)], [X2(dS), Y2(TF)]]), class: 'sk-muted', 'stroke-width': 2.4 });
      el('polyline', { points: I.pts([[X2(dS), Y2(TF)], [X2(0), Y2(TF)]]), class: 'sk-chap', 'stroke-width': 2.4 }); el('polyline', { points: I.pts([[X2(0), Y2(TF)], [X2(0), Y2(TC)]]), class: 'sk-muted', 'stroke-width': 2.4 });
      [300, 600, 900].forEach(T => texte(f.svg, g2.x0 - 4, Y2(T) + 4, String(T), { class: 'lab-muted', 'text-anchor': 'end' }));
      texte(f.svg, 12, 22, 'rendement 1 − TF/TC = ' + nb(1 - TF / TC, 3) + ' ; |W| = ' + nb(-W, 0) + ' J (aire du rectangle)', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'QC = TC ΔS = ' + nb(TC * dS, 0) + ' J ; QF = −TF ΔS = ' + moins(nb(-TF * dS, 0)) + ' J (TF = 300 K)', { class: 'lab-muted' });
      return {};
    }
  });
})();
