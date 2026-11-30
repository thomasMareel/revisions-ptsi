/* ===== Ondes électromagnétiques et conducteurs, 2ᵉ année (oemcond, préfixe oec) =====
   Schémas interactifs du cours (§4 effet de peau ; §6 onde stationnaire devant un miroir ; §7 modes d'une
   cavité) et simulateur « Ondes et conducteurs » : effet de peau (conductivité et fréquence réglables,
   validité du modèle), réflexion sur un conducteur parfait (champs, énergie, courant surfacique), cavité
   (modes propres), plasma peu dense (hors programme : propagation ou onde évanescente, réflexion).
   Socle : chapitres/interactif/commun.js. docs/schemas-simulateurs.md. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const C0 = 299792458, EPS0 = 8.8541878128e-12, MU0 = 4e-7 * Math.PI, QE = 1.602176634e-19, ME = 9.1093837e-31;
  const moins = t => String(t).replace(/-/g, '−');
  // longueur lisible : 3 chiffres significatifs, unité adaptée
  function lg(m){
    const a = Math.abs(m);
    if(a >= 1e3) return nb(m / 1e3, a >= 1e4 ? 0 : 1) + ' km';
    if(a >= 1) return nb(m, a >= 100 ? 0 : a >= 10 ? 1 : 2) + ' m';
    if(a >= 1e-2) return nb(m * 100, a >= 0.1 ? 1 : 2) + ' cm';
    if(a >= 1e-3) return nb(m * 1e3, 2) + ' mm';
    if(a >= 1e-6) return nb(m * 1e6, a >= 1e-4 ? 0 : a >= 1e-5 ? 1 : 2) + ' µm';
    if(a === 0) return '0';
    return nb(m * 1e9, 0) + ' nm';
  }
  function fq(f){
    const a = Math.abs(f);
    if(a >= 1e9) return nb(f / 1e9, a >= 1e10 ? 0 : 2) + ' GHz';
    if(a >= 1e6) return nb(f / 1e6, a >= 1e7 ? 0 : 2) + ' MHz';
    if(a >= 1e3) return nb(f / 1e3, a >= 1e4 ? 0 : 2) + ' kHz';
    return nb(f, a >= 10 ? 0 : 1) + ' Hz';
  }
  const SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  const p10 = v => '10' + String(Math.round(v)).split('').map(c => SUP[c] || c).join('');
  const MATERIAUX = [['cuivre', 5.96e7], ['aluminium', 3.77e7], ['acier inoxydable', 1.4e6], ['graphite', 7e4], ['eau de mer', 4.8]];

  /* ================= Schémas du cours ================= */

  /* §4 — effet de peau : E(z, t) = E₀ e^(−z/δ) cos(ωt − z/δ), deux exponentielles enveloppes */
  I.figure('oec-peau', {
    titre: 'Effet de peau : champ électrique dans un conducteur, enveloppé par deux exponentielles décroissantes',
    vue: [560, 270], vueEtroite: [360, 270],
    anim: { auto: true, vitesse: 1 },
    reglages: [
      { id: 'm', lib: 'Conducteur', type: 'choix', options: [['0', 'cuivre'], ['1', 'aluminium'], ['2', 'inox']], val: '0' },
      { id: 'lf', lib: 'Fréquence f', min: 1, max: 9, pas: 0.1, val: 1.7, fmt: v => fq(Math.pow(10, v)) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit;
      const sig = MATERIAUX[+P.m][1], fr = Math.pow(10, P.lf), d = Math.sqrt(2 / (MU0 * sig * TAU * fr));
      const x0 = N ? 46 : 70, x1 = f.W - 18, xv = N ? 16 : 22, ya = 150, A = 92, zmax = 5;        // z de 0 à 5δ
      const X = u => x0 + u / zmax * (x1 - x0), Y = v => ya - v * A;
      el('rect', { x: x0, y: ya - A - 12, width: x1 - x0, height: 2 * A + 24, class: 'fl-accent2-soft' });
      el('line', { x1: xv, y1: ya, x2: x1 + 4, y2: ya, class: 'sk-axis' });
      el('line', { x1: x0, y1: ya + A + 14, x2: x0, y2: ya - A - 16, class: 'sk-axis' });
      texte(f.svg, x0 + 6, ya - A - 2, 'E', { class: 'lab-it' });
      texte(f.svg, x1 - 2, ya + 18, 'z', { class: 'lab-it', 'text-anchor': 'end' });
      texte(f.svg, (xv + x0) / 2, ya + A, 'vide', { class: 'lab-muted', 'text-anchor': 'middle' });
      texte(f.svg, x1 - 6, ya - A + 8, MATERIAUX[+P.m][0], { class: 'lab-muted', 'text-anchor': 'end' });
      // graduations en δ et en mètres
      for(let u = 1; u <= zmax; u++){
        el('line', { x1: X(u), y1: ya - 4, x2: X(u), y2: ya + 4, class: 'sk-axis' });
        texte(f.svg, X(u), ya + 18, u === 1 ? 'δ' : u + 'δ', { class: 'lab-it lab-muted', 'text-anchor': 'middle' });
      }
      const env = [], envm = [], courbe = [], ph = TAU * f.t / 2;                                       // une période toutes les 2 s
      for(let i = 0; i <= 200; i++){ const u = zmax * i / 200, e = Math.exp(-u); env.push([X(u), Y(e)]); envm.push([X(u), Y(-e)]); courbe.push([X(u), Y(e * Math.cos(ph - u))]); }
      el('polyline', { points: I.pts(env), class: 'sk-dash' }); el('polyline', { points: I.pts(envm), class: 'sk-dash' });
      el('polyline', { points: I.pts(courbe), class: 'sk-accent', 'stroke-width': 2.2 });
      el('line', { x1: X(1), y1: ya, x2: X(1), y2: Y(Math.exp(-1)), class: 'sk-ink', 'stroke-dasharray': '3 3' });
      texte(f.svg, X(1) + 6, Y(Math.exp(-1)) - 4, 'E₀/e', { class: 'lab-muted' });
      texte(f.svg, x0 - 6, Y(1) + 4, 'E₀', { class: 'lab-accent lab-it', 'text-anchor': 'end' });
      texte(f.svg, 12, 22, 'δ = √(2/(μ₀σω)) = ' + lg(d) + ' à ' + fq(fr), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'vitesse de phase ωδ = ' + I.sci(TAU * fr * d, 2) + ' m/s', { class: 'lab-muted' });
      return {};
    }
  });

  /* §6 — onde stationnaire devant un conducteur parfait : E = 2E₀ sin(kz) sin(ωt), cB = 2E₀ cos(kz) cos(ωt) */
  I.figure('oec-stationnaire', {
    titre: 'Onde stationnaire devant un conducteur parfait : champ électrique, champ magnétique et nœuds',
    vue: [560, 280], vueEtroite: [360, 280],
    anim: { auto: true, vitesse: 1 },
    reglages: [
      { id: 'ir', lib: 'Ondes incidente et réfléchie', type: 'case', val: true },
      { id: 'b', lib: 'Champ magnétique cB', type: 'case', val: false }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit;
      const x0 = N ? 14 : 24, xm = f.W - (N ? 46 : 70), ya = 150, A = 50, nl = 2;                       // z de −2λ à 0
      const X = u => xm + u / nl * (xm - x0), Y = v => ya - v * A;                                       // u en λ (négatif)
      el('rect', { x: xm, y: ya - 2.2 * A - 10, width: f.W - xm, height: 4.4 * A + 20, class: 'fl-axis', opacity: 0.25 });
      el('line', { x1: xm, y1: ya - 2.2 * A - 10, x2: xm, y2: ya + 2.2 * A + 10, class: 'sk-ink', 'stroke-width': 2 });
      texte(f.svg, xm + 6, ya + 2.2 * A + 4, 'miroir', { class: 'lab-muted' });
      el('line', { x1: x0, y1: ya, x2: xm, y2: ya, class: 'sk-axis' });
      texte(f.svg, xm - 4, ya + 16, 'z = 0', { class: 'lab-muted', 'text-anchor': 'end' });
      const wt = TAU * f.t / 3, k = TAU;                                                                 // une période toutes les 3 s
      const trace = (fn, cls, w, tiret) => { const p = []; for(let i = 0; i <= 240; i++){ const u = -nl + nl * i / 240; p.push([X(u), Y(fn(u))]); } el('polyline', { points: I.pts(p), class: cls, 'stroke-width': w, 'stroke-dasharray': tiret || null }); };
      if(P.ir){
        trace(u => Math.cos(wt - k * u), 'sk-accent', 1.1, '5 4');
        trace(u => -Math.cos(wt + k * u), 'sk-accent2', 1.1, '5 4');
      }
      // fuseaux de E
      trace(u => 2 * Math.abs(Math.sin(k * u)), 'sk-dash', 1); trace(u => -2 * Math.abs(Math.sin(k * u)), 'sk-dash', 1);
      if(P.b) trace(u => 2 * Math.cos(k * u) * Math.cos(wt), 'sk-green', 2);
      trace(u => Math.cos(wt - k * u) - Math.cos(wt + k * u), 'sk-accent', 2.4);
      // nœuds de E (z = −pλ/2)
      for(let p = 0; p <= 4; p++){ const u = -p / 2; el('circle', { cx: X(u), cy: ya, r: 4, class: 'fl-accent' }); }
      if(P.b) for(let p = 0; p < 4; p++){ const u = -0.25 - p / 2; el('circle', { cx: X(u), cy: ya, r: 4, class: 'fl-green' }); }
      el('line', { x1: X(-1), y1: ya + 2.2 * A, x2: X(-0.5), y2: ya + 2.2 * A, class: 'sk-ink' });
      texte(f.svg, X(-0.75), ya + 2.2 * A - 6, 'λ/2', { class: 'lab-it', 'text-anchor': 'middle' });
      texte(f.svg, 12, 22, N ? 'E = 2E₀ sin(kz) sin(ωt)' : 'E = 2E₀ sin(kz) sin(ωt) : nœud sur le miroir, puis tous les λ/2', { class: 'lab-b' });
      texte(f.svg, 12, 40, P.ir ? (N ? 'tirets : incidente, réfléchie' : 'tirets : onde incidente (rouge) et réfléchie (bleu), r = −1') : (P.b ? 'vert : cB, maximal là où E est nul' : 'enveloppe |2E₀ sin kz| en tirets'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — modes propres d'une cavité entre deux plans conducteurs : L = n λ/2 */
  I.figure('oec-cavite', {
    titre: 'Modes propres d\'une cavité entre deux plans conducteurs parfaits',
    vue: [560, 250], vueEtroite: [360, 250],
    anim: { auto: true, vitesse: 1 },
    reglages: [
      { id: 'n', lib: 'Mode n', min: 1, max: 6, pas: 1, val: 2, fmt: v => nb(v, 0) },
      { id: 'L', lib: 'Longueur L de la cavité', min: 5, max: 60, pas: 1, val: 30, fmt: v => nb(v, 0) + ' cm' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, n = P.n;
      const x0 = N ? 30 : 60, x1 = f.W - (N ? 30 : 60), ya = 140, A = 70;
      const X = u => x0 + u * (x1 - x0), Y = v => ya - v * A;
      [x0, x1].forEach(x => { el('rect', { x: x - (x === x0 ? 12 : 0), y: ya - A - 18, width: 12, height: 2 * A + 36, class: 'fl-axis', opacity: 0.45 }); });
      el('line', { x1: x0, y1: ya, x2: x1, y2: ya, class: 'sk-axis' });
      const wt = TAU * f.t * n / 4;                                                                      // pulsation ∝ n
      const p = [], e1 = [], e2 = [];
      for(let i = 0; i <= 240; i++){ const u = i / 240, s = Math.sin(n * Math.PI * u); p.push([X(u), Y(s * Math.cos(wt))]); e1.push([X(u), Y(Math.abs(s))]); e2.push([X(u), Y(-Math.abs(s))]); }
      el('polyline', { points: I.pts(e1), class: 'sk-dash' }); el('polyline', { points: I.pts(e2), class: 'sk-dash' });
      el('polyline', { points: I.pts(p), class: 'sk-accent', 'stroke-width': 2.4 });
      for(let q = 0; q <= n; q++) el('circle', { cx: X(q / n), cy: ya, r: 3.5, class: 'fl-accent' });
      texte(f.svg, x0, ya + A + 34, 'z = 0', { class: 'lab-muted', 'text-anchor': 'middle' });
      texte(f.svg, x1, ya + A + 34, 'z = L', { class: 'lab-muted', 'text-anchor': 'middle' });
      const L = P.L / 100, fn = n * C0 / (2 * L);
      texte(f.svg, 12, 22, 'L = ' + n + ' × λ/2, d\'où λ = 2L/n = ' + lg(2 * L / n), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'fₙ = n c/(2L) = ' + fq(fn) + (N ? '' : ' ; écart entre modes voisins c/(2L) = ' + fq(C0 / (2 * L))), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('oec-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'peau', t = 0;
    const P = {};
    const CTRL = {
      peau: ['ls', 'lf', 'B', 'anim'],
      reflexion: ['ghz', 'E0', 'ir', 'B', 'anim'],
      cavite: ['L', 'n', 'anim'],
      plasma: ['lne', 'lfp', 'anim']
    };
    const TOUS = ['ls', 'lf', 'ghz', 'E0', 'ir', 'B', 'L', 'n', 'lne', 'lfp', 'anim'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      const sig = Math.pow(10, P.ls), mat = MATERIAUX.reduce((a, m) => Math.abs(Math.log10(m[1]) - P.ls) < Math.abs(Math.log10(a[1]) - P.ls) ? m : a);
      const proche = Math.abs(Math.log10(mat[1]) - P.ls) < 0.15;
      $('ls-val').textContent = I.sci(sig, 2) + ' S/m' + (proche ? ' (' + mat[0] + ')' : '');
      $('lf-val').textContent = fq(Math.pow(10, P.lf));
      $('ghz-val').textContent = nb(P.ghz, 1) + ' GHz';
      $('E0-val').textContent = nb(P.E0, 0) + ' V/m';
      $('L-val').textContent = nb(P.L, 0) + ' cm';
      $('n-val').textContent = nb(P.n, 0);
      $('lne-val').textContent = p10(P.lne) + ' m⁻³';
      $('lfp-val').textContent = fq(Math.pow(10, P.lfp));
      ['ir', 'B', 'anim'].forEach(k => { $(k + '-val').textContent = P[k] ? 'oui' : 'non'; });
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    // courbe d'une fonction sur un graphe
    function courbe(ctx, G, fn, a, b, c, l, tiret, n){
      ctx.strokeStyle = c; ctx.lineWidth = l || 2; ctx.setLineDash(tiret ? [5, 4] : []);
      ctx.beginPath(); n = n || 300;
      for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); }
      ctx.stroke(); ctx.setLineDash([]);
    }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => {
        const tw = ctx.measureText(lib).width;
        ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16;
      });
    }
    // zone grisée (conducteur, plasma) et sa légende
    function zone(ctx, C, G, a, b, lib){
      ctx.fillStyle = C.muted; ctx.globalAlpha = 0.12; ctx.fillRect(G.X(a), G.cadre.y, G.X(b) - G.X(a), G.cadre.h); ctx.globalAlpha = 1;
      ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
      ctx.fillText(lib, G.X(b) - 6, G.cadre.y + 4);
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560;
      const gx = compact ? 48 : 64, gl = W - gx - 16, h1 = Math.round(H * 0.56), g1 = { x: gx, y: 30, l: gl, h: h1 - 64 }, g2 = { x: gx, y: h1 + 22, l: gl, h: H - h1 - 56 };
      const ph = TAU * t / 2;                                                                            // phase affichée : une période toutes les 2 s (ralenti)

      if(mode === 'peau'){
        const sig = Math.pow(10, P.ls), fr = Math.pow(10, P.lf), w = TAU * fr, d = Math.sqrt(2 / (MU0 * sig * w));
        const rap = sig / (EPS0 * w), zm = 5 * d;
        const G = I.graphe(T, g1, { xmin: -zm * 0.25, xmax: zm, ymin: -1.15, ymax: 1.15, nx: compact ? 3 : 5, ny: 2, fmtX: z => z < -1e-30 ? '' : lg(z), fmtY: y => moins(nb(y, 0)), titreY: 'champs dans le conducteur, rapportés à leur valeur en z = 0', titreX: 'z' });
        zone(ctx, C, G, 0, zm, 'conducteur (z > 0)');
        courbe(ctx, G, z => Math.exp(-z / d), 0, zm, C.muted, 1.2, true); courbe(ctx, G, z => -Math.exp(-z / d), 0, zm, C.muted, 1.2, true);
        courbe(ctx, G, z => Math.exp(-z / d) * Math.cos(ph - z / d), 0, zm, C.accent, 2.4);
        if(P.B) courbe(ctx, G, z => Math.exp(-z / d) * Math.cos(ph - z / d - Math.PI / 4), 0, zm, C.accent2, 2);
        ctx.strokeStyle = C.ink; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G.X(d), G.Y(-1.15)); ctx.lineTo(G.X(d), G.Y(1.15)); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.ink; ctx.font = 'italic 13px "Source Serif 4", Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText('δ', G.X(d) + 4, G.Y(-1.15) - 2);
        legende(ctx, C, gx + gl - (compact ? 150 : 210), g1.y + 14, [['E / E(0)', C.accent]].concat(P.B ? [['B / B(0), retard de π/4', C.accent2]] : []).concat([['enveloppe exp(−z/δ)', C.muted, true]]));
        // δ(f) en échelles logarithmiques, pour cette conductivité et les matériaux de référence
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 10, ymin: -7, ymax: 3, nx: compact ? 5 : 10, ny: compact ? 2 : 5, fmtX: v => p10(v), fmtY: v => p10(v), titreY: 'épaisseur de peau δ (m)', titreX: 'f (Hz)' });
        const dl = (s, lf) => Math.log10(Math.sqrt(2 / (MU0 * s * TAU * Math.pow(10, lf))));
        ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y, g2.l, g2.h); ctx.clip();
        MATERIAUX.forEach(m => courbe(ctx, G2, lf => dl(m[1], lf), 0, 10, C.muted, 1, true, 20));
        // limite de validité : ω = σ/ε₀ (au-delà, le courant de déplacement n'est plus négligeable)
        const flim = Math.log10(sig / (EPS0 * TAU));
        if(flim - 2 < 10){ ctx.fillStyle = C.accent; ctx.globalAlpha = 0.1; ctx.fillRect(G2.X(Math.max(0, flim - 2)), g2.y, G2.X(10) - G2.X(Math.max(0, flim - 2)), g2.h); ctx.globalAlpha = 1; }
        courbe(ctx, G2, lf => dl(sig, lf), 0, 10, T.chap, 2.2, false, 20);
        ctx.restore();
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G2.X(P.lf), G2.Y(Math.log10(d)), 5, 0, TAU); ctx.fill();
        ctx.fillStyle = C.muted; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
        ctx.fillText(flim - 2 < 10 ? 'zone rosée : σ < 100 ε₀ω, modèle à revoir' : 'tirets : cuivre, aluminium, inox, graphite, eau de mer', g2.x + 6, g2.y + 4);
        badge(rap > 100 ? 'Bon conducteur : σ ≫ ε₀ω, l\'onde diffuse et s\'éteint sur δ' : 'σ ≈ ε₀ω : courant de déplacement non négligeable', rap > 100 ? '' : 'critique');
        info([['Épaisseur de peau δ = √(2/(μ₀σω))', lg(d)], ['Longueur d\'onde dans le vide λ₀ = c/f', lg(C0 / fr)], ['Rapport σ/(ε₀ω) (≫ 1 requis)', I.sci(rap, 2)],
          ['Vitesse de phase dans le conducteur ωδ', I.sci(w * d, 2) + ' m/s'], ['Amplitude restante à 1 mm', d < 2e-5 ? '≈ 0' : I.sci(Math.exp(-1e-3 / d), 2) + ' × E(0)']]);
      }

      if(mode === 'reflexion'){
        const fr = P.ghz * 1e9, lam = C0 / fr, E0 = P.E0, k = TAU / lam;
        const zmin = -2 * lam, wt = ph;
        const G = I.graphe(T, g1, { xmin: zmin, xmax: lam * 0.5, ymin: -2.3, ymax: 2.3, nx: 5, ny: 4, fmtX: z => moins(nb(z / lam, 1)), fmtY: y => moins(nb(y, 0)), titreY: 'champs rapportés à E₀ (E, cB)', titreX: 'z/λ' });
        zone(ctx, C, G, 0, lam * 0.5, 'métal');
        if(P.ir){ courbe(ctx, G, z => Math.cos(wt - k * z), zmin, 0, C.accent, 1.2, true); courbe(ctx, G, z => -Math.cos(wt + k * z), zmin, 0, C.accent2, 1.2, true); }
        courbe(ctx, G, z => 2 * Math.abs(Math.sin(k * z)), zmin, 0, C.muted, 1, true); courbe(ctx, G, z => -2 * Math.abs(Math.sin(k * z)), zmin, 0, C.muted, 1, true);
        if(P.B) courbe(ctx, G, z => 2 * Math.cos(k * z) * Math.cos(wt), zmin, 0, C.green, 2);
        courbe(ctx, G, z => 2 * Math.sin(k * z) * Math.sin(wt), zmin, 0, C.accent, 2.6);
        for(let p = 0; p <= 4; p++){ ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(-p * lam / 2), G.Y(0), 4, 0, TAU); ctx.fill(); }
        legende(ctx, C, gx + 8, g1.y + 14, [['E / E₀', C.accent]].concat(P.B ? [['cB / E₀', C.green]] : []).concat(P.ir ? [['incidente, réfléchie', C.accent2, true]] : []));
        // énergie : u(z, t) et vecteur de Poynting Π(z, t)
        const G2 = I.graphe(T, g2, { xmin: zmin, xmax: lam * 0.5, ymin: -1.1, ymax: 2.2, nx: 5, ny: 3, fmtX: z => moins(nb(z / lam, 1)), fmtY: y => moins(nb(y, 1)), titreY: 'énergie : u et Π rapportés à ε₀E₀² et ε₀cE₀²', titreX: 'z/λ' });
        zone(ctx, C, G2, 0, lam * 0.5, '');
        courbe(ctx, G2, z => 2 * Math.sin(k * z) ** 2 * Math.sin(wt) ** 2 + 2 * Math.cos(k * z) ** 2 * Math.cos(wt) ** 2, zmin, 0, T.chap, 2.2);
        courbe(ctx, G2, () => 1, zmin, 0, T.chap, 1, true);
        courbe(ctx, G2, z => Math.sin(2 * k * z) * Math.sin(2 * wt), zmin, 0, C.amber, 2);
        legende(ctx, C, gx + 8, g2.y + 14, [['densité u', T.chap], ['moyenne ⟨u⟩ = ε₀E₀²', T.chap, true], ['Poynting Π (selon z)', C.amber]]);
        badge('Réflexion totale : onde stationnaire, ⟨Π⟩ = 0');
        info([['Longueur d\'onde λ = c/f', lg(lam)], ['Distance entre deux nœuds de E', lg(lam / 2)], ['Champ magnétique sur le miroir 2E₀/c', I.sci(2 * E0 / C0, 2) + ' T'],
          ['Courant surfacique jₛ = 2ε₀cE₀ (amplitude)', nb(2 * EPS0 * C0 * E0, 3) + ' A/m'], ['Densité moyenne d\'énergie ε₀E₀²', I.sci(EPS0 * E0 * E0, 2) + ' J/m³']]);
      }

      if(mode === 'cavite'){
        const L = P.L / 100, n = P.n, fn = n * C0 / (2 * L), wt = TAU * t * n / 4;
        const G = I.graphe(T, g1, { xmin: 0, xmax: L, ymin: -1.2, ymax: 1.2, nx: compact ? 4 : 8, ny: 2, fmtX: z => lg(z), fmtY: y => moins(nb(y, 0)), titreY: 'E / Eₘ dans la cavité', titreX: 'z' });
        courbe(ctx, G, z => Math.abs(Math.sin(n * Math.PI * z / L)), 0, L, C.muted, 1, true); courbe(ctx, G, z => -Math.abs(Math.sin(n * Math.PI * z / L)), 0, L, C.muted, 1, true);
        courbe(ctx, G, z => Math.sin(n * Math.PI * z / L) * Math.cos(wt), 0, L, C.accent, 2.6);
        ctx.fillStyle = C.ink; [0, L].forEach(z => ctx.fillRect(G.X(z) - (z ? 0 : 6), g1.y, 6, g1.h));
        for(let q = 0; q <= n; q++){ ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(q * L / n), G.Y(0), 4, 0, TAU); ctx.fill(); }
        // spectre des modes : f_n = n c/(2L)
        const fmax = 10 * C0 / (2 * L);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: fmax, ymin: 0, ymax: 1.2, nx: compact ? 5 : 10, ny: 1, fmtX: v => fq(v), fmtY: null, titreY: 'fréquences propres fₙ = n c/(2L)', titreX: 'f' });
        for(let q = 1; q <= 10; q++){ const x = G2.X(q * C0 / (2 * L)); ctx.strokeStyle = q === n ? C.accent : C.muted; ctx.lineWidth = q === n ? 4 : 2; ctx.beginPath(); ctx.moveTo(x, G2.Y(0)); ctx.lineTo(x, G2.Y(q === n ? 1 : 0.7)); ctx.stroke(); }
        ctx.fillStyle = C.accent; ctx.font = '600 13px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        ctx.fillText('n = ' + n, G2.X(fn), G2.Y(1) - 4);
        badge('Mode ' + n + ' : L = ' + n + ' demi-longueur' + (n > 1 ? 's' : '') + ' d\'onde');
        info([['Fréquence propre fₙ = n c/(2L)', fq(fn)], ['Longueur d\'onde λₙ = 2L/n', lg(2 * L / n)], ['Écart entre deux modes c/(2L)', fq(C0 / (2 * L))],
          ['Nœuds de E (parois comprises)', String(n + 1)], ['Ventres de E', String(n)]]);
      }

      if(mode === 'plasma'){
        const ne = Math.pow(10, P.lne), fr = Math.pow(10, P.lfp), w = TAU * fr, wp = Math.sqrt(ne * QE * QE / (ME * EPS0)), fp = wp / TAU;
        const lam = C0 / fr, k0 = TAU / lam, x2 = 1 - (wp * wp) / (w * w);
        // indice complexe n (n² = 1 − ωp²/ω²) ; r = (1 − n)/(1 + n), τ = 2/(1 + n) (incidence normale)
        const nr = x2 >= 0 ? Math.sqrt(x2) : 0, ni = x2 >= 0 ? 0 : -Math.sqrt(-x2);                     // n = nr + i ni (ni ≤ 0 : décroissance)
        const div = (a, b, c, d) => { const q = c * c + d * d; return [(a * c + b * d) / q, (b * c - a * d) / q]; };
        const r = div(1 - nr, -ni, 1 + nr, ni), tau = div(2, 0, 1 + nr, ni);
        const R = r[0] * r[0] + r[1] * r[1];
        const zmin = -2 * lam, zmax = 2 * lam;
        const G = I.graphe(T, g1, { xmin: zmin, xmax: zmax, ymin: -2.2, ymax: 2.2, nx: 4, ny: 4, fmtX: z => moins(nb(z / lam, 1)), fmtY: y => moins(nb(y, 0)), titreY: 'E / E₀ : vide (z < 0), plasma (z > 0)', titreX: 'z/λ_0' });
        zone(ctx, C, G, 0, zmax, 'plasma');
        // vide : incidente + réfléchie ; plasma : transmise (propagative ou évanescente)
        const Ev = z => Math.cos(ph - k0 * z) + r[0] * Math.cos(ph + k0 * z) - r[1] * Math.sin(ph + k0 * z);
        const Ep = z => Math.exp(k0 * ni * z) * (tau[0] * Math.cos(ph - k0 * nr * z) - tau[1] * Math.sin(ph - k0 * nr * z));
        courbe(ctx, G, z => Math.cos(ph - k0 * z), zmin, 0, C.accent, 1.1, true);
        courbe(ctx, G, Ev, zmin, 0, C.accent, 2.4); courbe(ctx, G, Ep, 0, zmax, C.accent, 2.4);
        const env = z => Math.exp(k0 * ni * z) * Math.hypot(tau[0], tau[1]);
        courbe(ctx, G, env, 0, zmax, C.muted, 1, true); courbe(ctx, G, z => -env(z), 0, zmax, C.muted, 1, true);
        legende(ctx, C, gx + 8, g1.y + 14, [['champ total', C.accent], ['onde incidente', C.accent, true]]);
        // relation de dispersion ω² = ωp² + c²k² (Klein-Gordon), droite de lumière ω = ck
        const fM = Math.max(3 * fp, 1.5 * fr), kM = TAU * fM / C0;
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: kM, ymin: 0, ymax: fM, nx: compact ? 3 : 5, ny: 3, fmtX: v => I.sci(v, 1), fmtY: v => fq(v), titreY: 'relation de dispersion f(k)', titreX: 'k (rad/m)' });
        courbe(ctx, G2, kk => C0 * kk / TAU, 0, kM, C.muted, 1.2, true);
        courbe(ctx, G2, kk => Math.sqrt(wp * wp + C0 * C0 * kk * kk) / TAU, 0, kM, T.chap, 2.2);
        ctx.strokeStyle = C.accent; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G2.X(0), G2.Y(fp)); ctx.lineTo(G2.X(kM), G2.Y(fp)); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.accent; ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText('coupure fₚ', G2.X(kM) - 4, G2.Y(fp) - 2);
        const kp = x2 >= 0 ? k0 * nr : 0;
        ctx.beginPath(); ctx.arc(G2.X(kp), G2.Y(fr), 5, 0, TAU); ctx.fill();
        ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('tirets : lumière dans le vide (ω = ck)', g2.x + 6, g2.y + 4);
        const prop = x2 > 0;
        badge(prop ? 'Hors programme · ω > ωₚ : le plasma transmet (milieu dispersif)' : 'Hors programme · ω < ωₚ : onde évanescente, réflexion totale', 'critique');
        info([['Fréquence plasma fₚ = ωₚ/2π', fq(fp)], [prop ? 'Indice n = √(1 − ωₚ²/ω²)' : 'Profondeur δₑ = c/√(ωₚ² − ω²)', prop ? nb(nr, 3) : lg(C0 / Math.sqrt(wp * wp - w * w))],
          ['Coefficient de réflexion R = |r|²', nb(R, 3)], [prop ? 'Vitesses v_φ = c/n et v_g = cn' : 'Vitesse de phase', prop ? I.sci(C0 / nr, 2) + ' et ' + I.sci(C0 * nr, 2) + ' m/s' : '— (aucune propagation)'],
          ['Exemples', 'ionosphère : fₚ de quelques MHz ; métal : UV']]);
      }
    }
    window.drawOec = dessiner;

    document.querySelectorAll('#oec-simu [data-oec-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.oecMode;
      document.querySelectorAll('#oec-simu [data-oec-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#oec-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => { t += dt; dessiner(); } });
    lire();
  })();
})();
