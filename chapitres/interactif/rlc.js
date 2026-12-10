/* ===== Circuit RLC série, 1ʳᵉ année (rlc, préfixe rlc) =====
   Schémas interactifs du cours (§6 : résonance en intensité, bande passante et phase ; §7 : échanges
   d'énergie entre condensateur et bobine en régime libre) et simulateur « Circuit RLC série » (drawSim) :
   régime libre (tension et courant), réponse à un échelon (dépassement, bande de 5 %), portrait de phase
   en coordonnées réduites avec l'énergie, régime forcé (résonances en intensité et en tension, phases).
   Solutions exactes de l'équation canonique ; réglages par défaut R = 20 Ω, L = 50 mH, C = 10 µF, que
   le cours cite. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');

  /* §6 — I/Imax = 1/√(1 + Q²(u − 1/u)²), φ = −arctan Q(u − 1/u) ; bande passante Δω = ω₀/Q */
  I.figure('rlc-intensite', {
    titre: 'Résonance en intensité : toujours en ω₀, d\'autant plus aiguë que Q est grand',
    vue: [560, 360], vueEtroite: [360, 400],
    reglages: [
      { id: 'q', lib: 'Facteur de qualité Q', min: 0.3, max: 12, pas: 0.1, val: 3.5, fmt: v => nb(v, 1) },
      { id: 'u', lib: 'Pulsation réduite ω/ω₀', min: 0.1, max: 3, pas: 0.01, val: 1.2, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Q = P.q, u = P.u, um = 3;
      const A = v => 1 / Math.sqrt(1 + Q * Q * (v - 1 / v) ** 2), ph = v => -Math.atan(Q * (v - 1 / v));
      const x0 = N ? 40 : 52, x1 = f.W - 14, ya0 = f.H * 0.6, ya1 = 66, yp1 = f.H * 0.6 + 26, yp0 = f.H - 24;
      const X = v => x0 + (x1 - x0) * v / um, YA = a => ya0 - (ya0 - ya1) * a / 1.1, YP = p => (yp0 + yp1) / 2 - (yp0 - yp1) / 2 * p / (Math.PI / 2);
      el('line', { x1: x0, y1: ya0, x2: x1, y2: ya0, class: 'sk-axis' }); el('line', { x1: x0, y1: ya0, x2: x0, y2: ya1 - 6, class: 'sk-axis' });
      el('line', { x1: x0, y1: YP(0), x2: x1, y2: YP(0), class: 'sk-axis' }); el('line', { x1: x0, y1: yp1, x2: x0, y2: yp0, class: 'sk-axis' });
      texte(f.svg, x0 + 6, ya1 - 8, 'I/Imax', { class: 'lab-muted' }); texte(f.svg, x1, ya0 + 14, 'ω/ω₀', { class: 'lab-it', 'text-anchor': 'end' });
      texte(f.svg, x0 - 4, YP(Math.PI / 2) + 4, 'π/2', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, x0 - 4, YP(-Math.PI / 2) + 4, '−π/2', { class: 'lab-muted', 'text-anchor': 'end' });
      texte(f.svg, x0 - 4, YA(1) + 4, '1', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, X(1), ya0 + 14, '1', { class: 'lab-muted', 'text-anchor': 'middle' });
      el('line', { x1: x0, y1: YA(1 / Math.SQRT2), x2: x1, y2: YA(1 / Math.SQRT2), class: 'sk-dash' }); texte(f.svg, x1 - 2, YA(1 / Math.SQRT2) - 4, '1/√2', { class: 'lab-muted', 'text-anchor': 'end' });
      // bande passante : u₁, u₂ = ∓1/(2Q) + √(1 + 1/(4Q²))
      const b = 1 / (2 * Q), u1 = -b + Math.sqrt(1 + b * b), u2 = b + Math.sqrt(1 + b * b);
      el('rect', { x: X(u1), y: ya1, width: X(Math.min(um, u2)) - X(u1), height: ya0 - ya1, class: 'fl-amber', opacity: 0.14 });
      const pa = [], pp = []; for(let i = 1; i <= 400; i++){ const v = um * i / 400; pa.push([X(v), YA(A(v))]); pp.push([X(v), YP(ph(v))]); }
      el('polyline', { points: I.pts(pa), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' }); el('polyline', { points: I.pts(pp), class: 'sk-accent2', 'stroke-width': 2.2, fill: 'none' });
      el('circle', { cx: X(u), cy: YA(A(u)), r: 5.5, class: 'fl-accent' }); el('circle', { cx: X(u), cy: YP(ph(u)), r: 5, class: 'fl-accent' });
      texte(f.svg, 12, 22, 'bande passante Δω = ω₀/Q = ' + nb(1 / Q, 3) + ' ω₀ (de ' + nb(u1, 2) + ' à ' + nb(u2, 2) + ' ω₀)', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'en ' + nb(u, 2) + ' ω₀ : I = ' + nb(A(u), 2) + ' Imax, courant ' + (Math.abs(u - 1) < 0.005 ? 'en phase avec e' : (u < 1 ? 'en avance' : 'en retard') + ' de ' + nb(Math.abs(ph(u)) * 180 / Math.PI, 0) + '° sur e'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — régime libre (condensateur chargé sous U₀) : énergies ½Cu², ½Li², totale ; Q ≈ 2π E/|ΔE| */
  I.figure('rlc-energie', {
    titre: 'Énergie en régime libre : échanges entre condensateur et bobine, pertes par effet Joule',
    vue: [560, 290], vueEtroite: [360, 310],
    reglages: [{ id: 'q', lib: 'Facteur de qualité Q', min: 0.6, max: 15, pas: 0.1, val: 3.5, fmt: v => nb(v, 1) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Q = P.q, sm = 5;      // temps en périodes propres T₀
      const a = 1 / (2 * Q), wp = Math.sqrt(1 - a * a);
      // q(s)/q₀ (lâché sans courant), i en unités de q₀ω₀ ; énergies en unités de E₀ = q₀²/(2C)
      const q = s => { const w = TAU * s; return Math.exp(-a * w) * (Math.cos(wp * w) + a / wp * Math.sin(wp * w)); };
      const i = s => { const w = TAU * s; return -Math.exp(-a * w) * Math.sin(wp * w) / wp; };
      const x0 = N ? 36 : 46, x1 = f.W - 14, y0 = f.H - 28, y1 = 70, X = s => x0 + (x1 - x0) * s / sm, Y = e => y0 - (y0 - y1) * e / 1.05;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [1, 2, 3, 4].forEach(s => texte(f.svg, X(s), y0 + 16, s + ' T₀', { class: 'lab-muted', 'text-anchor': 'middle' }));
      texte(f.svg, x0 - 4, Y(1) + 4, 'E₀', { class: 'lab-muted', 'text-anchor': 'end' });
      const c = (fn, cls, w, tiret) => { const p = []; for(let k = 0; k <= 500; k++){ const s = sm * k / 500; p.push([X(s), Y(fn(s))]); } el('polyline', { points: I.pts(p), class: cls, 'stroke-width': w, fill: 'none', 'stroke-dasharray': tiret ? '5 4' : null }); };
      c(s => q(s) ** 2, 'sk-accent2', 1.8); c(s => i(s) ** 2, 'sk-accent', 1.8); c(s => q(s) ** 2 + i(s) ** 2, 'sk-chap', 2.8); c(s => Math.exp(-2 * a * TAU * s), 'sk-muted', 1.2, true);
      // perte relative sur la première période
      const E1 = q(1) ** 2 + i(1) ** 2, perte = 1 - E1;
      texte(f.svg, 12, 22, N ? 'C (bleu), L (rouge), totale (épais)' : 'condensateur (bleu), bobine (rouge), énergie totale (trait épais) ; tirets : décroissance moyenne', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'perte sur une période : ' + nb(100 * perte, 1) + ' % (1 − exp(−2π/Q) = ' + nb(100 * (1 - Math.exp(-TAU / Q)), 1) + ' %)' + (N ? '' : ' ; si Q ≫ 1, environ 2π/Q = ' + nb(100 * TAU / Q, 1) + ' %'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('rlc-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'libre', t = 0, memo = null;
    const P = {};
    const U0 = 5, E = 5, EM = 2;   // V : charge initiale (libre, portrait), échelon, amplitude du générateur (forcé)
    const CTRL = { libre: ['R', 'L', 'C', 'anim'], echelon: ['R', 'L', 'C', 'anim'], phase: ['R', 'L', 'C', 'anim'], force: ['R', 'L', 'C', 'x'] };
    const TOUS = ['R', 'L', 'C', 'x', 'anim'];
    const L2 = Math.LN2 / Math.LN10;                 // log₁₀ 2 : axe des fréquences de f₀/4 à 4 f₀
    const xRed = v => Math.pow(2, v / 60);           // curseur (−120 à 120) → f/f₀
    const hz = f => f < 1000 ? nb(f, f < 10 ? 2 : f < 100 ? 1 : 0) + ' Hz' : nb(f / 1000, f < 1e4 ? 2 : 1) + ' kHz';
    const duree = s => !isFinite(s) ? 'infinie' : s < 1e-3 ? nb(s * 1e6, s < 1e-5 ? 1 : 0) + ' µs' : s < 1 ? nb(s * 1e3, s < 1e-2 ? 2 : s < 0.1 ? 1 : 0) + ' ms' : nb(s, 2) + ' s';
    const joules = w => w < 1e-3 ? nb(w * 1e6, w < 1e-5 ? 1 : 0) + ' µJ' : nb(w * 1e3, 2) + ' mJ';
    const qual = Q => isFinite(Q) ? nb(Q, Q < 1 ? 3 : Q < 10 ? 2 : 1) : '∞';

    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      const f0 = 1 / (2 * Math.PI * Math.sqrt(P.L * 1e-3 * P.C * 1e-6));
      $('R-val').textContent = nb(P.R, 0) + ' Ω'; $('L-val').textContent = nb(P.L, 0) + ' mH'; $('C-val').textContent = nb(P.C, 1) + ' µF';
      $('x-val').textContent = nb(xRed(P.x), 2) + ' f₀ = ' + hz(xRed(P.x) * f0); $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    // libellés : texte contrôlé par ce fichier (indices en <sub>)
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).innerHTML = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }

    /* Circuit : grandeurs caractéristiques et solutions exactes. Avec a = R/(2L) = ω₀/(2Q), les solutions
       de l'équation homogène sont e^(−at)·C(t) et e^(−at)·S(t), où C'' = (a² − ω₀²) C, C(0) = 1, C'(0) = 0,
       S(0) = 0, S'(0) = 1 : cos, sin/ω_p (pseudo-périodique), 1, t (critique), ch, sh/β (apériodique, écrit
       avec des exponentielles décroissantes pour rester calculable). Régime libre (U₀, i = 0) :
       u = U₀ e^(−at)(C + aS), i = −(U₀/L) e^(−at) S ; échelon E : u = E[1 − e^(−at)(C + aS)], i = (E/L) e^(−at) S. */
    function circuit(){
      const R = P.R, L = P.L * 1e-3, Cf = P.C * 1e-6, w0 = 1 / Math.sqrt(L * Cf), a = R / (2 * L);
      const Q = R > 0 ? Math.sqrt(L / Cf) / R : Infinity, Rc = 2 * Math.sqrt(L / Cf), d = a * a - w0 * w0;
      let type, wp = 0, b = 0;
      if(Math.abs(d) < 1e-9 * w0 * w0) type = 'critique';
      else if(d < 0){ type = R > 0 ? 'pseudo' : 'lc'; wp = Math.sqrt(-d); }
      else { type = 'aperiodique'; b = Math.sqrt(d); }
      const EC = type === 'aperiodique' ? s => (Math.exp(-(a - b) * s) + Math.exp(-(a + b) * s)) / 2 : type === 'critique' ? s => Math.exp(-a * s) : s => Math.exp(-a * s) * Math.cos(wp * s);
      const ES = type === 'aperiodique' ? s => (Math.exp(-(a - b) * s) - Math.exp(-(a + b) * s)) / (2 * b) : type === 'critique' ? s => s * Math.exp(-a * s) : s => Math.exp(-a * s) * Math.sin(wp * s) / wp;
      const r1 = type === 'aperiodique' ? -w0 * w0 / (a + b) : -a;            // racine lente (apériodique)
      const tau = R > 0 ? 2 * L / R : Infinity, T0 = 2 * Math.PI / w0, Tp = wp ? 2 * Math.PI / wp : Infinity;
      // fenêtre : quelques τ (de 2,5 à 12 périodes), 4 périodes sans résistance, 4,5/|r₁| en apériodique
      let tm = type === 'lc' ? 4 * T0 : type === 'pseudo' ? Math.min(Math.max(4 * tau, 2.5 * T0), 12 * T0) : type === 'critique' ? 9 / w0 : 4.5 / -r1;
      const pas = I.pasRond(tm / 5); tm = Math.ceil(tm / pas - 1e-9) * pas;
      const c = { R, L, Cf, w0, f0: w0 / (2 * Math.PI), a, Q, Rc, type, wp, b, EC, ES, r1, tau, T0, Tp, tm, pas, nx: Math.round(tm / pas) };
      // durée du régime transitoire à 5 % : dernier instant où |e^(−at)(C + aS)| dépasse 0,05 (même valeur en
      // régime libre et pour l'échelon) ; courant maximal (en unités de U₀/L·s) sur la fenêtre
      const cle = [R, P.L, P.C].join('|');
      if(!memo || memo.cle !== cle){
        let t5 = Infinity;
        if(type !== 'lc'){
          const env = type === 'pseudo' ? Math.log(20 * w0 / wp) / a : 12 / -r1;            // majorant
          const n = Math.min(80000, Math.max(4000, Math.ceil(env / (type === 'pseudo' ? Tp / 60 : env / 4000))));
          t5 = 0;
          for(let k = n; k >= 0; k--){ const s = env * k / n; if(Math.abs(EC(s) + a * ES(s)) > 0.05){ t5 = env * Math.min(n, k + 1) / n; break; } }
        }
        let smax = 0; for(let k = 0; k <= 3000; k++){ const v = Math.abs(ES(tm * k / 3000)); if(v > smax) smax = v; }
        memo = { cle, t5, smax };
      }
      c.t5 = memo.t5; c.imax = memo.smax / L;   // × U₀ (ou E) pour avoir le courant maximal
      return c;
    }
    function axeTemps(c){
      const k = c.tm < 2e-3 ? 1e6 : c.tm < 2 ? 1e3 : 1, u = k === 1e6 ? 'µs' : k === 1e3 ? 'ms' : 's', p = c.pas * k, dec = p >= 1 ? 0 : p >= 0.1 ? 1 : 2;
      return { fmt: v => nb(v * k, dec), titre: 't (' + u + ')' };
    }
    // borne d'axe « ronde » dont la moitié l'est aussi (graduations en 0, max/2, max) ; décimales de ces graduations
    const rond = v => { const p = I.pasRond(v / 4); return Math.ceil(v / (2 * p) - 1e-9) * 2 * p; };
    const dec = m => { const p = m / 2; return Math.abs(p - Math.round(p)) < 1e-9 ? 0 : Math.abs(10 * p - Math.round(10 * p)) < 1e-9 ? 1 : 2; };
    const amp = a => Math.abs(a) >= 1 ? I.sci(a, 2) + ' A' : I.sci(1000 * a, 2) + ' mA';
    function legende(ctx, C, x, y, items, aDroite){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textBaseline = 'middle';
      const lmax = Math.max(...items.map(it => ctx.measureText(it[0]).width)) + 34;
      if(aDroite) x -= lmax;
      ctx.textAlign = 'left';
      items.forEach(([lib, c, tiret]) => { ctx.fillStyle = C.paper; ctx.globalAlpha = 0.88; ctx.fillRect(x - 4, y - 8, lmax, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    function courbe(ctx, G, fn, a, b, c, lw, tiret, n){
      ctx.strokeStyle = c; ctx.lineWidth = lw || 2.4; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); n = n || 600;
      for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); }
      ctx.stroke(); ctx.setLineDash([]);
    }
    function curseur(ctx, C, G, g, x){ ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G.X(x), g.y); ctx.lineTo(G.X(x), g.y + g.h); ctx.stroke(); ctx.setLineDash([]); }
    function point(ctx, x, y, c, r){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r || 4.5, 0, 2 * Math.PI); ctx.fill(); }
    function etiquette(ctx, C, txt, x, y, al){ ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = al || 'left'; ctx.textBaseline = 'bottom'; ctx.fillStyle = C.ink; if(typeof __texteDetoure === 'function') __texteDetoure(ctx, txt, x, y); else ctx.fillText(txt, x, y); }
    function badgeRegime(c){
      const rc = nb(c.Rc, 0) + ' Ω';
      if(c.type === 'lc') return badge('Oscillateur harmonique (R = 0) : oscillations non amorties, de période T₀ = 2π√(LC)', 'pseudo');
      if(Math.abs(c.Q - 0.5) < 0.015) return badge('Voisin du régime critique : Q ≈ 1/2 (R ≈ ' + rc + '), retour le plus rapide sans dépassement', 'critique');
      if(c.Q > 0.5) return badge('Pseudo-périodique : Q = ' + qual(c.Q) + ' > 1/2 (régime critique pour R = ' + rc + ')', 'pseudo');
      badge('Apériodique : Q = ' + qual(c.Q) + ' < 1/2 (régime critique pour R = ' + rc + ') : retour lent, sans oscillation', 'aperiodique');
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560, gx = compact ? 50 : 64, gl = W - gx - 18;
      const c = circuit(), ax = axeTemps(c), tc = P.anim ? Math.min(t % (c.tm * 1.08), c.tm) : null;
      const g1 = { x: gx, y: 30, l: gl, h: (H - 120) * 0.58 }, g2 = { x: gx, y: g1.y + g1.h + 50, l: gl, h: (H - 120) * 0.42 };
      const libreU = s => U0 * (c.EC(s) + c.a * c.ES(s)), libreI = s => -U0 / c.L * c.ES(s);
      const echU = s => E * (1 - c.EC(s) - c.a * c.ES(s)), echI = s => E / c.L * c.ES(s);
      const ImA = rond(1000 * U0 * c.imax * 1.12), osc = c.type === 'pseudo' || c.type === 'lc';
      const Tp = c.type === 'pseudo' || c.type === 'lc' ? duree(c.Tp) + (c.type === 'pseudo' ? ' (T₀ = ' + duree(c.T0) + ')' : ' (= T₀)') : 'pas d\'oscillation';

      if(mode === 'libre'){
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: c.tm, ymin: -6, ymax: 6, nx: c.nx, ny: 4, fmtX: ax.fmt, fmtY: v => moins(nb(v, 0)), titreY: 'tension aux bornes de C (V)', titreX: ax.titre });
        if(c.type === 'pseudo'){ courbe(ctx, G1, s => U0 * Math.exp(-s / c.tau), 0, c.tm, C.muted, 1.2, true, 200); courbe(ctx, G1, s => -U0 * Math.exp(-s / c.tau), 0, c.tm, C.muted, 1.2, true, 200); }
        courbe(ctx, G1, libreU, 0, c.tm, T.chap, 2.4, false, 1200);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: c.tm, ymin: -ImA, ymax: osc ? ImA : 0, nx: c.nx, ny: 2, fmtX: ax.fmt, fmtY: v => moins(nb(v, dec(ImA))), titreY: 'intensité du courant (mA)', titreX: ax.titre });
        courbe(ctx, G2, s => 1000 * libreI(s), 0, c.tm, C.accent, 2.2, false, 1200);
        if(c.type === 'pseudo' && !compact) legende(ctx, C, g1.x + g1.l - 8, g1.y + 14, [['u aux bornes de C', T.chap], ['enveloppe ± U₀ e^(−t/τ)', C.muted, true]], true);
        if(tc !== null){ curseur(ctx, C, G1, g1, tc); curseur(ctx, C, G2, g2, tc); point(ctx, G1.X(tc), G1.Y(libreU(tc)), T.chap); point(ctx, G2.X(tc), G2.Y(1000 * libreI(tc)), C.accent); }
        badgeRegime(c);
        info([['Fréquence propre f<sub>0</sub> = 1/(2π√(LC))', hz(c.f0)], ['Facteur de qualité Q', qual(c.Q) + (c.type === 'lc' ? ' (R = 0)' : '')], ['Pseudo-période T<sub>p</sub>', Tp], c.type === 'aperiodique' ? ['Constantes de temps 1/|r₁| et 1/|r₂|', duree(-1 / c.r1) + ' et ' + duree(1 / (c.a + c.b))] : c.type === 'critique' ? ['Constante de temps 1/ω₀', duree(1 / c.w0)] : ['Constante de temps τ = 2L/R', duree(c.tau)], ['Durée du régime transitoire (5 %)', isFinite(c.t5) ? duree(c.t5) : 'infinie (aucune perte)']]);
      }

      if(mode === 'echelon'){
        const D = c.type === 'pseudo' ? Math.exp(-Math.PI * c.a / c.wp) : c.type === 'lc' ? 1 : 0, ym = 2 * Math.ceil(Math.max(1.2 * E, E * (1 + D) * 1.08) / 2);
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: c.tm, ymin: 0, ymax: ym, nx: c.nx, ny: ym / 2, fmtX: ax.fmt, fmtY: v => nb(v, 0), titreY: 'tension aux bornes de C (V)', titreX: ax.titre });
        ctx.fillStyle = C.amber; ctx.globalAlpha = 0.14; ctx.fillRect(g1.x, G1.Y(1.05 * E), g1.l, G1.Y(0.95 * E) - G1.Y(1.05 * E)); ctx.globalAlpha = 1;
        courbe(ctx, G1, () => E, 0, c.tm, C.muted, 1.2, true, 2);
        courbe(ctx, G1, echU, 0, c.tm, T.chap, 2.4, false, 1200);
        if(D > 0 && c.Tp / 2 <= c.tm){ const xm = G1.X(c.Tp / 2), yv = G1.Y(E * (1 + D)); point(ctx, xm, yv, T.chap); etiquette(ctx, C, 'E(1 + D) = ' + nb(E * (1 + D), 2) + ' V', xm + 10, yv + 5); }
        if(isFinite(c.t5) && c.t5 <= c.tm){ const x5 = G1.X(c.t5); ctx.strokeStyle = C.amber; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x5, g1.y + g1.h); ctx.lineTo(x5, G1.Y(0.95 * E)); ctx.stroke(); ctx.setLineDash([]); const dr = x5 + 150 > g1.x + g1.l; etiquette(ctx, C, 't à 5 % = ' + duree(c.t5), dr ? x5 - 6 : x5 + 6, g1.y + g1.h - 6, dr ? 'right' : 'left'); }
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: c.tm, ymin: osc ? -ImA : 0, ymax: ImA, nx: c.nx, ny: 2, fmtX: ax.fmt, fmtY: v => moins(nb(v, dec(ImA))), titreY: 'intensité du courant (mA)', titreX: ax.titre });
        courbe(ctx, G2, s => 1000 * echI(s), 0, c.tm, C.accent, 2.2, false, 1200);
        if(tc !== null){ curseur(ctx, C, G1, g1, tc); curseur(ctx, C, G2, g2, tc); point(ctx, G1.X(tc), G1.Y(echU(tc)), T.chap); point(ctx, G2.X(tc), G2.Y(1000 * echI(tc)), C.accent); }
        badgeRegime(c);
        info([['Facteur de qualité Q', qual(c.Q)], ['Premier dépassement D', c.type === 'pseudo' ? nb(100 * D, 0) + ' % à t = Tp/2 = ' + duree(c.Tp / 2) : c.type === 'lc' ? '100 % (oscillation sans fin)' : 'aucun (Q ≤ 1/2)'], ['Durée du régime transitoire (5 %)', isFinite(c.t5) ? duree(c.t5) : 'infinie (R = 0)'], ['Courant maximal', amp(E * c.imax)], ['Énergie fournie CE<sup>2</sup> (moitié dissipée dans R)', c.R > 0 ? joules(c.Cf * E * E) : 'pas de régime permanent (R = 0)']]);
      }

      if(mode === 'phase'){
        // coordonnées réduites x = u_C/U₀, y = i/I₀ (I₀ = U₀√(C/L)) : x² + y² = énergie / énergie initiale
        const I0 = U0 * Math.sqrt(c.Cf / c.L), fin = tc === null ? c.tm : tc;
        const xr = s => c.EC(s) + c.a * c.ES(s), yr = s => -c.w0 * c.ES(s);
        const s = Math.min((H - 120) * 0.62, compact ? gl : W * 0.5), gp = { x: gx, y: 30, l: s, h: s };
        const unit = v => Math.abs(v - Math.round(v)) < 1e-6 ? moins(nb(v, 0)) : '';
        const G = I.graphe(T, gp, { xmin: -1.5, xmax: 1.5, ymin: -1.5, ymax: 1.5, nx: 6, ny: 6, fmtX: unit, fmtY: unit, titreY: 'i/I_0', titreX: 'u_C/U_0' });
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(G.X(0), G.Y(0), G.X(1) - G.X(0), 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G.X(-1.5), G.Y(0)); ctx.lineTo(G.X(1.5), G.Y(0)); ctx.moveTo(G.X(0), G.Y(-1.5)); ctx.lineTo(G.X(0), G.Y(1.5)); ctx.stroke();
        const n = 1500; ctx.strokeStyle = T.chap; ctx.lineWidth = 2.4; ctx.beginPath();
        for(let k = 0; k <= n; k++){ const q = fin * k / n; k ? ctx.lineTo(G.X(xr(q)), G.Y(yr(q))) : ctx.moveTo(G.X(xr(q)), G.Y(yr(q))); }
        ctx.stroke();
        // sens de parcours : flèche peu après le départ (horaire), point de départ et point courant
        const q1 = Math.min(fin, c.type === 'pseudo' || c.type === 'lc' ? c.Tp / 8 : 0.4 / c.w0), q0 = 0.7 * q1;
        if(fin > 0) I.fleche(ctx, G.X(xr(q0)), G.Y(yr(q0)), G.X(xr(q1)), G.Y(yr(q1)), T.chap, 2.4, 11);
        point(ctx, G.X(1), G.Y(0), C.ink, 4); point(ctx, G.X(xr(fin)), G.Y(yr(fin)), T.chap, 5.5);
        if(!compact){
          const tx = gx + s + 28; ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
          const lignes = [['Départ : point (1, 0)', C.ink], ['condensateur chargé, courant nul', C.muted], ['', null], ['Tirets : cercle du circuit LC', C.muted], ['(R = 0, énergie constante)', C.muted], ['', null],
            [c.type === 'pseudo' ? 'Spirale : à chaque tour,' : c.type === 'lc' ? 'Cercle : énergie conservée' : 'Retour à l\'origine', C.ink], [c.type === 'pseudo' ? 'distance × ' + nb(Math.exp(-c.Tp / c.tau), 2) + ' = e^(−Tp/τ)' : c.type === 'lc' ? 'parcouru en T₀ = ' + duree(c.T0) : 'sans en faire le tour', C.muted], ['', null], ['Sens horaire : si i > 0, u croît', C.muted]];
          let yy = 30 + 14; lignes.forEach(([l, col]) => { if(l){ ctx.fillStyle = col; ctx.fillText(l, tx, yy); } yy += 18; });
        }
        const ge = { x: gx, y: 30 + s + 50, l: gl, h: H - (30 + s + 50) - 40 };
        const Ge = I.graphe(T, ge, { xmin: 0, xmax: c.tm, ymin: 0, ymax: 1, nx: c.nx, ny: 2, fmtX: ax.fmt, fmtY: v => nb(v, 1), titreY: 'énergie / énergie initiale', titreX: ax.titre });
        courbe(ctx, Ge, q => xr(q) ** 2, 0, fin, C.green, 1.4, false, 1200); courbe(ctx, Ge, q => yr(q) ** 2, 0, fin, C.accent, 1.4, true, 1200);
        courbe(ctx, Ge, q => xr(q) ** 2 + yr(q) ** 2, 0, fin, T.chap, 2.6, false, 1200);
        legende(ctx, C, ge.x + ge.l - 8, ge.y + 12, compact ? [['totale', T.chap], ['C', C.green], ['L', C.accent, true]] : [['énergie totale', T.chap], ['condensateur', C.green], ['bobine', C.accent, true]], true);
        if(tc !== null) curseur(ctx, C, Ge, ge, tc);
        const r = c.type === 'pseudo' ? Math.exp(-c.Tp / c.tau) : 1, Ef = xr(fin) ** 2 + yr(fin) ** 2;
        badgeRegime(c);
        info([['Facteur de qualité Q', qual(c.Q)], ['Distance à l\'origine après un tour', c.type === 'pseudo' ? '× ' + nb(r, 3) : c.type === 'lc' ? '× 1 (cercle)' : 'pas de tour'], ['Énergie perdue en une pseudo-période', c.type === 'pseudo' ? nb(100 * (1 - r * r), 1 - r * r < 0.1 ? 1 : 0) + ' %' : c.type === 'lc' ? '0 %' : 'aucune oscillation'], ['Énergie à t = ' + duree(fin) + ' (en énergie initiale)', Ef < 0.01 ? I.sci(Ef, 1) : nb(Ef, 3)], ['Courant de référence I<sub>0</sub> = U<sub>0</sub>√(C/L)', amp(I0)]]);
      }

      if(mode === 'force'){
        // e = E_m cos ωt : I_m = E_m/|Z|, U_C = I_m/(Cω), φ_i = −arctan Q(x − 1/x), φ_uC = φ_i − 90°
        const R = Math.max(c.R, 1), Q = Math.sqrt(c.L / c.Cf) / R, x = xRed(P.x), lx = Math.log10(x);
        const Im = v => EM / (R * Math.sqrt(1 + Q * Q * (v - 1 / v) ** 2)), Uc = v => EM / Math.sqrt((1 - v * v) ** 2 + (v / Q) ** 2), ph = v => -Math.atan(Q * (v - 1 / v)) * 180 / Math.PI;
        const lab = ['f₀/4', 'f₀/2', 'f₀', '2 f₀', '4 f₀'], fx = v => lab[Math.round(v / L2) + 2] || '';
        const hs = H - 170, h1 = hs * 0.4, h2 = hs * 0.3, h3 = hs * 0.3;
        const k1 = { x: gx, y: 30, l: gl, h: h1 }, k2 = { x: gx, y: 30 + h1 + 50, l: gl, h: h2 }, k3 = { x: gx, y: 30 + h1 + h2 + 100, l: gl, h: h3 };
        const o = { xmin: -2 * L2, xmax: 2 * L2, nx: 4, fmtX: fx, titreX: 'f' };
        let ucm = EM; for(let k = 0; k <= 2000; k++){ const v = Math.pow(10, -2 * L2 + 4 * L2 * k / 2000); ucm = Math.max(ucm, Uc(v)); } ucm = Math.max(ucm, Uc(1));
        const imx = rond(1000 * EM / R * 1.1), ucx = rond(1.1 * ucm);
        const G1 = I.graphe(T, k1, Object.assign({ ymin: 0, ymax: imx, ny: 2, fmtY: v => nb(v, dec(imx)), titreY: 'amplitude du courant (mA)' }, o));
        const b2 = 1 / (2 * Q), x1 = -b2 + Math.sqrt(1 + b2 * b2), x2 = b2 + Math.sqrt(1 + b2 * b2);
        const X1 = Math.max(G1.X(Math.log10(x1)), k1.x), X2 = Math.min(G1.X(Math.log10(x2)), k1.x + k1.l);
        if(X2 > X1){ ctx.fillStyle = C.amber; ctx.globalAlpha = 0.14; ctx.fillRect(X1, k1.y, X2 - X1, k1.h); ctx.globalAlpha = 1; }
        courbe(ctx, G1, () => 1000 * EM / R / Math.SQRT2, -2 * L2, 2 * L2, C.muted, 1.2, true, 2);
        courbe(ctx, G1, lv => 1000 * Im(Math.pow(10, lv)), -2 * L2, 2 * L2, C.accent, 2.4, false, 1600);
        point(ctx, G1.X(lx), G1.Y(1000 * Im(x)), C.accent);
        if(!compact) etiquette(ctx, C, 'bande passante Δf = f₀/Q (grisée)', k1.x + k1.l - 6, k1.y + 20, 'right');
        const G2 = I.graphe(T, k2, Object.assign({ ymin: 0, ymax: ucx, ny: 2, fmtY: v => nb(v, dec(ucx)), titreY: 'amplitude de la tension aux bornes de C (V)' }, o));
        courbe(ctx, G2, () => EM, -2 * L2, 2 * L2, C.muted, 1.2, true, 2);
        courbe(ctx, G2, lv => Uc(Math.pow(10, lv)), -2 * L2, 2 * L2, T.chap, 2.4, false, 1600);
        point(ctx, G2.X(lx), G2.Y(Uc(x)), T.chap);
        if(!compact) etiquette(ctx, C, 'tirets : amplitude du générateur (2 V)', k2.x + k2.l - 6, k2.y + 20, 'right');
        const G3 = I.graphe(T, k3, Object.assign({ ymin: -180, ymax: 90, ny: 3, fmtY: v => moins(nb(v, 0)) + '°', titreY: 'déphasage sur e (°)' }, o));
        courbe(ctx, G3, lv => ph(Math.pow(10, lv)), -2 * L2, 2 * L2, C.accent, 2.2, false, 1600);
        courbe(ctx, G3, lv => ph(Math.pow(10, lv)) - 90, -2 * L2, 2 * L2, T.chap, 2.2, true, 1600);
        point(ctx, G3.X(lx), G3.Y(ph(x)), C.accent); point(ctx, G3.X(lx), G3.Y(ph(x) - 90), T.chap);
        legende(ctx, C, k3.x + k3.l - 8, k3.y + 12, [['courant i', C.accent], [compact ? 'tension de C' : 'tension u aux bornes de C', T.chap, true]], true);
        [k1, k2, k3].forEach((k, j) => { const G = [G1, G2, G3][j]; curseur(ctx, C, G, k, lx); });
        if(c.R === 0) badge('R = 0 : amplitude infinie en f₀ (courbes tracées avec R = 1 Ω)', 'critique');
        else if(Q > Math.SQRT1_2) badge('Q = ' + qual(Q) + ' > 1/√2 : résonance en tension près de f₀, résonance en intensité en f₀', 'pseudo');
        else badge('Q = ' + qual(Q) + ' < 1/√2 : pas de résonance en tension ; résonance en intensité en f₀ (toujours)', 'aperiodique');
        const phi = ph(x);
        info([['Fréquence propre f<sub>0</sub> (résonance en intensité)', hz(c.f0)], ['Bande passante Δf = f<sub>0</sub>/Q', hz(c.f0 / Q)], ['Amplitude du courant à f', amp(Im(x)) + ' (en f₀ : ' + amp(EM / R) + ')'], ['Amplitude de u<sub>C</sub> à f', I.sci(Uc(x), 2) + ' V (en f₀ : ' + I.sci(Q * EM, 2) + ' V, Q fois 2 V)'], ['Déphasage du courant sur e à f', (phi >= 0.05 ? '+' : '') + moins(nb(phi, 1)) + '° (' + (Math.abs(phi) < 0.05 ? 'en phase' : phi > 0 ? 'avance' : 'retard') + ')']]);
      }
      dessiner.etat = { mode, Q: c.Q, type: c.type, t5: c.t5 };
    }
    window.drawSim = dessiner;

    document.querySelectorAll('#rlc-simu [data-rlc-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.rlcMode; t = 0;
      document.querySelectorAll('#rlc-simu [data-rlc-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(k => { const el = $(k + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(k) ? '' : 'none'; });
      dessiner(); if(P.anim) I.relancer();
    }));
    document.querySelectorAll('#rlc-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { t = 0; dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    // temps simulé : la fenêtre est parcourue en 6 s environ, quelle que soit la durée du régime transitoire
    I.animer({ joue: () => P.anim && mode !== 'force' && I.affiche(canvas), avance: dt => { const c = circuit(); t += dt * c.tm / 6; dessiner(); } });
    lire();
  })();
})();
