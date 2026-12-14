/* ===== Oxydoréduction, 1ʳᵉ année (oxred, préfixe oxr) =====
   Schémas interactifs du cours (§5 : pile Daniell, tension à vide selon les concentrations, formule de
   Nernst ; §10 : titrage potentiométrique de Fe²⁺ par MnO₄⁻). Simulateur « Oxydoréduction » (drawOxred) : règle du γ et constante d'équilibre,
   formule de Nernst, pile qui débite, état final d'une transformation (dismutation comprise). Remplace l'ancien
   simulateur d'index.html (échelle des potentiels). Socle : chapitres/interactif/commun.js. */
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
      const yv = 82; el('polyline', { points: I.pts([[e1, by - 30], [e1, yv], [e2, yv], [e2, by - 30]]), class: 'sk-ink', fill: 'none', 'stroke-width': 1.6 });
      el('circle', { cx: (e1 + e2) / 2, cy: yv, r: 20, class: 'sk-ink fl-paper', 'stroke-width': 1.6 }); texte(f.svg, (e1 + e2) / 2, yv + 5, 'V', { class: 'lab-b', 'text-anchor': 'middle' });
      el('line', { x1: e1 + 30, y1: yv - 12, x2: e1 + 80, y2: yv - 12, class: 'sk-accent2', 'stroke-width': 2, 'marker-end': 'url(#sk-arrow-accent2)' }); texte(f.svg, e1 + 55, yv - 18, 'électrons', { class: 'lab-accent2', 'text-anchor': 'middle' });
      texte(f.svg, e1, by + bh + 36, 'anode ⊖ (oxydation)', { class: 'lab-muted', 'text-anchor': 'middle' }); texte(f.svg, e2, by + bh + 36, 'cathode ⊕ (réduction)', { class: 'lab-muted', 'text-anchor': 'middle' });
      texte(f.svg, 12, 22, (N ? 'tension à vide e = ' : 'tension à vide e = E(Cu²⁺/Cu) − E(Zn²⁺/Zn) = ') + nb(U, 3) + ' V', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'E(Cu) = ' + nb(Ecu, 3) + ' V ; E(Zn) = ' + moins(nb(Ezn, 3)) + ' V' + (N ? '' : ' ; e° = 1,10 V ; la pile s\'use : [Cu²⁺] baisse, [Zn²⁺] monte, e diminue'), { class: 'lab-muted' });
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
      [10, 20, 30, 40].forEach(v => texte(f.svg, X(v), y0 + 16, v + ' mL', { class: 'lab-muted', 'text-anchor': v === 40 ? 'end' : 'middle' })); [0.8, 1.2, 1.6].forEach(e => texte(f.svg, x0 - 4, Y(e) + 4, nb(e, 1), { class: 'lab-muted', 'text-anchor': 'end' }));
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
  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('oxr-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'echelle';
    const P = {};
    const CTRL = { echelle: ['c1', 'c2'], nernst: ['cn', 'lox', 'lred', 'pH'], pile: ['pile', 'ca', 'cb', 'V', 'q'], final: ['rx', 'n1', 'n2'] };
    const TOUS = ['c1', 'c2', 'cn', 'lox', 'lred', 'pH', 'pile', 'ca', 'cb', 'V', 'q', 'rx', 'n1', 'n2'];
    const F = 96485, K06 = 0.06;
    // couples de l'échelle (règle du γ) : demi-équation ox + n e⁻ = red (H⁺ et H₂O écrits)
    const COUPLES = [
      { nom: 'F₂/F⁻', e: 2.87, n: 2, ox: { 'F₂': 1 }, red: { 'F⁻': 2 } },
      { nom: 'MnO₄⁻/Mn²⁺', e: 1.51, n: 5, ox: { 'MnO₄⁻': 1, 'H⁺': 8 }, red: { 'Mn²⁺': 1, 'H₂O': 4 } },
      { nom: 'Cl₂/Cl⁻', e: 1.36, n: 2, ox: { 'Cl₂': 1 }, red: { 'Cl⁻': 2 } },
      { nom: 'O₂/H₂O', e: 1.23, n: 4, ox: { 'O₂': 1, 'H⁺': 4 }, red: { 'H₂O': 2 } },
      { nom: 'Fe³⁺/Fe²⁺', e: 0.77, n: 1, ox: { 'Fe³⁺': 1 }, red: { 'Fe²⁺': 1 } },
      { nom: 'Cu²⁺/Cu', e: 0.34, n: 2, ox: { 'Cu²⁺': 1 }, red: { 'Cu': 1 } },
      { nom: 'H⁺/H₂', e: 0, n: 2, ox: { 'H⁺': 2 }, red: { 'H₂': 1 } },
      { nom: 'Fe²⁺/Fe', e: -0.44, n: 2, ox: { 'Fe²⁺': 1 }, red: { 'Fe': 1 } },
      { nom: 'Zn²⁺/Zn', e: -0.76, n: 2, ox: { 'Zn²⁺': 1 }, red: { 'Zn': 1 } },
      { nom: 'Al³⁺/Al', e: -1.66, n: 3, ox: { 'Al³⁺': 1 }, red: { 'Al': 1 } },
      { nom: 'Na⁺/Na', e: -2.71, n: 1, ox: { 'Na⁺': 1 }, red: { 'Na': 1 } }
    ];
    const pgcd = (a, b) => b ? pgcd(b, a % b) : a;
    const ox1 = o => Object.keys(o)[0];
    // équation de réaction : m₁ (ox du haut) + m₂ (red du bas) → m₁ (red du haut) + m₂ (ox du bas), espèces communes simplifiées
    function equation(h, b){
      const N = h.n * b.n / pgcd(h.n, b.n), m1 = N / h.n, m2 = N / b.n, g = {}, d = {};
      const ajoute = (cote, o, m) => Object.keys(o).forEach(k => { cote[k] = (cote[k] || 0) + m * o[k]; });
      ajoute(g, h.ox, m1); ajoute(g, b.red, m2); ajoute(d, h.red, m1); ajoute(d, b.ox, m2);
      Object.keys(g).forEach(k => { if(d[k]){ const c = Math.min(g[k], d[k]); g[k] -= c; d[k] -= c; } });
      const ecrire = o => Object.keys(o).filter(k => o[k] > 0).map(k => (o[k] === 1 ? '' : o[k] + ' ') + k).join(' + ');
      return { txt: ecrire(g) + ' → ' + ecrire(d), N };
    }
    // Nernst : couples proposés
    const NERNST = [
      { nom: 'Fe³⁺/Fe²⁺', e: 0.77, n: 1, red: 'aq', ox: 'Fe³⁺', rd: 'Fe²⁺', h: 0 },
      { nom: 'Cu²⁺/Cu', e: 0.34, n: 2, red: 's', ox: 'Cu²⁺', rd: 'Cu', h: 0 },
      { nom: 'Ag⁺/Ag', e: 0.80, n: 1, red: 's', ox: 'Ag⁺', rd: 'Ag', h: 0 },
      { nom: 'MnO₄⁻/Mn²⁺', e: 1.51, n: 5, red: 'aq', ox: 'MnO₄⁻', rd: 'Mn²⁺', h: 8 },
      { nom: 'Cr₂O₇²⁻/Cr³⁺', e: 1.33, n: 6, red: 'aq', ox: 'Cr₂O₇²⁻', rd: 'Cr³⁺', h: 14, nr: 2 }
    ];
    // piles : anode (métal oxydé), cathode (ion réduit)
    const PILES = [
      { nom: 'Daniell', a: 'Zn', ea: -0.76, za: 2, c: 'Cu', ec: 0.34, zc: 2 },
      { nom: 'zinc-argent', a: 'Zn', ea: -0.76, za: 2, c: 'Ag', ec: 0.80, zc: 1 },
      { nom: 'cuivre-argent', a: 'Cu', ea: 0.34, za: 2, c: 'Ag', ec: 0.80, zc: 1 },
      { nom: 'fer-cuivre', a: 'Fe', ea: -0.44, za: 2, c: 'Cu', ec: 0.34, zc: 2 },
      { nom: 'plomb-cuivre', a: 'Pb', ea: -0.13, za: 2, c: 'Cu', ec: 0.34, zc: 2 }
    ];
    const ION = { Zn: 'Zn²⁺', Cu: 'Cu²⁺', Ag: 'Ag⁺', Fe: 'Fe²⁺', Pb: 'Pb²⁺' };
    // réactions de l'état final : espèces [nom, ν (< 0 réactif), phase, réactif 1 ou 2], couples (ox du haut, du bas)
    const RX = [
      { nom: 'Ce⁴⁺ + Fe²⁺ → Ce³⁺ + Fe³⁺', esp: [['Ce⁴⁺', -1, 'aq', 1], ['Fe²⁺', -1, 'aq', 2], ['Ce³⁺', 1, 'aq'], ['Fe³⁺', 1, 'aq']], eh: 1.74, eb: 0.77, n: 1, hb: 'Ce⁴⁺/Ce³⁺', bb: 'Fe³⁺/Fe²⁺',
        E: c => 0.77 + 0.06 * Math.log10(c['Fe³⁺'] / c['Fe²⁺']) },
      { nom: '2 Fe³⁺ + 2 I⁻ → 2 Fe²⁺ + I₂', esp: [['Fe³⁺', -2, 'aq', 1], ['I⁻', -2, 'aq', 2], ['Fe²⁺', 2, 'aq'], ['I₂', 1, 'aq']], eh: 0.77, eb: 0.54, n: 2, hb: 'Fe³⁺/Fe²⁺', bb: 'I₂/I⁻',
        E: c => 0.77 + 0.06 * Math.log10(c['Fe³⁺'] / c['Fe²⁺']) },
      { nom: 'Cu²⁺ + Zn → Cu + Zn²⁺', esp: [['Cu²⁺', -1, 'aq', 1], ['Zn', -1, 's', 2], ['Cu', 1, 's'], ['Zn²⁺', 1, 'aq']], eh: 0.34, eb: -0.76, n: 2, hb: 'Cu²⁺/Cu', bb: 'Zn²⁺/Zn',
        E: c => 0.34 + 0.03 * Math.log10(c['Cu²⁺']) },
      { nom: 'Fe³⁺ + Ag → Fe²⁺ + Ag⁺', esp: [['Fe³⁺', -1, 'aq', 1], ['Ag', -1, 's', 2], ['Fe²⁺', 1, 'aq'], ['Ag⁺', 1, 'aq']], eh: 0.77, eb: 0.80, n: 1, hb: 'Fe³⁺/Fe²⁺', bb: 'Ag⁺/Ag',
        E: c => 0.80 + 0.06 * Math.log10(c['Ag⁺']) },
      { nom: '2 Cu⁺ → Cu²⁺ + Cu (dismutation)', esp: [['Cu⁺', -2, 'aq', 1], ['Cu²⁺', 1, 'aq'], ['Cu', 1, 's']], eh: 0.52, eb: 0.16, n: 1, hb: 'Cu⁺/Cu', bb: 'Cu²⁺/Cu⁺',
        E: c => 0.16 + 0.06 * Math.log10(c['Cu²⁺'] / c['Cu⁺']) }
    ];

    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
      const sci = (v, u) => I.sci(v, 2) + ' ' + u;
      $('lox-val').textContent = sci(Math.pow(10, P.lox), 'mol/L'); $('lred-val').textContent = sci(Math.pow(10, P.lred), 'mol/L'); $('pH-val').textContent = nb(P.pH, 1);
      $('ca-val').textContent = sci(Math.pow(10, P.ca), 'mol/L'); $('cb-val').textContent = sci(Math.pow(10, P.cb), 'mol/L'); $('V-val').textContent = nb(P.V, 0) + ' mL'; $('q-val').textContent = nb(P.q, 1) + ' %';
      $('n1-val').textContent = nb(P.n1, 0) + ' mmol/L'; $('n2-val').textContent = nb(P.n2, 0) + (RX[P.rx].esp[1][2] === 's' ? ' mmol (pour 1 L)' : ' mmol/L');
      const r = RX[P.rx], r1 = r.esp.find(s => s[3] === 1), r2 = r.esp.find(s => s[3] === 2);
      $('n1-lab').textContent = 'Réactif ' + r1[0] + ' (concentration initiale)';
      if(r2){ $('n2-lab').textContent = r2[2] === 's' ? 'Métal ' + r2[0] + ' (quantité initiale)' : 'Réactif ' + r2[0] + ' (concentration initiale)'; }
      const cn = NERNST[P.cn];
      $('lox-lab').textContent = 'Concentration de l\'oxydant ' + cn.ox + ' (échelle log)';
      $('lred-lab').textContent = 'Concentration du réducteur ' + cn.rd + ' (échelle log)';
    }
    function visibles(){
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(!el) return; let v = CTRL[mode].includes(c);
        if(c === 'lred' && NERNST[P.cn].red === 's') v = false;
        if(c === 'pH' && !NERNST[P.cn].h) v = false;
        if(c === 'n2' && !RX[P.rx].esp.some(s => s[3] === 2)) v = false;
        el.style.display = v ? '' : 'none'; });
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const puiss10 = e => '10' + String(Math.round(e)).replace('-', '⁻').split('').map(ch => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+ch] || ch).join('');
    const fmtK = lk => Math.abs(lk) < 3 ? nb(Math.pow(10, lk), 2) : (Math.abs(lk - Math.round(lk)) < 0.05 ? puiss10(lk) : nb(Math.pow(10, lk - Math.floor(lk)), 1) + ' × ' + puiss10(Math.floor(lk)));

    // axe des potentiels standard : graduations, couples placés (oxydant à gauche, réducteur à droite)
    function axeE(T, x, y0, y1, emin, emax, liste, mise, serre){
      const { ctx, C } = T, Y = e => y1 - (e - emin) / (emax - emin) * (y1 - y0);
      I.fleche(ctx, x, y1 + 4, x, y0 - 10, C.ink, 1.6, 9);
      txt(ctx, 'E° (V)', x + 8, y0 - 8, C.muted);
      // étiquettes écartées d'au moins 16 px (couples voisins : Cl₂, MnO₄⁻, O₂), reliées à leur graduation
      const l = liste.filter(c => mise(c) || !serre).sort((a, b) => b.e - a.e), ye = l.map(c => Y(c.e));
      for(let i = 1; i < ye.length; i++) ye[i] = Math.max(ye[i], ye[i - 1] + 16);
      for(let i = ye.length - 2; i >= 0; i--) if(ye[i + 1] > y1 + 6) ye[i + 1] = y1 + 6, ye[i] = Math.min(ye[i], ye[i + 1] - 16);
      for(let i = ye.length - 2; i >= 0; i--) ye[i] = Math.min(ye[i], ye[i + 1] - 16);
      liste.forEach(c => { const y = Y(c.e), m = mise(c);
        ctx.strokeStyle = m ? m : C.muted; ctx.lineWidth = m ? 2.4 : 1; ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.stroke(); });
      l.forEach((c, i) => { const y = Y(c.e), yl = ye[i], m = mise(c), coul = m || C.muted;
        if(Math.abs(yl - y) > 1){ ctx.strokeStyle = C.muted; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x - 11, yl); ctx.moveTo(x + 7, y); ctx.lineTo(x + 11, yl); ctx.stroke(); }
        txt(ctx, ox1(c.ox), x - 13, yl, coul, 'right', m ? 14 : 12, !!m); txt(ctx, ox1(c.red), x + 13, yl, coul, 'left', m ? 14 : 12, !!m);
      });
      return Y;
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 560;

      if(mode === 'echelle'){
        const a = COUPLES[P.c1], b = COUPLES[P.c2], h = a.e >= b.e ? a : b, bas = a.e >= b.e ? b : a;
        // à gauche : toute l'échelle (contexte) ; à droite : les deux couples choisis et leur γ, agrandis
        if(!compact){ axeE(T, W * 0.12, 46, H - 30, -3, 3.1, COUPLES, c => c === a ? C.accent : c === b ? C.accent2 : null, false); }
        const xg = W * 0.40, yh = compact ? 64 : 120, yb = compact ? 170 : 290;
        const dE = h.e - bas.e, eq = equation(h, bas), lk = eq.N * dE / K06;
        const larg = (t, taille, gras) => { ctx.font = (gras ? '600 ' : '') + taille + 'px ' + POL; return ctx.measureText(t).width; };
        if(a === b){
          txt(ctx, 'Choisis deux couples différents.', compact ? 12 : W * 0.32, 70, C.ink, 'left', 14, true);
          badge('Un même couple ne réagit pas avec lui-même'); info([['Couple', a.nom], ['E°', moins(nb(a.e, 2)) + ' V']]);
        } else {
          I.fleche(ctx, xg, yb + 44, xg, yh - 40, C.ink, 1.6, 9); txt(ctx, 'E°', xg + 8, yh - 44, C.muted, 'left', 13);
          // chaque couple : oxydant à gauche, réducteur à droite, E° après le réducteur
          [[h, yh, a === h ? C.accent : C.accent2], [bas, yb, a === bas ? C.accent : C.accent2]].forEach(([c, y, coul]) => {
            ctx.strokeStyle = coul; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(xg - 8, y); ctx.lineTo(xg + 8, y); ctx.stroke();
            txt(ctx, ox1(c.ox), xg - 16, y, coul, 'right', 17, true); txt(ctx, ox1(c.red), xg + 16, y, coul, 'left', 17, true);
            txt(ctx, moins(nb(c.e, 2)) + ' V', xg + 26 + larg(ox1(c.red), 17, true), y, C.muted, 'left', 13); });
          // le γ : l'oxydant du haut et le réducteur du bas réagissent (diagonale), chacun donnant son conjugué
          ctx.strokeStyle = C.green; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xg - 40, yh + 14); ctx.bezierCurveTo(xg - 10, yh + 60, xg + 10, yb - 60, xg + 40, yb - 14); ctx.stroke();
          txt(ctx, 'réagissent', xg + 22, (yh + yb) / 2, C.green, 'left', 13, true);
          I.fleche(ctx, xg - 30, yh - 22, xg + 30, yh - 22, C.ink, 1.6, 8); txt(ctx, ox1(h.ox) + ' réduit', xg + 36, yh - 22, C.muted, 'left', 12);
          I.fleche(ctx, xg + 30, yb + 22, xg - 30, yb + 22, C.ink, 1.6, 8); txt(ctx, ox1(bas.red) + ' oxydé', xg + 36, yb + 22, C.muted, 'left', 12);
          // texte : à droite (ordinateur) ou sous le schéma (téléphone) ; équation coupée en deux lignes si trop longue
          const x2 = compact ? 12 : Math.max(W * 0.585, xg + 130), te = compact ? 13 : W > 1000 ? 16 : 15, lmax = W - x2 - 10;
          const [g, d] = eq.txt.split(' → '), lignes = larg(eq.txt, te, true) <= lmax ? [eq.txt] : [g + ' →', '   ' + d];
          let y = compact ? yb + 52 : yh - 8;
          txt(ctx, 'Réaction attendue (sens direct) :', x2, y, C.muted, 'left', 13); y += compact ? 21 : 26;
          lignes.forEach(l => { txt(ctx, l, x2, y, C.ink, 'left', te, true); y += compact ? 19 : 22; });
          if(compact){ y += 3; txt(ctx, 'n = ' + eq.N + ' ; log K° = ' + nb(lk, 1) + ' ; K° = ' + fmtK(lk), x2, y, C.ink, 'left', 13); y += 22; }
          else {
            y += 8; txt(ctx, 'n = ' + eq.N + ' électrons échangés', x2, y, C.ink, 'left', 13); y += 24;
            txt(ctx, 'log K° = n ΔE°/0,06 = ' + nb(lk, 1), x2, y, C.ink, 'left', 13); y += 26;
            txt(ctx, 'K° = ' + fmtK(lk), x2, y, C.ink, 'left', 16, true); y += 28;
          }
          const q = lk > 4 ? 'réaction quantitative (K° > 10⁴)' : lk > -4 ? 'équilibre : état final à calculer' : 'réaction quasi impossible dans ce sens';
          txt(ctx, q, x2, y, lk > 4 ? C.green : lk > -4 ? C.amber : C.accent, 'left', 14, true);
          badge(dE > 0.25 ? 'Règle du γ : l\'oxydant du couple du haut réagit avec le réducteur du couple du bas' : 'Potentiels proches : réaction peu avancée, équilibre', dE > 0.25 ? '' : 'critique');
          info([['ΔE° = E°(haut) − E°(bas)', nb(dE, 2) + ' V'], ['Électrons échangés n', String(eq.N)], ['Constante K°', fmtK(lk)], ['Oxydant le plus fort', ox1(h.ox)], ['Réducteur le plus fort', ox1(bas.red)]]);
        }
        dessiner.etat = { mode, dE, lk };
      }

      if(mode === 'nernst'){
        const c = NERNST[P.cn], ox = Math.pow(10, P.lox), rd = c.red === 's' ? 1 : Math.pow(10, P.lred), h = Math.pow(10, -P.pH), nr = c.nr || 1;
        const Ef = (lox, lred, ph) => c.e + K06 / c.n * (lox + c.h * (-ph) - (c.red === 's' ? 0 : nr * lred));
        const E = Ef(P.lox, P.lred, P.pH), E0app = c.e - K06 * c.h / c.n * P.pH;
        // graphe E en fonction de log [Ox]
        const gx = compact ? 54 : 70, g = { x: gx, y: 34, l: compact ? W - gx - 18 : W * 0.6 - gx, h: H - 90 };
        const emin = Math.floor((Ef(-4, 0, P.pH) - 0.1) * 10) / 10, emax = Math.ceil((Ef(0, -4, P.pH) + 0.1) * 10) / 10;
        const G = I.graphe(T, g, { xmin: -4, xmax: 0, ymin: emin, ymax: emax, nx: 4, ny: 4, fmtX: v => moins(nb(v, 0)), fmtY: v => moins(nb(v, 2)), titreY: 'E (V)', titreX: 'log [' + c.ox + ']' });
        const trace = (lred, coul, tiret) => { ctx.strokeStyle = coul; ctx.lineWidth = 2.2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(G.X(-4), G.Y(Ef(-4, lred, P.pH))); ctx.lineTo(G.X(0), G.Y(Ef(0, lred, P.pH))); ctx.stroke(); ctx.setLineDash([]); };
        if(c.red !== 's'){ [-4, -2, 0].forEach(l => trace(l, C.muted, true));
          txt(ctx, 'tirets : [' + c.rd + '] = 10⁻⁴, 10⁻² et 1 mol/L (de haut en bas)', compact ? 12 : g.x, g.y + g.h + 36, C.muted, 'left', 12); }
        trace(P.lred, T.chap, false);
        ctx.strokeStyle = C.amber; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(g.x, G.Y(E0app)); ctx.lineTo(g.x + g.l, G.Y(E0app)); ctx.stroke(); ctx.setLineDash([]);
        // légende du pointillé dans le coin haut gauche du graphe, toujours libre (les droites montent vers la droite)
        txt(ctx, 'pointillé fin : ' + (c.h ? 'E°′ = E° − ' + nb(K06 * c.h / c.n, 3) + ' pH = ' + nb(E0app, 3) + ' V' : 'E° = ' + nb(c.e, 2) + ' V'), g.x + 8, g.y + 14, C.amber, 'left', 12);
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(P.lox), G.Y(E), 6, 0, 2 * Math.PI); ctx.fill();
        // diagramme de prédominance (ou d'existence) sur un axe E vertical
        if(!compact){
          const xd = W * 0.6 + 70, Yd = e => G.Y(e);
          const front = c.red === 's' ? c.e + K06 / c.n * Math.log10(0.01) : c.e - K06 * c.h / c.n * P.pH + K06 / c.n * Math.log10(1 / Math.pow(0.01, nr - 1));
          ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.14; ctx.fillRect(xd, g.y, 70, Yd(front) - g.y); ctx.globalAlpha = 1;
          ctx.fillStyle = C.green; ctx.globalAlpha = 0.14; ctx.fillRect(xd, Yd(front), 70, g.y + g.h - Yd(front)); ctx.globalAlpha = 1;
          ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.strokeRect(xd + 0.5, g.y + 0.5, 70, g.h);
          txt(ctx, c.ox, xd + 35, (g.y + Yd(front)) / 2, C.ink, 'center', 14, true); txt(ctx, c.rd, xd + 35, (Yd(front) + g.y + g.h) / 2, C.ink, 'center', 14, true);
          ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.moveTo(xd - 6, Yd(front)); ctx.lineTo(xd + 76, Yd(front)); ctx.stroke();
          txt(ctx, nb(front, 2) + ' V', xd + 80, Yd(front), C.muted, 'left', 12);
          ctx.fillStyle = C.accent; ctx.beginPath(); ctx.moveTo(xd - 12, G.Y(E) - 6); ctx.lineTo(xd - 2, G.Y(E)); ctx.lineTo(xd - 12, G.Y(E) + 6); ctx.fill();
          txt(ctx, c.red === 's' ? 'existence (c = 0,01 mol/L)' : (nr > 1 ? 'prédominance (c tracé 0,01 mol/L)' : 'prédominance'), xd - 4, g.y - 14, C.muted, 'left', 12);
        }
        const pred = c.red === 's' ? ['Métal ' + c.rd + ' seul stable si E <', nb(c.e + K06 / c.n * Math.log10(0.01), 2) + ' V (ion à 0,01 mol/L)'] : ['Espèce majoritaire', ox > rd ? c.ox : ox < rd ? c.rd : c.ox + ' et ' + c.rd + ' à égalité'];
        badge(c.h ? 'Le potentiel dépend du pH : ' + nb(K06 * c.h / c.n, 3) + ' V de moins par unité de pH' : 'Pente ' + nb(K06 / c.n, 3) + ' V par décade de ' + c.ox);
        const formule = 'E = ' + nb(c.e, 2) + ' + (0,06/' + c.n + ') log([' + c.ox + ']' + (c.h ? '[H⁺]' + (c.h > 9 ? '¹⁴' : '⁸') : '') + (c.red === 's' ? '' : '/[' + c.rd + ']' + (nr > 1 ? '²' : '')) + ')';
        info([['Formule de Nernst', formule], ['Potentiel E', nb(E, 3) + ' V'], ['Potentiel standard E°', nb(c.e, 2) + ' V'], [c.h ? 'Potentiel apparent E°′ au pH choisi' : 'Électrons échangés n', c.h ? nb(E0app, 3) + ' V' : String(c.n)], pred]);
        dessiner.etat = { mode, E };
      }

      if(mode === 'pile'){
        // métaux en excès : la décharge s'arrête quand l'ion réduit à la cathode est épuisé.
        // s = part de cet ion consommée ; électrons transférés n(e⁻) = zc · cc0 · V · s
        const p = PILES[P.pile], V = P.V * 1e-3, cc0 = Math.pow(10, P.ca), ca0 = Math.pow(10, P.cb), nmax = p.zc * cc0 * V;
        const conc = s => ({ cc: Math.max(1e-30, cc0 * (1 - s)), ca: ca0 + cc0 * s * p.zc / p.za });
        const ef = s => { const k = conc(s); return (p.ec + K06 / p.zc * Math.log10(k.cc)) - (p.ea + K06 / p.za * Math.log10(k.ca)); };
        const sq = Math.min(P.q, 99.95) / 100, Ui = ef(0), Uq = ef(sq), ne = nmax * sq;
        const gx = compact ? 50 : 66, g = { x: gx, y: 34, l: compact ? W - gx - 16 : W * 0.56 - gx, h: compact ? H * 0.5 : H - 90 };
        const umax = Math.ceil((Ui + 0.1) * 10) / 10, umin = Math.max(0, Math.floor((Ui - 0.5) * 10) / 10);
        const G = I.graphe(T, g, { xmin: 0, xmax: nmax * 1e3, ymin: umin, ymax: umax, nx: 4, ny: Math.max(2, Math.min(8, Math.round((umax - umin) / 0.1))), fmtX: v => nb(v, v < 10 ? 1 : 0), fmtY: v => nb(v, 1), titreY: 'tension à vide e (V)', titreX: 'électrons transférés (mmol)' });
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath();
        for(let i = 0; i <= 600; i++){ const s = (1 - Math.pow(1 - i / 600, 3)) * 0.99999; const y = G.Y(Math.max(umin - 1, ef(s))); i ? ctx.lineTo(G.X(nmax * s * 1e3), y) : ctx.moveTo(G.X(nmax * s * 1e3), y); }
        ctx.stroke(); ctx.restore();
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(ne * 1e3), G.Y(Math.max(umin, Uq)), 6, 0, 2 * Math.PI); ctx.fill();
        // compartiments et concentrations
        const k = conc(sq), cc = cc0 * (1 - sq), ca = k.ca;
        const bx = compact ? 20 : W * 0.6, by = compact ? g.y + g.h + 58 : 70, bw = compact ? (W - 60) / 2 : (W * 0.38 - 30) / 2, bh = compact ? H - by - 30 : H - 150, cmax = Math.max(cc0, ca0 + cc0 * p.zc / p.za);
        [[bx, p.a, ION[p.a], ca, C.muted, 'anode ⊖'], [bx + bw + 20, p.c, ION[p.c], cc, T.chap, 'cathode ⊕']].forEach(([x, m, ion, c, coul, role]) => {
          ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.strokeRect(x + 0.5, by + 0.5, bw, bh);
          const hc = (bh - 30) * c / cmax; ctx.fillStyle = coul; ctx.globalAlpha = 0.35; ctx.fillRect(x + 2, by + bh - hc, bw - 3, hc); ctx.globalAlpha = 1;
          txt(ctx, ion + ' : ' + I.sci(c, 2) + ' mol/L', x + bw / 2, by + bh + 16, C.ink, 'center', 12);
          txt(ctx, m + ' (' + role + ')', x + bw / 2, by - 12, C.ink, 'center', 13, true);
        });
        // au téléphone, la flèche passe sous les graduations et son libellé se met à sa droite
        const ya = compact ? g.y + g.h + 32 : by - 30, xf = bx + bw + 20 + bw * 0.4;
        I.fleche(ctx, bx + bw * 0.6, ya, xf, ya, C.accent2, 2, 9);
        if(compact) txt(ctx, 'électrons', xf + 8, ya, C.accent2, 'left', 12);
        else txt(ctx, 'électrons', bx + bw + 10, by - 42, C.accent2, 'center', 12);
        const fin = sq > 0.995;
        badge(fin ? 'Pile usée : les ions ' + ION[p.c] + ' sont épuisés, la tension à vide s\'effondre' : 'La pile débite : ' + ION[p.c] + ' se réduit, ' + p.a + ' s\'oxyde, e baisse lentement', fin ? 'critique' : '');
        info([['Tension à vide initiale e₀', nb(Ui, 3) + ' V (e° = ' + nb(p.ec - p.ea, 2) + ' V)'], ['Tension à vide e maintenant', nb(Math.max(0, Uq), 3) + ' V'], ['[' + ION[p.c] + '] ; [' + ION[p.a] + ']', I.sci(cc, 2) + ' ; ' + I.sci(ca, 2) + ' mol/L'], ['Électrons transférés n(e⁻)', nb(ne * 1e3, ne * 1e3 < 10 ? 2 : 1) + ' mmol'], ['Charge débitée Q = n(e⁻) F', I.sci(ne * F, 2) + ' C']]);
        dessiner.etat = { mode, Ui, Uq, nmax };
      }

      if(mode === 'final'){
        const r = RX[P.rx], lk = r.n * (r.eh - r.eb) / K06;
        const c0 = s => s[3] === 1 ? P.n1 * 1e-3 : s[3] === 2 ? P.n2 * 1e-3 : 0;
        const reac = r.esp.filter(s => s[1] < 0), xmax = Math.min(...reac.map(s => c0(s) / -s[1])), lim = reac.find(s => c0(s) / -s[1] === xmax);
        // résidu de chaque réactif en fonction du résidu ρ du réactif limitant (évite les soustractions de nombres voisins)
        const etat = rho => { const xi = (c0(lim) - rho) / -lim[1], c = {};
          r.esp.forEach(s => { c[s[0]] = s[1] < 0 ? (s === lim ? rho : (c0(s) - (-s[1]) * c0(lim) / -lim[1]) + (-s[1]) * rho / -lim[1]) : s[1] * xi; });
          return { xi, c }; };
        const logQ = c => r.esp.reduce((a, s) => a + (s[2] === 'aq' ? s[1] * Math.log10(Math.max(c[s[0]], 1e-300)) : 0), 0);
        let rho;
        if(lim[2] === 'aq'){ let a = -80, b = Math.log10(c0(lim)); for(let k = 0; k < 200; k++){ const m = (a + b) / 2; if(logQ(etat(Math.pow(10, m)).c) > lk) a = m; else b = m; } rho = Math.pow(10, (a + b) / 2); }
        else { if(logQ(etat(0).c) < lk) rho = 0; else { let a = 0, b = c0(lim); for(let k = 0; k < 200; k++){ const m = (a + b) / 2; if(logQ(etat(m).c) > lk) a = m; else b = m; } rho = (a + b) / 2; } }
        const st = etat(rho), tau = st.xi / xmax;
        // axe E° et γ (à gauche), barres des quantités initiales et finales (à droite)
        const xa = compact ? 60 : 110, y0 = 60, y1 = H - 40;
        const Y = e => y1 - (e - (Math.min(r.eb, r.eh) - 0.4)) / (Math.abs(r.eh - r.eb) + 0.8) * (y1 - y0);
        ctx.strokeStyle = C.ink; I.fleche(ctx, xa, y1, xa, y0 - 10, C.ink, 1.6, 9); txt(ctx, 'E° (V)', xa + 8, y0 - 12, C.muted);
        [[r.eh, r.hb, C.accent], [r.eb, r.bb, C.accent2]].forEach(([e, nom, coul]) => { const y = Y(e), [o, d] = nom.split('/');
          ctx.strokeStyle = coul; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(xa - 6, y); ctx.lineTo(xa + 6, y); ctx.stroke();
          txt(ctx, o, xa - 10, y, coul, 'right', 14, true); txt(ctx, d, xa + 10, y, coul, 'left', 14, true); if(!compact) txt(ctx, nb(e, 2) + ' V', xa + 60, y, C.muted, 'left', 12); });
        const bx = compact ? xa + 70 : W * 0.36, bl = W - bx - 20, esp = r.esp, nbB = esp.length, pas = bl / nbB, cm = Math.max(...esp.map(s => Math.max(c0(s), s[1] > 0 ? st.c[s[0]] : 0)), 1e-6), bh = H - 140;
        esp.forEach((s, i) => { const x = bx + i * pas + pas * 0.15, w = pas * 0.7, h0 = bh * c0(s) / cm, h1 = bh * Math.min(cm, st.c[s[0]]) / cm, yb = H - 60;
          ctx.strokeStyle = C.muted; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.2; if(h0 > 0) ctx.strokeRect(x + 0.5, yb - h0, w, h0); ctx.setLineDash([]);
          ctx.fillStyle = s[1] < 0 ? C.accent : C.green; ctx.globalAlpha = 0.55; ctx.fillRect(x + w * 0.2, yb - h1, w * 0.6, h1); ctx.globalAlpha = 1;
          txt(ctx, s[0], x + w / 2, yb + 14, C.ink, 'center', 14, true); txt(ctx, I.sci(st.c[s[0]], 2), x + w / 2, yb + 32, C.ink, 'center', 12); });
        if(compact){ txt(ctx, 'tirets : état initial ; barres pleines : état final', 12, 16, C.muted, 'left', 12); txt(ctx, '(mol/L, ou mol pour 1 L de métal)', 12, 32, C.muted, 'left', 12); }
        else txt(ctx, 'tirets : état initial ; barres pleines : état final (mol/L, ou mol pour 1 L de métal)', bx, 30, C.muted, 'left', 12);
        let Eeq = NaN; try { Eeq = r.E(st.c); } catch(e){}
        const quant = tau > 0.999;
        badge(quant ? (lim[2] === 's' && rho === 0 ? 'Le métal est entièrement consommé : réaction totale' : 'Réaction quantitative : le réactif limitant ' + lim[0] + ' a pratiquement disparu') : 'Équilibre : l\'avancement final reste inférieur à l\'avancement maximal', quant ? '' : 'critique');
        info([['Constante d\'équilibre K°', fmtK(lk)], ['Avancement final', I.sci(st.xi, 3) + ' mol/L'], ['Taux d\'avancement τ (final / maximal)', nb(100 * tau, tau > 0.999 ? 3 : 1) + ' %'], ['Résidu du réactif limitant ' + lim[0], rho > 0 ? I.sci(rho, 2) + ' mol/L' : 'aucun'], ['Potentiel commun à l\'équilibre', isFinite(Eeq) ? nb(Eeq, 3) + ' V' : '—']]);
        dessiner.etat = { mode, tau, lk };
      }
    }
    window.drawOxred = dessiner;

    document.querySelectorAll('#oxr-simu [data-oxr-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.oxrMode;
      document.querySelectorAll('#oxr-simu [data-oxr-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#oxr-simu .sim-controls input, #oxr-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.tagName === 'SELECT' ? 'change' : 'input', dessiner));
    lire(); visibles();
  })();
})();
