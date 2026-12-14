/* ===== Machines thermiques, 1ʳᵉ année (machines, préfixe mth) =====
   Schémas interactifs du cours (§5 : diagramme de Raveau, domaines des moteurs et des récepteurs,
   inégalité de Clausius ; §7 : cycle de Carnot d'un gaz parfait dans les diagrammes de Clapeyron et
   entropique). Simulateur « Cycles » (drawCycle) : Carnot, Beau de Rochas, Diesel, Stirling dans
   les diagrammes de Clapeyron et entropique, réfrigérateur et pompe à chaleur ; chaque cas s'ouvre sur
   l'exemple du cours (§7, §8, §9), que le bouton « Valeurs par défaut » restitue. Remplace l'ancien
   simulateur d'index.html. Socle : commun.js. */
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
      texte(f.svg, 12, 40, N ? 'TF·(QC/TC + QF/TF) = ' + moins(nb(qc / r + qf, 2)) + ' kJ' : 'W = −(QC + QF) = ' + moins(nb(W, 1)) + ' kJ ; TF·(QC/TC + QF/TF) = ' + moins(nb(qc / r + qf, 2)) + ' kJ, ≤ 0 imposé', { class: 'lab-muted' });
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
  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('mth-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'carnot', t = 0;
    const P = {};
    const CTRL = { carnot: ['g', 'a', 'TF', 'TC', 'log', 'anim'], otto: ['g', 'a', 'TF', 'TC', 'log', 'anim'], diesel: ['g', 'a', 'TF', 'b', 'log', 'anim'], stirling: ['g', 'a', 'TF', 'TC', 'regen', 'log', 'anim'], frigo: ['tfr', 'tch', 'eff', 'pac'] };
    const TOUS = ['g', 'a', 'TF', 'TC', 'b', 'regen', 'tfr', 'tch', 'eff', 'pac', 'log', 'anim'];
    // quantité de gaz (mol), fixée par chaque cas : Carnot 0,1 mol d'air (§7) ; Beau de Rochas et Diesel, air
    // d'un cylindre de 500 cm³ admis à 1 bar (§8) ; Stirling 0,02 mol d'hélium (§9)
    let n = 0.1;
    const CYL = 500e-6, PADM = 1e5;
    // réglages de l'exemple du cours, posés à chaque changement de cas (et rendus par « Valeurs par défaut »)
    const PRESETS = {
      carnot: { g: 1.4, a: 2, TF: 300, TC: 600 },
      otto: { g: 1.4, a: 10, TF: 300, TC: 2200 },
      diesel: { g: 1.4, a: 18, TF: 300, b: 2 },
      stirling: { g: 1.67, a: 2, TF: 300, TC: 900, regen: true },
      frigo: {}
    };
    function preregler(m){
      const pr = PRESETS[m];
      Object.keys(pr).forEach(k => { const e = $(k); if(!e) return;
        if(e.type === 'checkbox'){ e.defaultChecked = pr[k]; e.checked = pr[k]; e.dispatchEvent(new Event('change', { bubbles: true })); }
        else { e.defaultValue = String(pr[k]); e.value = String(pr[k]); e.dispatchEvent(new Event('input', { bubbles: true })); } });
    }
    const LIBS = {
      a: { carnot: 'Rapport de la détente isotherme V₂/V₁', autre: 'Rapport volumétrique a = Vmax/Vmin' },
      TF: { otto: 'Température d\'admission T₁', diesel: 'Température d\'admission T₁', autre: 'Température de la source froide TF' },
      TC: { otto: 'Température en fin de combustion T₃', autre: 'Température de la source chaude TC' }
    };
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      if(P.g > 1.665) P.g = 5 / 3;      // 1,67 : gaz monoatomique (hélium), γ = 5/3
      $('g-val').textContent = nb(P.g, 2); $('a-val').textContent = nb(P.a, 1); $('TF-val').textContent = nb(P.TF, 0) + ' K'; $('TC-val').textContent = nb(P.TC, 0) + ' K'; $('b-val').textContent = nb(P.b, 2);
      $('regen-val').textContent = P.regen ? 'oui' : 'non'; $('tfr-val').textContent = moins(nb(P.tfr, 0)) + ' °C'; $('tch-val').textContent = nb(P.tch, 0) + ' °C'; $('eff-val').textContent = nb(100 * P.eff, 0) + ' %';
      $('pac-val').textContent = P.pac ? 'pompe à chaleur' : 'réfrigérateur'; $('anim-val').textContent = P.anim ? 'oui' : 'non'; $('log-val').textContent = P.log ? 'oui' : 'non';
      Object.keys(LIBS).forEach(k => { $(k + '-lab').textContent = LIBS[k][mode] || LIBS[k].autre; });
    }
    function info(l){ for(let i = 1; i <= 6; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const point = (ctx, x, y, c, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r || 5, 0, 2 * Math.PI); ctx.fill(); };
    const J = w => moins(nb(w, 0)) + ' J';
    const bar = p => nb(p / 1e5, p < 1e6 ? 2 : 1) + ' bar';

    // cycle : états [V (m³), T (K)] et transformations ('T' isotherme, 'S' adiabatique réversible, 'V' isochore, 'P' isobare)
    function cycle(etats, types){
      const g = P.g, cv = R / (g - 1), cp = g * cv;
      const segs = types.map((ty, k) => { const [Va, Ta] = etats[k], [Vb, Tb] = etats[(k + 1) % etats.length];
        const pt = s => ty === 'T' ? [Va * Math.pow(Vb / Va, s), Ta] : ty === 'S' ? (() => { const V = Va * Math.pow(Vb / Va, s); return [V, Ta * Math.pow(Va / V, g - 1)]; })() : ty === 'V' ? [Va, Ta + (Tb - Ta) * s] : (() => { const V = Va + (Vb - Va) * s; return [V, Ta * V / Va]; })();
        const Q = ty === 'T' ? n * R * Ta * Math.log(Vb / Va) : ty === 'S' ? 0 : ty === 'V' ? n * cv * (Tb - Ta) : n * cp * (Tb - Ta);
        return { ty, pt, Q, W: n * cv * (Tb - Ta) - Q }; });
      return { segs, W: segs.reduce((a, s) => a + s.W, 0) };
    }
    const Sde = (V, T, V0, T0) => n * (R / (P.g - 1)) * Math.log(T / T0) + n * R * Math.log(V / V0);
    // diagrammes (P, V) en échelles logarithmiques (sinon le cycle de Carnot est trop mince) et (T, S)
    function diagrammes(T, cy, etats, couleurs, u){
      const { ctx, W, H, C } = T, compact = W < 560, gx = compact ? 54 : 64;
      const g1 = compact ? { x: gx, y: 34, l: W - gx - 16, h: (H - 140) / 2 } : { x: gx, y: 34, l: (W - 2 * gx - 40) / 2, h: H - 80 };
      const g2 = compact ? { x: gx, y: g1.y + g1.h + 60, l: W - gx - 16, h: (H - 140) / 2 } : { x: g1.x + g1.l + gx + 20, y: 34, l: (W - 2 * gx - 40) / 2, h: H - 80 };
      const pts = cy.segs.map(s => { const q = []; for(let i = 0; i <= 80; i++) q.push(s.pt(i / 80)); return q; });
      const tous = pts.flat(), V0 = etats[0][0], T0 = etats[0][1];
      // (P, V) : échelles linéaires (l'aire du cycle est le travail) ou logarithmiques (tout le cycle visible)
      const fv = P.log ? v => Math.log10(v * 1e3) : v => v * 1e3, fp = P.log ? p => Math.log10(p / 1e5) : p => p / 1e5;
      const lv = tous.map(q => fv(q[0])), lp = tous.map(q => fp(n * R * q[1] / q[0])), Ss = tous.map(q => Sde(q[0], q[1], V0, T0)), Ts = tous.map(q => q[1]);
      const marge = (a, b, f) => [a - (b - a) * f, b + (b - a) * f];
      const [vx0, vx1] = P.log ? marge(Math.min(...lv), Math.max(...lv), 0.08) : [0, Math.max(...lv) * 1.08], [py0, py1] = P.log ? marge(Math.min(...lp), Math.max(...lp), 0.1) : [0, Math.max(...lp) * 1.1];
      const [sx0, sx1] = marge(Math.min(...Ss), Math.max(...Ss), 0.1), [ty0, ty1] = marge(Math.min(...Ts), Math.max(...Ts), 0.1);
      const G1 = I.graphe(T, g1, { xmin: vx0, xmax: vx1, ymin: py0, ymax: py1, nx: 4, ny: 4, fmtX: v => P.log ? I.sci(Math.pow(10, v), 1) : nb(v, v < 10 ? 1 : 0), fmtY: v => P.log ? I.sci(Math.pow(10, v), 1) : nb(v, v < 10 ? 1 : 0), titreY: P.log ? 'P (bar, échelle log)' : 'P (bar)', titreX: P.log ? 'V (L, échelle log)' : 'V (L)' });
      const G2 = I.graphe(T, g2, { xmin: sx0, xmax: sx1, ymin: ty0, ymax: ty1, nx: 4, ny: 4, fmtX: v => moins(nb(v, 2)), fmtY: v => nb(v, 0), titreY: 'T (K)', titreX: 'S − S₁ (J/K)' });
      // aire du cycle : travail fourni (Clapeyron en échelles linéaires) et transfert thermique net (entropique)
      ctx.fillStyle = T.chap; ctx.globalAlpha = 0.12;
      if(!P.log){ ctx.beginPath(); tous.forEach((q, i) => { const x = G1.X(fv(q[0])), y = G1.Y(fp(n * R * q[1] / q[0])); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill(); }
      ctx.beginPath(); tous.forEach((q, i) => { const x = G2.X(Sde(q[0], q[1], V0, T0)), y = G2.Y(q[1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
      cy.segs.forEach((s, k) => { ctx.strokeStyle = couleurs[k]; ctx.lineWidth = 2.8;
        ctx.beginPath(); pts[k].forEach((q, i) => { const x = G1.X(fv(q[0])), y = G1.Y(fp(n * R * q[1] / q[0])); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
        ctx.beginPath(); pts[k].forEach((q, i) => { const x = G2.X(Sde(q[0], q[1], V0, T0)), y = G2.Y(q[1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); });
      etats.forEach(([V, Tt], i) => { point(ctx, G1.X(fv(V)), G1.Y(fp(n * R * Tt / V)), C.ink, 4.5); txt(ctx, String(i + 1), G1.X(fv(V)) + 7, G1.Y(fp(n * R * Tt / V)) - 10, C.ink, 'left', 13, true);
        point(ctx, G2.X(Sde(V, Tt, V0, T0)), G2.Y(Tt), C.ink, 4.5); txt(ctx, String(i + 1), G2.X(Sde(V, Tt, V0, T0)) + 7, G2.Y(Tt) - 10, C.ink, 'left', 13, true); });
      // point courant (animation)
      const k = Math.floor(u) % cy.segs.length, q = cy.segs[k].pt(u - Math.floor(u));
      point(ctx, G1.X(fv(q[0])), G1.Y(fp(n * R * q[1] / q[0])), C.accent, 7); point(ctx, G2.X(Sde(q[0], q[1], V0, T0)), G2.Y(q[1]), C.accent, 7);
      return k;
    }
    const NOMS = { T: 'isotherme', S: 'adiabatique réversible', V: 'isochore', P: 'isobare' };

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, g = P.g, a = P.a, TF = P.TF;
      const u = P.anim ? (t * 0.5) % 4 : 0.5;
      const coul = { T: T.chap, S: C.muted, V: C.accent2, P: C.amber };

      if(mode === 'carnot'){
        // a : rapport de la détente isotherme V₂/V₁ ; les adiabatiques imposent V₃/V₂ = V₄/V₁ = (TC/TF)^(1/(γ − 1))
        const TC = Math.max(P.TC, TF + 10), rad = Math.pow(TC / TF, 1 / (g - 1));
        n = 0.1;
        const V1 = 1e-3, V2 = a * V1, V3 = a * rad * V1, V4 = rad * V1;
        const etats = [[V1, TC], [V2, TC], [V3, TF], [V4, TF]], types = ['T', 'S', 'T', 'S'], cy = cycle(etats, types);
        const seg = diagrammes(T, cy, etats, types.map(x => coul[x]), u);
        const QC = cy.segs[0].Q, QF = cy.segs[2].Q, eta = -cy.W / QC;
        badge('Étape ' + (seg + 1) + ' : ' + NOMS[types[seg]] + (types[seg] === 'T' ? ' à ' + nb(etats[seg][1], 0) + ' K' : '') + ' ; rendement maximal 1 − TF/TC');
        const clausius = QC / TC + QF / TF;
        info([['Travail fourni −W (aire du cycle)', J(-cy.W)], ['Reçu de la source chaude QC', J(QC)], ['Reçu de la source froide QF', J(QF)], ['Rendement −W/QC', nb(eta, 3)], ['Rendement de Carnot 1 − TF/TC', nb(1 - TF / TC, 3)], ['QC/TC + QF/TF (nul : cycle réversible)', moins(nb(Math.abs(clausius) < 1e-9 ? 0 : clausius, 3)) + ' J/K']]);
        dessiner.etat = { mode, eta };
      }

      if(mode === 'otto'){
        // Beau de Rochas : compression adiabatique, combustion isochore jusqu'à TC, détente adiabatique, échappement isochore
        const V1 = CYL * a / (a - 1), V2 = V1 / a, T2 = TF * Math.pow(a, g - 1), TC = P.TC;
        n = PADM * V1 / (R * TF);
        if(TC <= T2 + 5){ txt(T.ctx, 'La combustion doit porter le gaz au-delà', 20, 60, C.accent, 'left', 14, true); txt(T.ctx, 'de la température de fin de compression (' + nb(T2, 0) + ' K).', 20, 82, C.accent, 'left', 14, true); badge('Augmente T₃ ou diminue le rapport volumétrique', 'critique'); info([['Température après compression T₂', nb(T2, 0) + ' K']]); dessiner.etat = { mode, eta: NaN }; return; }
        const T4 = TC * Math.pow(1 / a, g - 1), etats = [[V1, TF], [V2, T2], [V2, TC], [V1, T4]], types = ['S', 'V', 'S', 'V'], cy = cycle(etats, types);
        const seg = diagrammes(T, cy, etats, types.map(x => coul[x]), u);
        const QC = cy.segs[1].Q, eta = -cy.W / QC;
        badge('Étape ' + (seg + 1) + ' : ' + NOMS[types[seg]] + ' ; cycle modèle non ditherme, rendement fixé par a et γ, sous celui de Carnot');
        info([['Rendement 1 − a^(1−γ)', nb(eta, 3)], ['Carnot entre T₁ et T₃ (borne non atteinte)', nb(1 - TF / TC, 3)], ['Température après compression T₂', nb(T2, 0) + ' K'], ['Pression maximale P₃', bar(n * R * TC / V2)], ['Reçu pendant la combustion QC', J(QC)], ['Travail fourni par cycle −W', J(-cy.W)]]);
        dessiner.etat = { mode, eta };
      }

      if(mode === 'diesel'){
        // Diesel : compression adiabatique (rapport a), combustion isobare (rapport d'injection b), détente adiabatique, isochore
        const b = Math.min(P.b, a * 0.9), V1 = CYL * a / (a - 1), V2 = V1 / a, T2 = TF * Math.pow(a, g - 1), V3 = b * V2, T3 = T2 * b, T4 = T3 * Math.pow(V3 / V1, g - 1);
        n = PADM * V1 / (R * TF);
        const etats = [[V1, TF], [V2, T2], [V3, T3], [V1, T4]], types = ['S', 'P', 'S', 'V'], cy = cycle(etats, types);
        const seg = diagrammes(T, cy, etats, types.map(x => coul[x]), u);
        const QC = cy.segs[1].Q, eta = -cy.W / QC, etaO = 1 - Math.pow(a, 1 - g);
        badge('Étape ' + (seg + 1) + ' : ' + NOMS[types[seg]] + ' ; cycle modèle non ditherme, l\'autoallumage permet un grand rapport a');
        info([['Rendement −W/QC', nb(eta, 3)], ['Beau de Rochas au même rapport a', nb(etaO, 3)], ['Fin de compression T₂ (autoallumage)', nb(T2, 0) + ' K'], ['Pression en fin de compression P₂', bar(n * R * T2 / V2)], ['Température maximale T₃', nb(T3, 0) + ' K'], ['Travail fourni par cycle −W', J(-cy.W)]]);
        dessiner.etat = { mode, eta };
      }

      if(mode === 'stirling'){
        // Stirling : deux isothermes et deux isochores ; avec régénérateur, la chaleur des isochores est échangée en interne
        n = 0.02;
        const TC = Math.max(P.TC, TF + 10), V1 = 0.5e-3 / a, V2 = 0.5e-3;
        const etats = [[V1, TC], [V2, TC], [V2, TF], [V1, TF]], types = ['T', 'V', 'T', 'V'], cy = cycle(etats, types);
        const seg = diagrammes(T, cy, etats, types.map(x => coul[x]), u);
        const QT = cy.segs[0].Q, QV = cy.segs[3].Q, QC = P.regen ? QT : QT + QV, eta = -cy.W / QC;
        badge(P.regen ? 'Avec régénérateur : seules les isothermes échangent avec les sources, rendement de Carnot' : 'Sans régénérateur : la source chaude fournit aussi le réchauffement isochore, rendement plus faible', P.regen ? '' : 'critique');
        info([['Rendement −W/QC', nb(eta, 3)], ['Rendement de Carnot 1 − TF/TC', nb(1 - TF / TC, 3)], ['Fourni par la source chaude QC', J(QC)], ['Reçu sur l\'isotherme chaude', J(QT)], ['Échangé sur chaque isochore', J(QV) + (P.regen ? ', par le régénérateur' : ', avec les sources')], ['Travail fourni −W', J(-cy.W)]]);
        dessiner.etat = { mode, eta };
      }

      if(mode === 'frigo'){
        const tf = P.tfr + 273.15, tc = P.tch + 273.15, ok = tc > tf + 0.5;
        const ecart = Math.max(tc - tf, 0.5), eC = P.pac ? tc / ecart : tf / ecart, e = P.eff * eC;
        const compact = W < 560, gx = compact ? 50 : 64;
        // schéma des échanges : sources, machine, flèches d'épaisseur proportionnelle aux énergies (pour W = 1)
        const Wn = 1, QF = P.pac ? (e - 1) * Wn : e * Wn, QC = QF + Wn, sx = compact ? W / 2 : W * 0.25, top = 60, bot = H - 70, my = (top + bot) / 2, ech = Math.min(18, 60 / Math.max(QC, 1));
        ctx.fillStyle = C.accent; ctx.globalAlpha = 0.15; ctx.fillRect(sx - 90, top - 30, 180, 40); ctx.globalAlpha = 1; ctx.strokeStyle = C.accent; ctx.lineWidth = 1.4; ctx.strokeRect(sx - 90 + 0.5, top - 30 + 0.5, 180, 40);
        txt(ctx, 'source chaude ' + nb(P.tch, 0) + ' °C', sx, top - 10, C.accent, 'center', 13, true);
        ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.15; ctx.fillRect(sx - 90, bot - 10, 180, 40); ctx.globalAlpha = 1; ctx.strokeStyle = C.accent2; ctx.strokeRect(sx - 90 + 0.5, bot - 10 + 0.5, 180, 40);
        txt(ctx, 'source froide ' + moins(nb(P.tfr, 0)) + ' °C', sx, bot + 10, C.accent2, 'center', 13, true);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, my, 34, 0, 2 * Math.PI); ctx.stroke(); txt(ctx, 'machine', sx, my, C.ink, 'center', 12, true);
        I.fleche(ctx, sx, bot - 12, sx, my + 36, C.accent2, Math.max(1.5, ech * QF), 12); txt(ctx, 'QF', sx + 14 + ech * QF / 2, (bot + my) / 2, C.accent2, 'left', 14, true);
        I.fleche(ctx, sx, my - 36, sx, top + 12, C.accent, Math.max(1.5, ech * QC), 12); txt(ctx, '|QC|', sx + 14 + ech * QC / 2, (top + my) / 2, C.accent, 'left', 14, true);
        I.fleche(ctx, sx - 120, my, sx - 36, my, C.green, Math.max(1.5, ech * Wn), 12); txt(ctx, 'W', sx - 120, my - 16, C.green, 'left', 14, true);
        if(!compact){
          // efficacité en fonction de l'écart de température
          const g1 = { x: W * 0.5 + gx - 20, y: 40, l: W * 0.5 - gx, h: H - 100 }, emax = Math.min(30, Math.max(4, Math.ceil(eC * 1.2)));
          const G = I.graphe(T, g1, { xmin: 0, xmax: 80, ymin: 0, ymax: emax, nx: 4, ny: 4, fmtX: v => nb(v, 0) + ' K', fmtY: v => nb(v, 0), titreY: P.pac ? 'efficacité −QC/W' : 'efficacité QF/W', titreX: 'TC − TF' });
          const fC = d => P.pac ? (tf + d) / d : tf / d;
          [[1, C.muted, true], [P.eff, T.chap, false]].forEach(([f, c, tiret]) => { ctx.strokeStyle = c; ctx.lineWidth = tiret ? 1.4 : 2.4; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); let d0 = false; for(let i = 1; i <= 300; i++){ const d = 80 * i / 300, y = f * fC(d); if(y > emax){ d0 = false; continue; } d0 ? ctx.lineTo(G.X(d), G.Y(y)) : ctx.moveTo(G.X(d), G.Y(y)); d0 = true; } ctx.stroke(); ctx.setLineDash([]); });
          if(e <= emax) point(ctx, G.X(Math.min(80, ecart)), G.Y(e), C.accent, 6);
          txt(ctx, 'tirets : machine de Carnot', g1.x + g1.l - 4, g1.y + 14, C.muted, 'right', 12);
        }
        badge(!ok ? 'La source chaude doit être plus chaude que la source froide' : P.pac ? 'Pompe à chaleur : on paie W, on récupère |QC| = QF + W, plus que l\'énergie électrique' : 'Réfrigérateur : on extrait QF de l\'intérieur en payant W ; l\'efficacité chute quand l\'écart grandit', ok ? '' : 'critique');
        const Sc = ok ? 1000 * (QC / tc - QF / tf) : NaN;      // entropie créée (J/K) pour W = 1 kJ : |QC|/TC − QF/TF
        info([[P.pac ? 'Efficacité −QC/W' : 'Efficacité QF/W', nb(e, 2)], ['Efficacité de Carnot', nb(eC, 2)], ['Pour 1 kJ électrique : chaleur prise au froid', nb(QF, 2) + ' kJ'], ['Pour 1 kJ électrique : chaleur rejetée au chaud', nb(QC, 2) + ' kJ'], ['Entropie créée pour 1 kJ électrique', ok ? nb(Math.abs(Sc) < 1e-9 ? 0 : Sc, 2) + ' J/K' : '—'], ['Écart de température', nb(tc - tf, 0) + ' K']]);
        dessiner.etat = { mode, e, eC };
      }
    }
    window.drawCycle = dessiner;

    document.querySelectorAll('#mth-simu [data-mth-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.mthMode; t = 0;
      document.querySelectorAll('#mth-simu [data-mth-mode]').forEach(x => x.classList.toggle('active', x === b));
      preregler(mode);
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner(); if(P.anim) I.relancer();
    }));
    document.querySelectorAll('#mth-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && mode !== 'frigo' && I.affiche(canvas), avance: dt => { t += dt; dessiner(); } });
    lire();
  })();
})();
