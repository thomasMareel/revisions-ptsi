/* ===== Énergétique des systèmes, 1ʳᵉ année (energsi, préfixe ensi) =====
   Simulateur « Énergétique d'une chaîne motorisée » (drawEnsi) : moteur → réducteur (rapport i = 1/n,
   rendement η) → tambour de rayon R → charge (masse levée, ou chariot horizontal freiné par une résistance
   au roulement de 2 % de son poids), en trois cas :
   - Inertie et couple ramenés (§6, §7) : J_eq = J_m + J_t i² + m (R i)² terme à terme, masse équivalente vue
     de la charge, couple résistant ramené C_r,eq = F R i et couple moteur en régime établi C_r,eq/η ;
   - Démarrage (§11, §12) : variateur qui limite le couple moteur à C_m jusqu'à la vitesse visée, puis régule
     la vitesse ; C_m − f_v ω = J_m ω̇ + (J_aval ω̇ + C_r,eq)/η résolu exactement (accélération constante, ou
     premier ordre avec frottement visqueux) ; vitesse, puissances (moteur, stockée, charge, pertes), bilan
     d'énergie, durée comparée à la formule du cours ;
   - Choix du rapport (§11 ; adaptation d'inertie de 2ᵉ année) : durée de démarrage en fonction de n = 1/i,
     réduction minimale pour démarrer, vitesse maximale du moteur (3 000 tr/min), rapport le plus rapide.
   Réglages de départ : l'exemple du treuil du §11 (t_d ≈ 0,140 s). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, G = 9.81, WMAX = 100 * Math.PI;     // 3 000 tr/min
  const $ = id => document.getElementById('ensi-' + id);
  const canvas = $('canvas');
  if(!canvas) return;
  const POL = '"Source Sans 3", system-ui, sans-serif';
  let mode = 'inertie', tc = 0, tmaxAnim = 1;
  const P = {};
  const CTRL = {
    inertie: ['ch', 'm', 'n', 'Jm', 'Jt', 'R', 'eta'],
    demarrage: ['ch', 'm', 'n', 'Cm', 'v', 'eta', 'fv', 'Jm', 'anim'],
    rapport: ['ch', 'm', 'n', 'Cm', 'v', 'Jm', 'Jt', 'R', 'eta']
  };
  const TOUS = ['ch', 'm', 'n', 'Jm', 'Jt', 'R', 'eta', 'Cm', 'v', 'fv', 'anim'];
  const trmin = w => w * 30 / Math.PI;
  const sec = t => !isFinite(t) ? '∞' : nb(t, t >= 10 ? 1 : t >= 1 ? 2 : 3) + ' s';
  const joules = (x, k) => k ? nb(x / 1000, 2) : nb(x, Math.abs(x) >= 100 ? 0 : 1);
  const watts = x => Math.abs(x) >= 10000 ? nb(x / 1000, 1) + ' kW' : nb(x, 0) + ' W';
  const pct = (a, s) => nb(100 * a / s, 0) + ' %';
  // axe « rond » : pas de 1, 2 ou 5 × 10ᵏ, nombre de divisions voisin de nd
  const suivant = p => { const e = Math.pow(10, Math.floor(Math.log10(p) + 1e-9)), m = Math.round(p / e); return (m === 1 ? 2 : m === 2 ? 5 : 10) * e; };
  const axe = (max, nd) => {
    let pas = I.pasRond(max / nd);
    while(Math.ceil(max / pas - 1e-9) > nd + 1) pas = suivant(pas);
    const n = Math.max(1, Math.ceil(max / pas - 1e-9));
    return { max: n * pas, n, pas, dec: Math.max(0, Math.ceil(-Math.log10(pas) - 1e-9)) };
  };

  function lire(){
    TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
    const v = (k, s) => { const e = $(k + '-val'); if(e) e.textContent = s; };
    v('m', nb(P.m, 0) + ' kg'); v('n', 'i = 1/' + nb(P.n, 0)); v('Jm', nb(P.Jm, 2) + ' × 10⁻³ kg·m²'); v('Jt', nb(P.Jt, 2) + ' kg·m²');
    v('R', nb(P.R, 2) + ' m'); v('eta', nb(P.eta, 2)); v('Cm', nb(P.Cm, 1) + ' N·m'); v('v', nb(P.v, 2) + ' m/s');
    v('fv', P.fv ? nb(P.fv, 0) + ' × 10⁻³ N·m·s/rad' : 'aucun'); v('anim', P.anim ? 'oui' : 'non');
  }
  function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; }); }
  function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
  function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
  const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); return ctx.measureText(s).width; };
  function ligne(ctx, pts, c, lw, tiret){ ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); }
  // légende sur une ligne : [libellé, couleur, tiret] ; renvoie la largeur
  function legende(ctx, x, y, items, C){
    let px = x;
    items.forEach(([lib, c, tiret]) => { ligne(ctx, [[px, y], [px + 16, y]], c, 2.4, tiret ? [4, 3] : null); px += 21; px += txt(ctx, lib, px, y, C.ink, 'left', 12) + 12; });
    return px - x;
  }
  // barre empilée : segments [valeur, couleur] ; renvoie rien
  function barre(ctx, x, y, l, h, segs, C){
    const s = segs.reduce((a, q) => a + Math.max(0, q[0]), 0) || 1;
    let px = x;
    segs.forEach(([v, c]) => { const w = l * Math.max(0, v) / s; ctx.fillStyle = c; ctx.globalAlpha = 0.75; ctx.fillRect(px, y, w, h); ctx.globalAlpha = 1; px += w; });
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, l, h);
  }
  function carre(ctx, x, y, c){ ctx.fillStyle = c; ctx.globalAlpha = 0.75; ctx.fillRect(x, y - 5, 10, 10); ctx.globalAlpha = 1; }
  function cles(ctx, x, y, items, C){ let px = x; items.forEach(([lib, c]) => { carre(ctx, px, y, c); px += 14; px += txt(ctx, lib, px, y, C.ink, 'left', 12) + 12; }); }

  /* ---------- modèle ramené sur l'arbre moteur, pour une réduction n (i = 1/n) ---------- */
  function modele(n){
    const i = 1 / n, Ri = P.R * i, Jm = P.Jm * 1e-3, eta = P.eta, fv = P.fv * 1e-3;
    const F = P.ch === 'chariot' ? 0.02 * P.m * G : P.m * G;
    const Jt_ = P.Jt * i * i, Jc_ = P.m * Ri * Ri, Jav = Jt_ + Jc_, Jeq = Jm + Jav;
    const Cr = F * Ri, wc = P.v / Ri, Jp = Jm + Jav / eta, A = P.Cm - Cr / eta;
    return { n, i, Ri, Jm, eta, fv, F, Jt_, Jc_, Jav, Jeq, Cr, wc, Jp, A };
  }
  // durée de démarrage par la formule du §11 (frottement visqueux négligé) ; ∞ si le moteur ne démarre pas
  const duree = M => M.A > 0 ? M.Jp * M.wc / M.A : Infinity;

  /* ---------- démarrage : solution exacte, puis vitesse régulée ---------- */
  function demarrage(M){
    const { Jp, A, fv, wc, Cr, eta, Jeq } = M, Cm = P.Cm;
    const demarre = A > 0, winf = fv > 0 ? A / fv : Infinity, atteint = demarre && winf > wc * 1.0000001;
    const td = !atteint ? Infinity : fv > 0 ? -(Jp / fv) * Math.log(1 - fv * wc / A) : Jp * wc / A;
    const tmax = atteint ? 1.5 * td : demarre ? 4 * Jp / fv : 1;
    const C2 = fv * wc + Cr / eta;
    const th1 = t => fv > 0 ? winf * (t - (Jp / fv) * (1 - Math.exp(-t * fv / Jp))) : 0.5 * (A / Jp) * t * t;
    const w1 = t => fv > 0 ? winf * (1 - Math.exp(-t * fv / Jp)) : (A / Jp) * t;
    const thd = atteint ? th1(td) : 0;
    function etat(t){
      if(!demarre) return { w: 0, wd: 0, th: 0, C: Cm, Wm: 0, Ec: 0, Wu: 0, Wp: 0, Pm: 0, Pc: 0, Pu: 0, Pp: 0 };
      let w, wd, th, C, Wm;
      if(t <= td){ w = w1(t); wd = (A - fv * w) / Jp; th = th1(t); C = Cm; Wm = Cm * th; }
      else { w = wc; wd = 0; th = thd + wc * (t - td); C = C2; Wm = Cm * thd + C2 * wc * (t - td); }
      const Ec = 0.5 * Jeq * w * w, Wu = Cr * th, Pm = C * w, Pc = Jeq * w * wd, Pu = Cr * w;
      return { w, wd, th, C, Wm, Ec, Wu, Wp: Wm - Ec - Wu, Pm, Pc, Pu, Pp: Pm - Pc - Pu };
    }
    return { demarre, atteint, td, tdf: duree(M), tmax, C2, thd, etat };
  }

  /* ---------- schéma de la chaîne (cas 1) ---------- */
  function chaine(T, y0, h, M, compact){
    const { ctx, W, C } = T, k = compact ? 0.7 : 1, yc = y0 + h * 0.36, enc = C.ink;
    ctx.lineJoin = 'round';
    // moteur : stator et rotor
    const mx = compact ? 8 : 20, mw = 84 * k, mh = 56 * k;
    ctx.strokeStyle = enc; ctx.lineWidth = 1.6; ctx.strokeRect(mx, yc - mh / 2, mw, mh);
    ctx.beginPath(); ctx.arc(mx + mw / 2, yc, mh * 0.32, 0, 2 * Math.PI); ctx.fillStyle = T.chap; ctx.globalAlpha = 0.25; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = T.chap; ctx.lineWidth = 2; ctx.stroke();
    txt(ctx, 'moteur', mx, yc + mh / 2 + 14, enc, 'left', 13, true);
    txt(ctx, compact ? 'rotor' : 'rotor : ' + nb(P.Jm, 2) + ' × 10⁻³ kg·m²', mx, yc + mh / 2 + 30, C.muted, 'left', 12);
    // réducteur : deux roues
    const rxc = W * (compact ? 0.4 : 0.36), rw = 80 * k, rh = 64 * k;
    ligne(ctx, [[mx + mw, yc], [rxc - rw / 2, yc]], enc, 3);
    ctx.strokeStyle = enc; ctx.lineWidth = 1.6; ctx.strokeRect(rxc - rw / 2, yc - rh / 2, rw, rh);
    const rp = rh * 0.14, rg = rh * 0.3;
    ctx.beginPath(); ctx.arc(rxc - rw * 0.2, yc - rh * 0.12, rp, 0, 2 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(rxc - rw * 0.2 + rp + rg, yc - rh * 0.12, rg, 0, 2 * Math.PI); ctx.stroke();
    txt(ctx, 'réducteur', rxc, yc + rh / 2 + 14, enc, 'center', 13, true);
    txt(ctx, 'i = 1/' + nb(P.n, 0) + (compact ? '' : ', η = ' + nb(P.eta, 2)), rxc, yc + rh / 2 + 30, C.muted, 'center', 12);
    // tambour
    const tx = W * (compact ? 0.68 : 0.6), rt = Math.max(14, Math.min(46, 230 * P.R)) * k;
    ligne(ctx, [[rxc + rw / 2, yc], [tx, yc]], enc, 3);
    ctx.beginPath(); ctx.arc(tx, yc, rt, 0, 2 * Math.PI); ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.2; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = C.accent2; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(tx, yc, 3, 0, 2 * Math.PI); ctx.fillStyle = enc; ctx.fill();
    txt(ctx, 'tambour', tx, yc - rt - 30, enc, 'center', 13, true);
    txt(ctx, compact ? 'R = ' + nb(P.R, 2) + ' m' : nb(P.Jt, 2) + ' kg·m², R = ' + nb(P.R, 2) + ' m', tx, yc - rt - 14, C.muted, 'center', 12);
    // charge
    const vert = C.green, bas = y0 + h - 6;
    if(P.ch === 'chariot'){
      const cw = 76 * k, chh = 34 * k, cx = Math.min(W - cw - 10, tx + rt + (compact ? 30 : 90)), cy = yc - rt;
      ligne(ctx, [[tx, yc - rt], [cx, cy]], enc, 1.4);
      const sol = cy + chh / 2 + 14 * k;
      ctx.fillStyle = vert; ctx.globalAlpha = 0.2; ctx.fillRect(cx, cy - chh / 2, cw, chh); ctx.globalAlpha = 1; ctx.strokeStyle = vert; ctx.lineWidth = 2; ctx.strokeRect(cx, cy - chh / 2, cw, chh);
      [0.25, 0.75].forEach(f => { ctx.beginPath(); ctx.arc(cx + f * cw, sol - 7 * k, 7 * k, 0, 2 * Math.PI); ctx.strokeStyle = enc; ctx.lineWidth = 1.4; ctx.stroke(); });
      ligne(ctx, [[cx - 20, sol], [W - 6, sol]], C.muted, 1.4);
      txt(ctx, nb(P.m, 0) + ' kg', cx + cw / 2, cy, enc, 'center', 13, true);
      I.fleche(ctx, cx + cw / 2 + 18, cy - chh / 2 - 12, cx + cw / 2 - 18, cy - chh / 2 - 12, vert, 2, 8);
      txt(ctx, 'v', cx + cw / 2 + 24, cy - chh / 2 - 12, vert, 'left', 13, true);
      txt(ctx, compact ? 'chariot' : 'chariot (roulement : 2 % du poids)', cx + cw / 2, sol + 14, C.muted, 'center', 12);
    } else {
      const bw = 60 * k, bh = 40 * k, bx = tx + rt - bw / 2, by = Math.min(bas - bh, yc + rt + 70 * k);
      ligne(ctx, [[tx + rt, yc], [tx + rt, by]], enc, 1.4);
      ctx.fillStyle = vert; ctx.globalAlpha = 0.2; ctx.fillRect(bx, by, bw, bh); ctx.globalAlpha = 1; ctx.strokeStyle = vert; ctx.lineWidth = 2; ctx.strokeRect(bx, by, bw, bh);
      txt(ctx, nb(P.m, 0) + ' kg', bx + bw / 2, by + bh / 2, enc, 'center', 13, true);
      I.fleche(ctx, bx + bw + 12, by + bh, bx + bw + 12, by + bh - 34, vert, 2, 8);
      txt(ctx, 'v', bx + bw + 18, by + bh - 24, vert, 'left', 13, true);
      if(!compact) txt(ctx, 'masse levée', bx - 10, by + bh / 2, C.muted, 'right', 12);
    }
  }

  function dessiner(){
    if(!I.affiche(canvas)) return;
    const T = I.toile(canvas);
    if(!T) return;
    lire();
    const { ctx, W, H, C } = T, compact = W < 560, ROT = T.chap, TAMB = C.accent2, CHG = C.green, PERTE = C.amber;
    const M = modele(P.n);

    if(mode === 'inertie'){
      const hb = compact ? 142 : 160, hc = H - hb - 8;
      chaine(T, 8, hc, M, compact);
      txt(ctx, compact ? 'couple ramené F R i = ' + nb(M.Cr, 2) + ' N·m' : 'Couple résistant ramené sur le moteur : F R i = ' + nb(M.F, 0) + ' N × ' + nb(P.R, 2) + ' m / ' + nb(P.n, 0) + ' = ' + nb(M.Cr, 2) + ' N·m', compact ? 10 : 20, hc - 4, C.ink, 'left', 13);
      const x = compact ? 10 : 20, l = W - 2 * x;
      let y = hc + 16;
      // barre 1 : inertie ramenée sur l'arbre moteur
      txt(ctx, compact ? 'Inertie ramenée sur le moteur' : 'Inertie ramenée sur l\'arbre moteur : ' + I.sci(M.Jeq, 3) + ' kg·m²', x, y, C.ink, 'left', 13, true);
      barre(ctx, x, y + 10, l, 20, [[M.Jm, ROT], [M.Jt_, TAMB], [M.Jc_, CHG]], C);
      cles(ctx, x, y + 44, [['rotor ' + pct(M.Jm, M.Jeq), ROT], ['tambour ' + pct(M.Jt_, M.Jeq), TAMB], ['charge ' + pct(M.Jc_, M.Jeq), CHG]], C);
      // barre 2 : masse équivalente vue de la charge
      const mr = M.Jm / (M.Ri * M.Ri), mt = P.Jt / (P.R * P.R), Meq = mr + mt + P.m;
      y += compact ? 74 : 80;
      txt(ctx, compact ? 'Vue de la charge : ' + nb(Meq, 0) + ' kg' : 'Vue de la charge : masse équivalente ' + nb(Meq, 0) + ' kg', x, y, C.ink, 'left', 13, true);
      barre(ctx, x, y + 10, l, 20, [[mr, ROT], [mt, TAMB], [P.m, CHG]], C);
      cles(ctx, x, y + 44, [['rotor ' + nb(mr, 0) + ' kg', ROT], ['tambour ' + nb(mt, 0) + ' kg', TAMB], ['charge ' + nb(P.m, 0) + ' kg', CHG]], C);
      const pr = M.Jm / M.Jeq, pc = M.Jc_ / M.Jeq;
      if(pc > 0.5) badge('La charge domine l\'inertie ramenée : plus de réduction l\'allégerait, vue du moteur');
      else if(pr > 0.5) badge('Le rotor domine : vu de la charge, il pèse ' + nb(mr, 0) + ' kg', 'critique');
      else badge('Inerties comparables : le rotor compte autant que la charge entraînée', 'aperiodique');
      info([['Inertie équivalente ramenée sur le moteur', I.sci(M.Jeq, 3) + ' kg·m²'],
            ['Part du rotor ; du tambour ; de la charge', pct(M.Jm, M.Jeq) + ' ; ' + pct(M.Jt_, M.Jeq) + ' ; ' + pct(M.Jc_, M.Jeq)],
            ['Masse équivalente vue de la charge', nb(Meq, 0) + ' kg (charge seule : ' + nb(P.m, 0) + ' kg)'],
            ['Couple résistant ramené F R i', nb(M.Cr, 2) + ' N·m (F = ' + nb(M.F, 0) + ' N)'],
            ['Couple moteur en régime établi, divisé par η', nb(M.Cr / M.eta, 2) + ' N·m']]);
      dessiner.etat = { mode, Jeq: M.Jeq, Cr: M.Cr, Meq };
    }

    if(mode === 'demarrage'){
      const D = demarrage(M), AXT = axe(D.tmax, compact ? 3 : 6), tmax = AXT.max;
      tmaxAnim = tmax;
      const te = P.anim ? Math.min(tc, tmax) : tmax;
      const gx = compact ? 46 : 64, gl = W - gx - (compact ? 10 : 18), hE = compact ? 62 : 70;
      const hg = (H - 26 - 46 - 24 - hE) / 2;
      const g1 = { x: gx, y: 26, l: gl, h: hg }, g2 = { x: gx, y: 26 + hg + 46, l: gl, h: hg };
      const N = 400, ts = [];
      for(let k = 0; k <= N; k++) ts.push(tmax * k / N);
      if(D.atteint && D.td < tmax){ ts.push(D.td); ts.sort((a, b) => a - b); }
      const E = ts.map(t => D.etat(t));
      const AXW = axe(Math.max(M.wc, E[E.length - 1].w) * 1.08 || 1, 3), wmax = AXW.max;
      const fx = v => nb(v, AXT.dec);
      const G1 = I.graphe(T, g1, { xmin: 0, xmax: tmax, ymin: 0, ymax: wmax, nx: AXT.n, ny: AXW.n, fmtX: fx, fmtY: v => nb(v, AXW.dec), titreY: 'vitesse du moteur (rad/s)', titreX: 't (s)' });
      // vitesse visée, formule du cours, vitesse simulée
      ligne(ctx, [[G1.X(0), G1.Y(M.wc)], [G1.X(tmax), G1.Y(M.wc)]], C.muted, 1, [4, 4]);
      txt(ctx, 'vitesse visée', G1.X(tmax) - 4, G1.Y(M.wc) - 9, C.muted, 'right', 12);
      if(D.demarre && M.fv > 0){ const tf = Math.min(D.tdf, tmax); ligne(ctx, [[G1.X(0), G1.Y(0)], [G1.X(tf), G1.Y(M.A / M.Jp * tf)]], C.accent, 1.4, [5, 4]); }
      const vis = ts.map((t, k) => [t, E[k]]).filter(q => q[0] <= te + 1e-12);
      ligne(ctx, vis.map(q => [G1.X(q[0]), G1.Y(q[1].w)]), ROT, 2.6);
      if(D.atteint){
        ligne(ctx, [[G1.X(D.td), g1.y], [G1.X(D.td), g1.y + g1.h]], CHG, 1.2, [3, 3]);
        ctx.fillStyle = CHG; ctx.textBaseline = 'top'; ctx.textAlign = 'left'; if(typeof __grandeur === 'function') __grandeur(ctx, 't_d', G1.X(D.td) + 4, g1.y + g1.h - 22, 14); else txt(ctx, 'fin', G1.X(D.td) + 4, g1.y + g1.h - 14, CHG, 'left', 12);
      }
      if(D.demarre && M.fv > 0 && D.tdf < tmax){ ligne(ctx, [[G1.X(D.tdf), g1.y], [G1.X(D.tdf), g1.y + g1.h]], C.accent, 1, [2, 3]); txt(ctx, 'formule', G1.X(D.tdf) + 3, g1.y + 10, C.accent, 'left', 12); }
      // puissances
      let pmax = 0; E.forEach(e => { pmax = Math.max(pmax, e.Pm, e.Pc, e.Pu, e.Pp); });
      const AXP = axe(pmax > 0 ? pmax * 1.05 : 1, 3); pmax = AXP.max;
      const G2 = I.graphe(T, g2, { xmin: 0, xmax: tmax, ymin: 0, ymax: pmax, nx: AXT.n, ny: AXP.n, fmtX: fx, fmtY: v => nb(v, AXP.dec), titreY: null, titreX: 't (s)' });
      legende(ctx, compact ? 8 : gx, g2.y - 12, [[compact ? 'moteur' : 'moteur (W)', C.ink], ['stockée', TAMB], ['charge', CHG], ['pertes', PERTE]], C);
      [['Pm', C.ink, 2.2], ['Pc', TAMB, 2], ['Pu', CHG, 2], ['Pp', PERTE, 2]].forEach(([k, c, lw]) => ligne(ctx, vis.map(q => [G2.X(q[0]), G2.Y(Math.max(0, q[1][k]))]), c, lw));
      if(P.anim && te < tmax){ [[g1, G1], [g2, G2]].forEach(([g, Gg]) => ligne(ctx, [[Gg.X(te), g.y], [Gg.X(te), g.y + g.h]], C.muted, 1, [3, 3])); }
      // bilan d'énergie à l'instant affiché (fin du démarrage sans animation)
      const tb = P.anim ? te : (D.atteint ? D.td : tmax), eb = D.etat(tb), kJ = eb.Wm >= 10000;
      const yb = g2.y + g2.h + 30, xb = compact ? 10 : gx;
      txt(ctx, (compact ? 'à ' : 'énergie fournie par le moteur à t = ') + sec(tb) + ' : ' + joules(eb.Wm, kJ) + (kJ ? ' kJ' : ' J') + (compact ? ' fournis' : ''), xb, yb, C.ink, 'left', 13, true);
      barre(ctx, xb, yb + 10, W - xb - (compact ? 10 : 18), 18, [[eb.Ec, TAMB], [eb.Wu, CHG], [eb.Wp, PERTE]], C);
      cles(ctx, xb, yb + 42, [['cinétique ' + joules(eb.Ec, kJ), TAMB], ['charge ' + joules(eb.Wu, kJ), CHG], ['pertes ' + joules(eb.Wp, kJ), PERTE]], C);
      // mesures (fin du démarrage)
      const ef = D.etat(D.atteint ? D.td : tmax), kf = ef.Wm >= 10000, u = kf ? ' kJ' : ' J';
      const dx = M.Ri * (D.atteint ? D.thd : ef.th);
      if(!D.demarre) badge('Le moteur ne démarre pas : son couple ne dépasse pas le couple résistant ramené divisé par η', 'critique');
      else if(!D.atteint) badge('Vitesse visée jamais atteinte : le frottement visqueux absorbe tout le couple disponible', 'critique');
      else badge('Démarrage en ' + sec(D.td) + ' : seule la différence entre couple moteur et couple résistant accélère');
      info([['Durée de démarrage (modèle exact)', D.atteint ? sec(D.td) : 'jamais atteinte'],
            ['Formule du §11 (frottement visqueux négligé)', D.demarre ? sec(D.tdf) + (M.fv > 0 ? ' (sous-estime)' : '') : 'non applicable : C_m trop faible'],
            ['Déplacement de la charge pendant le démarrage', dx >= 1 ? nb(dx, 2) + ' m' : nb(100 * dx, 1) + ' cm'],
            ['Moteur = cinétique + charge + pertes', joules(ef.Wm, kf) + ' = ' + joules(ef.Ec, kf) + ' + ' + joules(ef.Wu, kf) + ' + ' + joules(ef.Wp, kf) + u],
            ['Puissance moteur : crête ; régime établi', D.atteint ? watts(P.Cm * M.wc) + ' ; ' + watts(D.C2 * M.wc) : watts(ef.Pm) + ' ; —']]);
      dessiner.etat = { mode, td: D.td, tdf: D.tdf, Wm: ef.Wm, Ec: ef.Ec, Wu: ef.Wu, Wp: ef.Wp };
    }

    if(mode === 'rapport'){
      const Jc = P.Jt + P.m * P.R * P.R, Jm = P.Jm * 1e-3, F = M.F;
      const nmin = F * P.R / (P.eta * P.Cm), nv = WMAX * P.R / P.v, na = Math.sqrt(Jc / Jm);
      // rapport le plus rapide (balayage fin)
      let nopt = NaN, topt = Infinity;
      for(let k = 0; k <= 4000; k++){ const n = 1 + 299 * k / 4000, t = duree(modele(n)); if(t < topt){ topt = t; nopt = n; } }
      const AXN = axe(Math.max(40, 2.2 * (isFinite(nopt) ? nopt : 20), 1.2 * P.n, 1.3 * na), compact ? 4 : 6), nhaut = AXN.max;
      const tcour = duree(M), AXY = axe(isFinite(topt) ? 3 * topt : 1, 4), ymax = AXY.max;
      const gx = compact ? 48 : 64, g = { x: gx, y: 30, l: W - gx - (compact ? 12 : 20), h: H - 30 - 52 };
      const Gr = I.graphe(T, g, { xmin: 0, xmax: nhaut, ymin: 0, ymax, nx: AXN.n, ny: AXY.n, fmtX: v => nb(v, 0), fmtY: v => nb(v, AXY.dec), titreY: 'durée de démarrage (s)', titreX: 'réduction n = 1/i' });
      ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
      // zones interdites
      if(nmin > 0){ ctx.fillStyle = PERTE; ctx.globalAlpha = 0.14; ctx.fillRect(g.x, g.y, Gr.X(Math.min(nmin, nhaut)) - g.x, g.h); ctx.globalAlpha = 1; }
      if(nv < nhaut){ ctx.fillStyle = C.muted; ctx.globalAlpha = 0.12; ctx.fillRect(Gr.X(nv), g.y, g.x + g.l - Gr.X(nv), g.h); ctx.globalAlpha = 1; }
      // charge sans effort résistant (même inertie), puis charge réelle
      const courbe = (fn, c, lw, tiret) => { const pts = []; for(let k = 0; k <= 600; k++){ const n = 0.5 + (nhaut - 0.5) * k / 600, t = fn(n); if(isFinite(t) && t <= 1.5 * ymax) pts.push([Gr.X(n), Gr.Y(t)]); else if(pts.length){ ligne(ctx, pts, c, lw, tiret); pts.length = 0; } } if(pts.length) ligne(ctx, pts, c, lw, tiret); };
      if(P.ch === 'levage' && P.m > 0) courbe(n => { const Mn = modele(n); return Mn.Jp * Mn.wc / P.Cm; }, TAMB, 1.6, [5, 4]);
      courbe(n => duree(modele(n)), ROT, 2.6);
      ctx.restore();
      ctx.textBaseline = 'middle';
      if(nmin > 0 && Gr.X(Math.min(nmin, nhaut)) - g.x > 24) txt(ctx, compact ? 'bloqué' : 'le moteur ne démarre pas', g.x + 6, g.y + g.h - 14, PERTE, 'left', 12, true);
      if(nv < nhaut && g.x + g.l - Gr.X(nv) > (compact ? 70 : 110)) txt(ctx, '> 3 000 tr/min', g.x + g.l - 6, g.y + 14, C.muted, 'right', 12, true);
      if(na < nhaut){ ligne(ctx, [[Gr.X(na), g.y + 26], [Gr.X(na), g.y + g.h]], TAMB, 1, [2, 3]); txt(ctx, compact ? 'adaptation' : 'adaptation d\'inertie (2ᵉ année)', Gr.X(na) + (Gr.X(na) > g.x + g.l * 0.6 ? -4 : 4), g.y + 34, TAMB, Gr.X(na) > g.x + g.l * 0.6 ? 'right' : 'left', 12); }
      if(isFinite(topt) && nopt < nhaut){ ctx.beginPath(); ctx.arc(Gr.X(nopt), Gr.Y(topt), 5, 0, 2 * Math.PI); ctx.fillStyle = CHG; ctx.fill(); txt(ctx, 'minimum : ' + sec(topt), Gr.X(nopt), Gr.Y(topt) + 16, CHG, 'center', 12, true); }
      if(P.n <= nhaut){
        ligne(ctx, [[Gr.X(P.n), g.y], [Gr.X(P.n), g.y + g.h]], ROT, 1.2, [4, 3]);
        const yt = isFinite(tcour) ? Gr.Y(Math.min(tcour, ymax)) : g.y + 8;
        ctx.beginPath(); ctx.arc(Gr.X(P.n), yt, 6, 0, 2 * Math.PI); ctx.fillStyle = ROT; ctx.fill(); ctx.strokeStyle = C.paper; ctx.lineWidth = 2; ctx.stroke();
        const droite = Gr.X(P.n) < g.x + g.l * 0.55, lib = 'n = ' + nb(P.n, 0) + ' : ' + (isFinite(tcour) ? sec(tcour) : 'ne démarre pas');
        ctx.font = '600 13px ' + POL; ctx.textAlign = droite ? 'left' : 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = ROT;
        const lx = Gr.X(P.n) + (droite ? 10 : -10), ly = Math.max(g.y + 50, yt - 14); if(typeof __texteDetoure === 'function') __texteDetoure(ctx, lib, lx, ly); else ctx.fillText(lib, lx, ly);
      }
      legende(ctx, compact ? 8 : gx, H - 12, P.ch === 'levage' && P.m > 0 ? [['charge réelle', ROT], [compact ? 'sans poids' : 'même inertie, sans effort résistant', TAMB, true]] : [['durée de démarrage', ROT]], C);
      const wcn = M.wc;
      if(!isFinite(tcour)) badge('Réduction insuffisante : le couple résistant ramené dépasse le couple moteur', 'critique');
      else if(wcn > WMAX) badge('Réduction trop forte : le moteur dépasserait 3 000 tr/min', 'critique');
      else if(tcour < 1.03 * topt) badge('Rapport proche du plus rapide : ' + sec(tcour) + ' (minimum ' + sec(topt) + ')');
      else badge('Démarrage ' + nb(tcour / topt, 1) + ' fois plus long que le minimum : ' + (P.n < nopt ? 'plus de réduction l\'accélère' : 'moins de réduction l\'accélère'), 'aperiodique');
      info([['Réduction choisie : durée de démarrage', 'n = ' + nb(P.n, 0) + ' : ' + (isFinite(tcour) ? sec(tcour) : 'ne démarre pas')],
            ['Réduction la plus rapide (calcul)', isFinite(topt) ? 'n ≈ ' + nb(nopt, 0) + ' : ' + sec(topt) : 'aucune dans la plage'],
            ['Réduction minimale pour démarrer', nmin > 0 ? 'n > ' + nb(nmin, 1) : 'aucune (pas d\'effort résistant)'],
            ['Adaptation d\'inertie √(J_c/J_m) (2ᵉ année)', 'n ≈ ' + nb(na, 0)],
            ['Vitesse du moteur pour la vitesse visée', nb(trmin(wcn), 0) + ' tr/min (limite : 3 000)']]);
      dessiner.etat = { mode, nopt, topt, nmin, na, tcour };
    }
  }
  window.drawEnsi = dessiner;

  document.querySelectorAll('#ensi-simu [data-ensi-mode]').forEach(b => b.addEventListener('click', () => {
    mode = b.dataset.ensiMode; tc = 0;
    document.querySelectorAll('#ensi-simu [data-ensi-mode]').forEach(x => x.classList.toggle('active', x === b));
    visibles();
    dessiner();
    if(mode === 'demarrage' && P.anim) I.relancer();
  }));
  document.querySelectorAll('#ensi-simu .sim-controls input, #ensi-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', () => { tc = 0; dessiner(); if(mode === 'demarrage' && P.anim) I.relancer(); }));
  if(I.moinsDAnimations()) $('anim').checked = false;
  // temps simulé : le démarrage se déroule en 2,5 s environ, puis une pause, et recommence
  I.animer({ joue: () => mode === 'demarrage' && P.anim && I.affiche(canvas), avance: dt => { tc += dt * tmaxAnim / 2.5; if(tc > 1.3 * tmaxAnim) tc = 0; dessiner(); } });
  lire(); visibles();
})();
