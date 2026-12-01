/* ===== Énergétique des systèmes de solides, 2ᵉ année (energ2a, préfixe en2) =====
   Schémas interactifs du cours (§7 : modèle équivalent d'un ascenseur ramené sur l'arbre moteur, inertie et
   couple résistant ; §9 : cycle trapézoïdal d'un axe, couple moteur, couple thermique équivalent) et simulateur
   « Énergétique » (drawEn2) : démarrage d'un moteur à courant continu sur une charge (théorème de l'énergie
   cinétique, bilan d'énergie), chaîne de transmission avec rendements (montée, descente, réversibilité),
   dimensionnement d'une motorisation sur un cycle et choix du rapport de réduction (adaptation d'inertie).
   Exemples du cours (ascenseur, axe de palettisation). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, sci = I.sci, g = 9.81;
  const moins = t => String(t).replace(/-/g, '−');

  /* ================= Schémas du cours ================= */

  /* §7 — ascenseur : J_eq = J_m + J_p k² + (m_c + m_ch + m_cp)(Rk)², C_r,eq = (m_c + m_ch − m_cp) g R k */
  I.figure('en2-equivalent', {
    titre: 'Modèle équivalent ramené sur l\'arbre moteur : qui pèse dans l\'inertie, qui pèse dans le couple ?',
    vue: [560, 300], vueEtroite: [360, 380],
    reglages: [
      { id: 'k', lib: 'Rapport du réducteur k = 1/n', min: 10, max: 60, pas: 1, val: 30, fmt: v => '1/' + nb(v, 0) },
      { id: 'ch', lib: 'Charge dans la cabine', min: 0, max: 630, pas: 10, val: 630, fmt: v => nb(v, 0) + ' kg' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Jm = 0.05, Jp = 2, R = 0.25, mc = 700, mcp = 1000, k = 1 / P.k, Rk = R * k;
      const parts = [['rotor', Jm, 'fl-accent2'], ['poulie', Jp * k * k, 'fl-amber'], ['cabine, charge, contrepoids', (mc + P.ch + mcp) * Rk * Rk, 'fl-chap']];
      const Jeq = parts.reduce((s, p) => s + p[1], 0), Cr = (mc + P.ch - mcp) * g * Rk;
      const x0 = 20, x1 = f.W - 20, y = N ? 90 : 100, h = 34, sc = (x1 - x0) / Math.max(Jeq, 0.25);
      let x = x0;
      parts.forEach(([l, v2, cl], i) => { const w = v2 * sc; el('rect', { x, y, width: Math.max(0.5, w), height: h, class: cl, opacity: 0.75 });
        texte(f.svg, N ? x0 : x + Math.max(2, w / 2), N ? y + h + 22 + 18 * i : (i % 2 ? y + h + 18 : y - 8), l + ' : ' + nb(v2, 4), { class: 'lab-muted', 'text-anchor': N ? 'start' : 'middle' }); x += w; });
      el('rect', { x: x0, y, width: Jeq * sc, height: h, class: 'sk-ink', fill: 'none', 'stroke-width': 1.4 });
      const yc = N ? 270 : 210;
      texte(f.svg, 12, yc, 'couple résistant ramené (poids) : ' + moins(nb(Cr, 1)) + ' N·m' + (Cr < 0 ? ' : la charge est motrice' : ''), { class: 'lab-b' });
      texte(f.svg, 12, yc + 20, 'vitesse moteur pour 1 m/s : ' + nb(1 / Rk, 0) + ' rad/s (' + nb(60 / (TAU * Rk), 0) + ' tr/min)', { class: 'lab-muted' });
      texte(f.svg, 12, 22, 'Jéq = ' + nb(Jeq, 3) + ' kg·m² : ' + nb(100 * parts[2][1] / Jeq, 0) + ' % viennent des masses en translation', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'inertie : ×k² ; effort : ×k' : 'une inertie est multipliée par k², un effort par k : le réducteur écrase surtout les inerties', { class: 'lab-muted' });
      return {};
    }
  });

  /* §9 — cycle trapézoïdal de l'axe du robot : couple moteur par paliers, couple thermique équivalent */
  I.figure('en2-cycle', {
    titre: 'Dimensionner sur un cycle : couple crête et couple thermique équivalent',
    vue: [560, 320], vueEtroite: [360, 380],
    reglages: [
      { id: 'ta', lib: 'Durée d\'accélération (et de freinage)', min: 0.1, max: 0.4, pas: 0.01, val: 0.25, fmt: v => nb(v, 2) + ' s' },
      { id: 'k', lib: 'Rapport du réducteur k = 1/n', min: 2, max: 15, pas: 0.5, val: 5, fmt: v => '1/' + nb(v, 1) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, m = 40, R = 0.03, Jp = 4e-4, Jm = 3e-4, Ff = 60, vmax = 2, k = 1 / P.k, ta = P.ta;
      const course = 1.5, tp = Math.max(0, (course - vmax * ta) / vmax), T = 2 * ta + tp + 0.5;
      const Jeq = Jm + (2 * Jp + m * R * R) * k * k, Cr = Ff * R * k, wd = vmax / ta / (R * k);
      const C1 = Jeq * wd + Cr, C2 = Cr, C3 = -Jeq * wd + Cr, Cth = Math.sqrt((C1 * C1 * ta + C2 * C2 * tp + C3 * C3 * ta) / T);
      const x0 = N ? 40 : 50, x1 = f.W - 14, X = t2 => x0 + (x1 - x0) * t2 / 2;
      const yv0 = N ? 150 : 130, yv1 = 66, Yv = v => yv0 - (yv0 - yv1) * v / 2.2;
      const yc0 = N ? 320 : 280, yc1 = N ? 180 : 160, cm = Math.max(4, Math.ceil(C1)), Yc = c => (yc0 + yc1) / 2 - (yc0 - yc1) / 2 * c / cm;
      el('line', { x1: x0, y1: yv0, x2: x1, y2: yv0, class: 'sk-axis' }); el('line', { x1: x0, y1: Yc(0), x2: x1, y2: Yc(0), class: 'sk-axis' });
      el('polyline', { points: I.pts([[X(0), Yv(0)], [X(ta), Yv(vmax)], [X(ta + tp), Yv(vmax)], [X(2 * ta + tp), Yv(0)], [X(T), Yv(0)]]), class: 'sk-chap', fill: 'none', 'stroke-width': 2.4 });
      el('polyline', { points: I.pts([[X(0), Yc(C1)], [X(ta), Yc(C1)], [X(ta), Yc(C2)], [X(ta + tp), Yc(C2)], [X(ta + tp), Yc(C3)], [X(2 * ta + tp), Yc(C3)], [X(2 * ta + tp), Yc(0)], [X(T), Yc(0)]]), class: 'sk-accent', fill: 'none', 'stroke-width': 2.4 });
      el('line', { x1: x0, y1: Yc(Cth), x2: x1, y2: Yc(Cth), class: 'sk-green', 'stroke-dasharray': '6 4', 'stroke-width': 1.6 });
      texte(f.svg, x1, Yc(Cth) - 6, 'Cth = ' + nb(Cth, 2) + ' N·m', { class: 'lab-green', 'text-anchor': 'end' });
      texte(f.svg, x0 + 4, yv1 - 6, 'vitesse du chariot (m/s)', { class: 'lab-muted' }); texte(f.svg, x0 + 4, yc1 - 6, 'couple moteur (N·m)', { class: 'lab-muted' });
      [0.5, 1, 1.5, 2].forEach(t2 => texte(f.svg, X(t2), yc0 + 16, nb(t2, 1) + ' s', { class: 'lab-muted', 'text-anchor': 'middle' }));
      texte(f.svg, 12, 22, 'couple crête ' + nb(C1, 2) + ' N·m ; couple thermique ' + nb(Cth, 2) + ' N·m', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'vitesse moteur maxi ' + nb(vmax / (R * k) * 60 / TAU, 0) + ' tr/min' + (N ? '' : ' ; course 1,5 m, chariot 40 kg, cycle de ' + nb(T, 2) + ' s'), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('en2-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'demarrage';
    const P = {};
    const CTRL = { demarrage: ['Cd', 'N0', 'J', 'Cr', 'fv'], rendement: ['M', 'vit', 'etar', 'etav', 'desc'], cycle: ['mc', 'ta', 'vmx', 'kc'] };
    const TOUS = ['Cd', 'N0', 'J', 'Cr', 'fv', 'M', 'vit', 'etar', 'etav', 'desc', 'mc', 'ta', 'vmx', 'kc'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('Cd-val').textContent = nb(P.Cd, 1) + ' N·m'; $('N0-val').textContent = nb(P.N0, 0) + ' tr/min'; $('J-val').textContent = sci(P.J, 2) + ' kg·m²'; $('Cr-val').textContent = nb(P.Cr, 2) + ' N·m'; $('fv-val').textContent = sci(P.fv, 2) + ' N·m·s';
      $('M-val').textContent = nb(P.M, 0) + ' kg'; $('vit-val').textContent = nb(P.vit, 2) + ' m/s'; $('etar-val').textContent = nb(P.etar, 2); $('etav-val').textContent = nb(P.etav, 2); $('desc-val').textContent = P.desc ? 'descente' : 'montée';
      $('mc-val').textContent = nb(P.mc, 0) + ' kg'; $('ta-val').textContent = nb(P.ta, 2) + ' s'; $('vmx-val').textContent = nb(P.vmx, 1) + ' m/s'; $('kc-val').textContent = '1/' + nb(P.kc, 1);
    }
    function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; }); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
    function legende(ctx, C, x, y, items){ items.forEach(([lib, c, tiret]) => { ctx.font = '12px ' + POL; const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1; ligne(ctx, [[x, y], [x + 20, y]], c, 2, tiret ? [5, 4] : null); txt(ctx, lib, x + 26, y, C.ink, 'left', 12); y += 16; }); }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 66, gl = W - gx - 18;

      if(mode === 'demarrage'){
        // C_m = C_d (1 − ω/ω₀) ; J dω/dt = C_m − C_r − f ω ; intégration et bilan d'énergie (TEC)
        const w0 = P.N0 * TAU / 60, a = P.Cd / w0 + P.fv, winf = Math.max(0, (P.Cd - P.Cr) / a), tau = P.J / a, tmax = Math.max(5 * tau, 1e-3);
        const n = 600, h = tmax / n, S = [[0, 0, P.Cd, 0, 0, 0]];   // t, ω, C_m, Ec, W_moteur, W_pertes
        let w = 0, Wm = 0, Wp = 0;
        for(let i = 1; i <= n; i++){ const Cm = P.Cd * (1 - w / w0), dw = (Cm - P.Cr - P.fv * w) / P.J; const w2 = Math.max(0, w + dw * h); Wm += Cm * (w + w2) / 2 * h; Wp += (P.Cr + P.fv * (w + w2) / 2) * (w + w2) / 2 * h; w = w2; S.push([i * h, w, P.Cd * (1 - w / w0), P.J * w * w / 2, Wm, Wp]); }
        const g1 = { x: gx, y: 34, l: gl, h: (H - 120) * 0.5 }, g2 = { x: gx, y: g1.y + g1.h + 56, l: gl, h: (H - 120) * 0.5 };
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: tmax, ymin: 0, ymax: Math.max(1, w0 * 1.05) * 60 / TAU, nx: 5, ny: 4, fmtX: v => nb(1000 * v, 0) + ' ms', fmtY: v => nb(v, 0), titreY: 'vitesse du moteur (tr/min)', titreX: 't' });
        ligne(ctx, S.map(q => [G1.X(q[0]), G1.Y(q[1] * 60 / TAU)]), T.chap, 2.4);
        ligne(ctx, [[g1.x, G1.Y(winf * 60 / TAU)], [g1.x + g1.l, G1.Y(winf * 60 / TAU)]], C.green, 1.2, [5, 4]);
        const Emax = Math.max(S[n][4], 1e-6);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: tmax, ymin: 0, ymax: Emax * 1.05, nx: 5, ny: 4, fmtX: v => nb(1000 * v, 0) + ' ms', fmtY: v => sci(v, 1), titreY: 'énergies (J)', titreX: 't' });
        ligne(ctx, S.map(q => [G2.X(q[0]), G2.Y(q[4])]), C.accent, 2); ligne(ctx, S.map(q => [G2.X(q[0]), G2.Y(q[3])]), T.chap, 2.4); ligne(ctx, S.map(q => [G2.X(q[0]), G2.Y(q[5])]), C.amber, 2);
        legende(ctx, C, g2.x + 10, g2.y + 14, [['travail du moteur', C.accent], ['énergie cinétique ½ J ω²', T.chap], ['travail des couples résistants', C.amber]]);
        const ok = P.Cd > P.Cr;
        badge(ok ? 'TEC : dEc/dt = puissance du moteur − puissance des résistances ; à la fin, tout sert à vaincre les résistances' : 'Couple de démarrage insuffisant : le moteur ne démarre pas', ok ? '' : 'critique');
        info([['Vitesse finale (Cm = Cr + f ω)', nb(winf * 60 / TAU, 0) + ' tr/min'], ['Constante de temps J/(Cd/ω₀ + f)', nb(1000 * tau, 1) + ' ms'], ['Énergie cinétique finale', sci(P.J * winf * winf / 2, 2) + ' J'], ['Travail du moteur (5 τ)', sci(S[n][4], 2) + ' J'], ['Part stockée en énergie cinétique', nb(100 * S[n][3] / Emax, 0) + ' %']]);
        dessiner.etat = { mode, winf };
      }

      if(mode === 'rendement'){
        // moteur → réducteur (η_r) → vis-écrou (η_v) → charge M ; montée : P_m = P_c/(η_r η_v) ; descente : charge motrice
        const Pc = P.M * g * P.vit, er = P.etar, ev = P.etav, ev2 = 2 - 1 / ev, er2 = 2 - 1 / er;    // rendements inverses (modèle de Coulomb : η' = 2 − 1/η)
        let Pm, Pv, Pr, irr = false;
        if(!P.desc){ Pv = Pc / ev; Pm = Pv / er; Pr = Pv; }
        else { if(ev2 <= 0){ irr = true; Pv = Pc * Math.abs(ev2); Pm = -Pv / er; Pr = -Pv; } else { Pv = Pc * ev2; Pm = Pv * er2; Pr = Pv; } }
        // flux de puissance : moteur → sortie du réducteur → charge, pertes entre les étages
        const y0 = 90, nbB = 3, gap = compact ? 26 : 70, bw = (W - 60 - (nbB - 1) * gap) / nbB, bx = k2 => 30 + k2 * (bw + gap), hmax = H - 230, pm = Math.max(Math.abs(Pm), Math.abs(Pr), Pc, 1);
        const etages = [['moteur', Pm], ['sortie du réducteur', Pr], ['charge', P.desc ? -Pc : Pc]];
        etages.forEach(([l, p], k2) => {
          const hh = Math.abs(p) / pm * hmax, x = bx(k2), yb = y0 + hmax;
          ctx.fillStyle = p >= 0 ? T.chap : C.accent2; ctx.globalAlpha = 0.6; ctx.fillRect(x, yb - hh, bw, hh); ctx.globalAlpha = 1;
          ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.strokeRect(x + 0.5, yb - hh + 0.5, bw, hh);
          txt(ctx, l, x + bw / 2, yb + 18, C.ink, 'center', 13, true); txt(ctx, moins(nb(p, 0)) + ' W', x + bw / 2, yb - hh - 12, C.ink, 'center', 13);
          if(k2 < 2){ const pe = Math.abs(Math.abs(p) - Math.abs(etages[k2 + 1][1])); txt(ctx, 'pertes', x + bw + gap / 2, yb - 40, C.amber, 'center', 12, true); txt(ctx, nb(pe, 0) + ' W', x + bw + gap / 2, yb - 24, C.amber, 'center', 12); }
        });
        txt(ctx, P.desc ? 'descente : la puissance va de la charge vers le moteur (barres bleues, négatives)' : 'montée : la puissance va du moteur vers la charge', 30, 50, C.ink, 'left', 13, true);
        // illustration : vis de pas 5 mm, réducteur 1/3 → ωm = 2π v /(p k)
        const wm = P.vit / (0.005 / TAU) * 3, Cmot = Pm / wm;
        badge(irr ? 'Vis irréversible (η < 0,5) : la charge ne peut pas entraîner le moteur, il faut l\'aider à descendre' : P.desc ? 'Descente : la charge est motrice, le moteur freine (fonctionnement en génératrice)' : 'Montée : chaque étage prélève ses pertes, Pm = Pc/(ηr ηv)', irr ? 'critique' : '');
        info([['Puissance de la charge M g v', nb(Pc, 0) + ' W'], ['Puissance du moteur', moins(nb(Pm, 0)) + ' W'], ['Pertes totales', nb(Math.abs(Math.abs(Pm) - Pc), 0) + ' W'], ['Couple moteur (vis de pas 5 mm, réducteur 1/3)', moins(nb(Cmot, 2)) + ' N·m à ' + nb(wm * 60 / TAU, 0) + ' tr/min'], ['Rendement inverse de la vis 2 − 1/ηv', moins(nb(ev2, 2)) + (ev2 <= 0 ? ' : irréversible' : '')]]);
        dessiner.etat = { mode, Pm, irr };
      }

      if(mode === 'cycle'){
        // axe du robot (§9) : poulie R = 30 mm, deux poulies 4 × 10⁻⁴ kg·m², rotor 3 × 10⁻⁴, frottement 60 N, course 1,5 m, pause 0,5 s
        const m = P.mc, R = 0.03, Jp = 4e-4, Jm = 3e-4, Ff = 60, vmax = P.vmx, ta = Math.min(P.ta, 1.5 / vmax), tp = Math.max(0, (1.5 - vmax * ta) / vmax), Tc = 2 * ta + tp + 0.5;
        const Cth = kk => { const k = 1 / kk, Jeq = Jm + (2 * Jp + m * R * R) * k * k, Cr = Ff * R * k, wd = vmax / ta / (R * k), C1 = Jeq * wd + Cr, C3 = -Jeq * wd + Cr; return { C1, C2: Cr, C3, th: Math.sqrt((C1 * C1 * ta + Cr * Cr * tp + C3 * C3 * ta) / Tc), wmax: vmax / (R * k) }; };
        const r = Cth(P.kc), Jc = 2 * Jp + m * R * R, kopt = Math.sqrt(Jc / Jm);
        // moteur du catalogue : C_n = 1,5 N·m, crête 4,5 N·m, 4 500 tr/min
        const Cn = 1.5, Ccr = 4.5, Nmax = 4500;
        const g1 = compact ? { x: gx, y: 34, l: gl, h: (H - 120) * 0.5 } : { x: gx, y: 34, l: W * 0.5 - gx - 20, h: H - 90 };
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: Tc, ymin: -Math.max(5, Math.ceil(Math.abs(r.C3)) + 1), ymax: Math.max(5, Math.ceil(r.C1) + 1), nx: 3, ny: 4, fmtX: v => nb(v, 1) + ' s', fmtY: v => moins(nb(v, 1)), titreY: 'couple moteur (N·m)', titreX: 't' });
        ligne(ctx, [[G1.X(0), G1.Y(r.C1)], [G1.X(ta), G1.Y(r.C1)], [G1.X(ta), G1.Y(r.C2)], [G1.X(ta + tp), G1.Y(r.C2)], [G1.X(ta + tp), G1.Y(r.C3)], [G1.X(2 * ta + tp), G1.Y(r.C3)], [G1.X(2 * ta + tp), G1.Y(0)], [G1.X(Tc), G1.Y(0)]], C.accent, 2.4);
        ligne(ctx, [[g1.x, G1.Y(r.th)], [g1.x + g1.l, G1.Y(r.th)]], C.green, 1.6, [6, 4]); ligne(ctx, [[g1.x, G1.Y(Cn)], [g1.x + g1.l, G1.Y(Cn)]], C.ink, 1, [2, 3]);
        ligne(ctx, [[g1.x, G1.Y(Ccr)], [g1.x + g1.l, G1.Y(Ccr)]], C.accent2, 1, [2, 3]);
        legende(ctx, C, g1.x + g1.l - 200, g1.y + g1.h - 40, [['couple thermique', C.green, true], ['nominal ; crête du moteur', C.ink, true]]);
        const g2 = compact ? { x: gx, y: g1.y + g1.h + 56, l: gl, h: (H - 120) * 0.5 } : { x: W * 0.5 + 40, y: 34, l: W * 0.5 - 60, h: H - 90 };
        const ks = []; for(let i = 0; i <= 120; i++){ const kk = 2 + 18 * i / 120; ks.push([kk, Cth(kk)]); }
        const cmax = Math.min(8, Math.max(...ks.map(q => q[1].C1)) * 1.05);
        const G2 = I.graphe(T, g2, { xmin: 2, xmax: 20, ymin: 0, ymax: cmax, nx: 3, ny: 4, fmtX: v => '1/' + nb(v, 0), fmtY: v => nb(v, 1), titreY: 'couples selon le rapport (N·m)', titreX: 'n' });
        ligne(ctx, ks.map(q => [G2.X(q[0]), G2.Y(Math.min(cmax, q[1].C1))]), C.accent, 2); ligne(ctx, ks.map(q => [G2.X(q[0]), G2.Y(Math.min(cmax, q[1].th))]), C.green, 2);
        ligne(ctx, [[G2.X(kopt), g2.y], [G2.X(kopt), g2.y + g2.h]], C.muted, 1, [3, 3]); txt(ctx, 'k optimal', G2.X(kopt) + 4, g2.y + 12, C.muted, 'left', 12);
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G2.X(P.kc), G2.Y(Math.min(cmax, r.C1)), 6, 0, TAU); ctx.fill();
        const nmax = r.wmax * 60 / TAU, okC = r.C1 <= Ccr, okT = r.th <= Cn, okN = nmax <= Nmax;
        badge(okC && okT && okN ? 'Moteur retenu adapté : vitesse, couple crête et échauffement vérifiés' : 'Moteur inadapté : ' + [!okN ? 'vitesse trop élevée' : '', !okC ? 'couple crête dépassé' : '', !okT ? 'échauffement (Cth > Cn)' : ''].filter(Boolean).join(', '), okC && okT && okN ? '' : 'critique');
        info([['Couple crête (accélération)', nb(r.C1, 2) + ' N·m (crête admis 4,5)'], ['Couple thermique équivalent', nb(r.th, 2) + ' N·m (nominal 1,5)'], ['Vitesse maximale du moteur', nb(nmax, 0) + ' tr/min (maxi 4 500)'], ['Rapport optimal k = √(Jm/Jc)', '1/' + nb(kopt, 1)], ['Inertie ramenée de la charge Jc k²', sci(Jc / (P.kc * P.kc), 2) + ' kg·m² (rotor 3 × 10⁻⁴)']]);
        dessiner.etat = { mode, th: r.th, C1: r.C1 };
      }
    }
    window.drawEn2 = dessiner;

    document.querySelectorAll('#en2-simu [data-en2-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.en2Mode;
      document.querySelectorAll('#en2-simu [data-en2-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#en2-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', dessiner));
    lire();
  })();
})();
