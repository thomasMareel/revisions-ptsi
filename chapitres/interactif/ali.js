/* ===== Amplificateur linéaire intégré et rétroaction, 2ᵉ année (ali, préfixe ali) =====
   Schéma interactif du cours (§9 comparateur à hystérésis : cycle parcouru) et simulateur « ALI réel »
   (intégration numérique du modèle du premier ordre τ ds/dt + s = μ₀ ε, avec saturation ±V_sat et vitesse
   de balayage σ) : amplificateurs non inverseur et inverseur, diagramme de Bode en boucle fermée (produit
   gain × bande constant), comparateurs simple et à hystérésis avec un signal bruité, intégrateur et sa
   dérive. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');
  const fq = f => f >= 1e6 ? nb(f / 1e6, 2) + ' MHz' : f >= 1e3 ? nb(f / 1e3, f >= 1e4 ? 0 : 1) + ' kHz' : nb(f, 0) + ' Hz';
  const duree = s => s >= 1 ? nb(s, 2) + ' s' : s >= 1e-3 ? nb(s * 1e3, s >= 1e-2 ? 0 : 1) + ' ms' : nb(s * 1e6, 0) + ' µs';
  // bruit pseudo-aléatoire reproductible (somme de sinusoïdes de fréquences incommensurables)
  const bruit = t => 0.45 * Math.sin(2 * TAU * 37.3 * t + 1.1) + 0.3 * Math.sin(2 * TAU * 91.7 * t + 0.4) + 0.25 * Math.sin(2 * TAU * 213.9 * t + 2.3);

  /* ================= Schéma du cours ================= */

  /* §9 — comparateurs à hystérésis : inverseur (seuils ±V₀, V₀ = R₁V_sat/(R₁ + R₂), sens horaire) et non
     inverseur (seuils ±(R₁/R₂)V_sat, sens trigonométrique) ; le point de fonctionnement parcourt le cycle */
  I.figure('ali-hyst', {
    titre: 'Comparateurs à hystérésis : caractéristique de transfert et parcours du cycle',
    vue: [560, 300], vueEtroite: [360, 320],
    anim: { auto: true, vitesse: 1 },
    reglages: [
      { id: 'm', lib: 'Montage', type: 'choix', options: [['inv', 'inverseur'], ['ninv', 'non inverseur']], val: 'inv' },
      { id: 'k', lib: 'Rapport R₁/R₂', min: 0.1, max: 0.9, pas: 0.05, val: 0.5, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, inv = P.m === 'inv', v0 = inv ? P.k / (1 + P.k) : P.k;
      const cx = N ? 180 : 170, cy = 165, X = e => cx + e * (N ? 120 : 110), Y = s => cy - s * 90;
      el('line', { x1: X(-1.3), y1: cy, x2: X(1.3), y2: cy, class: 'sk-axis' }); el('line', { x1: cx, y1: Y(1.3), x2: cx, y2: Y(-1.3), class: 'sk-axis' });
      texte(f.svg, X(1.3), cy - 8, 'e / Vsat', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, cx + 6, Y(1.3) + 4, 's', { class: 'lab-it' });
      // branches : inverseur, haut pour e < +V₀ et bas pour e > −V₀ ; non inverseur, bas pour e < +V₀ et haut pour e > −V₀
      const sh = inv ? 1 : -1;
      el('polyline', { points: I.pts([[X(-1.2), Y(sh)], [X(v0), Y(sh)], [X(v0), Y(-sh)], [X(1.2), Y(-sh)]]), class: 'sk-chap', 'stroke-width': 2.4, fill: 'none' });
      el('polyline', { points: I.pts([[X(1.2), Y(-sh)], [X(-v0), Y(-sh)], [X(-v0), Y(sh)], [X(-1.2), Y(sh)]]), class: 'sk-chap', 'stroke-width': 2.4, fill: 'none' });
      [[v0, sh, -sh], [-v0, -sh, sh]].forEach(([e, s0, s1]) => { const ym = (Y(s0) + Y(s1)) / 2, d = s1 > s0 ? -1 : 1; el('polygon', { points: I.pts([[X(e), ym + d * 6], [X(e) - 5, ym - d * 4], [X(e) + 5, ym - d * 4]]), class: 'fl-chap' }); });
      texte(f.svg, X(v0), cy + 18, '+V₀', { class: 'lab-it', 'text-anchor': 'middle' }); texte(f.svg, X(-v0), cy - 8, '−V₀', { class: 'lab-it', 'text-anchor': 'middle' });
      // point de fonctionnement : e = 1,2 V_sat sin φ ; basculement en +V₀ à la montée (φ₁) et en −V₀ à la descente (φ₂)
      const ph = ((TAU * f.t / 6) % TAU + TAU) % TAU, e = 1.2 * Math.sin(ph), p1 = Math.asin(v0 / 1.2), p2 = Math.PI + p1;
      const apres = ph >= p1 && ph < p2, s = inv ? (apres ? -1 : 1) : (apres ? 1 : -1);
      el('circle', { cx: X(e), cy: Y(s), r: 6, class: 'fl-accent' });
      texte(f.svg, 12, 22, N ? (inv ? 'inverseur' : 'non inverseur') + ' : seuils ±' + nb(v0, 2) + ' Vsat' : inv ? 'inverseur : ±V₀ = ±R₁Vsat/(R₁ + R₂) = ±' + nb(v0, 2) + ' Vsat' : 'non inverseur : ±(R₁/R₂) Vsat = ±' + nb(v0, 2) + ' Vsat', { class: 'lab-b' });
      texte(f.svg, 12, 40, (inv ? 'sens horaire' : 'sens trigonométrique') + (N ? ' ; mémoire entre les seuils' : ' ; entre les seuils, la sortie garde son état (mémoire)'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('ali-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'noninv';
    const P = {};
    const CTRL = { noninv: ['G', 'lf', 'E', 'sr'], inv: ['G', 'lf', 'E', 'sr'], bode: ['G', 'fT'], comp: ['k', 'E', 'bn'], integ: ['lf', 'E', 'RC', 'off'] };
    const TOUS = ['G', 'lf', 'E', 'sr', 'fT', 'k', 'bn', 'RC', 'off'];
    const VSAT = 13.5, MU0 = 2e5;
    // valeurs de départ propres à chaque cas, posées au changement de cas
    const DEFAUTS = { noninv: { E: 0.5, lf: 3 }, inv: { E: 0.5, lf: 3 }, bode: {}, comp: { E: 5 }, integ: { E: 1, lf: 3 } };
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
      $('G-val').textContent = nb(P.G, 0); $('lf-val').textContent = fq(Math.pow(10, P.lf)); $('E-val').textContent = nb(P.E, 2) + ' V';
      $('sr-val').textContent = nb(P.sr, 1) + ' V/µs'; $('fT-val').textContent = fq(P.fT * 1e6); $('k-val').textContent = nb(P.k, 2);
      $('bn-val').textContent = nb(P.bn, 2) + ' V'; $('RC-val').textContent = nb(P.RC, 1) + ' ms'; $('off-val').textContent = moins(nb(P.off, 1)) + ' mV';
      $('G-lab').textContent = mode === 'inv' ? 'Gain R₂/R₁ (en valeur absolue)' : 'Gain 1 + R₂/R₁';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function trace(ctx, G, xs, ys, c, l, tiret){ ctx.strokeStyle = c; ctx.lineWidth = l || 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); xs.forEach((x, i) => i ? ctx.lineTo(G.X(x), G.Y(ys[i])) : ctx.moveTo(G.X(x), G.Y(ys[i]))); ctx.stroke(); ctx.setLineDash([]); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    // modèle du premier ordre, saturation et vitesse de balayage : τ ds/dt + s = μ₀ ε, avec ε = a(t) − b·s
    // (linéaire en s) : pas exact s → s∞ + (s − s∞) e^(−k h), puis limitation |Δs| ≤ σ h et ±V_sat (stable
    // quel que soit le pas, malgré la constante de temps très courte de la boucle fermée)
    function simuler(coef, fT, sigma, tmax, n){
      const tau = MU0 / (TAU * fT), dt = tmax / n, ts = [], ss = [], sous = 20, h = dt / sous;
      let s = 0;
      for(let i = 0; i <= 3 * n; i++){                                      // deux périodes d'établissement
        for(let j = 0; j < sous; j++){
          const t = (i - n) * dt + j * h, [a, b] = coef(t), k = (1 + MU0 * b) / tau, sinf = MU0 * a / (1 + MU0 * b);
          let sn = sinf + (s - sinf) * Math.exp(-k * h);
          sn = Math.max(s - sigma * h, Math.min(s + sigma * h, sn));
          s = Math.max(-VSAT, Math.min(VSAT, sn));
        }
        if(i >= n){ ts.push((i - n) * dt); ss.push(s); }
      }
      return { ts, ss };
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560;
      const gx = compact ? 46 : 60, gl = W - gx - 16;

      if(mode === 'noninv' || mode === 'inv'){
        const fT = 1e6, sigma = P.sr * 1e6, f = Math.pow(10, P.lf), E = P.E, G = P.G, Tp = 1 / f;
        // non inverseur : ε = e − s/G ; inverseur (R₂/R₁ = G) : ε = −(G e + s)/(G + 1)
        const e = t => E * Math.sin(TAU * f * t);
        const coef = mode === 'noninv' ? t => [e(t), 1 / G] : t => [-G * e(t) / (G + 1), 1 / (G + 1)];
        const r = simuler(coef, fT, sigma, 2 * Tp, 400);
        const Hid = mode === 'noninv' ? G : -G, ideal = r.ts.map(t => Hid * e(t));
        const vm = Math.max(VSAT * 1.1, E * 1.2);
        const g1 = { x: gx, y: 30, l: gl, h: H - 70 };
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 2 * Tp, ymin: -vm, ymax: vm, nx: 4, ny: 4, fmtX: v => duree(v), fmtY: v => moins(nb(v, 0)), titreY: 'tensions (V)', titreX: 't' });
        ctx.strokeStyle = C.muted; ctx.setLineDash([2, 4]); ctx.lineWidth = 1; [VSAT, -VSAT].forEach(v => { ctx.beginPath(); ctx.moveTo(G1.X(0), G1.Y(v)); ctx.lineTo(G1.X(2 * Tp), G1.Y(v)); ctx.stroke(); }); ctx.setLineDash([]);
        trace(ctx, G1, r.ts, r.ts.map(e), C.green, 2); trace(ctx, G1, r.ts, ideal.map(v => Math.max(-vm, Math.min(vm, v))), C.muted, 1.4, true); trace(ctx, G1, r.ts, r.ss, T.chap, 2.6);
        legende(ctx, C, gx + 8, g1.y + 14, [['entrée e', C.green], ['sortie s (ALI réel)', T.chap], ['sortie idéale ' + (mode === 'noninv' ? 'G·e' : '−G·e'), C.muted, true], ['±Vsat', C.muted, true]]);
        // diagnostics
        const H0 = mode === 'noninv' ? G : G, fc2 = fT / (mode === 'noninv' ? G : G + 1), amp = Math.max(...r.ss.map(Math.abs));
        const pente = TAU * f * Math.min(VSAT, G * E), satur = G * E > VSAT, balay = pente > sigma, bp = f > fc2;
        badge(satur ? 'Saturation : G·E dépasse la tension de saturation, sortie écrêtée' : balay ? 'Vitesse de balayage dépassée : sortie déformée en triangle' : bp ? 'Hors de la bande passante : gain réduit et déphasage' : 'Régime linéaire : s = ' + (mode === 'noninv' ? 'G·e' : '−G·e'), satur || balay || bp ? 'critique' : '');
        info([['Gain en boucle fermée ' + (mode === 'noninv' ? '1 + R₂/R₁' : '−R₂/R₁'), moins(nb(Hid, 0))], ['Fréquence de coupure f_T/' + (mode === 'noninv' ? 'G' : '(G + 1)'), fq(fc2)],
          ['Amplitude de sortie mesurée', nb(amp, 2) + ' V'], ['Pente demandée 2πf·S_m', nb(pente / 1e6, 2) + ' V/µs (σ = ' + nb(P.sr, 1) + ')'], ['Fréquence maximale sans déformation σ/(2πS_m)', fq(sigma / (TAU * Math.min(VSAT, G * E)))]]);
        dessiner.etat = { mode, amp, satur, balay };
      }

      if(mode === 'bode'){
        // |H| = H₀/√(1 + (f/f'_c)²), H₀ ≈ G, f'_c = f_T/G ; boucle ouverte μ₀/√(1 + (f/f_c)²), f_c = f_T/μ₀
        const fT = P.fT * 1e6, G = P.G, fc = fT / MU0;
        const g1 = { x: gx, y: 30, l: gl, h: H - 70 };
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 8, ymin: -20, ymax: 110, nx: 8, ny: 13, fmtX: v => '10' + ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸'][Math.round(v)], fmtY: v => nb(v, 0), titreY: 'gain (dB)', titreX: 'f (Hz)' });
        const lf = [], bo = [], bf = [];
        for(let i = 0; i <= 400; i++){ const x = 8 * i / 400, f = Math.pow(10, x); lf.push(x); bo.push(20 * Math.log10(MU0 / Math.hypot(1, f / fc))); bf.push(20 * Math.log10(G / Math.hypot(1, f * G / fT))); }
        trace(ctx, G1, lf, bo, C.muted, 1.6, true); trace(ctx, G1, lf, bf, T.chap, 2.6);
        [1, 10, 100, 1000].forEach(g => { if(g === G) return; const y = []; lf.forEach(x => y.push(20 * Math.log10(g / Math.hypot(1, Math.pow(10, x) * g / fT)))); trace(ctx, G1, lf, y, C.muted, 1); });
        const xc = Math.log10(fT / G); ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G1.X(xc), G1.Y(20 * Math.log10(G) - 3), 5, 0, TAU); ctx.fill();
        legende(ctx, C, gx + gl - (compact ? 170 : 220), g1.y + 14, [['boucle ouverte μ₀ (fc = ' + fq(fc) + ')', C.muted, true], ['boucle fermée, gain ' + nb(G, 0), T.chap], ['autres gains : 1, 10, 100, 1000', C.muted]]);
        badge('Produit gain × bande constant : G multiplié par la coupure reste égal à fT');
        info([['Gain statique H₀ ≈ 1 + R₂/R₁', nb(G, 0) + ' (' + nb(20 * Math.log10(G), 1) + ' dB)'], ['Coupure en boucle fermée f_T/G', fq(fT / G)], ['Coupure en boucle ouverte f_T/μ₀', fq(fc)],
          ['Produit gain × bande f_T', fq(fT)], ['Sensibilité réduite d\'un facteur 1 + μ₀β', I.sci(1 + MU0 / G, 2)]]);
        dessiner.etat = { mode, fcp: fT / G };
      }

      if(mode === 'comp'){
        // signal lent + bruit ; comparateur simple (seuil 0) et à hystérésis (seuils ±k V_sat, non inverseur)
        const k = P.k, E = P.E, bn = P.bn, n = 1500, Tm = 1;
        const e = t => E * Math.sin(TAU * t / Tm) + bn * bruit(t);
        const ts = [], es = [], s1 = [], s2 = [];
        let etat = -1, bascS = 0, bascH = 0, prec1 = -1;
        for(let i = 0; i <= n; i++){ const t = 2 * Tm * i / n, v = e(t); ts.push(t); es.push(v); const a = v > 0 ? 1 : -1; if(i && a !== prec1) bascS++; prec1 = a; s1.push(a * VSAT);
          const ancien = etat; if(etat < 0 && v > k * VSAT) etat = 1; else if(etat > 0 && v < -k * VSAT) etat = -1; if(i && etat !== ancien) bascH++; s2.push(etat * VSAT); }
        const h1 = (H - 90) / 2, g1 = { x: gx, y: 30, l: gl, h: h1 }, g2 = { x: gx, y: 30 + h1 + 40, l: gl, h: h1 };
        const vm = Math.max(VSAT * 1.1, E + bn + 1);
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 2, ymin: -vm, ymax: vm, nx: 4, ny: 2, fmtX: v => nb(v, 1) + ' s', fmtY: v => moins(nb(v, 0)), titreY: 'comparateur simple (seuil 0)', titreX: 't' });
        trace(ctx, G1, ts, es, C.green, 1.4); trace(ctx, G1, ts, s1, C.accent, 2);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 2, ymin: -vm, ymax: vm, nx: 4, ny: 2, fmtX: v => nb(v, 1) + ' s', fmtY: v => moins(nb(v, 0)), titreY: 'comparateur à hystérésis (seuils ±V₀)', titreX: 't' });
        ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; [k * VSAT, -k * VSAT].forEach(v => { ctx.beginPath(); ctx.moveTo(G2.X(0), G2.Y(v)); ctx.lineTo(G2.X(2), G2.Y(v)); ctx.stroke(); }); ctx.setLineDash([]);
        trace(ctx, G2, ts, es, C.green, 1.4); trace(ctx, G2, ts, s2, T.chap, 2.4);
        badge(bascS > 2 * bascH + 2 ? 'Le bruit fait basculer le comparateur simple : l\'hystérésis l\'immunise' : 'Basculements propres dans les deux cas');
        info([['Seuils ±V₀ = ±(R₁/R₂) V_sat', '±' + nb(k * VSAT, 2) + ' V'], ['Basculements, comparateur simple', String(bascS)], ['Basculements, comparateur à hystérésis', String(bascH)],
          ['Amplitude crête du bruit', nb(bn * 1, 2) + ' V'], ['Condition d\'immunité : bruit crête < V₀', bn < k * VSAT ? 'respectée' : 'non respectée']]);
        dessiner.etat = { mode, bascS, bascH };
      }

      if(mode === 'integ'){
        // intégrateur inverseur : s(t) = s(0) − (1/RC) ∫ (e + V_off) dt, saturé à ±V_sat ; e créneau ±E
        const f = Math.pow(10, P.lf), Tp = 1 / f, RC = P.RC * 1e-3, off = P.off * 1e-3, E = P.E, nP = 6, n = 2400;
        const e = t => ((t / Tp) % 1 < 0.5 ? E : -E);
        const ts = [], es = [], ss = []; let s = E * Tp / (4 * RC);        // départ au sommet : triangle centré sur 0 (sans décalage)
        for(let i = 0; i <= n; i++){ const t = nP * Tp * i / n; ts.push(t); es.push(e(t)); ss.push(s); s = Math.max(-VSAT, Math.min(VSAT, s - (e(t) + off) * (nP * Tp / n) / RC)); }
        const vm = VSAT * 1.1, g1 = { x: gx, y: 30, l: gl, h: H - 70 };
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: nP * Tp, ymin: -vm, ymax: vm, nx: 6, ny: 4, fmtX: v => duree(v), fmtY: v => moins(nb(v, 0)), titreY: 'tensions (V)', titreX: 't' });
        trace(ctx, G1, ts, es, C.green, 1.8); trace(ctx, G1, ts, ss, T.chap, 2.6);
        legende(ctx, C, gx + 8, g1.y + 14, [['entrée e (créneau)', C.green], ['sortie s = −(1/RC)∫e dt', T.chap]]);
        const amp = E * Tp / (4 * RC), derive = Math.abs(off) / RC, tsat = Math.abs(off) > 0 ? (VSAT - amp) / derive : Infinity;
        badge(Math.abs(off) > 0 ? 'Le décalage d\'entrée s\'intègre aussi : la sortie dérive vers la saturation' : (amp > VSAT ? 'Triangle trop ample : saturation' : 'Créneau intégré en triangle'), Math.abs(off) > 0 || amp > VSAT ? 'critique' : '');
        info([['Amplitude du triangle E·T/(4RC)', nb(amp, 2) + ' V'], ['Pente de la sortie E/(RC)', nb(E / RC / 1000, 2) + ' V/ms'], ['Dérive due au décalage V_off/(RC)', nb(derive / 1000, 3) + ' V/ms'],
          ['Saturation atteinte après', isFinite(tsat) ? duree(Math.max(0, tsat)) : 'jamais'], ['Remède', 'résistance en parallèle sur C (pseudo-intégrateur)']]);
        dessiner.etat = { mode, amp };
      }
    }
    window.drawAli = dessiner;

    document.querySelectorAll('#ali-simu [data-ali-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.aliMode;
      document.querySelectorAll('#ali-simu [data-ali-mode]').forEach(x => x.classList.toggle('active', x === b));
      Object.keys(DEFAUTS[mode]).forEach(k => { const e = $(k); e.value = String(DEFAUTS[mode][k]); e.dispatchEvent(new Event('input', { bubbles: true })); });
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#ali-simu .sim-controls input').forEach(inp => inp.addEventListener('input', () => dessiner()));
    lire();
  })();
})();
