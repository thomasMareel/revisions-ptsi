/* ===== Hacheurs, 1ʳᵉ année (hacheurs, préfixe hach) =====
   Simulateur « Hacheurs et machine à courant continu » : hacheur série, hacheur réversible en courant
   (commande complémentaire), pont en H en commande bipolaire et en commande séquentielle, chacun
   alimentant l'induit d'une machine (R, L, f.é.m. E_m) sous E = 48 V. Régime périodique calculé
   exactement (exponentielles par morceaux), conduction discontinue du hacheur série comprise ; composants
   passants, courant pris à la source, point moyen et droite de charge dans le plan (u, i).
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb;
  const moins = t => String(t).replace(/-/g, '−');
  const E = 48, R = 1;                    // source (V) et résistance d'induit (Ω), fixées

  (function(){
    const $ = id => document.getElementById('hach-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'serie';
    const P = {};
    const CTRL = {
      serie: ['alpha', 'Em', 'f', 'L'],
      courant: ['alpha', 'Em', 'f', 'L'],
      bipolaire: ['alpha', 'Em', 'sens', 'f', 'L'],
      sequentielle: ['alpha', 'Em', 'sens', 'aig', 'f', 'L']
    };
    const TOUS = ['alpha', 'Em', 'sens', 'aig', 'f', 'L'];
    // quadrants du plan (u, i) accessibles à chaque structure
    const QUADS = { serie: [1], courant: [1, 4], bipolaire: [1, 2, 3, 4] };

    function lire(){
      P.alpha = +$('alpha').value; P.Em = +$('Em').value; P.sens = $('sens').value; P.aig = $('aig').value;
      P.f = +$('f').value; P.L = +$('L').value;
      $('alpha-val').textContent = nb(P.alpha, 2);
      $('Em-val').textContent = nb(P.Em, 0) + ' V';
      $('f-val').textContent = nb(P.f, 0) + ' kHz';
      $('L-val').textContent = nb(P.L, 1) + ' mH';
    }
    function info(l){
      for(let i = 1; i <= 5; i++){
        const x = l[i - 1] || ['', ''];
        $('l' + i).innerHTML = x[0]; $('i' + i).textContent = x[1];
        $('l' + i).parentNode.style.display = x[0] ? '' : 'none';
      }
    }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function montrer(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; }); }

    /* Régime périodique exact de l'induit (L di/dt = u − R i − E_m) sous u1 pendant d1 puis u2 pendant d2.
       i0 (début de période) : i0 (1 − a1 a2) = I2 (1 − a2) + a2 I1 (1 − a1), avec I_k = (u_k − E_m)/R et
       a_k = exp(−d_k/τ). Hacheur série (unSens) : si i0 < 0, le courant s'annule pendant la roue libre
       (conduction discontinue) ; il repart de 0 à chaque période et u = E_m tant que i = 0. */
    function periode(u1, u2, d1, d2, Em, tau, unSens){
      const a1 = Math.exp(-d1 / tau), a2 = Math.exp(-d2 / tau), I1 = (u1 - Em) / R, I2 = (u2 - Em) / R;
      const i0 = (I2 * (1 - a2) + a2 * I1 * (1 - a1)) / (1 - a1 * a2);
      if(unSens && i0 < 0){
        const i1 = Math.max(0, I1 * (1 - a1));
        const tz = Em > 0 ? tau * Math.log(1 + i1 * R / Em) : Infinity;
        return { disc: true, ech: t => t < d1 ? { u: u1, i: Math.max(0, I1 * (1 - Math.exp(-t / tau))) }
          : (t - d1 < tz ? { u: u2, i: Math.max(0, I2 + (i1 - I2) * Math.exp(-(t - d1) / tau)) } : { u: Em, i: 0 }) };
      }
      const i1 = I1 + (i0 - I1) * a1;
      return { disc: false, ech: t => t < d1 ? { u: u1, i: I1 + (i0 - I1) * Math.exp(-t / tau) }
        : { u: u2, i: I2 + (i1 - I2) * Math.exp(-(t - d1) / tau) } };
    }

    // composants passants (cours : §2, §3, table du §4)
    function passants(u, i){
      const p = i >= 0;
      if(mode === 'serie') return u > 1e-9 && Math.abs(u - E) < 1e-9 ? 'T' : i > 1e-9 ? 'D' : 'aucun';
      if(mode === 'courant') return u > 0 ? (p ? 'T₁' : 'D₁') : (p ? 'D₂' : 'T₂');
      if(mode === 'bipolaire') return u > 0 ? (p ? 'T₁ + T₄' : 'D₁ + D₄') : (i <= 0 ? 'T₂ + T₃' : 'D₂ + D₃');
      // séquentielle : aiguillage T₁ (u ∈ {E, 0}) ou T₃ (u ∈ {−E, 0}), hachage par le bras opposé
      if(u > 0) return p ? 'T₁ + T₄' : 'D₁ + D₄';
      if(u < 0) return i <= 0 ? 'T₂ + T₃' : 'D₂ + D₃';
      return p ? 'T₁ + D₃' : 'T₃ + D₁';
    }
    function couleur(lab, C){
      if(lab === 'aucun') return C.muted;
      const t = lab.indexOf('T') >= 0, d = lab.indexOf('D') >= 0;
      return t && d ? C.amber : t ? C.accent : C.green;
    }
    // graduation « ronde » d'un axe contenant [lo, hi], environ n intervalles
    function axe(lo, hi, n){
      if(hi - lo < 1e-6){ lo -= 0.5; hi += 0.5; }
      const brut = (hi - lo) / Math.max(1, n), p = Math.pow(10, Math.floor(Math.log10(brut))), m = brut / p;
      const pas = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
      const min = Math.floor(lo / pas - 1e-6) * pas, max = Math.ceil(hi / pas + 1e-6) * pas;
      return { min, max, n: Math.round((max - min) / pas), dec: pas >= 1 && Math.abs(pas - Math.round(pas)) < 1e-9 ? 0 : pas >= 0.1 ? 1 : 2 };
    }
    // nombre à au plus deux décimales, sans zéros inutiles
    function court(x){ const r = Math.round(x * 100) / 100; return nb(r, Number.isInteger(r) ? 0 : Number.isInteger(Math.round(r * 1000) / 100) ? 1 : 2); }
    function texteFond(ctx, C, txt, x, y, al){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = al; ctx.textBaseline = 'bottom';
      const w = ctx.measureText(txt).width, x0 = al === 'right' ? x - w : al === 'center' ? x - w / 2 : x;
      ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x0 - 3, y - 15, w + 6, 16); ctx.globalAlpha = 1;
      ctx.fillStyle = C.ink; ctx.fillText(txt, x, y);
    }
    function courbe(ctx, G, xs, ys, c, lw){
      ctx.strokeStyle = c; ctx.lineWidth = lw || 2.2; ctx.lineJoin = 'round'; ctx.beginPath();
      xs.forEach((x, k) => k ? ctx.lineTo(G.X(x), G.Y(ys[k])) : ctx.moveTo(G.X(x), G.Y(ys[k]))); ctx.stroke();
    }
    function moyenne(ctx, C, G, g, v, txt){
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(g.x, G.Y(v)); ctx.lineTo(g.x + g.l, G.Y(v)); ctx.stroke(); ctx.setLineDash([]);
      const y = G.Y(v) - 4 < g.y + 16 ? G.Y(v) + 17 : G.Y(v) - 4;
      texteFond(ctx, C, txt, g.x + g.l - 4, y, 'right');
    }
    function bande(T, G, g, y, h, ts, labs){
      const { ctx, C } = T;
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      let k0 = 0;
      for(let k = 1; k <= ts.length; k++){
        if(k < ts.length && labs[k] === labs[k0]) continue;
        const xa = G.X(ts[k0]), xb = G.X(ts[Math.min(k, ts.length - 1)]), lab = labs[k0];
        ctx.globalAlpha = 0.24; ctx.fillStyle = couleur(lab, C); ctx.fillRect(xa, y, xb - xa, h); ctx.globalAlpha = 1;
        if(ctx.measureText(lab).width + 6 < xb - xa){ ctx.fillStyle = C.ink; ctx.fillText(lab, (xa + xb) / 2, y + h / 2 + 1); }
        k0 = k;
      }
      ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.strokeRect(g.x + 0.5, y + 0.5, g.l, h);
    }
    function plan(T, cadre, d, quads, compact){
      const { ctx, C } = T, { x, y, l, h } = cadre;
      const G = I.graphe(T, cadre, { xmin: -72, xmax: 72, ymin: -d.Ie, ymax: d.Ie, nx: 6, ny: compact ? 2 : 4,
        fmtX: v => [0, 48, -48].includes(Math.round(v)) ? moins(nb(v, 0)) : '', fmtY: v => moins(nb(v, 0)), titreY: 'i (A)', titreX: 'u (V)' });
      ctx.save(); ctx.beginPath(); ctx.rect(x, y, l, h); ctx.clip();
      // quadrants accessibles à la structure
      ctx.fillStyle = T.chap; ctx.globalAlpha = 0.1;
      quads.forEach(q => { const xd = q === 1 || q === 4, yh = q === 1 || q === 2;
        ctx.fillRect(xd ? G.X(0) : x, yh ? y : G.Y(0), xd ? x + l - G.X(0) : G.X(0) - x, yh ? G.Y(0) - y : y + h - G.Y(0)); });
      ctx.globalAlpha = 1;
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2; ctx.beginPath();
      ctx.moveTo(G.X(0), y); ctx.lineTo(G.X(0), y + h); ctx.moveTo(x, G.Y(0)); ctx.lineTo(x + l, G.Y(0)); ctx.stroke();
      // droite de charge : ⟨i⟩ = (⟨u⟩ − E_m)/R, parcourue quand α varie
      ctx.strokeStyle = C.accent2; ctx.lineWidth = 1.6; ctx.setLineDash([6, 4]); ctx.beginPath();
      ctx.moveTo(G.X(-72), G.Y((-72 - d.Em) / R)); ctx.lineTo(G.X(72), G.Y((72 - d.Em) / R)); ctx.stroke(); ctx.setLineDash([]);
      // trajectoire instantanée sur une période (segments verticaux aux valeurs prises par u)
      ctx.strokeStyle = C.muted; ctx.lineWidth = 2.4; ctx.beginPath();
      d.traj.forEach((p, k) => { const nv = !k || Math.abs(p[0] - d.traj[k - 1][0]) > 0.5; nv ? ctx.moveTo(G.X(p[0]), G.Y(p[1])) : ctx.lineTo(G.X(p[0]), G.Y(p[1])); });
      ctx.stroke();
      // point moyen
      const px = G.X(d.Um), py = G.Y(Math.max(-d.Ie, Math.min(d.Ie, d.Im)));
      ctx.fillStyle = T.chap; ctx.strokeStyle = C.paper; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, py, 6, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textBaseline = 'top';
      [[1, 'right', x + l - 4, y + 3], [2, 'left', x + 4, y + 3], [3, 'left', x + 4, y + h - 16], [4, 'right', x + l - 4, y + h - 16]]
        .forEach(([q, al, qx, qy]) => { ctx.textAlign = al; ctx.fillText('Q' + q, qx, qy); });
      return G;
    }
    function legende(ctx, C, x, y, items){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      items.forEach(([lib, c, genre]) => {
        if(genre === 'pave'){ ctx.globalAlpha = 0.35; ctx.fillStyle = c; ctx.fillRect(x, y - 6, 18, 12); ctx.globalAlpha = 1; }
        else if(genre === 'point'){ ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + 9, y, 5, 0, 2 * Math.PI); ctx.fill(); }
        else { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(genre === 'tiret' ? [6, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 18, y); ctx.stroke(); ctx.setLineDash([]); }
        ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y); y += 18;
      });
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560;
      const pont = mode === 'bipolaire' || mode === 'sequentielle';
      const s = pont && P.sens === 'arriere' ? -1 : 1, Em = s * P.Em, a = P.alpha;
      const Tp = 1e-3 / P.f, tau = P.L * 1e-3 / R;
      let u1 = E, u2 = 0;
      if(mode === 'bipolaire') u2 = -E;
      if(mode === 'sequentielle' && P.aig === 'T3') u1 = -E;
      const res = periode(u1, u2, a * Tp, (1 - a) * Tp, Em, tau, mode === 'serie');

      // échantillons sur deux périodes ; moyennes sur une période (points milieux)
      const N = 500, ts = [], us = [], is = [], ies = [], labs = [], traj = [];
      let imin = Infinity, imax = -Infinity;
      for(let k = 0; k <= 2 * N; k++){
        const t = k * Tp / N, e = res.ech(k % N === 0 && k ? 0 : t % Tp);
        ts.push(t); us.push(e.u); is.push(e.i); ies.push(e.u * e.i / E); labs.push(passants(e.u, e.i));
        if(k <= N){ traj.push([e.u, e.i]); imin = Math.min(imin, e.i); imax = Math.max(imax, e.i); }
      }
      let Su = 0, Si = 0, Sp = 0;
      for(let k = 0; k < N; k++){ const e = res.ech((k + 0.5) * Tp / N); Su += e.u; Si += e.i; Sp += e.u * e.i; }
      const Um = Su / N, Im = Si / N, Ps = Sp / N, di = imax - imin;
      const diF = (mode === 'bipolaire' ? 2 : 1) * a * (1 - a) * E / (P.L * 1e-3 * P.f * 1e3);
      const imx = Math.max(Math.abs(imin), Math.abs(imax), 1) * 1.15;
      const Ie = [2, 5, 10, 20, 30, 40, 50, 60, 80, 100].find(v => v >= imx) || 120;

      // disposition : graphes temporels à gauche, plan (u, i) à droite ; téléphone : plan en bas
      const gx = compact ? 46 : 58, gl = compact ? W - gx - 12 : Math.round((W - gx) * 0.6) - 16;
      const fixe = compact ? 140 : 144, reste = Math.max(120, H - fixe);
      const hu = Math.round(reste * (compact ? 0.25 : 0.25)), hi = Math.round(reste * (compact ? 0.40 : 0.42));
      const gU = { x: gx, y: 24, l: gl, h: hu };
      const bY = gU.y + gU.h + 6, bH = compact ? 20 : 22;
      const gI = { x: gx, y: bY + bH + 26, l: gl, h: hi };
      const tUs = 2 * Tp < 1e-3, fmtT = v => court(tUs ? v * 1e6 : v * 1e3), titreT = tUs ? 't (µs)' : 't (ms)';

      // u(t)
      const plein = pont && (mode === 'bipolaire' || P.aig === 'T3');
      const GU = I.graphe(T, gU, { xmin: 0, xmax: 2 * Tp, ymin: plein ? -72 : -24, ymax: 72, nx: 4, ny: plein ? 6 : 4, fmtX: null,
        fmtY: v => { const r = Math.round(v); return (compact ? [0, 48, -48] : [0, 24, 48, -24, -48]).includes(r) ? moins(nb(r, 0)) : ''; }, titreY: 'u (V)' });
      courbe(ctx, GU, ts, us, C.accent2, 2.2);
      moyenne(ctx, C, GU, gU, Um, '⟨u⟩ = ' + moins(nb(Um, 1)) + ' V');
      // composants passants
      bande(T, GU, gU, bY, bH, ts, labs);
      // i(t), zéro toujours visible
      const ai = axe(Math.min(0, imin), Math.max(0, imax), compact ? 3 : 5);
      const GI = I.graphe(T, gI, { xmin: 0, xmax: 2 * Tp, ymin: ai.min, ymax: ai.max, nx: 4, ny: ai.n, fmtX: fmtT,
        fmtY: v => moins(court(v)), titreY: 'i (A), courant dans la machine', titreX: titreT });
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gI.x, GI.Y(0)); ctx.lineTo(gI.x + gI.l, GI.Y(0)); ctx.stroke();
      courbe(ctx, GI, ts, is, T.chap, 2.6);
      moyenne(ctx, C, GI, gI, Im, '⟨i⟩ = ' + moins(nb(Im, 2)) + ' A');

      const quads = mode === 'sequentielle' ? (P.aig === 'T3' ? [2, 3] : [1, 4]) : QUADS[mode];
      const dPlan = { Ie, Em, Um, Im, traj };
      if(compact){
        const yP = gI.y + gI.h + 44;
        plan(T, { x: gx, y: yP, l: gl, h: Math.max(40, H - yP - 20) }, dPlan, quads, true);
      } else {
        // courant pris à la source
        const gE = { x: gx, y: gI.y + gI.h + 44, l: gl, h: Math.max(50, H - (gI.y + gI.h + 44) - 22) };
        const ae = axe(Math.min(0, ...ies), Math.max(0, ...ies), 3);
        const GE = I.graphe(T, gE, { xmin: 0, xmax: 2 * Tp, ymin: ae.min, ymax: ae.max, nx: 4, ny: ae.n, fmtX: fmtT,
          fmtY: v => moins(court(v)), titreY: 'courant pris à la source (A)', titreX: titreT });
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gE.x, GE.Y(0)); ctx.lineTo(gE.x + gE.l, GE.Y(0)); ctx.stroke();
        courbe(ctx, GE, ts, ies, C.ink, 1.8);
        moyenne(ctx, C, GE, gE, Ps / E, 'moyenne ' + moins(nb(Ps / E, 2)) + ' A');
        const px0 = gx + gl + 70, pl = W - px0 - 16, ph = Math.min(pl, Math.round(H * 0.46));
        plan(T, { x: px0, y: 44, l: pl, h: ph }, dPlan, quads, false);
        ctx.font = '13px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
        ctx.fillText('Plan (u, i) du convertisseur', px0 - 40, 20);
        legende(ctx, C, px0 - 40, 44 + ph + 44, [
          ['transistor(s) passant(s)', C.accent, 'pave'], ['diode(s) passante(s)', C.green, 'pave'], ['transistor + diode', C.amber, 'pave'],
          ['quadrants de la structure', T.chap, 'pave'], ['droite de charge (α varie)', C.accent2, 'tiret'],
          ['trajet instantané', C.muted, 'trait'], ['point moyen (⟨u⟩, ⟨i⟩)', T.chap, 'point']]);
      }

      // régime
      const q = Um >= 0 ? (Im >= 0 ? 1 : 4) : (Im >= 0 ? 2 : 3);
      const pm = Em * Im, sens = Em > 0 ? 'marche avant' : Em < 0 ? 'marche arrière' : 'rotor arrêté';
      const regime = Math.abs(Im) < 0.05 ? (Math.abs(Em) < 1e-9 ? 'à l\'arrêt, sans couple' : 'à vide') : Math.abs(Em) < 1e-9 ? 'rotor bloqué' : pm > 0 ? 'moteur, ' + sens : 'frein, ' + sens;
      const change = imin < -1e-6 && imax > 1e-6;
      if(res.disc) badge('Conduction discontinue : le courant s\'annule avant la fin de la période, la diode se bloque et ⟨u⟩ dépasse αE (hors programme)', 'critique');
      else if(Math.abs(Im) < 0.05) badge(Math.abs(Em) < 1e-9 ? 'Machine à l\'arrêt et sans couple : tension et courant moyens nuls' : 'Courant moyen presque nul : la machine tourne à vide, sa f.é.m. égale ⟨u⟩');
      else if(Math.abs(Em) < 1e-9) badge('Rotor bloqué (f.é.m. nulle) : toute la puissance est dissipée par effet Joule, le courant n\'est limité que par R', 'critique');
      else if(pm > 0) badge('Moteur (Q' + q + ' du plan (u, i)) : la source fournit l\'énergie' + (change ? ' ; le courant change de signe dans la période, transistors et diodes se relaient' : ''));
      else if(Ps < 0) badge('Freinage avec récupération (Q' + q + ' du plan (u, i)) : l\'énergie revient à la source' + (change ? ' ; le courant change de signe dans la période' : ''), 'pseudo');
      else badge('Freinage à contre-courant (Q' + q + ') : la source fournit aussi de l\'énergie, tout est dissipé dans R', 'critique');

      const ref = mode === 'bipolaire' ? '(2α − 1)E = ' + moins(nb((2 * a - 1) * E, 1)) + ' V'
        : mode === 'sequentielle' && P.aig === 'T3' ? '−αE = ' + moins(nb(-a * E, 1)) + ' V' : 'αE = ' + nb(a * E, 1) + ' V';
      info([
        ['Tension moyenne ⟨<i>u</i>⟩ (formule : ' + ref + ')', moins(nb(Um, 1)) + ' V'],
        ['Courant moyen ⟨<i>i</i>⟩ = (⟨<i>u</i>⟩ − <i>E</i><sub>m</sub>)/<i>R</i>', moins(nb(Im, 2)) + ' A'],
        ['Ondulation Δ<i>i</i> calculée ; formule du cours', nb(di, 2) + ' A ; ' + (res.disc ? 'non valable (conduction discontinue)' : nb(diF, 2) + ' A')],
        ['Puissance moyenne de la source <i>E</i>⟨<i>i</i><sub>e</sub>⟩', moins(nb(Ps, 0)) + ' W ' + (Ps >= 0 ? '(fournie)' : '(reçue)')],
        ['Point de fonctionnement', 'Q' + q + ' du plan (u, i) ; machine : ' + regime]
      ]);
      dessiner.etat = { mode, alpha: a, Em, Um, Im, di, diF, Ps, q, disc: res.disc };
    }
    window.drawHach = dessiner;

    document.querySelectorAll('#hach-simu [data-hach-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.hachMode;
      document.querySelectorAll('#hach-simu [data-hach-mode]').forEach(x => x.classList.toggle('active', x === b));
      montrer(); dessiner();
    }));
    document.querySelectorAll('#hach-simu .sim-controls input, #hach-simu .sim-controls select')
      .forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
    lire(); montrer();
  })();
})();
