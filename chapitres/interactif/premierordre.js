/* ===== Circuits du premier ordre, 1ʳᵉ année (premierordre, préfixe po) =====
   Schémas interactifs du cours (§3 : charge d'un condensateur, tangente à l'origine, 63 % et 5τ ;
   §8 : bilan d'énergie de la charge) et simulateur « Régimes transitoires du premier ordre » : charge et
   décharge d'un RC, établissement et rupture du courant dans une bobine (résistance en parallèle,
   surtension), réponse d'un RC à un signal créneau (niveaux U_max et U_min du régime périodique, §10),
   circuit à deux mailles (générateur de Thévenin équivalent), méthode d'Euler comparée à la solution
   exacte (échelon ou entrée sinusoïdale, stabilité h < 2τ, §9). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');

  /* ================= Schémas du cours ================= */

  /* §3 — u_C(t) = E(1 − e^(−t/τ)) : tangente à l'origine, 63 % à τ, 99 % à 5τ ; point courant réglable */
  I.figure('po-charge', {
    titre: 'Charge d\'un condensateur : constante de temps, tangente à l\'origine et durée du régime transitoire',
    vue: [560, 280], vueEtroite: [360, 300],
    reglages: [
      { id: 'R', lib: 'Résistance R', min: 1, max: 20, pas: 0.5, val: 10, fmt: v => nb(v, 1) + ' kΩ' },
      { id: 's', lib: 'Instant t (en ms)', min: 0, max: 500, pas: 5, val: 100, fmt: v => nb(v, 0) + ' ms' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, E = 5, C = 10e-6, tau = P.R * 1e3 * C, tm = 0.5, ts = P.s / 1000;
      const x0 = N ? 36 : 46, x1 = f.W - 14, y0 = f.H - 30, y1 = 70, X = s => x0 + (x1 - x0) * s / tm, Y = u => y0 - (y0 - y1) * u / (1.1 * E);
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [0.1, 0.2, 0.3, 0.4].forEach(s => texte(f.svg, X(s), y0 + 16, nb(1000 * s, 0), { class: 'lab-muted', 'text-anchor': 'middle' }));
      texte(f.svg, x1, y0 - 6, 't (ms)', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, x0 + 6, y1 - 8, 'u (V)', { class: 'lab-muted' });
      texte(f.svg, x0 - 4, Y(E) + 4, 'E', { class: 'lab-it', 'text-anchor': 'end' });
      el('line', { x1: x0, y1: Y(E), x2: x1, y2: Y(E), class: 'sk-dash' });
      const c = []; for(let i = 0; i <= 300; i++){ const s = tm * i / 300; c.push([X(s), Y(E * (1 - Math.exp(-s / tau)))]); }
      el('polyline', { points: I.pts(c), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      // tangente à l'origine (coupe E en τ), repères τ (63 %) et 5τ (99 %)
      el('line', { x1: X(0), y1: Y(0), x2: X(Math.min(tm, tau)), y2: Y(E * Math.min(tm, tau) / tau), class: 'sk-accent', 'stroke-width': 1.4, 'stroke-dasharray': '5 4' });
      if(tau < tm){ el('line', { x1: X(tau), y1: y0, x2: X(tau), y2: Y(E), class: 'sk-accent', 'stroke-width': 1, 'stroke-dasharray': '3 3' }); texte(f.svg, X(tau) + 4, Y(0.63 * E) + 16, 'τ', { class: 'lab-it lab-accent' }); el('circle', { cx: X(tau), cy: Y(0.632 * E), r: 4, class: 'fl-accent' }); }
      if(5 * tau < tm){ el('line', { x1: X(5 * tau), y1: y0, x2: X(5 * tau), y2: Y(E), class: 'sk-green', 'stroke-width': 1, 'stroke-dasharray': '3 3' }); texte(f.svg, X(5 * tau) + 4, y0 - 8, '5τ', { class: 'lab-it lab-green' }); }
      const u = E * (1 - Math.exp(-ts / tau)), i = E / (P.R * 1e3) * Math.exp(-ts / tau);
      el('circle', { cx: X(ts), cy: Y(u), r: 5.5, class: 'fl-ink' });
      texte(f.svg, 12, 22, N ? 'τ = RC = ' + nb(1000 * tau, 0) + ' ms ; 5τ = ' + nb(5000 * tau, 0) + ' ms' : 'τ = RC = ' + nb(1000 * tau, 0) + ' ms (C = 10 µF, E = 5 V) ; régime établi à 1 % près après 5τ = ' + nb(5000 * tau, 0) + ' ms', { class: 'lab-b' });
      texte(f.svg, 12, 40, (N ? '' : 'à t = ' + nb(1000 * ts, 0) + ' ms : ') + 'u = ' + nb(u, 2) + ' V (' + nb(100 * u / E, 0) + ' %), i = ' + nb(1000 * i, 3) + ' mA', { class: 'lab-muted' });
      return {};
    }
  });

  /* §8 — charge sous E : énergie fournie par la source = énergie stockée + énergie dissipée (moitié-moitié à la fin) */
  I.figure('po-energie', {
    titre: 'Bilan d\'énergie de la charge : la résistance dissipe autant que le condensateur stocke',
    vue: [560, 280], vueEtroite: [360, 320],
    reglages: [{ id: 'x', lib: 'Instant t (en unités de τ)', min: 0, max: 6, pas: 0.05, val: 1, fmt: v => nb(v, 2) + ' τ' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, x = P.x, a = Math.exp(-x);
      // en unités de C E² : fournie (1 − a), stockée (1 − a)²/2, dissipée (1 − a²)/2
      const Wf = 1 - a, Ws = (1 - a) ** 2 / 2, Wd = (1 - a * a) / 2;
      const x0 = N ? 36 : 46, x1 = N ? f.W - 14 : 330, y0 = f.H - 30, y1 = 76, sm = 6, X = s => x0 + (x1 - x0) * s / sm, Y = w => y0 - (y0 - y1) * w / 1.05;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      [1, 2, 3, 4, 5].forEach(s => texte(f.svg, X(s), y0 + 16, s + 'τ', { class: 'lab-muted', 'text-anchor': 'middle' }));
      texte(f.svg, x0 - 4, Y(1) + 4, 'CE²', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, x0 - 4, Y(0.5) + 4, 'CE²/2', { class: 'lab-muted', 'text-anchor': 'end' });
      el('line', { x1: x0, y1: Y(0.5), x2: x1, y2: Y(0.5), class: 'sk-dash' });
      const c = (fn, cls, tiret) => { const p = []; for(let i = 0; i <= 240; i++){ const s = sm * i / 240; p.push([X(s), Y(fn(Math.exp(-s)))]); } el('polyline', { points: I.pts(p), class: cls, 'stroke-width': 2.4, fill: 'none', 'stroke-dasharray': tiret ? '5 4' : null }); };
      c(e => 1 - e, 'sk-ink'); c(e => (1 - e) ** 2 / 2, 'sk-accent'); c(e => (1 - e * e) / 2, 'sk-accent2', true);
      el('line', { x1: X(x), y1: y0, x2: X(x), y2: y1, class: 'sk-muted', 'stroke-width': 1, 'stroke-dasharray': '3 3' });
      // barres (à droite) : fournie = stockée + dissipée
      if(!N){ const bx = 380, bh = (y0 - y1) / 1.05, bw = 50;
        el('rect', { x: bx, y: y0 - bh * Wf, width: bw, height: bh * Wf, class: 'fl-muted-soft' }); texte(f.svg, bx + bw / 2, y0 + 16, 'fournie', { class: 'lab-muted', 'text-anchor': 'middle' });
        el('rect', { x: bx + 70, y: y0 - bh * Ws, width: bw, height: bh * Ws, class: 'fl-accent', opacity: 0.55 }); el('rect', { x: bx + 70, y: y0 - bh * (Ws + Wd), width: bw, height: bh * Wd, class: 'fl-accent2', opacity: 0.5 });
        texte(f.svg, bx + 95, y0 + 16, 'stockée + dissipée', { class: 'lab-muted', 'text-anchor': 'middle' }); }
      texte(f.svg, 12, 22, N ? 'fournie (noir) = stockée (rouge) + dissipée (bleu)' : 'énergie fournie par la source (noir) = stockée dans C (rouge) + dissipée dans R (tirets bleus)', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'à ' + nb(x, 2) + ' τ : fournie ' + nb(Wf, 3) + ', stockée ' + nb(Ws, 3) + ', dissipée ' + nb(Wd, 3) + ' (unités CE²)', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('po-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'rc', t = 0;
    const P = {};
    const CTRL = { rc: ['E', 'R', 'C', 'dech', 'anim'], rl: ['E', 'L', 'Rp', 'anim'], creneau: ['R', 'C', 'f', 'anim'], mailles: ['E', 'R', 'R2', 'C', 'anim'], euler: ['E', 'h', 'sin', 'anim'] };
    const TOUS = ['E', 'R', 'C', 'L', 'Rp', 'f', 'R2', 'h', 'sin', 'dech', 'anim'];
    const ecrire = (id, txt) => { const e = $(id); if(e) e.textContent = txt; };
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      ecrire('E-val', nb(P.E, 1) + ' V'); ecrire('R-val', nb(P.R, 1) + ' kΩ'); ecrire('C-val', nb(P.C, 1) + ' µF'); ecrire('L-val', nb(P.L, 2) + ' H');
      ecrire('Rp-val', nb(P.Rp, 0) + ' Ω'); ecrire('f-val', nb(P.f, 1) + ' Hz'); ecrire('R2-val', nb(P.R2, 1) + ' kΩ'); ecrire('h-val', nb(P.h, 2) + ' τ');
      ecrire('sin-val', P.sin ? 'sinusoïde' : 'échelon'); ecrire('dech-val', P.dech ? 'décharge' : 'charge'); ecrire('anim-val', P.anim ? 'oui' : 'non');
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    // graduations « rondes » : pas de 1, 2, 2,5 ou 5 × 10ⁿ ; k intervalles (au plus n) couvrent vmax
    function echelle(vmax, n){
      const brut = Math.max(vmax, 1e-12) / n, e = Math.pow(10, Math.floor(Math.log10(brut))), m = brut / e;
      const k0 = m <= 1 + 1e-9 ? 1 : m <= 2 + 1e-9 ? 2 : m <= 2.5 + 1e-9 ? 2.5 : m <= 5 + 1e-9 ? 5 : 10, p = k0 * e;
      const dec = Math.max(0, -Math.floor(Math.log10(p) + 1e-9)) + (k0 === 2.5 && p < 10 ? 1 : 0);
      return { p, k: Math.max(1, Math.ceil(vmax / p - 1e-9)), f: v => moins(nb(Math.abs(v) < p * 1e-6 ? 0 : v, dec)) };
    }
    // axe des temps (tm en secondes) gradué en millisecondes rondes
    function axeT(tm, compact){ const s = echelle(1000 * tm, compact ? 4 : 6); return { xmax: s.k * s.p / 1000, nx: s.k, fmtX: v => s.f(1000 * v), titreX: 't (ms)' }; }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    function courbe(ctx, G, fn, a, b, c, lw, tiret, n){ ctx.strokeStyle = c; ctx.lineWidth = lw || 2.4; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); n = n || 400; for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); } ctx.stroke(); ctx.setLineDash([]); }
    function curseur(ctx, C, G, g, x){ ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G.X(x), g.y); ctx.lineTo(G.X(x), g.y + g.h); ctx.stroke(); ctx.setLineDash([]); }
    // niveau horizontal en tirets, étiquette à droite sur un pavé de la couleur de la toile (au-dessus, ou dessous)
    function niveau(ctx, C, G, g, y, lib, dessous){
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(g.x, G.Y(y)); ctx.lineTo(g.x + g.l, G.Y(y)); ctx.stroke(); ctx.setLineDash([]);
      if(!lib) return;
      const x = g.x + g.l - 4, yb = dessous ? G.Y(y) + 17 : G.Y(y) - 4;
      ctx.font = 'italic 500 14px "Source Serif 4", Georgia, serif'; const w = ctx.measureText(lib.replace(/_/g, '')).width;
      ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - w - 3, yb - 14, w + 6, 19); ctx.globalAlpha = 1;
      ctx.fillStyle = C.muted; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
      if(typeof __grandeur === 'function') __grandeur(ctx, lib, x, yb - 2, 14); else ctx.fillText(lib.replace(/_/g, ''), x, yb - 2);
    }
    // créneau : au moins 4 périodes, et jusqu'à 5τ (régime périodique établi) dans la limite de 40 périodes
    const fenetreCreneau = (Tp, tau) => Math.max(4 * Tp, Math.min(5 * tau, 40 * Tp));
    // point repère (x, y) avec ses projections en tirets et une étiquette sous l'axe
    function repere(ctx, C, G, g, x, y, lib, c){
      ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G.X(x), g.y + g.h); ctx.lineTo(G.X(x), G.Y(y)); ctx.lineTo(g.x, G.Y(y)); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(G.X(x), G.Y(y), 4, 0, TAU); ctx.fill();
      ctx.font = 'italic 14px "Source Serif 4", Georgia, serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText(lib, G.X(x) + 5, g.y + g.h - 3);
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560, gx = compact ? 50 : 64, gl = W - gx - 18;
      const g1 = { x: gx, y: 30, l: gl, h: (H - 120) * 0.58 }, g2 = { x: gx, y: g1.y + g1.h + 50, l: gl, h: (H - 120) * 0.42 };

      if(mode === 'rc'){
        const E = P.E, R = P.R * 1e3, Cf = P.C * 1e-6, tau = R * Cf, ax = axeT(6 * tau, compact), tm = ax.xmax, tc = P.anim ? t % (tm * 1.1) : 1.5 * tau;
        const u = s => P.dech ? E * Math.exp(-s / tau) : E * (1 - Math.exp(-s / tau)), i = s => (P.dech ? -1 : 1) * E / R * Math.exp(-s / tau);
        const sy = echelle(1.05 * E, 4);
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: tm, ymin: 0, ymax: sy.k * sy.p, nx: ax.nx, ny: sy.k, fmtX: ax.fmtX, fmtY: sy.f, titreY: 'tension aux bornes de C (V)', titreX: ax.titreX });
        courbe(ctx, G1, u, 0, tm, T.chap); courbe(ctx, G1, s => P.dech ? E * (1 - s / tau) : E * s / tau, 0, tau, C.accent, 1.2, true);
        repere(ctx, C, G1, g1, tau, u(tau), 'τ', C.accent);
        curseur(ctx, C, G1, g1, Math.min(tc, tm));
        const imax = 1000 * E / R, si = echelle(1.05 * imax, 3), ilim = si.k * si.p;
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: tm, ymin: P.dech ? -ilim : 0, ymax: P.dech ? 0 : ilim, nx: ax.nx, ny: si.k, fmtX: ax.fmtX, fmtY: si.f, titreY: 'courant i (mA)', titreX: ax.titreX });
        courbe(ctx, G2, s => 1000 * i(s), 0, tm, C.accent2); curseur(ctx, C, G2, g2, Math.min(tc, tm));
        const s = Math.min(tc, tm), We = P.dech ? 0 : Cf * E * E * (1 - Math.exp(-s / tau)), Ws = Cf * u(s) ** 2 / 2;
        badge(P.dech ? 'Décharge : la tension décroît exponentiellement, le courant change de sens' : 'Charge : la tension est continue, le courant saute à E/R puis décroît');
        info([['Constante de temps τ = RC', nb(1000 * tau, 1) + ' ms'], ['Tension aux bornes de C', nb(u(s), 2) + ' V'], ['Courant', moins(nb(1000 * i(s), 3)) + ' mA'], ['Énergie stockée C u²/2', I.sci(Ws, 2) + ' J'], [P.dech ? 'Énergie initiale C E²/2 (dissipée à la fin)' : 'Énergie fournie par la source', I.sci(P.dech ? Cf * E * E / 2 : We, 2) + ' J']]);
        dessiner.etat = { mode, tau };
      }

      if(mode === 'rl'){
        // bobine réelle (L, r = 10 Ω), R' en parallèle sur la bobine ; fermeture de K à t = 0, ouverture à t₁ = 5τ.
        // K fermé : la source impose E aux bornes de R' ; K ouvert : i_L se referme par R', tension −R' i_L.
        const E = P.E, L = P.L, r = 10, Rp = P.Rp, tau = L / r, tau2 = L / (r + Rp), I0 = E / r, t1 = 5 * tau, I1 = I0 * (1 - Math.exp(-5));
        const ax = axeT(t1 + 6 * tau2 + 0.6 * tau, compact), tm = ax.xmax, tc = P.anim ? t % (tm * 1.1) : 0.5 * tau;
        const iL = s => s < t1 ? I0 * (1 - Math.exp(-s / tau)) : I1 * Math.exp(-(s - t1) / tau2);
        const uR = s => s < t1 ? E : -Rp * iL(s), umin = -Rp * I1;
        const si = echelle(1.08 * 1000 * I0, 3);
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: tm, ymin: 0, ymax: si.k * si.p, nx: ax.nx, ny: si.k, fmtX: ax.fmtX, fmtY: si.f, titreY: 'courant dans la bobine (mA)', titreX: ax.titreX });
        courbe(ctx, G1, s => 1000 * iL(s), 0, tm, T.chap, 2.4, false, 800); curseur(ctx, C, G1, g1, Math.min(tc, tm));
        ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G1.X(t1), g1.y); ctx.lineTo(G1.X(t1), g1.y + g1.h); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.ink; ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText('ouverture de K', G1.X(t1) - 4, g1.y + 4);
        const su = echelle(1.05 * Math.max(-umin, E), 3), kmin = Math.max(1, Math.ceil(-1.05 * umin / su.p - 1e-9)), kmax = Math.max(1, Math.ceil(1.05 * E / su.p - 1e-9));
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: tm, ymin: -kmin * su.p, ymax: kmax * su.p, nx: ax.nx, ny: kmin + kmax, fmtX: ax.fmtX, fmtY: su.f, titreY: 'tension aux bornes de R\' (V)', titreX: ax.titreX });
        courbe(ctx, G2, uR, 0, tm, C.accent, 2.2, false, 800); curseur(ctx, C, G2, g2, Math.min(tc, tm));
        const s = Math.min(tc, tm);
        const surtension = Rp >= 20 * r;     // −R'i_L atteint au moins 20 E
        badge(surtension ? 'Rupture du courant : le courant de la bobine, continu, passe par R\', dont la tension saute de E à une forte valeur négative' : 'Le courant dans la bobine est continu : il s\'établit en τ = L/r et s\'éteint en τ\' = L/(r + R\')', surtension ? 'critique' : '');
        info([['Établissement : τ = L/r (r = 10 Ω)', nb(1000 * tau, 1) + ' ms'], ['Extinction : τ\' = L/(r + R\')', nb(1000 * tau2, 2) + ' ms'], ['Courant établi E/r', nb(1000 * I0, 0) + ' mA'], ['Tension aux bornes de R\' avant / après l\'ouverture', nb(E, 1) + ' V / ' + moins(nb(umin, 0)) + ' V'], ['Courant dans la bobine maintenant', nb(1000 * iL(s), 1) + ' mA']]);
        dessiner.etat = { mode, tau, tau2, umin };
      }

      if(mode === 'creneau'){
        // créneau 0/E (E = 5 V) de période T appliqué à un RC : exponentielles raccordées (§10), calcul exact pas à pas
        const E = 5, tau = P.R * 1e3 * P.C * 1e-6, Tp = 1 / P.f, a = Math.exp(-Tp / (2 * tau)), Umax = E / (1 + a), Umin = a * E / (1 + a);
        const ax = axeT(fenetreCreneau(Tp, tau), compact), tm = ax.xmax, n = 3000, h = tm / n;
        const e = s => ((s % Tp) < Tp / 2) ? E : 0; const us = [[0, 0]]; let u = 0;
        for(let k = 1; k <= n; k++){ const s = k * h, b = Math.exp(-h / tau); u = e(s - h / 2) + (u - e(s - h / 2)) * b; us.push([s, u]); }
        const tc = P.anim ? t % (tm * 1.05) : tm, g = { x: gx, y: 30, l: gl, h: H - 80 };
        const G1 = I.graphe(T, g, { xmin: 0, xmax: tm, ymin: 0, ymax: 6, nx: ax.nx, ny: 3, fmtX: ax.fmtX, fmtY: v => nb(v, 0), titreY: 'tensions (V)', titreX: ax.titreX });
        courbe(ctx, G1, e, 0, tm, C.green, 1.2, false, 2000);
        if(Tp / 2 < 4 * tau){ niveau(ctx, C, G1, g, Umax, 'U_m_a_x'); niveau(ctx, C, G1, g, Umin, 'U_m_i_n', true); }
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2.4; ctx.beginPath(); us.forEach((q, k) => { if(q[0] > tc) return; k ? ctx.lineTo(G1.X(q[0]), G1.Y(q[1])) : ctx.moveTo(G1.X(q[0]), G1.Y(q[1])); }); ctx.stroke();
        legende(ctx, C, compact ? gx + 8 : gx + gl - 210, 46, [['créneau d\'entrée e(t)', C.green], ['tension aux bornes de C', T.chap]]);
        const r = Tp / (2 * tau);
        badge(r >= 5 ? 'Demi-période ≥ 5τ : charges et décharges complètes, on peut y lire τ' : Tp < tau ? 'Période ≪ τ : faible ondulation autour de E/2, le circuit garde la valeur moyenne' : 'Charges incomplètes : régime périodique entre deux niveaux, atteint après quelques τ', r >= 5 ? '' : Tp < tau ? 'aperiodique' : 'pseudo');
        info([['Constante de temps τ', nb(1000 * tau, 2) + ' ms'], ['Demi-période T/2', nb(500 * Tp, 2) + ' ms = ' + nb(r, r < 0.1 ? 3 : 2) + ' τ'], ['Régime périodique : U_max ; U_min', nb(Umax, 2) + ' V ; ' + nb(Umin, 2) + ' V'], ['Ondulation ΔU = U_max − U_min', nb(Umax - Umin, 2) + ' V'], ['Valeur moyenne ⟨u_C⟩ = ⟨e⟩', nb(E / 2, 2) + ' V']]);
        dessiner.etat = { mode, rapport: tau / Tp, Umax, Umin };
      }

      if(mode === 'mailles'){
        // E – R₁ – (C ∥ R₂) : u → E R₂/(R₁ + R₂), τ = (R₁ ∥ R₂) C ; comparé au circuit sans R₂
        const E = P.E, R1 = P.R * 1e3, R2 = P.R2 * 1e3, Cf = P.C * 1e-6, Rth = R1 * R2 / (R1 + R2), Eth = E * R2 / (R1 + R2), tau = Rth * Cf, tau0 = R1 * Cf;
        const ax = axeT(5 * tau0, true), tm = ax.xmax, tc = P.anim ? t % (tm * 1.1) : tm, sy = echelle(1.05 * E, 4);
        const g = { x: gx, y: 30, l: compact ? gl : gl * 0.62, h: H - 80 };
        const G1 = I.graphe(T, g, { xmin: 0, xmax: tm, ymin: 0, ymax: sy.k * sy.p, nx: ax.nx, ny: sy.k, fmtX: ax.fmtX, fmtY: sy.f, titreY: 'tension aux bornes de C (V)', titreX: ax.titreX });
        courbe(ctx, G1, s => E * (1 - Math.exp(-s / tau0)), 0, Math.min(tc, tm), C.accent2, 2, true); courbe(ctx, G1, s => Eth * (1 - Math.exp(-s / tau)), 0, Math.min(tc, tm), T.chap, 2.6);
        legende(ctx, C, gx + 8, 46, [['deux mailles (R₂ branchée)', T.chap], ['sans R₂ (charge simple)', C.accent2, true]]);
        if(!compact){
          // schéma équivalent de Thévenin
          const sx = gx + gl * 0.7, sy0 = 80; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.ink; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
          ctx.strokeRect(sx, sy0, 150, 150); ctx.fillStyle = C.paper; ctx.fillRect(sx - 12, sy0 + 55, 24, 40); ctx.strokeRect(sx - 12, sy0 + 55, 24, 40); ctx.fillRect(sx + 50, sy0 - 8, 50, 16); ctx.strokeRect(sx + 50, sy0 - 8, 50, 16);
          ctx.fillRect(sx + 140, sy0 + 70, 20, 10); ctx.beginPath(); ctx.moveTo(sx + 138, sy0 + 70); ctx.lineTo(sx + 162, sy0 + 70); ctx.moveTo(sx + 138, sy0 + 80); ctx.lineTo(sx + 162, sy0 + 80); ctx.stroke();
          ctx.fillStyle = C.ink; ctx.fillText('Eth = ' + nb(Eth, 2) + ' V', sx + 20, sy0 + 75); ctx.fillText('Rth = R₁R₂/(R₁ + R₂)', sx + 4, sy0 - 22); ctx.fillText('= ' + nb(Rth / 1000, 2) + ' kΩ', sx + 30, sy0 + 22); ctx.fillText('C', sx + 166, sy0 + 75);
          ctx.fillStyle = C.muted; ctx.fillText('générateur équivalent vu par C', sx - 10, sy0 + 172);
        }
        badge('La résistance en dérivation abaisse la valeur finale et accélère la réponse');
        info([['Valeur finale E R₂/(R₁ + R₂)', nb(Eth, 2) + ' V'], ['Constante de temps (R₁ ∥ R₂) C', nb(1000 * tau, 1) + ' ms'], ['Sans R₂ : valeur finale ; τ', nb(E, 1) + ' V ; ' + nb(1000 * tau0, 1) + ' ms'], ['Courant final dans R₁ (et R₂)', nb(1000 * E / (R1 + R2), 3) + ' mA'], ['Durée du régime transitoire (3τ, à 5 %)', nb(3000 * tau, 0) + ' ms']]);
        dessiner.etat = { mode, tau, Eth };
      }

      if(mode === 'euler'){
        // τ du/dt + u = e(t), temps en unités de τ : u_{k+1} = u_k + (h/τ)(e(t_k) − u_k) (§9)
        const E = P.E, r = P.h, sinus = !!P.sin, sx = echelle(sinus ? 12 : Math.max(8, 8 * r), compact ? 4 : 8), tm = sx.k * sx.p;
        const e = x => sinus ? E * Math.sin(x) : E;
        const exact = x => sinus ? E / 2 * (Math.sin(x) - Math.cos(x) + Math.exp(-x)) : E * (1 - Math.exp(-x));     // ωτ = 1
        const pts = [[0, 0]]; let u = 0;
        for(let k = 0; (k + 1) * r <= tm + 1e-9; k++){ u = u + r * (e(k * r) - u); pts.push([(k + 1) * r, u]); }
        let err = 0; pts.forEach(q => { err = Math.max(err, Math.abs(q[1] - exact(q[0]))); });
        const tc = P.anim ? t % (tm * 1.15) : tm, g = { x: gx, y: 30, l: gl, h: H - 80 };
        // échelon : u reste entre 0 et 2E tant que h ≤ 2τ (facteur 1 − h/τ entre −1 et 1)
        const bas = sinus ? -2 : (r > 2 + 1e-9 ? -1 : 0);
        const G = I.graphe(T, g, { xmin: 0, xmax: tm, ymin: bas * E, ymax: 2 * E, nx: sx.k, ny: 2 - bas, fmtX: sx.f, fmtY:v => moins(nb(v, Number.isInteger(v) ? 0 : 1)), titreY: 'tension aux bornes de C (V)', titreX: 't / τ' });
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        if(sinus) courbe(ctx, G, e, 0, tm, C.green, 1.2, false, 600); else niveau(ctx, C, G, g, E, '');
        courbe(ctx, G, exact, 0, tm, T.chap, 2.4, false, 600);
        const vis = pts.filter(q => q[0] <= tc + 1e-9);
        ctx.strokeStyle = C.accent; ctx.lineWidth = 1.6; ctx.beginPath(); vis.forEach((q, k) => k ? ctx.lineTo(G.X(q[0]), G.Y(q[1])) : ctx.moveTo(G.X(q[0]), G.Y(q[1]))); ctx.stroke();
        if(pts.length <= 120){ ctx.fillStyle = C.accent; vis.forEach(q => { ctx.beginPath(); ctx.arc(G.X(q[0]), G.Y(q[1]), 3.2, 0, TAU); ctx.fill(); }); }
        ctx.restore();
        legende(ctx, C, compact ? gx + gl - 176 : gx + gl - 230, 46, [['solution exacte', T.chap], ['méthode d\'Euler, pas h', C.accent]].concat(sinus ? [['entrée e(t) = E sin(t/τ)', C.green]] : []));
        const diverge = r > 2 + 1e-9, f = 1 - r;
        badge(diverge ? 'h > 2τ : le facteur 1 − h/τ dépasse 1 en valeur absolue, la solution numérique diverge' : r > 1 + 1e-9 ? '1 < h/τ ≤ 2 : oscillations purement numériques autour de la vraie solution' : r <= 0.1 + 1e-9 ? 'h ≤ τ/10 : la solution numérique suit la solution exacte ; l\'erreur est proportionnelle à h' : 'Chaque pas suit la pente du début du pas : erreur visible, proportionnelle à h', diverge ? 'critique' : r > 1 + 1e-9 ? 'pseudo' : '');
        let comp;
        if(sinus){ const der = pts.filter(q => q[0] >= tm - TAU); const amp = der.reduce((m, q) => Math.max(m, Math.abs(q[1])), 0); comp = ['Amplitude finale : Euler / exacte E/√2', (diverge ? 'divergence' : nb(amp, 2) + ' V') + ' / ' + nb(E / Math.SQRT2, 2) + ' V']; }
        else { const k = Math.max(1, Math.round(1 / r)), q = pts[Math.min(k, pts.length - 1)]; comp = ['À t = ' + nb(q[0], 2) + ' τ : Euler / exacte', moins(nb(q[1], 2)) + ' V / ' + nb(exact(q[0]), 2) + ' V']; }
        info([['Pas de calcul h', nb(r, 2) + ' τ (' + (pts.length - 1) + ' pas)'], ['Facteur 1 − h/τ (régime libre)', moins(nb(f, 2))], ['Écart maximal à la solution exacte', diverge && err > 10 * E ? 'divergence' : nb(err, 2) + ' V (' + nb(100 * err / E, 1) + ' % de E)'], comp, ['Condition de stabilité', 'h < 2τ']]);
        dessiner.etat = { mode, r, err, diverge };
      }
    }
    window.drawPo = dessiner;

    document.querySelectorAll('#po-simu [data-po-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.poMode; t = 0;
      document.querySelectorAll('#po-simu [data-po-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#po-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { t = 0; dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    // temps simulé : une animation de quelques secondes quelle que soit la constante de temps (mode Euler : en unités de τ)
    I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => {
      const R = P.R * 1e3, Cf = P.C * 1e-6;
      const ech = mode === 'rl' ? P.L / 10 : mode === 'creneau' ? fenetreCreneau(1 / P.f, R * Cf) / 6 : mode === 'euler' ? 1.5 * Math.max(1, P.h) : R * Cf;
      t += dt * ech * (mode === 'creneau' || mode === 'euler' ? 1 : 1.2); dessiner(); } });
    lire();
  })();
})();
