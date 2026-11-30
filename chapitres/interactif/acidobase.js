/* ===== Réactions acide-base, 1ʳᵉ année (acidobase, préfixe acb) =====
   Schémas interactifs du cours (§4 : diagramme de distribution d'un acide, jusqu'à trois pKa ; §9 : courbe
   de titrage pH-métrique d'un acide fort ou faible par la soude) et simulateur « Acides et bases » :
   titrage (acide fort ou faible, concentrations, pKa, indicateur coloré, dérivée), distribution des
   formes d'un polyacide, solution tampon comparée à l'eau pure. Les pH sont calculés exactement
   (électroneutralité résolue par dichotomie). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, Ke = 1e-14;
  const moins = t => String(t).replace(/-/g, '−');
  /* pH d'une solution : acide (polyacide) de concentration totale C, de pKa donnés, + base forte Cb (Na⁺)
     + acide fort Ca ; électroneutralité h + Na⁺ = OH⁻ + Cl⁻ + Σ (charges des formes), dichotomie sur pH */
  function pH(C, pKas, Cb, Ca){
    const Ks = pKas.map(p => Math.pow(10, -p));
    const f = ph => { const h = Math.pow(10, -ph); let den = 1, t = 1, ch = 0; const termes = [1]; Ks.forEach(K => { t *= K / h; termes.push(t); }); den = termes.reduce((a, b) => a + b, 0); termes.forEach((x, i) => { ch += i * x / den; }); return h + Cb - Ke / h - Ca - C * ch; };
    let lo = -2, hi = 16; for(let i = 0; i < 80; i++){ const m = (lo + hi) / 2; if(f(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2;
  }
  // fractions des formes (H_nA, …, A^n−) à un pH donné
  function fractions(ph, pKas){ const h = Math.pow(10, -ph); let t = 1; const termes = [1]; pKas.forEach(p => { t *= Math.pow(10, -p) / h; termes.push(t); }); const s = termes.reduce((a, b) => a + b, 0); return termes.map(x => x / s); }
  const INDIC = [['hélianthine', 3.1, 4.4], ['bleu de bromothymol', 6.0, 7.6], ['phénolphtaléine', 8.2, 10.0]];

  /* ================= Schémas du cours ================= */

  /* §4 — distribution des formes d'un acide (un à trois pKa) en fonction du pH */
  I.figure('acb-distribution', {
    titre: 'Diagramme de distribution : proportion de chaque forme en fonction du pH',
    vue: [560, 280], vueEtroite: [360, 300],
    reglages: [
      { id: 'n', lib: 'Nombre d\'acidités', type: 'choix', options: [['1', 'une (acide acétique)'], ['3', 'trois (acide phosphorique)']], val: '1' },
      { id: 'ph', lib: 'pH de la solution', min: 0, max: 14, pas: 0.1, val: 6, fmt: v => nb(v, 1) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, pKas = P.n === '1' ? [4.8] : [2.1, 7.2, 12.4], noms = P.n === '1' ? ['CH₃COOH', 'CH₃COO⁻'] : ['H₃PO₄', 'H₂PO₄⁻', 'HPO₄²⁻', 'PO₄³⁻'];
      const cls = ['sk-chap', 'sk-accent', 'sk-green', 'sk-amber'];
      const x0 = N ? 34 : 44, x1 = f.W - 14, y0 = f.H - 30, y1 = 74, X = p => x0 + (x1 - x0) * p / 14, Y = a => y0 - (y0 - y1) * a;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [0, 2, 4, 6, 8, 10, 12, 14].forEach(p => texte(f.svg, X(p), y0 + 16, String(p), { class: 'lab-muted', 'text-anchor': 'middle' }));
      [0.5, 1].forEach(a => texte(f.svg, x0 - 4, Y(a) + 4, nb(100 * a, 0) + ' %', { class: 'lab-muted', 'text-anchor': 'end' }));
      texte(f.svg, x1, y0 - 6, 'pH', { class: 'lab-it', 'text-anchor': 'end' });
      pKas.forEach(p => el('rect', { x: X(p - 1), y: y1, width: X(p + 1) - X(p - 1), height: y0 - y1, class: 'fl-muted-soft', opacity: 0.6 }));
      noms.forEach((nm, k) => { const q = []; for(let i = 0; i <= 280; i++){ const p = 14 * i / 280; q.push([X(p), Y(fractions(p, pKas)[k])]); } el('polyline', { points: I.pts(q), class: cls[k], 'stroke-width': 2.4, fill: 'none' }); });
      el('line', { x1: X(P.ph), y1: y0, x2: X(P.ph), y2: y1, class: 'sk-ink', 'stroke-width': 1, 'stroke-dasharray': '3 3' });
      const fr = fractions(P.ph, pKas), kmax = fr.indexOf(Math.max(...fr));
      texte(f.svg, 12, 22, (N ? 'pH ' + nb(P.ph, 1) + ' : ' : 'à pH ' + nb(P.ph, 1) + ', forme prédominante : ') + noms[kmax] + ' (' + nb(100 * fr[kmax], 1) + ' %)', { class: 'lab-b' });
      texte(f.svg, 12, 40, noms.map((nm, k) => nm + ' ' + nb(100 * fr[k], N ? 0 : 1) + ' %').join(N ? ' ; ' : ' ; '), { class: 'lab-muted' });
      return {};
    }
  });

  /* §9 — titrage de 20,0 mL d'acide à C par la soude à C : pH(V), équivalence, demi-équivalence */
  I.figure('acb-titrage', {
    titre: 'Titrage pH-métrique d\'un acide par la soude : saut de pH et équivalence',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [
      { id: 'pka', lib: 'pKa de l\'acide (0 : acide fort)', min: 0, max: 10, pas: 0.1, val: 4.8, fmt: v => v < 0.05 ? 'acide fort' : nb(v, 1) },
      { id: 'lc', lib: 'Concentration de l\'acide et de la soude', min: -4, max: -0.5, pas: 0.1, val: -1, fmt: v => I.sci(Math.pow(10, v), 2) + ' mol/L' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, C = Math.pow(10, P.lc), Va = 20, fort = P.pka < 0.05;
      const ph = V => { const Vt = Va + V, Ct = C * Va / Vt, Cb = C * V / Vt; return fort ? pH(0, [], Cb, Ct) : pH(Ct, [P.pka], Cb, 0); };
      const x0 = N ? 30 : 40, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = V => x0 + (x1 - x0) * V / 40, Y = p => y0 - (y0 - y1) * p / 14;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [10, 20, 30, 40].forEach(v => texte(f.svg, X(v), y0 + 16, v + ' mL', { class: 'lab-muted', 'text-anchor': 'middle' })); [7, 14].forEach(p => texte(f.svg, x0 - 4, Y(p) + 4, String(p), { class: 'lab-muted', 'text-anchor': 'end' }));
      if(!N) INDIC.forEach(([nm, a, b], k) => { el('rect', { x: x1 - 12, y: Y(b), width: 8, height: Y(a) - Y(b), class: ['fl-accent', 'fl-green', 'fl-chap'][k], opacity: 0.5 }); });
      const q = []; for(let i = 0; i <= 400; i++){ const V = 40 * i / 400; q.push([X(V), Y(ph(V))]); }
      el('polyline', { points: I.pts(q), class: fort ? 'sk-chap' : 'sk-accent', 'stroke-width': 2.6, fill: 'none' });
      const pe = ph(20); el('circle', { cx: X(20), cy: Y(pe), r: 5, class: 'fl-ink' }); texte(f.svg, X(20) + 8, Y(pe) + 4, 'E', { class: 'lab-it' });
      if(!fort){ el('circle', { cx: X(10), cy: Y(ph(10)), r: 4, class: 'fl-green' }); texte(f.svg, X(10) - 6, Y(ph(10)) - 8, 'demi-équivalence', { class: 'lab-green', 'text-anchor': 'end' }); }
      // saut : pH à 19,8 et 20,2 mL
      const a = ph(19.8), b = ph(20.2);
      texte(f.svg, 12, 22, 'pH initial ' + nb(ph(0), 2) + ' ; à l\'équivalence ' + nb(pe, 2) + (N ? '' : fort ? ' (sel neutre)' : ' (base conjuguée)'), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'saut de ' + nb(a, 1) + ' à ' + nb(b, 1) + (N ? ' (19,8 → 20,2 mL)' : ' entre 19,8 et 20,2 mL' + (fort ? '' : ' ; pH = pKa = ' + nb(ph(10), 2) + ' à la demi-équivalence')), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('acb-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'titrage';
    const P = {};
    const CTRL = { titrage: ['pka', 'ca', 'cb', 'V', 'ind'], polyacide: ['pk1', 'pk2', 'pk3', 'V'], tampon: ['pka', 'cb', 'ajout'] };
    const TOUS = ['pka', 'ca', 'cb', 'V', 'ind', 'pk1', 'pk2', 'pk3', 'ajout'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
      $('pka-val').textContent = P.pka < 0.05 ? 'acide fort' : nb(P.pka, 1); $('ca-val').textContent = I.sci(Math.pow(10, P.ca), 2) + ' mol/L'; $('cb-val').textContent = I.sci(Math.pow(10, P.cb), 2) + ' mol/L';
      $('V-val').textContent = nb(P.V, 1) + ' mL'; $('ind-val').textContent = INDIC[Math.round(P.ind)][0]; $('pk1-val').textContent = nb(P.pk1, 1); $('pk2-val').textContent = nb(P.pk2, 1); $('pk3-val').textContent = nb(P.pk3, 1); $('ajout-val').textContent = nb(P.ajout, 1) + ' mL';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 46 : 60, gl = W - gx - 18;

      if(mode === 'titrage'){
        // 20,0 mL d'acide à Ca titrés par la soude à Cb ; Ve = 20 Ca/Cb
        const Ca = Math.pow(10, P.ca), Cb = Math.pow(10, P.cb), Va = 20, fort = P.pka < 0.05, Ve = Va * Ca / Cb, Vm = Math.min(60, Math.max(2 * Ve, 10));
        const ph = V => { const Vt = Va + V, Ct = Ca * Va / Vt, Cs = Cb * V / Vt; return fort ? pH(0, [], Cs, Ct) : pH(Ct, [P.pka], Cs, 0); };
        const g1 = { x: gx, y: 30, l: gl, h: (H - 110) * 0.68 }, g2 = { x: gx, y: g1.y + g1.h + 44, l: gl, h: (H - 110) * 0.32 };
        const G = I.graphe(T, g1, { xmin: 0, xmax: Vm, ymin: 0, ymax: 14, nx: 6, ny: 7, fmtX: v => nb(v, 0) + ' mL', fmtY: v => nb(v, 0), titreY: 'pH', titreX: 'volume de soude versé' });
        const ind = INDIC[Math.round(P.ind)]; ctx.fillStyle = C.green; ctx.globalAlpha = 0.14; ctx.fillRect(g1.x, G.Y(ind[2]), g1.l, G.Y(ind[1]) - G.Y(ind[2])); ctx.globalAlpha = 1;
        const pts = []; for(let i = 0; i <= 500; i++){ const V = Vm * i / 500; pts.push([V, ph(V)]); }
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(G.X(p[0]), G.Y(p[1])) : ctx.moveTo(G.X(p[0]), G.Y(p[1]))); ctx.stroke();
        const pv = ph(P.V); ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(Math.min(Vm, P.V)), G.Y(pv), 6, 0, 2 * Math.PI); ctx.fill();
        ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G.X(Ve), g1.y); ctx.lineTo(G.X(Ve), g1.y + g1.h); ctx.stroke(); ctx.setLineDash([]);
        // dérivée dpH/dV
        const d = pts.slice(1).map((p, i) => [(p[0] + pts[i][0]) / 2, (p[1] - pts[i][1]) / (p[0] - pts[i][0])]), dm = Math.max(...d.map(q => q[1]));
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: Vm, ymin: 0, ymax: dm * 1.1, nx: 6, ny: 1, fmtX: v => nb(v, 0), fmtY: null, titreY: 'dérivée dpH/dV' });
        ctx.strokeStyle = C.accent2; ctx.lineWidth = 1.8; ctx.beginPath(); d.forEach((p, i) => i ? ctx.lineTo(G2.X(p[0]), G2.Y(p[1])) : ctx.moveTo(G2.X(p[0]), G2.Y(p[1]))); ctx.stroke();
        const pe = ph(Ve), a = ph(Ve * 0.99), b = ph(Ve * 1.01), convient = ind[1] > a - 0.05 && ind[2] < b + 0.05;
        badge(convient ? ind[0] + ' : zone de virage dans le saut, indicateur adapté' : ind[0] + ' : zone de virage hors du saut, indicateur mal choisi', convient ? '' : 'critique');
        info([['Volume équivalent Ve = 20 Ca/Cb', nb(Ve, 2) + ' mL'], ['pH à l\'équivalence', nb(pe, 2)], ['Saut (Ve ± 1 %)', nb(a, 1) + ' → ' + nb(b, 1)], ['pH au volume choisi', nb(pv, 2)], [fort ? 'Acide fort' : 'pH à la demi-équivalence (= pKa)', fort ? 'pH initial ' + nb(ph(0), 2) : nb(ph(Ve / 2), 2)]]);
        dessiner.etat = { mode, Ve, pe };
      }

      if(mode === 'polyacide'){
        // triacide à 0,10 mol/L titré par la soude à 0,10 mol/L : courbe et distribution
        const pk = [P.pk1, P.pk2, P.pk3].sort((a, b) => a - b), C0 = 0.1, Va = 20, Vm = 70;
        const ph = V => pH(C0 * Va / (Va + V), pk, 0.1 * V / (Va + V), 0);
        const g1 = { x: gx, y: 30, l: gl, h: (H - 110) * 0.5 }, g2 = { x: gx, y: g1.y + g1.h + 44, l: gl, h: (H - 110) * 0.5 };
        const G = I.graphe(T, g1, { xmin: 0, xmax: Vm, ymin: 0, ymax: 14, nx: 7, ny: 7, fmtX: v => nb(v, 0) + ' mL', fmtY: v => nb(v, 0), titreY: 'pH', titreX: 'V' });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 0; i <= 400; i++){ const V = Vm * i / 400; i ? ctx.lineTo(G.X(V), G.Y(ph(V))) : ctx.moveTo(G.X(V), G.Y(ph(V))); } ctx.stroke();
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(P.V), G.Y(ph(P.V)), 6, 0, 2 * Math.PI); ctx.fill();
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: Vm, ymin: 0, ymax: 1, nx: 7, ny: 2, fmtX: v => nb(v, 0), fmtY: v => nb(100 * v, 0) + ' %', titreY: 'distribution des formes' });
        const cols = [T.chap, C.accent, C.green, C.amber];
        [0, 1, 2, 3].forEach(k => { ctx.strokeStyle = cols[k]; ctx.lineWidth = 2; ctx.beginPath(); for(let i = 0; i <= 300; i++){ const V = Vm * i / 300, fr = fractions(ph(V), pk)[k]; i ? ctx.lineTo(G2.X(V), G2.Y(fr)) : ctx.moveTo(G2.X(V), G2.Y(fr)); } ctx.stroke(); });
        const ecarts = [pk[1] - pk[0], pk[2] - pk[1]], sauts = ecarts.filter(e => e >= 4).length;
        badge(sauts === 2 ? 'pKa bien séparés (écart ≥ 4) : les acidités sont titrées successivement, sauts distincts' : 'pKa trop proches : les acidités sont titrées simultanément, sauts confondus', sauts === 2 ? '' : 'critique');
        const fr = fractions(ph(P.V), pk);
        info([['pKa', pk.map(p => nb(p, 1)).join(' ; ')], ['Équivalences attendues', '20, 40 et 60 mL'], ['pH au volume choisi', nb(ph(P.V), 2)], ['Formes à ce volume', fr.map(x => nb(100 * x, 0) + ' %').join(' ; ')], ['Écarts entre pKa successifs', ecarts.map(e => nb(e, 1)).join(' ; ')]]);
        dessiner.etat = { mode, sauts };
      }

      if(mode === 'tampon'){
        // 100 mL de tampon (acide + base conjuguée à Cb chacun, pH = pKa) ou d'eau pure, ajout d'acide fort à 1 mol/L
        const pk = P.pka < 0.05 ? 4.8 : P.pka, Cb = Math.pow(10, P.cb), V0 = 100, Vm = 10;
        const phT = v => { const Vt = V0 + v; return pH(2 * Cb * V0 / Vt, [pk], Cb * V0 / Vt, 1 * v / Vt); };
        const phE = v => { const Vt = V0 + v; return pH(0, [], 0, 1 * v / Vt); };
        const g = { x: gx, y: 30, l: gl, h: H - 80 };
        const G = I.graphe(T, g, { xmin: 0, xmax: Vm, ymin: 0, ymax: 14, nx: 5, ny: 7, fmtX: v => nb(v, 0) + ' mL', fmtY: v => nb(v, 0), titreY: 'pH', titreX: 'acide chlorhydrique à 1 mol/L ajouté' });
        [[phE, C.accent2], [phT, T.chap]].forEach(([fn, c]) => { ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 0; i <= 300; i++){ const v = Vm * i / 300; i ? ctx.lineTo(G.X(v), G.Y(fn(v))) : ctx.moveTo(G.X(v), G.Y(fn(v))); } ctx.stroke(); });
        [[phE, C.accent2], [phT, T.chap]].forEach(([fn, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(G.X(P.ajout), G.Y(fn(P.ajout)), 5, 0, 2 * Math.PI); ctx.fill(); });
        legende(ctx, C, g.x + g.l - 240, g.y + 14, [['tampon : acide + base conjuguée', T.chap], ['eau pure', C.accent2]]);
        const capa = Cb * V0 / 1;   // mL d'acide à 1 mol/L qui consomment toute la base
        badge(P.ajout < capa * 0.8 ? 'Le tampon modère la variation du pH tant qu\'il reste de la base à consommer' : 'Capacité du tampon dépassée : le pH chute', P.ajout < capa * 0.8 ? '' : 'critique');
        info([['pH initial du tampon (= pKa)', nb(phT(0), 2)], ['pH du tampon après l\'ajout', nb(phT(P.ajout), 2)], ['pH de l\'eau pure après le même ajout', nb(phE(P.ajout), 2)], ['Volume d\'acide qui épuise la base', nb(capa, 1) + ' mL'], ['Concentrations de l\'acide et de la base', I.sci(Cb, 2) + ' mol/L chacun']]);
        dessiner.etat = { mode };
      }
    }
    window.drawAcb = dessiner;

    document.querySelectorAll('#acb-simu [data-acb-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.acbMode;
      const D = { titrage: { V: 10 }, polyacide: { V: 30 }, tampon: { pka: 4.8, cb: -1 } }[mode] || {}; Object.keys(D).forEach(c => { const e = $(c); if(e) e.value = D[c]; });
      document.querySelectorAll('#acb-simu [data-acb-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#acb-simu .sim-controls input').forEach(inp => inp.addEventListener('input', dessiner));
    lire();
  })();
})();
