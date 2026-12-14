/* ===== Oscillateurs, 1ʳᵉ année (oscill, préfixe osc) =====
   Schémas interactifs du cours (§6 : les trois régimes libres selon Q ; §10 : résonance en élongation,
   amplitude et phase) et simulateur « Oscillateur masse-ressort amorti » : régime libre, réponse à un
   échelon et temps de réponse, régime forcé (transitoire puis permanent), courbes de résonance en
   élongation et en vitesse, bilan d'énergie du régime libre (E_c, E_p, E_m et portrait de phase, §12).
   Notations du cours : ω₀ = √(k/m), Q = √(km)/α, τ = 2Q/ω₀, u = ω/ω₀.
   Remplace l'ancien simulateur d'index.html (deux modes). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');
  const amplX = (u, Q) => 1 / Math.sqrt((1 - u * u) ** 2 + (u / Q) ** 2);           // |X|/(Fm/k)
  const phaseX = (u, Q) => -Math.atan2(u / Q, 1 - u * u);                            // arg X, de 0 à −π
  // x(t)/x₀ en régime libre, lâché sans vitesse (t en unités de 1/ω₀)
  function libre(s, Q){
    const a = 1 / (2 * Q);
    if(Math.abs(a - 1) < 1e-3) return (1 + s) * Math.exp(-s);
    if(a < 1){ const wp = Math.sqrt(1 - a * a); return Math.exp(-a * s) * (Math.cos(wp * s) + a / wp * Math.sin(wp * s)); }
    const r = Math.sqrt(a * a - 1), r1 = -a + r, r2 = -a - r; return (r1 * Math.exp(r2 * s) - r2 * Math.exp(r1 * s)) / (r1 - r2);
  }
  // temps de réponse à 5 % (en unités de 1/ω₀) : dernier instant où |x/x₀| dépasse 0,05
  function tr5(Q){ let der = 0; const n = 6000, sm = Math.max(40, 30 * Q, 15 / Q); for(let i = 0; i <= n; i++){ const s = sm * i / n; if(Math.abs(libre(s, Q)) > 0.05) der = s; } return der; }
  let TR = null;
  function courbeTR(){ if(!TR){ TR = []; for(let i = 0; i <= 80; i++){ const q = Math.pow(10, -1.3 + 2.6 * i / 80); TR.push([q, tr5(q)]); } } return TR; }
  const regime = Q => Math.abs(Q - 0.5) < 0.006 ? 'critique' : Q > 0.5 ? 'pseudo' : 'aper';

  /* ================= Schémas du cours ================= */

  /* §6 — x(t)/x₀ lâché sans vitesse, avec l'enveloppe ±e^(−t/τ) et la courbe critique de référence */
  I.figure('osc-regimes', {
    titre: 'Régime libre : pseudo-périodique, critique ou apériodique selon le facteur de qualité',
    vue: [560, 280], vueEtroite: [360, 300],
    reglages: [{ id: 'lq', lib: 'Facteur de qualité Q (échelle logarithmique)', min: -1.3, max: 1.3, pas: 0.01, val: 0.7, fmt: v => nb(Math.pow(10, v), 2) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Q = Math.pow(10, P.lq), sm = 30;
      const x0 = N ? 36 : 46, x1 = f.W - 14, ym = (f.H + 52) / 2 + 10, h = (f.H - 92) / 2, X = s => x0 + (x1 - x0) * s / sm, Y = v => ym - h * v;
      el('line', { x1: x0, y1: ym, x2: x1, y2: ym, class: 'sk-axis' }); el('line', { x1: x0, y1: ym + h, x2: x0, y2: ym - h - 6, class: 'sk-axis' });
      texte(f.svg, x1, ym + 16, 'ω₀t', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, x0 - 4, ym - h + 4, '1', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, x0 - 4, ym + h + 4, '−1', { class: 'lab-muted', 'text-anchor': 'end' });
      [10, 20].forEach(s => texte(f.svg, X(s), ym + 16, String(s), { class: 'lab-muted', 'text-anchor': 'middle' }));
      const c = (fn, cls, w, tiret) => { const p = []; for(let i = 0; i <= 500; i++){ const s = sm * i / 500; p.push([X(s), Y(Math.max(-1.05, Math.min(1.05, fn(s))))]); } el('polyline', { points: I.pts(p), class: cls, 'stroke-width': w, fill: 'none', 'stroke-dasharray': tiret ? '5 4' : null }); };
      c(s => libre(s, 0.5), 'sk-axis', 1.2, true);
      const rg = regime(Q);
      if(rg === 'pseudo'){ const tau = 2 * Q; c(s => Math.exp(-s / tau), 'sk-dash', 1.2); c(s => -Math.exp(-s / tau), 'sk-dash', 1.2); }
      c(s => libre(s, Q), 'sk-chap', 2.6);
      const t5 = tr5(Q);
      if(t5 < sm){ el('line', { x1: X(t5), y1: ym - h, x2: X(t5), y2: ym + h, class: 'sk-accent', 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }); const fin = X(t5) > x1 - 40; texte(f.svg, X(t5) + (fin ? -4 : 4), ym - h + 12, '5 %', { class: 'lab-accent', 'text-anchor': fin ? 'end' : 'start' }); }
      const nom = rg === 'critique' ? 'régime critique (Q = 1/2) : retour le plus rapide sans oscillation' : rg === 'pseudo' ? 'Q > 1/2 : régime pseudo-périodique, oscillations dans une enveloppe exponentielle' : 'Q < 1/2 : régime apériodique, retour lent sans oscillation';
      texte(f.svg, 12, 22, N ? (rg === 'critique' ? 'régime critique' : rg === 'pseudo' ? 'pseudo-périodique' : 'apériodique') : nom, { class: 'lab-b' });
      texte(f.svg, 12, 40, 'réponse à 5 % : ω₀t = ' + nb(t5, 1) + (N ? '' : (rg === 'pseudo' ? ' ; pseudo-période ' + nb(TAU / Math.sqrt(1 - 1 / (4 * Q * Q)), 2) + '/ω₀' : '') + ' ; tirets : régime critique'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §10 — résonance en élongation : |X|/(Fm/k) et déphasage en fonction de u = ω/ω₀ */
  I.figure('osc-resonance', {
    titre: 'Résonance en élongation : amplitude et déphasage en fonction de la pulsation réduite',
    vue: [560, 360], vueEtroite: [360, 400],
    reglages: [
      { id: 'q', lib: 'Facteur de qualité Q', min: 0.3, max: 8, pas: 0.05, val: 2, fmt: v => nb(v, 2) },
      { id: 'u', lib: 'Pulsation réduite u = ω/ω₀', min: 0.05, max: 2.5, pas: 0.01, val: 0.8, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Q = P.q, u = P.u, um = 2.6, am = Math.max(1.2, Math.min(9, amplX(Math.sqrt(Math.max(0.01, 1 - 1 / (2 * Q * Q))), Q) * 1.12));
      const x0 = N ? 40 : 52, x1 = f.W - 14, ya0 = f.H * 0.62, ya1 = 66, yp0 = f.H - 26, yp1 = f.H * 0.62 + 22;
      const X = v => x0 + (x1 - x0) * v / um, YA = a => ya0 - (ya0 - ya1) * a / am, YP = p => yp1 + (yp0 - yp1) * (-p) / Math.PI;
      el('line', { x1: x0, y1: ya0, x2: x1, y2: ya0, class: 'sk-axis' }); el('line', { x1: x0, y1: ya0, x2: x0, y2: ya1 - 6, class: 'sk-axis' });
      el('line', { x1: x0, y1: yp1, x2: x1, y2: yp1, class: 'sk-axis' }); el('line', { x1: x0, y1: yp1, x2: x0, y2: yp0, class: 'sk-axis' });
      texte(f.svg, x0 + 6, ya1 - 6, 'amplitude / (Fm/k)', { class: 'lab-muted' }); texte(f.svg, x1, ya0 + 14, 'u', { class: 'lab-it', 'text-anchor': 'end' });
      texte(f.svg, x0 - 4, YP(-Math.PI / 2) + 4, '−π/2', { class: 'lab-muted', 'text-anchor': 'end' }); texte(f.svg, x0 - 4, YP(-Math.PI) + 4, '−π', { class: 'lab-muted', 'text-anchor': 'end' });
      texte(f.svg, x0 - 4, YA(1) + 4, '1', { class: 'lab-muted', 'text-anchor': 'end' }); el('line', { x1: x0, y1: YA(1), x2: x1, y2: YA(1), class: 'sk-dash' });
      el('line', { x1: X(1), y1: ya0, x2: X(1), y2: ya1, class: 'sk-dash' }); texte(f.svg, X(1), ya0 + 14, '1', { class: 'lab-muted', 'text-anchor': 'middle' });
      el('line', { x1: x0, y1: YP(-Math.PI / 2), x2: x1, y2: YP(-Math.PI / 2), class: 'sk-dash' });
      const pa = [], pp = []; for(let i = 1; i <= 400; i++){ const v = um * i / 400; pa.push([X(v), YA(Math.min(am, amplX(v, Q)))]); pp.push([X(v), YP(phaseX(v, Q))]); }
      el('polyline', { points: I.pts(pa), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' }); el('polyline', { points: I.pts(pp), class: 'sk-accent2', 'stroke-width': 2.4, fill: 'none' });
      const A = amplX(u, Q), ph = phaseX(u, Q);
      el('circle', { cx: X(u), cy: YA(Math.min(am, A)), r: 5.5, class: 'fl-accent' }); el('circle', { cx: X(u), cy: YP(ph), r: 5, class: 'fl-accent' });
      el('line', { x1: X(u), y1: ya0, x2: X(u), y2: YA(Math.min(am, A)), class: 'sk-accent', 'stroke-width': 1, 'stroke-dasharray': '3 3' });
      const res = Q > 1 / Math.SQRT2, ur = res ? Math.sqrt(1 - 1 / (2 * Q * Q)) : 0;
      if(res){ el('circle', { cx: X(ur), cy: YA(Math.min(am, amplX(ur, Q))), r: 4, class: 'fl-green' }); }
      texte(f.svg, 12, 22, res ? (N ? 'résonance en u = ' + nb(ur, 2) : 'Q > 1/√2 : résonance en u = √(1 − 1/(2Q²)) = ' + nb(ur, 2) + ', amplitude ' + nb(amplX(ur, Q), 2) + ' Fm/k') : (N ? 'pas de résonance' : 'Q < 1/√2 : pas de résonance en élongation, l\'amplitude décroît'), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'en u = ' + nb(u, 2) + ' : amplitude ' + nb(A, 2) + ' Fm/k, déphasage ' + moins(nb(ph * 180 / Math.PI, 0)) + '°', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('osc-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'libre', t = 0;
    const P = {}, X0 = 0.05, FM = 1;
    const CTRL = { libre: ['m', 'k', 'a', 'anim'], echelon: ['m', 'k', 'a', 'anim'], force: ['m', 'k', 'a', 'w', 'anim'], resonance: ['m', 'k', 'a', 'w'], energie: ['m', 'k', 'a', 'anim'] };
    const TOUS = ['m', 'k', 'a', 'w', 'anim'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('m-val').textContent = nb(P.m, 1) + ' kg'; $('k-val').textContent = nb(P.k, 0) + ' N/m'; $('a-val').textContent = nb(P.a, 1) + ' N·s/m'; $('w-val').textContent = nb(P.w, 1) + ' rad/s'; $('anim-val').textContent = P.anim ? 'oui' : 'non';
      P.w0 = Math.sqrt(P.k / P.m); P.Q = P.a > 0 ? Math.sqrt(P.k * P.m) / P.a : Infinity; P.tau = P.a > 0 ? 2 * P.m / P.a : Infinity;
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, tiret]) => { const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 16; });
    }
    // légende sur une ou plusieurs lignes, dans la largeur lmax
    function legendeL(ctx, C, x, y, lmax, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      let cx = x;
      items.forEach(([lib, c, tiret, zone]) => { const tw = ctx.measureText(lib).width + 38; if(cx > x && cx + tw > x + lmax){ cx = x; y += 17; }
        ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(cx - 4, y - 8, tw - 4, 16); ctx.globalAlpha = 1;
        if(zone){ ctx.fillStyle = c; ctx.globalAlpha = 0.3; ctx.fillRect(cx, y - 6, 20, 12); ctx.globalAlpha = 1; ctx.fillStyle = C.ink; ctx.fillText(lib, cx + 26, y); cx += tw; return; }
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx + 20, y); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = C.ink; ctx.fillText(lib, cx + 26, y); cx += tw; });
      return y;
    }
    // m ẍ + α ẋ + k x = F(t), Runge-Kutta 4
    function integrer(x, v, F, tm, n){
      const h = tm / n, out = [[0, x, v]], a = (s, x, v) => (F(s) - P.a * v - P.k * x) / P.m;
      for(let i = 0; i < n; i++){ const s = i * h;
        const k1x = v, k1v = a(s, x, v), k2x = v + h / 2 * k1v, k2v = a(s + h / 2, x + h / 2 * k1x, v + h / 2 * k1v), k3x = v + h / 2 * k2v, k3v = a(s + h / 2, x + h / 2 * k2x, v + h / 2 * k2v), k4x = v + h * k3v, k4v = a(s + h, x + h * k3x, v + h * k3v);
        x += h / 6 * (k1x + 2 * k2x + 2 * k3x + k4x); v += h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v); out.push([s + h, x, v]); }
      return out;
    }
    const pasN = tm => Math.min(40000, Math.max(3000, Math.ceil(tm / (TAU / P.w0) * 60)));
    // trace sous-échantillonnée (au plus 1 500 points)
    function trace(ctx, G, tr, j, c, lw){ const st = Math.max(1, Math.floor(tr.length / 1500)); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); for(let i = 0; i < tr.length; i += st){ const q = tr[i]; i ? ctx.lineTo(G.X(q[0]), G.Y(q[j])) : ctx.moveTo(G.X(q[0]), G.Y(q[j])); } ctx.stroke(); }
    const maxAbs = (tr, j) => tr.reduce((m, q) => Math.max(m, Math.abs(q[j])), 0);
    // dispositif : bâti, ressort, amortisseur, masse à l'abscisse x (échelle e px/m)
    function dispositif(ctx, C, chap, y, xc, xm, e, force){
      ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xc - 150, y - 30); ctx.lineTo(xc - 150, y + 30); ctx.stroke();
      for(let i = 0; i < 6; i++){ ctx.beginPath(); ctx.moveTo(xc - 150, y - 28 + 10 * i); ctx.lineTo(xc - 158, y - 20 + 10 * i); ctx.stroke(); }
      const bx = xc + e * xm;
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(xc - 150, y - 10); const L = bx - 20 - (xc - 150);
      for(let i = 1; i <= 12; i++) ctx.lineTo(xc - 150 + L * i / 13, y - 10 + (i % 2 ? -7 : 7)); ctx.lineTo(bx - 20, y - 10); ctx.stroke();
      // frottement fluide : la masse se déplace dans un bain (teinté si α > 0)
      if(P.a > 0){ ctx.fillStyle = C.accent2; ctx.globalAlpha = Math.min(0.22, 0.04 + 0.01 * P.a); ctx.fillRect(xc - 140, y - 30, 310, 60); ctx.globalAlpha = 1; }
      ctx.fillStyle = chap; ctx.fillRect(bx - 20, y - 24, 40, 48);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xc - 158, y + 30); ctx.lineTo(xc + 170, y + 30); ctx.stroke();
      ctx.setLineDash([3, 3]); ctx.strokeStyle = C.muted; ctx.beginPath(); ctx.moveTo(xc, y - 34); ctx.lineTo(xc, y + 30); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText('équilibre', xc, y - 36);
      if(force) I.fleche(ctx, bx + 20, y, bx + 20 + force, y, C.green, 2.4, 9);
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560, gx = compact ? 50 : 64, gl = W - gx - 18, nxT = compact ? 3 : 5;
      const { w0, Q, tau } = P, T0 = TAU / w0, rg = isFinite(Q) ? regime(Q) : 'pseudo';
      const nomR = { pseudo: 'pseudo-périodique', critique: 'critique', aper: 'apériodique' }[rg];

      if(mode === 'libre' || mode === 'echelon'){
        const ech = mode === 'echelon', xinf = ech ? FM / P.k : 0, x0 = ech ? 0 : X0;
        const trs = isFinite(Q) ? tr5(Q) / w0 : Infinity, tm = Math.min(Math.max(6 * T0, isFinite(trs) ? 1.25 * trs : 10 * T0), 60 * T0);
        const tr = integrer(x0, 0, () => ech ? FM : 0, tm, pasN(tm)), tc = t % (tm * 1.1), i = Math.min(tr.length - 1, Math.floor(tc / tm * (tr.length - 1)));
        const lo = Math.min(tr.reduce((m, q) => Math.min(m, q[1]), 0), -xinf * 0.05, ech ? 0 : -X0), hi = Math.max(tr.reduce((m, q) => Math.max(m, q[1]), 0), xinf * 1.1, ech ? 0 : X0), amp = Math.max(Math.abs(lo), Math.abs(hi));
        dispositif(ctx, C, T.chap, 62, W / 2, tr[i][1], 110 / amp, ech ? 30 : 0);
        const g = { x: gx, y: 130, l: gl, h: H - 170 };
        const G = I.graphe(T, g, { xmin: 0, xmax: tm, ymin: lo - 0.08 * (hi - lo), ymax: hi + 0.08 * (hi - lo), nx: nxT, ny: 4, fmtX: v => nb(v, 1) + ' s', fmtY: v => moins(nb(100 * v, 1)), titreY: 'x (cm)', titreX: 't' });
        if(!ech && rg === 'pseudo' && isFinite(tau)){ [1, -1].forEach(s => { ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); for(let j = 0; j <= 300; j++){ const s2 = tm * j / 300; const y = G.Y(s * X0 * Math.exp(-s2 / tau)); j ? ctx.lineTo(G.X(s2), y) : ctx.moveTo(G.X(s2), y); } ctx.stroke(); ctx.setLineDash([]); }); }
        if(ech){ ctx.strokeStyle = C.green; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(g.x, G.Y(xinf)); ctx.lineTo(g.x + g.l, G.Y(xinf)); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = C.green; ctx.globalAlpha = 0.1; ctx.fillRect(g.x, G.Y(1.05 * xinf), g.l, G.Y(0.95 * xinf) - G.Y(1.05 * xinf)); ctx.globalAlpha = 1; }
        trace(ctx, G, tr, 1, T.chap, 2.4);
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(tr[i][0]), G.Y(tr[i][1]), 5, 0, TAU); ctx.fill();
        if(isFinite(trs) && trs < tm){ ctx.strokeStyle = C.accent; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G.X(trs), g.y); ctx.lineTo(G.X(trs), g.y + g.h); ctx.stroke(); ctx.setLineDash([]);
          ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.accent; ctx.textBaseline = 'top';
          const lib5 = 'réponse à 5 %', aGauche = G.X(trs) + 8 + ctx.measureText(lib5).width > g.x + g.l; ctx.textAlign = aGauche ? 'right' : 'left'; ctx.fillText(lib5, G.X(trs) + (aGauche ? -4 : 4), g.y + 4); }
        if(ech && !compact){
          // médaillon : temps de réponse réduit ω₀ t5 en fonction de Q (échelles logarithmiques)
          const m = { x: g.x + g.l - 190, y: g.y + g.h - 120, l: 180, h: 110 }, L = v => Math.log10(v);
          ctx.fillStyle = C.paper; ctx.globalAlpha = 0.92; ctx.fillRect(m.x - 30, m.y - 22, m.l + 36, m.h + 40); ctx.globalAlpha = 1;
          const Gm = I.graphe(T, m, { xmin: -1.3, xmax: 1.3, ymin: 0, ymax: 2.2, nx: 2, ny: 2, fmtX: v => nb(Math.pow(10, v), v < 0 ? 2 : 0), fmtY: v => nb(Math.pow(10, v), 0), titreY: 'ω₀t5' });
          ctx.strokeStyle = C.muted; ctx.lineWidth = 1.6; ctx.beginPath(); courbeTR().forEach(([q, s], j) => { const X = Gm.X(L(q)), Y = Gm.Y(L(Math.max(1, s))); j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke();
          if(isFinite(Q) && Q > 0.05 && Q < 20){ ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(Gm.X(L(Q)), Gm.Y(L(Math.max(1, tr5(Q)))), 4, 0, TAU); ctx.fill(); }
          ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText('Q', m.x + m.l / 2, m.y + m.h + 4);
        }
        badge(!isFinite(Q) ? 'Sans frottement : oscillations harmoniques de période T₀' : 'Régime ' + nomR + (rg === 'critique' ? ' : le retour à l\'équilibre le plus rapide sans oscillation' : rg === 'pseudo' ? ' : oscillations amorties' : ' : retour lent, sans oscillation'), rg === 'critique' ? 'critique' : '');
        // 4ᵉ mesure : pseudo-période, ou racines de l'équation caractéristique r² + (ω₀/Q) r + ω₀² = 0
        const a2 = isFinite(Q) ? w0 / (2 * Q) : 0, rac = rg === 'aper' ? [-a2 + Math.sqrt(a2 * a2 - w0 * w0), -a2 - Math.sqrt(a2 * a2 - w0 * w0)] : null;
        const m4 = rg === 'pseudo' ? [isFinite(Q) ? 'Pseudo-période' : 'Période T₀', nb(TAU / (w0 * Math.sqrt(1 - (isFinite(Q) ? 1 / (4 * Q * Q) : 0))), 3) + ' s']
          : rg === 'critique' ? ['Racine double r = −ω₀', moins(nb(-w0, 2)) + ' s⁻¹'] : ['Racines r₁ et r₂ (réelles)', moins(nb(rac[0], 2)) + ' et ' + moins(nb(rac[1], 2)) + ' s⁻¹'];
        const t5 = ['Temps de réponse à 5 %', isFinite(trs) ? nb(trs, 3) + ' s (' + nb(trs / T0, 1) + ' T₀)' : 'infini'];
        const D = rg === 'pseudo' && isFinite(Q) ? Math.exp(-Math.PI / Math.sqrt(4 * Q * Q - 1)) : 0;
        info(ech ? [['Pulsation propre ω₀ = √(k/m)', nb(w0, 2) + ' rad/s (T₀ = ' + nb(T0, 3) + ' s)'], ['Facteur de qualité Q = √(km)/α', isFinite(Q) ? nb(Q, 2) : 'infini'], t5, ['Position finale x∞ = F/k', nb(100 * xinf, 2) + ' cm'],
            ['Premier dépassement D', !isFinite(Q) ? '100 % (aucun amortissement)' : rg === 'pseudo' ? nb(100 * D, 1) + ' % de x∞, à mi-pseudo-période' : 'aucun (Q ≤ 1/2)']]
          : [['Pulsation propre ω₀ = √(k/m)', nb(w0, 2) + ' rad/s (T₀ = ' + nb(T0, 3) + ' s)'], ['Facteur de qualité Q = √(km)/α', isFinite(Q) ? nb(Q, 2) : 'infini'], ['Temps caractéristique τ = 2Q/ω₀', isFinite(tau) ? nb(tau, 3) + ' s' : 'infini'], m4, t5]);
        dessiner.etat = { mode, w0, Q, trs };
      }

      if(mode === 'force'){
        const w = P.w, u = w / w0, Xm = (FM / P.k) * amplX(u, isFinite(Q) ? Q : 1e6), ph = phaseX(u, isFinite(Q) ? Q : 1e6);
        const tm = Math.max(8 * TAU / w, isFinite(tau) ? Math.min(5 * tau, 40 * TAU / w) : 40 * TAU / w), tr = integrer(0, 0, s => FM * Math.cos(w * s), tm, pasN(tm));
        const tc = t % (tm * 1.05), i = Math.min(tr.length - 1, Math.floor(tc / tm * (tr.length - 1)));
        const amp = Math.max(maxAbs(tr, 1), Xm) * 1.1;
        dispositif(ctx, C, T.chap, 62, W / 2, tr[i][1], 110 / amp, 28 * Math.cos(w * tr[i][0]));
        const g = { x: gx, y: 130, l: gl, h: H - 170 };
        const G = I.graphe(T, g, { xmin: 0, xmax: tm, ymin: -1.3 * amp, ymax: 1.3 * amp, nx: nxT, ny: 4, fmtX: v => nb(v, 1) + ' s', fmtY: v => moins(nb(100 * v, 1)), titreY: 'x (cm)', titreX: 't' });
        ctx.strokeStyle = C.green; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.7; ctx.beginPath(); for(let j = 0; j <= 800; j++){ const s = tm * j / 800, y = G.Y(0.8 * amp * Math.cos(w * s)); j ? ctx.lineTo(G.X(s), y) : ctx.moveTo(G.X(s), y); } ctx.stroke(); ctx.globalAlpha = 1;
        ctx.strokeStyle = C.muted; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.4; ctx.beginPath(); for(let j = 0; j <= 800; j++){ const s = tm * j / 800, y = G.Y(Xm * Math.cos(w * s + ph)); j ? ctx.lineTo(G.X(s), y) : ctx.moveTo(G.X(s), y); } ctx.stroke(); ctx.setLineDash([]);
        trace(ctx, G, tr, 1, T.chap, 2.4);
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(tr[i][0]), G.Y(tr[i][1]), 5, 0, TAU); ctx.fill();
        legendeL(ctx, C, g.x + 8, g.y + 11, g.l - 12, [['élongation x(t)', T.chap], ['régime permanent seul', C.muted, true], ['force (échelle arbitraire)', C.green]]);
        // badge fondé sur le déphasage réel du régime permanent (et sur l'amplitude réduite)
        const phd = ph * 180 / Math.PI, Ar = Xm * P.k / FM, proche = Math.abs(phd + 90) < 12;
        badge(proche ? 'Près de ω₀ : x en quadrature retard sur la force, vitesse en phase avec elle' + (Ar > 1.5 ? ' ; grande amplitude (résonance)' : '')
          : phd > -20 ? 'Basse fréquence : la masse suit la force, presque en phase'
          : phd < -160 ? (Ar < 0.7 ? 'Haute fréquence : la masse bouge peu, en opposition de phase' : 'Au-delà de ω₀ : presque en opposition de phase avec la force')
          : 'Régime forcé : transitoire, puis oscillations à la pulsation de la force', proche ? 'critique' : '');
        info([['Pulsation réduite u = ω/ω₀', nb(u, 2)], ['Amplitude du régime permanent', nb(100 * Xm, 2) + ' cm (' + nb(Xm * P.k / FM, 2) + ' Fm/k)'], ['Déphasage de x sur la force', moins(nb(ph * 180 / Math.PI, 0)) + '°'], ['Durée du transitoire (quelques τ)', isFinite(tau) ? nb(3 * tau, 2) + ' s' : 'infinie'], ['Amplitude de la force Fm', nb(FM, 1) + ' N']]);
        dessiner.etat = { mode, u, Xm };
      }

      if(mode === 'resonance'){
        const w = P.w, u = w / w0, Qf = isFinite(Q) ? Q : 1e6, um = 3;
        const g1 = { x: gx, y: 30, l: gl, h: (H - 110) * 0.6 }, g2 = { x: gx, y: g1.y + g1.h + 46, l: gl, h: (H - 110) * 0.4 };
        const ymax = Math.min(12, Math.max(1.3, (Qf > 0.71 ? amplX(Math.sqrt(1 - 1 / (2 * Qf * Qf)), Qf) : 1), Qf) * 1.15);
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: um, ymin: 0, ymax, nx: 6, ny: 4, fmtX: v => nb(v, 1), fmtY: v => nb(v, 1), titreY: 'amplitudes réduites', titreX: 'u' });
        ctx.save(); ctx.beginPath(); ctx.rect(g1.x, g1.y, g1.l, g1.h); ctx.clip();
        const crb = (fn, c, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); for(let j = 1; j <= 600; j++){ const v = um * j / 600; j > 1 ? ctx.lineTo(G1.X(v), G1.Y(fn(v))) : ctx.moveTo(G1.X(v), G1.Y(fn(v))); } ctx.stroke(); ctx.setLineDash([]); };
        crb(v => amplX(v, Qf), T.chap);
        // vitesse : mω₀|V|/Fm = u |X|/(Fm/k) = Q/√(1 + Q²(u − 1/u)²), maximum Q en u = 1
        crb(v => Qf / Math.sqrt(1 + Qf * Qf * (v - 1 / v) ** 2), C.amber, true);
        // bande passante en vitesse : u₁, u₂ où |V| = Vmax/√2
        const b = 1 / (2 * Qf), u1 = -b + Math.sqrt(b * b + 1), u2 = b + Math.sqrt(b * b + 1);
        ctx.fillStyle = C.amber; ctx.globalAlpha = 0.12; ctx.fillRect(G1.X(u1), g1.y, G1.X(Math.min(um, u2)) - G1.X(u1), g1.h); ctx.globalAlpha = 1;
        ctx.strokeStyle = C.accent; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G1.X(u), g1.y); ctx.lineTo(G1.X(u), g1.y + g1.h); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G1.X(u), G1.Y(amplX(u, Qf)), 5, 0, TAU); ctx.fill();
        ctx.restore();
        legende(ctx, C, g1.x + g1.l - (compact ? 170 : 220), g1.y + 14, [['élongation |X|/(Fm/k)', T.chap], ['vitesse mω₀|V|/Fm', C.amber, true]]);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: um, ymin: -Math.PI, ymax: 0, nx: 6, ny: 2, fmtX: v => nb(v, 1), fmtY: v => ({ '0.00': '0', '-1.57': '−π/2', '-3.14': '−π' })[v.toFixed(2)] || moins(nb(v, 1)), titreY: 'déphasage de x' });
        ctx.strokeStyle = C.accent2; ctx.lineWidth = 2.2; ctx.beginPath(); for(let j = 1; j <= 600; j++){ const v = um * j / 600; j > 1 ? ctx.lineTo(G2.X(v), G2.Y(phaseX(v, Qf))) : ctx.moveTo(G2.X(v), G2.Y(phaseX(v, Qf))); } ctx.stroke();
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G2.X(u), G2.Y(phaseX(u, Qf)), 5, 0, TAU); ctx.fill();
        const res = Qf > 1 / Math.SQRT2, ur = res ? Math.sqrt(1 - 1 / (2 * Qf * Qf)) : 0;
        badge(res ? 'Q > 1/√2 : résonance en élongation un peu avant ω₀ ; résonance en vitesse en ω₀' : 'Q < 1/√2 : pas de résonance en élongation, résonance en vitesse en ω₀ (toujours)', '');
        info([['Facteur de qualité Q', isFinite(Q) ? nb(Q, 2) : 'infini'], ['Résonance en élongation', res ? 'u = ' + nb(ur, 3) + ' (ω = ' + nb(ur * w0, 2) + ' rad/s)' : 'aucune'], ['Bande passante en vitesse Δω = ω₀/Q', isFinite(Q) ? nb(w0 / Q, 2) + ' rad/s' : '0'], ['Point courant u = ω/ω₀', nb(u, 2) + ' : amplitude ' + nb(amplX(u, Qf), 2) + ' Fm/k'], ['Pulsation propre ω₀', nb(w0, 2) + ' rad/s']]);
        dessiner.etat = { mode, Q, ur };
      }

      if(mode === 'energie'){
        // régime libre lâché en X0 sans vitesse : E_c, E_p, E_m rapportées à E₀ = ½kX₀², et portrait de phase (x, ẋ/ω₀)
        const trs = isFinite(Q) ? tr5(Q) / w0 : Infinity;
        const tm = !isFinite(tau) ? 6 * T0 : Math.min(Math.max(4 * T0, rg === 'pseudo' ? 2 * tau : 1.25 * trs), 30 * T0);
        const tr = integrer(X0, 0, () => 0, tm, pasN(tm)), tc = t % (tm * 1.1), i = Math.min(tr.length - 1, Math.floor(tc / tm * (tr.length - 1)));
        const E0 = 0.5 * P.k * X0 * X0, Ep = q => 0.5 * P.k * q[1] * q[1] / E0, Ec = q => 0.5 * P.m * q[2] * q[2] / E0, Em = q => Ep(q) + Ec(q);
        const g1 = compact ? { x: gx, y: 34, l: gl, h: (H - 120) * 0.5 } : { x: gx, y: 34, l: (W - gx - 18) * 0.52, h: H - 80 };
        const G = I.graphe(T, g1, { xmin: 0, xmax: tm, ymin: 0, ymax: compact ? 1.5 : 1.25, nx: compact ? 3 : 4, ny: compact ? 6 : 5, fmtX: v => nb(v, 1) + ' s', fmtY: v => nb(v, 2), titreY: 'E/E_0', titreX: 't' });
        // énergie dissipée : entre E₀ et E_m(t)
        const st = Math.max(1, Math.floor(tr.length / 1500));
        ctx.fillStyle = C.amber; ctx.globalAlpha = 0.14; ctx.beginPath(); ctx.moveTo(G.X(0), G.Y(1));
        for(let j = 0; j < tr.length; j += st) ctx.lineTo(G.X(tr[j][0]), G.Y(Em(tr[j])));
        ctx.lineTo(G.X(tm), G.Y(1)); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
        const crb = (fn, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); for(let j = 0; j < tr.length; j += st){ const q = tr[j]; j ? ctx.lineTo(G.X(q[0]), G.Y(fn(q))) : ctx.moveTo(G.X(q[0]), G.Y(fn(q))); } ctx.stroke(); ctx.setLineDash([]); };
        if(rg === 'pseudo' && isFinite(tau)) crb(q => Math.exp(-2 * q[0] / tau), C.muted, 1.2, true);
        crb(Ep, C.accent2, 1.8); crb(Ec, C.green, 1.8); crb(Em, C.accent, 2.6);
        const q = tr[i];
        ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(G.X(q[0]), g1.y); ctx.lineTo(G.X(q[0]), g1.y + g1.h); ctx.stroke(); ctx.setLineDash([]);
        [[Ep, C.accent2], [Ec, C.green], [Em, C.accent]].forEach(([fn, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(G.X(q[0]), G.Y(fn(q)), 4.5, 0, TAU); ctx.fill(); });
        const items = [['mécanique', C.accent], ['cinétique', C.green], ['potentielle', C.accent2], ['dissipée', C.amber, false, true]];
        if(rg === 'pseudo' && isFinite(tau)) items.push(['enveloppe e^(−2t/τ)', C.muted, true]);
        legendeL(ctx, C, g1.x + 8, g1.y + 11, g1.l - 12, items);
        // portrait de phase : les courbes d'énergie constante sont des cercles
        const cote = compact ? Math.min(gl - 20, H - (g1.y + g1.h) - 96) : Math.min(W - (g1.x + g1.l) - 92, H - 80);
        const g2 = compact ? { x: gx + (gl - cote) / 2, y: g1.y + g1.h + 62, l: cote, h: cote } : { x: g1.x + g1.l + 74, y: 34 + (H - 80 - cote) / 2, l: cote, h: cote };
        const R = X0 * 1.15, G2 = I.graphe(T, g2, { xmin: -R, xmax: R, ymin: -R, ymax: R, nx: 2, ny: 2, fmtX: v => moins(nb(100 * v, 1)), fmtY: v => moins(nb(100 * v, 1)), titreY: 'ẋ/ω₀ (cm)', titreX: 'x (cm)' });
        ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y, g2.l, g2.h); ctx.clip();
        ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(G2.X(0), G2.Y(0), G2.X(X0) - G2.X(0), 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2.2; ctx.beginPath(); for(let j = 0; j < tr.length; j += st){ const p = tr[j]; j ? ctx.lineTo(G2.X(p[1]), G2.Y(p[2] / w0)) : ctx.moveTo(G2.X(p[1]), G2.Y(p[2] / w0)); } ctx.stroke();
        ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(G2.X(q[1]), G2.Y(q[2] / w0), 5, 0, TAU); ctx.fill();
        ctx.restore();
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText('tirets : énergie E₀ (cercle)', g2.x + g2.l / 2, g2.y + g2.h + 20);
        // mesures
        const Tp = isFinite(Q) && rg === 'pseudo' ? TAU / (w0 * Math.sqrt(1 - 1 / (4 * Q * Q))) : T0;
        const jT0 = Math.min(tr.length - 1, Math.round(T0 / tm * (tr.length - 1)));
        const m3 = !isFinite(Q) ? ['Perte d\'énergie par période', '0 : l\'énergie mécanique se conserve']
          : rg === 'pseudo' ? ['Perte relative d\'énergie par pseudo-période', nb(100 * (1 - Math.exp(-2 * Tp / tau)), 1) + ' %']
          : ['Énergie restante après T₀', T0 <= tm ? nb(100 * Em(tr[jT0]), 1) + ' % de E₀' : '—'];
        badge(!isFinite(Q) ? 'Sans frottement : énergies cinétique et potentielle s\'échangent, l\'énergie mécanique se conserve'
          : rg === 'pseudo' ? 'Échanges cinétique ↔ potentielle ; l\'énergie mécanique décroît, surtout quand la vitesse est grande'
          : 'Pas d\'échanges répétés : l\'énergie potentielle initiale est dissipée sans oscillation', '');
        info([['Énergie initiale E₀ = ½kX₀²', nb(1000 * E0, 1) + ' mJ'], ['Énergie mécanique à t = ' + nb(q[0], 2) + ' s', nb(1000 * E0 * Em(q), 1) + ' mJ (' + nb(100 * Em(q), 0) + ' % de E₀)'], m3,
          ['Facteur de qualité Q = √(km)/α', isFinite(Q) ? nb(Q, 2) : 'infini'], ['Temps caractéristique τ = 2Q/ω₀', isFinite(tau) ? nb(tau, 3) + ' s' : 'infini']]);
        dessiner.etat = { mode, Q, E: Em(q) };
      }
    }
    window.drawOsc = dessiner;

    document.querySelectorAll('#osc-simu [data-osc-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.oscMode; t = 0;
      document.querySelectorAll('#osc-simu [data-osc-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#osc-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { t = 0; dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && mode !== 'resonance' && I.affiche(canvas), avance: dt => { t += dt; dessiner(); } });
    lire();
  })();
})();
