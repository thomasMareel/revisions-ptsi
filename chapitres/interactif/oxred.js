/* ===== Oxydoréduction, 1ʳᵉ année (oxred, préfixe oxr) =====
   Schémas interactifs du cours (§5 : pile Daniell, tension à vide selon les concentrations, formule de
   Nernst ; §10 : titrage potentiométrique de Fe²⁺ par MnO₄⁻). Le simulateur du chapitre (drawOxred) reste
   dans index.html. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb;
  const moins = t => String(t).replace(/-/g, '−');

  /* §5 — E(Cu²⁺/Cu) − E(Zn²⁺/Zn) = 1,10 + 0,03 log([Cu²⁺]/[Zn²⁺]) */
  I.figure('oxr-pile', {
    titre: 'Pile Daniell : tension à vide et sens de circulation des électrons',
    vue: [560, 320], vueEtroite: [360, 340],
    reglages: [
      { id: 'cu', lib: 'Concentration en ions Cu²⁺ (échelle log)', min: -4, max: 0, pas: 0.1, val: -1, fmt: v => I.sci(Math.pow(10, v), 2) + ' mol/L' },
      { id: 'zn', lib: 'Concentration en ions Zn²⁺ (échelle log)', min: -4, max: 0, pas: 0.1, val: -1, fmt: v => I.sci(Math.pow(10, v), 2) + ' mol/L' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Ecu = 0.34 + 0.03 * P.cu, Ezn = -0.76 + 0.03 * P.zn, U = Ecu - Ezn, W = f.W;
      const bw = N ? 120 : 150, bh = 110, by = 160, bx1 = N ? 20 : 60, bx2 = W - bw - (N ? 20 : 60);
      [[bx1, 'Zn²⁺', P.zn, 'fl-muted-soft'], [bx2, 'Cu²⁺', P.cu, 'fl-chap']].forEach(([x, l, lc, cl]) => { el('rect', { x, y: by, width: bw, height: bh, class: 'sk-ink', fill: 'none', 'stroke-width': 2 }); el('rect', { x: x + 2, y: by + 24, width: bw - 4, height: bh - 26, class: cl, opacity: (0.12 + 0.12 * (lc + 4)).toFixed(2) }); texte(f.svg, x + bw / 2, by + bh + 18, l + ' ' + I.sci(Math.pow(10, lc), 1) + ' mol/L', { class: 'lab-muted', 'text-anchor': 'middle' }); });
      const e1 = bx1 + bw / 2, e2 = bx2 + bw / 2;
      el('rect', { x: e1 - 6, y: by - 30, width: 12, height: 110, class: 'fl-ink', opacity: 0.55 }); el('rect', { x: e2 - 6, y: by - 30, width: 12, height: 110, class: 'fl-amber' });
      texte(f.svg, e1 - 12, by - 6, 'Zn', { class: 'lab-b', 'text-anchor': 'end' }); texte(f.svg, e2 + 12, by - 6, 'Cu', { class: 'lab-b' });
      // pont salin
      el('path', { d: `M ${bx1 + bw - 30} ${by + 60} L ${bx1 + bw - 30} ${by - 10} L ${bx2 + 30} ${by - 10} L ${bx2 + 30} ${by + 60}`, class: 'sk-muted', fill: 'none', 'stroke-width': 10, opacity: 0.4 });
      // circuit extérieur, voltmètre
      const yv = 70; el('polyline', { points: I.pts([[e1, by - 30], [e1, yv], [e2, yv], [e2, by - 30]]), class: 'sk-ink', fill: 'none', 'stroke-width': 1.6 });
      el('circle', { cx: (e1 + e2) / 2, cy: yv, r: 20, class: 'sk-ink fl-paper', 'stroke-width': 1.6 }); texte(f.svg, (e1 + e2) / 2, yv + 5, 'V', { class: 'lab-b', 'text-anchor': 'middle' });
      el('line', { x1: e1 + 30, y1: yv - 12, x2: e1 + 80, y2: yv - 12, class: 'sk-accent2', 'stroke-width': 2, 'marker-end': 'url(#sk-arrow-accent2)' }); texte(f.svg, e1 + 55, yv - 18, 'électrons', { class: 'lab-accent2', 'text-anchor': 'middle' });
      texte(f.svg, e1, by + bh + 36, 'anode ⊖ (oxydation)', { class: 'lab-muted', 'text-anchor': 'middle' }); texte(f.svg, e2, by + bh + 36, 'cathode ⊕ (réduction)', { class: 'lab-muted', 'text-anchor': 'middle' });
      texte(f.svg, 12, 22, (N ? 'tension à vide U = ' : 'tension à vide U = E(Cu²⁺/Cu) − E(Zn²⁺/Zn) = ') + nb(U, 3) + ' V', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'E(Cu) = ' + nb(Ecu, 3) + ' V ; E(Zn) = ' + moins(nb(Ezn, 3)) + ' V' + (N ? '' : ' ; U° = 1,10 V ; la pile s\'use : [Cu²⁺] baisse, [Zn²⁺] monte, U diminue'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §10 — 20,0 mL de Fe²⁺ à 0,100 mol/L par MnO₄⁻ à 0,0200 mol/L : E(V), Ve = 20,0 mL */
  I.figure('oxr-titrage', {
    titre: 'Titrage potentiométrique : le potentiel fixé par le couple titré, puis par le couple titrant',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'ph', lib: 'pH du milieu', min: 0, max: 2, pas: 0.1, val: 0, fmt: v => nb(v, 1) },
      { id: 'V', lib: 'Volume versé', min: 0.5, max: 39.5, pas: 0.5, val: 10, fmt: v => nb(v, 1) + ' mL' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Ve = 20, ph = P.ph;
      const E = V => V < Ve ? 0.77 + 0.06 * Math.log10(V / (Ve - V)) : V > Ve ? 1.51 - 0.096 * ph + 0.012 * Math.log10((V - Ve) / Ve) : (0.77 + 5 * 1.51 - 0.48 * ph) / 6;
      const x0 = N ? 40 : 50, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = V => x0 + (x1 - x0) * V / 40, Y = e => y0 - (y0 - y1) * (e - 0.5) / 1.1;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [10, 20, 30, 40].forEach(v => texte(f.svg, X(v), y0 + 16, v + ' mL', { class: 'lab-muted', 'text-anchor': 'middle' })); [0.8, 1.2, 1.6].forEach(e => texte(f.svg, x0 - 4, Y(e) + 4, nb(e, 1), { class: 'lab-muted', 'text-anchor': 'end' }));
      texte(f.svg, x0 + 6, y1 - 8, 'E (V par rapport à l\'ESH)', { class: 'lab-muted' });
      const q = []; for(let i = 1; i < 400; i++){ const V = 40 * i / 400; if(Math.abs(V - Ve) < 1e-9) continue; q.push([X(V), Y(Math.max(0.5, Math.min(1.6, E(V))))]); }
      el('polyline', { points: I.pts(q), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      el('circle', { cx: X(Ve), cy: Y(E(Ve)), r: 5, class: 'fl-ink' }); el('circle', { cx: X(10), cy: Y(0.77), r: 4, class: 'fl-green' });
      el('circle', { cx: X(P.V), cy: Y(Math.max(0.5, Math.min(1.6, E(P.V)))), r: 6, class: 'fl-accent' });
      texte(f.svg, 12, 22, (N ? 'à ' + nb(P.V, 1) + ' mL : E = ' + nb(E(P.V), 3) + ' V' : 'équivalence à 20,0 mL : E = ' + nb(E(Ve), 3) + ' V ; à ' + nb(P.V, 1) + ' mL : E = ' + nb(E(P.V), 3) + ' V'), { class: 'lab-b' });
      texte(f.svg, 12, 40, P.V < Ve ? (N ? 'E fixé par Fe³⁺/Fe²⁺' : 'avant l\'équivalence : E fixé par Fe³⁺/Fe²⁺ (0,77 V à la demi-équivalence)') : (N ? 'E fixé par MnO₄⁻/Mn²⁺' : 'après : E fixé par MnO₄⁻/Mn²⁺, qui dépend du pH'), { class: 'lab-muted' });
      return {};
    }
  });
})();
