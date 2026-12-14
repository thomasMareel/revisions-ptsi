/* ===== Réactions acide-base, 1ʳᵉ année (acidobase, préfixe acb) =====
   Schémas interactifs du cours (§4 : diagramme de distribution d'un acide, jusqu'à trois pKa ; §9 : courbe
   de titrage pH-métrique d'un acide fort ou faible par la soude) et simulateur « Acides et bases » :
   titrage pH-métrique (acide titré par la soude ou base par l'acide chlorhydrique, concentrations, pKa,
   indicateur coloré, dérivée, limite de la burette), titrage conductimétrique (loi de Kohlrausch, eau
   ajoutée, correction de la dilution, segments et intersection), titrage successif ou simultané
   (polyacide, mélange HCl + acide acétique, acide sulfurique : sauts visibles) et, pour aller plus loin,
   solution tampon comparée à l'eau pure. Les pH sont calculés exactement (électroneutralité résolue par
   dichotomie). Socle : chapitres/interactif/commun.js. */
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
  // indicateurs colorés : nom, zone de virage (§10)
  const INDIC = [['hélianthine', 3.1, 4.4], ['vert de bromocrésol', 3.8, 5.4], ['rouge de méthyle', 4.2, 6.2], ['bleu de bromothymol', 6.0, 7.6], ['phénolphtaléine', 8.2, 10.0], ['thymolphtaléine', 9.3, 10.5]];
  const INDIC_FIG = [INDIC[0], INDIC[3], INDIC[4]];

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
      if(!N) INDIC_FIG.forEach(([nm, a, b], k) => { el('rect', { x: x1 - 12, y: Y(b), width: 8, height: Y(a) - Y(b), class: ['fl-accent', 'fl-green', 'fl-chap'][k], opacity: 0.5 }); });
      const q = []; for(let i = 0; i <= 400; i++){ const V = 40 * i / 400; q.push([X(V), Y(ph(V))]); }
      el('polyline', { points: I.pts(q), class: fort ? 'sk-chap' : 'sk-accent', 'stroke-width': 2.6, fill: 'none' });
      const pe = ph(20); el('circle', { cx: X(20), cy: Y(pe), r: 5, class: 'fl-ink' }); texte(f.svg, X(20) + 8, Y(pe) + 4, 'E', { class: 'lab-it' });
      if(!fort){ el('circle', { cx: X(10), cy: Y(ph(10)), r: 4, class: 'fl-green' }); texte(f.svg, X(10) - 6, Y(ph(10)) - 8, 'demi-équivalence', { class: 'lab-green', 'text-anchor': 'end' }); }
      // saut : pH à 19,8 et 20,2 mL
      const a = ph(19.8), b = ph(20.2);
      texte(f.svg, 12, 22, 'pH initial ' + nb(ph(0), 2) + ' ; à l\'équivalence ' + nb(pe, 2) + (N ? '' : fort ? ' (sel neutre)' : ' (base conjuguée)'), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'saut de ' + nb(a, 1) + ' à ' + nb(b, 1) + (N ? ' (19,8 → 20,2 mL)' : ' entre 19,8 et 20,2 mL' + (fort ? '' : ' ; demi-équivalence : pH ' + nb(ph(10), 2) + ' (pKa ' + nb(P.pka, 1) + ')')), { class: 'lab-muted' });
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
    const CTRL = { titrage: ['esp', 'pka', 'ca', 'cb', 'V', 'ind'], cond: ['pka', 'ca', 'cb', 'eau', 'corr', 'V'], successif: ['sys', 'pk1', 'pk2', 'pk3', 'V'], tampon: ['pka', 'cb', 'ajout'] };
    const TOUS = ['esp', 'sys', 'pka', 'ca', 'cb', 'eau', 'corr', 'V', 'ind', 'pk1', 'pk2', 'pk3', 'ajout'];
    const V0 = 20, BURETTE = 25;
    // conductivités molaires ioniques à 25 °C (mS·m²·mol⁻¹), valeurs du §10
    const LAMBDA = { h: 35.0, oh: 19.9, na: 5.0, cl: 7.6, a: 4.1 };
    const police = px => px + 'px "Source Sans 3", system-ui, sans-serif';
    const PH = 'pH ';   // titre d'axe avec une espace : écrit en romain par I.graphe (pH n'est pas une grandeur en italique)
    // borne supérieure « ronde » d'un axe (1, 2, 2,5 ou 5 × 10ⁿ) et son pas de graduation
    function axe(max){ const e = Math.pow(10, Math.floor(Math.log10(max))); for(const [m, pas] of [[1, 0.2], [2, 0.5], [2.5, 0.5], [3, 0.5], [4, 1], [5, 1], [6, 1], [8, 2], [10, 2]]) if(max <= m * e * 1.0001) return { max: m * e, n: Math.round(m / pas) }; return { max: 10 * e, n: 5 }; }

    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      const base = mode === 'titrage' && P.esp === 'base';
      $('pka-val').textContent = mode === 'tampon' ? nb(P.pka < 0.05 ? 4.8 : P.pka, 1) : base ? (P.pka > 13.95 ? 'base forte' : nb(P.pka, 1)) : P.pka < 0.05 ? (mode === 'cond' ? 'acide chlorhydrique' : 'acide fort') : nb(P.pka, 1);
      $('ca-val').textContent = I.sci(Math.pow(10, P.ca), 2) + ' mol/L'; $('cb-val').textContent = I.sci(Math.pow(10, P.cb), 2) + ' mol/L';
      $('eau-val').textContent = nb(P.eau, 0) + ' mL'; $('corr-val').textContent = P.corr ? 'oui' : 'non';
      $('V-val').textContent = nb(P.V, 1) + ' mL'; $('ind-val').textContent = INDIC[Math.round(P.ind)][0] + ' (' + nb(INDIC[Math.round(P.ind)][1], 1) + ' – ' + nb(INDIC[Math.round(P.ind)][2], 1) + ')';
      $('pk1-val').textContent = nb(P.pk1, 1); $('pk2-val').textContent = nb(P.pk2, 1); $('pk3-val').textContent = nb(P.pk3, 1); $('ajout-val').textContent = nb(P.ajout, 1) + ' mL';
      const LAB = {
        pka: mode === 'tampon' ? 'pKa du couple' : base ? 'pKa du couple de la base titrée (14 : base forte)' : mode === 'cond' ? 'pKa de l\'acide titré (0 : acide chlorhydrique)' : 'pKa de l\'acide titré (0 : acide fort)',
        ca: (base ? 'Concentration de la base titrée' : 'Concentration de l\'acide titré') + ', prise d\'essai 20,0 mL (échelle log)',
        cb: mode === 'tampon' ? 'Concentration de l\'acide et de sa base conjuguée (échelle log)' : base ? 'Concentration de l\'acide chlorhydrique titrant (échelle log)' : 'Concentration de la soude titrante (échelle log)',
        V: base ? 'Volume d\'acide chlorhydrique versé' : 'Volume de soude versé'
      };
      Object.keys(LAB).forEach(k => { $(k + '-lab').textContent = LAB[k]; });
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function legende(ctx, C, x, y, items){
      ctx.font = police(12); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    // légende sur une ligne, alignée à droite en xd (au-dessus d'un graphe)
    function legendeLigne(ctx, C, xd, y, items){
      ctx.font = police(12); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      const larg = items.map(([lib]) => ctx.measureText(lib).width + 26), tot = larg.reduce((a, b) => a + b, 0) + 10 * (items.length - 1);
      let x = xd - tot;
      items.forEach(([lib, c], k) => { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 24, y); x += larg[k] + 10; });
    }
    // trait (liste de points [x, y]) coupé au cadre du graphe
    function trace(ctx, G, pts, c, lw, tiret){
      const g = G.cadre; ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
      ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.setLineDash(tiret ? [6, 4] : []); ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(G.X(p[0]), G.Y(p[1])) : ctx.moveTo(G.X(p[0]), G.Y(p[1]))); ctx.stroke(); ctx.restore();
    }
    function point(ctx, G, x, y, c, r){ const g = G.cadre; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(G.X(x), Math.max(g.y, Math.min(g.y + g.h, G.Y(y))), r || 6, 0, 2 * Math.PI); ctx.fill(); }
    // verticale en tirets, avec une étiquette en haut
    function repere(ctx, C, G, x, c, lib, aDroite, enBas){
      const g = G.cadre; if(x < 0 || G.X(x) > g.x + g.l) return;
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(G.X(x), g.y); ctx.lineTo(G.X(x), g.y + g.h); ctx.stroke(); ctx.setLineDash([]);
      if(lib){ ctx.font = police(12); ctx.textBaseline = 'top'; ctx.textAlign = aDroite ? 'left' : 'right'; const tw = ctx.measureText(lib).width, px = G.X(x) + (aDroite ? 4 : -4);
        ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; const py = enBas ? g.y + g.h - 22 : g.y + 4; ctx.fillRect(aDroite ? px - 2 : px - tw - 2, py, tw + 4, 16); ctx.globalAlpha = 1; ctx.fillStyle = c; ctx.fillText(lib, px, py + 2); }
      ctx.restore();
    }
    // droite des moindres carrés sur les points d'abscisse comprise entre a et b
    function droite(fn, a, b){ const q = []; for(let i = 0; i <= 20; i++){ const x = a + (b - a) * i / 20; q.push([x, fn(x)]); } const n = q.length, sx = q.reduce((s, p) => s + p[0], 0), sy = q.reduce((s, p) => s + p[1], 0), sxx = q.reduce((s, p) => s + p[0] * p[0], 0), sxy = q.reduce((s, p) => s + p[0] * p[1], 0); const m = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { m, p: (sy - m * sx) / n }; }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 46 : 60, gl = W - gx - 18;

      if(mode === 'titrage'){
        // prise d'essai de 20,0 mL : acide (pKa, ou fort) titré par la soude, ou base titrée par l'acide chlorhydrique
        const base = P.esp === 'base', C0 = Math.pow(10, P.ca), Ct = Math.pow(10, P.cb), fort = base ? P.pka > 13.95 : P.pka < 0.05, Ve = V0 * C0 / Ct;
        const Vm = Ve <= 15 ? 30 : Ve <= 25 ? 40 : 60, nx = Vm === 40 ? 8 : 6;
        const ph = V => { const Vt = V0 + V, c = C0 * V0 / Vt, t = Ct * V / Vt;
          if(base) return fort ? pH(0, [], c, t) : pH(c, [P.pka], c, t);   // base B : couple BH⁺/B, contre-ion compté dans Na⁺
          return fort ? pH(0, [], t, c) : pH(c, [P.pka], t, 0); };
        $('V').max = Vm; if(P.V > Vm){ $('V').value = Vm; P.V = Vm; $('V-val').textContent = nb(Vm, 1) + ' mL'; }
        const g1 = { x: gx, y: 30, l: gl, h: (H - 110) * 0.68 }, g2 = { x: gx, y: g1.y + g1.h + 44, l: gl, h: (H - 110) * 0.32 };
        const G = I.graphe(T, g1, { xmin: 0, xmax: Vm, ymin: 0, ymax: 14, nx, ny: 7, fmtX: v => nb(v, 0), fmtY: v => nb(v, 0), titreY: PH, titreX: base ? (compact ? 'HCl versé (mL)' : 'volume d\'acide chlorhydrique versé (mL)') : compact ? 'soude versée (mL)' : 'volume de soude versé (mL)' });
        const ind = INDIC[Math.round(P.ind)]; ctx.fillStyle = C.green; ctx.globalAlpha = 0.14; ctx.fillRect(g1.x, G.Y(ind[2]), g1.l, G.Y(ind[1]) - G.Y(ind[2])); ctx.globalAlpha = 1;
        ctx.font = police(12); ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillStyle = C.green; ctx.fillText(ind[0], g1.x + g1.l - 6, G.Y(ind[2]) - 2);
        if(Vm > BURETTE) repere(ctx, C, G, BURETTE, C.amber, 'burette 25 mL', true, !base || Ve > BURETTE);   // étiquette loin de la courbe
        const pts = []; for(let i = 0; i <= 600; i++){ const V = Vm * i / 600; pts.push([V, ph(V)]); }
        trace(ctx, G, pts, T.chap, 2.6);
        repere(ctx, C, G, Ve, C.muted, compact ? 'éq.' : 'équivalence', false);
        const pv = ph(P.V); point(ctx, G, P.V, pv, C.accent, 6);
        if(!fort && Ve / 2 <= Vm) point(ctx, G, Ve / 2, ph(Ve / 2), C.green, 4);
        // dérivée |dpH/dV|
        const d = pts.slice(1).map((p, i) => [(p[0] + pts[i][0]) / 2, Math.abs((p[1] - pts[i][1]) / (p[0] - pts[i][0]))]), dm = Math.max(...d.map(q => q[1]));
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: Vm, ymin: 0, ymax: dm * 1.1, nx, ny: 1, fmtX: v => nb(v, 0), fmtY: null, titreY: 'dérivée |dpH/dV|' });
        trace(ctx, G2, d, C.accent2, 1.8);
        const pe = ph(Ve), a = ph(Ve * 0.99), b = ph(Ve * 1.01), lo = Math.min(a, b), hi = Math.max(a, b), saut = Math.abs(ph(Ve * 1.02) - ph(Ve * 0.98));
        const convient = ind[1] > lo - 0.05 && ind[2] < hi + 0.05;
        if(Ve > BURETTE) badge('V_E = ' + nb(Ve, 1) + ' mL dépasse la burette de 25 mL : diluer la solution titrée, réduire la prise d\'essai ou prendre un titrant plus concentré', 'critique');
        else if(Ve < 8) badge('V_E = ' + nb(Ve, Ve < 1 ? 2 : 1) + ' mL est trop petit : l\'incertitude relative sur V_E est grande, prendre un titrant moins concentré', 'critique');
        else if(saut < 1) badge('Saut de pH trop peu marqué : équivalence mal repérée en pH-métrie (espèce trop faible ou trop diluée), préférer la conductimétrie', 'critique');
        else badge(ind[0] + (convient ? ' : zone de virage dans le saut, indicateur adapté' : ' : zone de virage hors du saut, indicateur mal choisi'), convient ? '' : 'critique');
        info([['Volume équivalent V_E = 20,0 mL × C/C_t', nb(Ve, 2) + ' mL'], ['pH à l\'équivalence', nb(pe, 2)], ['Saut de pH (V_E ± 1 %)', nb(a, 1) + ' → ' + nb(b, 1)], ['pH au volume versé', nb(pv, 2)],
          fort ? ['pH initial', nb(ph(0), 2)] : ['pH à la demi-équivalence (pKa ' + nb(P.pka, 1) + ')', nb(ph(Ve / 2), 2)]]);
        dessiner.etat = { mode, base, Ve, pe, saut, convient };
      }

      if(mode === 'cond'){
        // 20,0 mL d'acide (fort : HCl ; faible : λ(A⁻) de l'acétate) + eau, titrés par la soude ; loi de Kohlrausch
        const C0 = Math.pow(10, P.ca), Cb = Math.pow(10, P.cb), fort = P.pka < 0.05, Vi = V0 + P.eau, Ve = V0 * C0 / Cb;
        const Vm = Ve <= 15 ? 30 : Ve <= 25 ? 40 : 60, nx = Vm === 40 ? 8 : 6;
        $('V').max = Vm; if(P.V > Vm){ $('V').value = Vm; P.V = Vm; $('V-val').textContent = nb(Vm, 1) + ' mL'; }
        const sigma = V => { const Vt = Vi + V, c = C0 * V0 / Vt, na = Cb * V / Vt, p = fort ? pH(0, [], na, c) : pH(c, [P.pka], na, 0), h = Math.pow(10, -p);
          const anion = fort ? LAMBDA.cl * c : LAMBDA.a * c * fractions(p, [P.pka])[1];
          return 1000 * (LAMBDA.h * h + LAMBDA.oh * Ke / h + LAMBDA.na * na + anion); };   // mS/m (concentrations en mol·m⁻³)
        const brute = [], corr = []; for(let i = 0; i <= 400; i++){ const V = Vm * i / 400, s = sigma(V); brute.push([V, s]); corr.push([V, s * (Vi + V) / Vi]); }
        const trac = P.corr ? corr : brute, ax = axe(1.1 * Math.max(...trac.map(p => p[1]), ...brute.map(p => p[1])));
        const g = { x: gx, y: 30, l: gl, h: H - 84 };
        const G = I.graphe(T, g, { xmin: 0, xmax: Vm, ymin: 0, ymax: ax.max, nx, ny: ax.n, fmtX: v => nb(v, 0), fmtY: v => nb(v, 0), titreY: P.corr ? (compact ? 'σ corrigée (mS/m)' : 'σ corrigée, σ (V₀ + V)/V₀ (mS/m)') : 'σ mesurée (mS/m)', titreX: compact ? 'soude versée (mL)' : 'volume de soude versé (mL)' });
        if(P.corr) trace(ctx, G, brute, C.accent2, 1.6, true);
        trace(ctx, G, trac, T.chap, 2.6);
        // segments : moindres carrés avant et après l'équivalence, intersection
        const fs = V => P.corr ? sigma(V) * (Vi + V) / Vi : sigma(V);
        const d1 = droite(fs, 0.45 * Ve, 0.85 * Ve), d2 = droite(fs, 1.15 * Ve, Math.max(1.6 * Ve, Math.min(Vm, 2 * Ve))), Vx = (d2.p - d1.p) / (d1.m - d2.m);
        [d1, d2].forEach(dr => trace(ctx, G, [[0, dr.p], [Vm, dr.p + dr.m * Vm]], C.muted, 1.2, true));
        if(isFinite(Vx) && Vx > 0 && Vx < Vm) point(ctx, G, Vx, d1.p + d1.m * Vx, C.ink, 5);
        repere(ctx, C, G, Ve, C.muted, compact ? 'éq.' : 'équivalence théorique', true);
        const sv = sigma(P.V), svc = sv * (Vi + P.V) / Vi; point(ctx, G, P.V, P.corr ? svc : sv, C.accent, 6);
        legende(ctx, C, g.x + g.l - (compact ? 190 : 230), g.y + g.h - (P.corr ? 44 : 28), P.corr ? [['σ corrigée de la dilution', T.chap], ['σ mesurée', C.accent2, true], ['segments ajustés', C.muted, true]] : [['σ mesurée', T.chap], ['segments ajustés', C.muted, true]]);
        const dil = Ve / Vi;
        if(Ve > BURETTE) badge('V_E = ' + nb(Ve, 1) + ' mL dépasse la burette de 25 mL : diluer la solution titrée ou prendre une soude plus concentrée', 'critique');
        else if(Ve < 8) badge('V_E = ' + nb(Ve, Ve < 1 ? 2 : 1) + ' mL est trop petit : peu de points avant l\'équivalence, prendre une soude moins concentrée', 'critique');
        else if(!P.corr && dil > 0.1) badge('Dilution de ' + nb(100 * dil, 0) + ' % à l\'équivalence : segments courbés, intersection faussée. Ajouter de l\'eau ou corriger la dilution', 'critique');
        else if(!fort) badge('Acide faible : départ courbé (acide peu dissocié), puis segments de droite ; V_E à leur intersection', '');
        else badge('Segments de droite : l\'équivalence est à leur intersection (H₃O⁺ remplacé par Na⁺, puis excès de HO⁻)', '');
        info([['Volume équivalent théorique V_E', nb(Ve, 2) + ' mL'], ['Intersection des segments ajustés', isFinite(Vx) ? nb(Vx, 2) + ' mL' : '—'], ['σ au volume versé (mesurée ; corrigée)', nb(sv, 0) + ' ; ' + nb(svc, 0) + ' mS/m'],
          ['Pentes avant et après V_E', moins(nb(d1.m, 1)) + ' ; ' + moins(nb(d2.m, 1)) + ' mS/m par mL'], ['Volume versé à l\'équivalence / volume initial', nb(100 * dil, 0) + ' %']]);
        dessiner.etat = { mode, Ve, Vx, p1: d1.m, p2: d2.m };
      }

      if(mode === 'successif'){
        // 20,0 mL titrés par la soude à 0,100 mol/L : polyacide (0,100 mol/L), mélange HCl + CH₃COOH (0,050 chacun), acide sulfurique (0,050)
        const sys = P.sys, Cb = 0.1;
        const S = sys === 'mel' ? { pk: [4.8], fortes: 0.05, C: 0.05, Ves: [10, 20], Vm: 30, noms: ['CH₃COOH', 'CH₃COO⁻'], pKa: 'HCl fort ; 4,8' }
          : sys === 'sulf' ? { pk: [-3, 2.0], fortes: 0, C: 0.05, Ves: [10, 20], Vm: 30, noms: ['H₂SO₄', 'HSO₄⁻', 'SO₄²⁻'], pKa: '1ʳᵉ acidité forte ; 2,0' }
          : { pk: [P.pk1, P.pk2, P.pk3].sort((a, b) => a - b), fortes: 0, C: 0.1, Ves: [20, 40, 60], Vm: 70, noms: ['H₃A', 'H₂A⁻', 'HA²⁻', 'A³⁻'] };
        if(!S.pKa) S.pKa = S.pk.map(p => nb(p, 1)).join(' ; ');
        $('V').max = S.Vm; if(P.V > S.Vm){ $('V').value = S.Vm; P.V = S.Vm; $('V-val').textContent = nb(S.Vm, 1) + ' mL'; }
        const ph = V => { const Vt = V0 + V; return pH(S.C * V0 / Vt, S.pk, Cb * V / Vt, S.fortes * V0 / Vt); };
        const g1 = { x: gx, y: 30, l: gl, h: (H - 110) * 0.55 }, g2 = { x: gx, y: g1.y + g1.h + 44, l: gl, h: (H - 110) * 0.45 };
        const nx = S.Vm === 70 ? 7 : 6;
        const G = I.graphe(T, g1, { xmin: 0, xmax: S.Vm, ymin: 0, ymax: 14, nx, ny: 7, fmtX: v => nb(v, 0), fmtY: v => nb(v, 0), titreY: PH, titreX: compact ? 'soude versée (mL)' : 'volume de soude versé (mL)' });
        const pts = []; for(let i = 0; i <= 500; i++){ const V = S.Vm * i / 500; pts.push([V, ph(V)]); }
        trace(ctx, G, pts, T.chap, 2.6);
        // sauts : variation du pH sur ± 5 % du premier volume équivalent autour de chaque équivalence
        const dl = 0.05 * S.Ves[0], etats = S.Ves.map(v => { const s = ph(v + dl) - ph(v - dl); return s >= 1.5 ? 'net' : s >= 0.6 ? 'peu marqué' : 'absent'; });
        S.Ves.forEach((v, k) => repere(ctx, C, G, v, etats[k] === 'absent' ? C.muted : C.amber, compact ? '' : etats[k] === 'absent' ? 'pas de saut' : 'saut ' + etats[k], false));
        point(ctx, G, P.V, ph(P.V), C.accent, 6);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: S.Vm, ymin: 0, ymax: 1, nx, ny: 2, fmtX: v => nb(v, 0), fmtY: v => nb(100 * v, 0) + ' %', titreY: compact ? 'formes ' : 'distribution des formes' });
        const cols = [T.chap, C.accent, C.green, C.amber];
        S.noms.forEach((nm, k) => { const q = []; for(let i = 0; i <= 300; i++){ const V = S.Vm * i / 300; q.push([V, fractions(ph(V), S.pk)[k]]); } trace(ctx, G2, q, cols[k], 2); });
        legendeLigne(ctx, C, g2.x + g2.l, g2.y - 13, S.noms.map((nm, k) => [nm, cols[k]]));
        const vus = etats.filter(e => e !== 'absent').length;
        const concl = vus === S.Ves.length ? (etats.includes('peu marqué') ? 'titrage successif, mais un saut peu marqué : le repérer sur la dérivée ou par conductimétrie' : 'titrage successif : une équivalence par saut')
          : vus === 1 && etats[etats.length - 1] !== 'absent' ? 'un seul saut, à la dernière équivalence : les acidités sont titrées simultanément'
          : 'une acidité trop faible (pKa proche de 14) n\'est pas titrable dans l\'eau, ou des pKa trop proches confondent les sauts';
        badge(vus + ' saut' + (vus > 1 ? 's' : '') + ' visible' + (vus > 1 ? 's' : '') + ' sur ' + S.Ves.length + ' équivalences : ' + concl, vus === S.Ves.length && !etats.includes('peu marqué') ? '' : 'critique');
        const fr = fractions(ph(P.V), S.pk);
        info([['pKa', S.pKa], ['Équivalences théoriques', S.Ves.map(v => nb(v, 0)).join(' ; ') + ' mL'], ['Sauts (dans l\'ordre)', etats.join(' ; ')], ['pH au volume versé', nb(ph(P.V), 2)],
          ['Formes à ce volume', S.noms.map((nm, k) => nm + ' ' + nb(100 * fr[k], 0) + ' %').join(' ; ')]]);
        dessiner.etat = { mode, sys, etats };
      }

      if(mode === 'tampon'){
        // pour aller plus loin : 100 mL de tampon (acide + base conjuguée à Cb chacun, pH = pKa) ou d'eau pure, ajout d'acide chlorhydrique à 1 mol/L
        const pk = P.pka < 0.05 ? 4.8 : P.pka, Cb = Math.pow(10, P.cb), Vt0 = 100, Vm = 10;
        const phT = v => { const Vt = Vt0 + v; return pH(2 * Cb * Vt0 / Vt, [pk], Cb * Vt0 / Vt, 1 * v / Vt); };
        const phE = v => { const Vt = Vt0 + v; return pH(0, [], 0, 1 * v / Vt); };
        const g = { x: gx, y: 30, l: gl, h: H - 84 };
        const G = I.graphe(T, g, { xmin: 0, xmax: Vm, ymin: 0, ymax: 14, nx: 5, ny: 7, fmtX: v => nb(v, 0), fmtY: v => nb(v, 0), titreY: PH, titreX: compact ? 'HCl à 1 mol/L ajouté (mL)' : 'acide chlorhydrique à 1 mol/L ajouté (mL)' });
        [[phE, C.accent], [phT, T.chap]].forEach(([fn, c]) => { const q = []; for(let i = 0; i <= 300; i++){ const v = Vm * i / 300; q.push([v, fn(v)]); } trace(ctx, G, q, c, 2.6); point(ctx, G, P.ajout, fn(P.ajout), c, 5); });
        legende(ctx, C, g.x + g.l - (compact ? 200 : 240), g.y + 14, [['tampon : acide + base conjuguée', T.chap], ['eau pure', C.accent]]);
        const capa = Cb * Vt0 / 1;   // mL d'acide à 1 mol/L qui consomment toute la base
        badge(P.ajout < capa * 0.8 ? 'Le mélange modère la variation du pH tant qu\'il reste de la base à consommer' : 'Toute la base conjuguée est consommée : le pH chute', P.ajout < capa * 0.8 ? '' : 'critique');
        info([['pH initial du mélange (≈ pKa)', nb(phT(0), 2)], ['pH du mélange après l\'ajout', nb(phT(P.ajout), 2)], ['pH de l\'eau pure après le même ajout', nb(phE(P.ajout), 2)], ['Volume d\'acide qui épuise la base', nb(capa, 1) + ' mL'], ['Concentrations de l\'acide et de la base', I.sci(Cb, 2) + ' mol/L chacun']]);
        dessiner.etat = { mode };
      }
    }
    window.drawAcb = dessiner;

    const DEFAUTS = { titrage: { V: 10, pka: 4.8, ca: -1, cb: -1, esp: 'acide', ind: 4 }, cond: { V: 5, pka: 0, ca: -1.3, cb: -1, eau: 80, corr: true }, successif: { V: 30, sys: 'poly' }, tampon: { pka: 4.8, cb: -1 } };
    function regler(D){ Object.keys(D).forEach(c => { const e = $(c); if(!e) return; if(e.type === 'checkbox') e.checked = D[c]; else e.value = D[c]; }); }
    document.querySelectorAll('#acb-simu [data-acb-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.acbMode;
      $('V').max = 60; regler(DEFAUTS[mode] || {});
      document.querySelectorAll('#acb-simu [data-acb-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) && !(/^pk\d$/.test(c) && $('sys').value !== 'poly') ? '' : 'none'; });
      dessiner();
    }));
    // changer d'espèce titrée ou de système remet des valeurs typiques
    $('esp').addEventListener('change', () => { regler($('esp').value === 'base' ? { pka: 9.2, V: 10 } : { pka: 4.8, V: 10 }); dessiner(); });
    $('sys').addEventListener('change', () => { ['pk1', 'pk2', 'pk3'].forEach(c => { $(c + '-ctrl').style.display = $('sys').value === 'poly' ? '' : 'none'; }); regler({ V: $('sys').value === 'poly' ? 30 : 15 }); dessiner(); });
    document.querySelectorAll('#acb-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', dessiner));
    lire();
  })();
})();
