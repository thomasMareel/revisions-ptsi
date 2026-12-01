/* ===== Machines synchrone et asynchrone, 2ᵉ année (machalt, préfixe mca) =====
   Schémas interactifs du cours (§1 : champ tournant créé par trois bobines fixes, théorème de Ferraris ;
   §4 : caractéristique mécanique d'une MAS, point de fonctionnement et stabilité, influence de Rr ; §5 : commande
   à V/f constant, translation des caractéristiques, défluxage au-delà de fn ; §6 : diagramme de Fresnel de la
   machine synchrone, angles ψ, θ, φ) et simulateur « Machines alternatives » (drawMca) : MAS en régime permanent
   (couple, courant, bilan des puissances, facteur de puissance), démarrages (direct, étoile-triangle, rampe à
   V/f constant : vitesse, couple et courant au cours du temps), machine synchrone sur le réseau (couple en
   fonction de l'angle interne, décrochage, excitation et puissance réactive), moteur autopiloté (« brushless » :
   couple proportionnel au courant, tension nécessaire et vitesse maximale). Machines fictives de démonstration
   (4 pôles, 230 V par phase, 50 Hz). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, DEG = 180 / Math.PI, R3 = Math.sqrt(3);
  const moins = t => String(t).replace(/-/g, '−');

  function fl(f, x1, y1, x2, y2, c, w, t){
    const L = Math.hypot(x2 - x1, y2 - y1); if(L < 1) return;
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L, tt = Math.min(t || 9, L * 0.6), bx = x2 - ux * tt, by = y2 - uy * tt;
    f.el('line', { x1, y1, x2: bx, y2: by, class: 'sk-' + c, 'stroke-width': w || 2.2 });
    f.el('polygon', { points: I.pts([[x2, y2], [bx - uy * tt * 0.42, by + ux * tt * 0.42], [bx + uy * tt * 0.42, by - ux * tt * 0.42]]), class: 'fl-' + c });
  }
  const courbe = (f, pts, cls, w, tiret) => f.el('polyline', Object.assign({ points: I.pts(pts), class: cls, fill: 'none', 'stroke-width': w || 2.2 }, tiret ? { 'stroke-dasharray': tiret } : {}));
  function cadre(f, g, o){
    const { el, texte } = f, X = v => g.x + (v - o.xmin) / (o.xmax - o.xmin) * g.l, Y = v => g.y + g.h - (v - o.ymin) / (o.ymax - o.ymin) * g.h;
    (o.gx || []).forEach((v, i, t) => { el('line', { x1: X(v), y1: g.y, x2: X(v), y2: g.y + g.h, class: 'sk-grid' }); texte(f.svg, X(v), g.y + g.h + 15, o.fx ? o.fx(v) : nb(v, 0), { class: 'lab-muted', 'text-anchor': i > 0 && i === t.length - 1 ? 'end' : 'middle' }); });
    (o.gy || []).forEach(v => { el('line', { x1: g.x, y1: Y(v), x2: g.x + g.l, y2: Y(v), class: 'sk-grid' }); texte(f.svg, g.x - 5, Y(v) + 4, o.fy ? o.fy(v) : moins(nb(v, 0)), { class: 'lab-muted', 'text-anchor': 'end' }); });
    el('rect', { x: g.x, y: g.y, width: g.l, height: g.h, class: 'sk-axis', fill: 'none' });
    if(o.ty) texte(f.svg, g.x + 4, g.y - 6, o.ty, { class: 'lab-muted' });
    if(o.tx) texte(f.svg, g.x + g.l, g.y + g.h + 30, o.tx, { class: 'lab-muted', 'text-anchor': 'end' });
    return { X, Y, Yc: v => Y(Math.max(o.ymin, Math.min(o.ymax, v))) };
  }

  /* ---------- modèles ---------- */
  // MAS de démonstration : p = 2, V = 230 V par phase à 50 Hz, Lr ω = 4 Ω et Lm ω = 60 Ω à 50 Hz, Rr réglable
  const MAS = { p: 2, V: 230, f: 50, Xr: 4, Xm: 60 };
  // couple et courant de ligne (phase de l'étoile équivalente) pour V, f, Rr et la vitesse Ω (rad/s)
  function mas(V, f, Rr, Om){
    const w = TAU * f, Os = w / MAS.p, g = (Os - Om) / Os, Xr = MAS.Xr * f / 50, Xm = MAS.Xm * f / 50;
    if(Math.abs(g) < 1e-9) return { C: 0, I: V / Xm, Ir: 0, g: 0, Os, Ptr: 0, Q: 3 * V * V / Xm, cos: 0 };
    const Rg = Rr / g, Z2 = Rg * Rg + Xr * Xr, Ir = V / Math.sqrt(Z2), Ptr = 3 * Rg * Ir * Ir, C = Ptr / Os;
    // courant de ligne : somme du courant magnétisant (−j V/Xm) et du courant rotorique V/(Rg + j Xr)
    const ir = V * Rg / Z2, ii = -V * Xr / Z2 - V / Xm, Il = Math.hypot(ir, ii), Q = 3 * V * V / Xm + 3 * Xr * Ir * Ir;
    return { C, I: Il, Ir, g, Os, Ptr, Q, cos: 3 * V * ir / Math.hypot(3 * V * ir, Q) };
  }
  const gM = (Rr, f) => Rr / (MAS.Xr * f / 50);
  const Cmax = (V, f) => 3 * MAS.p / (2 * MAS.Xr / (TAU * 50)) * Math.pow(V / (TAU * f), 2);
  // points de fonctionnement : racines de C(Ω) − Cr(Ω) sur ]−Ωs/2, Ωs[ (changements de signe)
  function points(V, f, Rr, Cr){
    const Os = TAU * f / MAS.p, n = 2000, r = []; let prev = null;
    for(let i = 0; i <= n; i++){
      const Om = Os * i / n, d = mas(V, f, Rr, Om).C - Cr(Om);
      if(prev && (prev[1] > 0) !== (d > 0)){
        let a = prev[0], b = Om; for(let k = 0; k < 40; k++){ const m = (a + b) / 2, dm = mas(V, f, Rr, m).C - Cr(m); if((dm > 0) === (prev[1] > 0)) a = m; else b = m; }
        const Om0 = (a + b) / 2, e = 1e-3 * Os, pente = (mas(V, f, Rr, Om0 + e).C - Cr(Om0 + e) - mas(V, f, Rr, Om0 - e).C + Cr(Om0 - e)) / (2 * e);
        r.push({ Om: Om0, stable: pente < 0 });
      }
      prev = [Om, d];
    }
    return r;
  }
  const trmin = Om => Om * 60 / TAU;

  /* §1 — champ tournant : trois champs pulsants fixes en direction, résultante d'amplitude constante qui tourne */
  I.figure('mca-champ', {
    titre: 'Champ tournant : trois bobines fixes à 120°, trois courants décalés de T/3, un champ qui tourne',
    vue: [560, 300], vueEtroite: [360, 460],
    anim: { auto: true, vitesse: 1 },
    reglages: [
      { id: 'ordre', type: 'choix', lib: 'Ordre des phases', options: [['d', '1, 2, 3'], ['i', '1, 3, 2 (deux phases permutées)']], val: 'd' },
      { id: 'det', type: 'case', lib: 'Champ de chaque bobine', val: true }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, wt = TAU * 0.12 * f.t, s = P.ordre === 'i' ? -1 : 1;
      const cx = N ? 180 : 150, cy = N ? 190 : 172, R = N ? 110 : 112, k = R * 0.62;
      const COUL = ['chap', 'accent', 'green'];
      // stator : couronne et axes des trois bobines
      el('circle', { cx, cy, r: R + 14, class: 'sk-axis', fill: 'none' }); el('circle', { cx, cy, r: R - 6, class: 'sk-axis', fill: 'none' });
      const axe = j => j * TAU / 3;                               // axes géométriques des bobines 1, 2, 3
      const ik = j => Math.cos(wt - s * j * TAU / 3);             // courant de la bobine j+1 (ordre des phases)
      for(let j = 0; j < 3; j++){
        const a = axe(j), c = Math.cos(a), sn = Math.sin(a);
        el('line', { x1: cx - (R + 14) * c, y1: cy + (R + 14) * sn, x2: cx + (R + 14) * c, y2: cy - (R + 14) * sn, class: 'sk-dash', 'stroke-width': 1 });
        [1, -1].forEach(e => el('rect', { x: -9, y: -6, width: 18, height: 12, rx: 3, class: 'fl-' + COUL[j], opacity: 0.25 + 0.6 * Math.abs(ik(j)), transform: `translate(${cx + e * (R + 4) * c} ${cy - e * (R + 4) * sn}) rotate(${-a * DEG + 90})` }));
        texte(f.svg, cx + (R + 26) * c, cy - (R + 26) * sn + 4, String(j + 1), { class: 'lab-b lab-' + COUL[j], 'text-anchor': 'middle' });
        if(P.det){ const v = ik(j); fl(f, cx, cy, cx + k * v * c, cy - k * v * sn, COUL[j], 1.8, 8); }
      }
      // résultante : 3/2 × amplitude d'une bobine, direction ωt (ordre direct) ou −ωt (inverse)
      let bx = 0, by = 0; for(let j = 0; j < 3; j++){ bx += ik(j) * Math.cos(axe(j)); by += ik(j) * Math.sin(axe(j)); }
      fl(f, cx, cy, cx + k * bx, cy - k * by, 'ink', 3.4, 12);
      el('circle', { cx, cy, r: k * 1.5, class: 'sk-axis', fill: 'none', 'stroke-dasharray': '3 4' });
      texte(f.svg, cx + k * bx * 1.12, cy - k * by * 1.12 + 4, 'B', { class: 'lab-b', 'text-anchor': 'middle' });
      // courants au cours du temps
      const g = N ? { x: 30, y: 340, l: 316, h: 90 } : { x: 330, y: 80, l: 216, h: 170 }, X = x => g.x + g.l * x / TAU, Y = v => g.y + g.h / 2 - v * g.h / 2 * 0.9;
      el('rect', { x: g.x, y: g.y, width: g.l, height: g.h, class: 'sk-axis', fill: 'none' }); el('line', { x1: g.x, y1: Y(0), x2: g.x + g.l, y2: Y(0), class: 'sk-axis' });
      for(let j = 0; j < 3; j++){ const q = []; for(let i = 0; i <= 100; i++){ const x = TAU * i / 100; q.push([X(x), Y(Math.cos(x - s * j * TAU / 3))]); } courbe(f, q, 'sk-' + COUL[j], 1.8); }
      const xc = ((wt % TAU) + TAU) % TAU; el('line', { x1: X(xc), y1: g.y, x2: X(xc), y2: g.y + g.h, class: 'sk-ink', 'stroke-width': 1 });
      for(let j = 0; j < 3; j++) el('circle', { cx: X(xc), cy: Y(ik(j)), r: 4, class: 'fl-' + COUL[j] });
      texte(f.svg, g.x, g.y - 6, 'courants i₁, i₂, i₃', { class: 'lab-muted' });
      texte(f.svg, 12, 22, N ? 'Résultante constante (× 3/2), tournant à ω' : 'Résultante d\'amplitude constante (3/2 fois celle d\'une bobine), tournant à ω', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? (s > 0 ? 'sens 1 → 2 → 3' : 'deux phases permutées : sens inversé') : (s > 0 ? 'sens de rotation : de l\'axe 1 vers l\'axe 2 puis l\'axe 3 (succession des phases)' : 'deux phases permutées : le champ tourne en sens inverse'), { class: 'lab-muted' });
      if(N) texte(f.svg, 12, 58, 'chaque bobine seule : champ pulsant', { class: 'lab-muted' });
      return {};
    }
  });

  /* §4 — caractéristique mécanique, point de fonctionnement, stabilité, influence de Rr */
  I.figure('mca-carac', {
    titre: 'Caractéristique mécanique d\'une machine asynchrone et point de fonctionnement',
    vue: [560, 320], vueEtroite: [360, 420],
    reglages: [
      { id: 'Rr', lib: 'Résistance rotorique Rr (ramenée au stator)', min: 0.3, max: 4, pas: 0.05, val: 1.2, fmt: v => nb(v, 2) + ' Ω' },
      { id: 'Cr', lib: 'Couple résistant de la charge', min: 0, max: 150, pas: 1, val: 50, fmt: v => nb(v, 0) + ' N·m' },
      { id: 'ch', type: 'choix', lib: 'Charge', options: [['cst', 'couple constant'], ['vent', 'ventilateur (∝ Ω²)']], val: 'cst' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, V = MAS.V, fr = 50, Os = TAU * fr / MAS.p;
      const Cr = P.ch === 'cst' ? () => P.Cr : Om => P.Cr * Math.pow(Om / Os, 2);
      const g = N ? { x: 44, y: 80, l: 300, h: 250 } : { x: 50, y: 64, l: 490, h: 214 };
      const G = cadre(f, g, { xmin: -0.1 * Os, xmax: 1.2 * Os, ymin: -150, ymax: 150, gx: [0, 0.5 * Os, Os].map(v => v), fx: v => nb(trmin(v), 0), gy: [-150, -75, 0, 75, 150], ty: 'couple (N·m)', tx: 'vitesse (tr/min)' });
      el('line', { x1: G.X(0), y1: g.y, x2: G.X(0), y2: g.y + g.h, class: 'sk-axis' }); el('line', { x1: g.x, y1: G.Y(0), x2: g.x + g.l, y2: G.Y(0), class: 'sk-axis' });
      el('rect', { x: G.X(1.0 * Os), y: g.y, width: G.X(1.2 * Os) - G.X(Os), height: g.h, class: 'fl-muted-soft' });
      texte(f.svg, G.X(1.1 * Os), g.y + 16, 'génératrice', { class: 'lab-muted', 'text-anchor': 'middle' });
      const q = [], qr = []; for(let i = 0; i <= 260; i++){ const Om = -0.1 * Os + 1.3 * Os * i / 260; q.push([G.X(Om), G.Yc(mas(V, fr, P.Rr, Om).C)]); if(Om >= 0) qr.push([G.X(Om), G.Yc(Cr(Om))]); }
      courbe(f, q, 'sk-chap', 2.8); courbe(f, qr, 'sk-amber', 2);
      const gm = gM(P.Rr, fr), Cm = Cmax(V, fr), OmM = (1 - gm) * Os;
      if(OmM > -0.1 * Os){ el('circle', { cx: G.X(OmM), cy: G.Y(Cm), r: 4, class: 'fl-chap' }); texte(f.svg, G.X(OmM), G.Y(Cm) - 8, 'Cmax', { class: 'lab-chap', 'text-anchor': 'middle' }); }
      const pts = points(V, fr, P.Rr, Cr);
      pts.forEach(p => { el('circle', { cx: G.X(p.Om), cy: G.Y(Cr(p.Om)), r: 6, class: p.stable ? 'fl-green' : 'fl-accent2' }); });
      const st = pts.find(p => p.stable), Cd = mas(V, fr, P.Rr, 0).C;
      let l1, l2, cls = 'lab-green';
      if(Cd < Cr(0) && P.ch === 'cst'){ l1 = 'Cd = ' + nb(Cd, 0) + ' N·m < Cr : le moteur ne démarre pas'; cls = 'lab-accent2'; l2 = st ? 'lancé, il tiendrait le point stable à ' + nb(trmin(st.Om), 0) + ' tr/min' : 'charge supérieure au couple maximal'; }
      else if(!st){ l1 = 'Cr > Cmax = ' + nb(Cm, 0) + ' N·m : aucun point stable, le moteur cale'; cls = 'lab-accent2'; l2 = 'Cmax ne dépend pas de Rr, seulement de V/f'; }
      else { const gg = 1 - st.Om / Os; l1 = 'point stable : ' + nb(trmin(st.Om), 0) + ' tr/min, g = ' + nb(100 * gg, 1) + ' %, rendement ≤ ' + nb(100 * (1 - gg), 0) + ' %'; l2 = 'gM = Rr/(Lr ω) = ' + nb(gm, 2) + ' ; Cd = ' + nb(Cd, 0) + ' N·m' + (pts.length > 1 ? ' ; point instable (rouge) sur la branche gauche' : ''); }
      texte(f.svg, 12, 22, l1, { class: 'lab-b ' + cls });
      if(N){ const mots = l2.split(' ; '); texte(f.svg, 12, 40, mots[0], { class: 'lab-muted' }); if(mots[1]) texte(f.svg, 12, 58, mots.slice(1).join(' ; '), { class: 'lab-muted' }); }
      else texte(f.svg, 12, 40, l2, { class: 'lab-muted' });
      return {};
    }
  });

  /* §5 — V/f constant : translation des caractéristiques ; au-delà de 50 Hz, V plafonnée (défluxage) */
  I.figure('mca-vf', {
    titre: 'Commande scalaire : à V/f constant, la caractéristique se translate avec la fréquence',
    vue: [560, 320], vueEtroite: [360, 420],
    reglages: [
      { id: 'f', lib: 'Fréquence d\'alimentation', min: 5, max: 75, pas: 0.5, val: 25, fmt: v => nb(v, 1) + ' Hz' },
      { id: 'Cr', lib: 'Couple de la charge (constant)', min: 0, max: 120, pas: 1, val: 45, fmt: v => nb(v, 0) + ' N·m' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Rr = 1.2, Vf = fr => Math.min(MAS.V, MAS.V * fr / 50), OsMax = TAU * 75 / MAS.p;
      const g = N ? { x: 44, y: 80, l: 300, h: 250 } : { x: 50, y: 64, l: 490, h: 214 };
      const G = cadre(f, g, { xmin: 0, xmax: OsMax * 1.02, ymin: 0, ymax: 150, gx: [0, 750, 1500, 2250].map(n => n * TAU / 60), fx: v => nb(trmin(v), 0), gy: [0, 50, 100, 150], ty: 'couple (N·m)', tx: 'vitesse (tr/min)' });
      const trace = (fr, cls, w, tiret) => { const Os = TAU * fr / MAS.p, q = []; for(let i = 0; i <= 200; i++){ const Om = Os * i / 200; q.push([G.X(Om), G.Yc(mas(Vf(fr), fr, Rr, Om).C)]); } courbe(f, q, cls, w, tiret); };
      [10, 20, 30, 40, 50, 60, 70].forEach(fr => { if(Math.abs(fr - P.f) > 0.4) trace(fr, 'sk-muted', 1, '4 3'); });
      trace(P.f, 'sk-chap', 2.8);
      el('line', { x1: g.x, y1: G.Y(P.Cr), x2: g.x + g.l, y2: G.Y(P.Cr), class: 'sk-amber', 'stroke-width': 2 });
      const pts = points(Vf(P.f), P.f, Rr, () => P.Cr), st = pts.find(p => p.stable), Os = TAU * P.f / MAS.p, Cm = Cmax(Vf(P.f), P.f);
      if(st){ el('circle', { cx: G.X(st.Om), cy: G.Y(P.Cr), r: 6, class: 'fl-green' }); el('line', { x1: G.X(st.Om), y1: G.Y(P.Cr), x2: G.X(st.Om), y2: g.y + g.h, class: 'sk-green', 'stroke-width': 1, 'stroke-dasharray': '3 3' }); }
      const l1 = 'f = ' + nb(P.f, 1) + ' Hz, V = ' + nb(Vf(P.f), 0) + ' V : Ns = ' + nb(trmin(Os), 0) + ' tr/min' + (st ? ', N = ' + nb(trmin(st.Om), 0) + ' tr/min' : ', moteur calé');
      const l2 = P.f <= 50 ? 'flux constant : Cmax = ' + nb(Cm, 0) + ' N·m conservé ; glissement ' + (st ? nb(trmin(Os - st.Om), 0) + ' tr/min, le même à toute fréquence' : '') : 'V plafonnée à 230 V : défluxage, Cmax = ' + nb(Cm, 0) + ' N·m (÷ (f/50)²)';
      texte(f.svg, 12, 22, l1, { class: 'lab-b' + (st ? '' : ' lab-accent2') });
      if(N){ const m = l2.split(' ; '); texte(f.svg, 12, 40, m[0], { class: P.f > 50 ? 'lab-amber' : 'lab-muted' }); if(m[1]) texte(f.svg, 12, 58, m[1], { class: 'lab-muted' }); }
      else texte(f.svg, 12, 40, l2, { class: P.f > 50 ? 'lab-amber' : 'lab-muted' });
      return {};
    }
  });

  /* §6 — machine synchrone en moteur, R négligée : V = E + jLωI ; ψ = (I, E), θ = (E, V), φ = (I, V) */
  const MS = { p: 2, X: 6, Os: TAU * 50 / 2 };
  I.figure('mca-fresnel', {
    titre: 'Diagramme de Fresnel de la machine synchrone : V = E + jLωI',
    vue: [560, 320], vueEtroite: [360, 440],
    reglages: [
      { id: 'I', lib: 'Courant I (valeur efficace)', min: 0, max: 30, pas: 0.5, val: 15, fmt: v => nb(v, 1) + ' A' },
      { id: 'psi', lib: 'Angle de pilotage ψ = (I, E)', min: -80, max: 80, pas: 1, val: 20, fmt: v => moins(nb(v, 0)) + '°' },
      { id: 'E', lib: 'F.é.m. E (excitation)', min: 100, max: 300, pas: 5, val: 200, fmt: v => nb(v, 0) + ' V' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, ps = P.psi / DEG;
      // I origine des phases ; E à +ψ ; jLωI à +90° ; V = E + jLωI
      const Ex = P.E * Math.cos(ps), Ey = P.E * Math.sin(ps), Lx = 0, Ly = MS.X * P.I, Vx = Ex + Lx, Vy = Ey + Ly, V = Math.hypot(Vx, Vy), phi = Math.atan2(Vy, Vx), th = phi - ps;
      const ox = N ? 70 : 90, oy = N ? 330 : 280, sc = (N ? 250 : 220) / Math.max(V, P.E, 1) * 0.95;
      const X = x => ox + x * sc, Y = y => oy - y * sc;
      el('line', { x1: ox - 20, y1: oy, x2: X(Math.max(V, P.E)) + 30, y2: oy, class: 'sk-axis' });
      const kI = 6;
      if(P.I > 0) fl(f, ox, oy, ox + kI * P.I, oy, 'accent', 2.6, 10);
      texte(f.svg, ox + kI * P.I + 6, oy + 18, 'I', { class: 'lab-b lab-accent' });
      fl(f, ox, oy, X(Ex), Y(Ey), 'green', 2.6, 10); texte(f.svg, X(Ex / 2) + 8, Y(Ey / 2) + 16, 'E', { class: 'lab-b lab-green' });
      if(P.I > 0){ fl(f, X(Ex), Y(Ey), X(Vx), Y(Vy), 'amber', 2.2, 9); texte(f.svg, X(Ex) + 8, Y((Ey + Vy) / 2) + 4, 'jLωI', { class: 'lab-amber' }); }
      fl(f, ox, oy, X(Vx), Y(Vy), 'chap', 3, 11); texte(f.svg, X(Vx / 2) - 10, Y(Vy / 2) - 4, 'V', { class: 'lab-b lab-chap', 'text-anchor': 'end' });
      const arc = (r, a0, a1, cls) => { if(Math.abs(a1 - a0) < 0.02) return; const p0 = [ox + r * Math.cos(a0), oy - r * Math.sin(a0)], p1 = [ox + r * Math.cos(a1), oy - r * Math.sin(a1)]; el('path', { d: `M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 ${a1 > a0 ? 0 : 1} ${p1[0]} ${p1[1]}`, class: cls, fill: 'none', 'stroke-width': 1.6 }); };
      arc(46, 0, ps, 'sk-green'); arc(70, ps, phi, 'sk-chap'); arc(94, 0, phi, 'sk-accent');
      texte(f.svg, ox + 50 * Math.cos(ps / 2) + 4, oy - 50 * Math.sin(ps / 2) + 4, 'ψ', { class: 'lab-green lab-it' });
      texte(f.svg, ox + 74 * Math.cos((ps + phi) / 2) + 4, oy - 74 * Math.sin((ps + phi) / 2) + 4, 'θ', { class: 'lab-chap lab-it' });
      texte(f.svg, ox + 98 * Math.cos(phi / 2) + 4, oy - 98 * Math.sin(phi / 2) + 4, 'φ', { class: 'lab-accent lab-it' });
      const C = 3 * P.E * P.I * Math.cos(ps) / MS.Os, Q = 3 * V * P.I * Math.sin(phi);
      const l1 = 'C = 3EI cos ψ / Ωs = ' + nb(C, 1) + ' N·m ; V = ' + nb(V, 0) + ' V', l2 = 'φ = ψ + θ = ' + moins(nb(P.psi, 0)) + '° + ' + moins(nb(th * DEG, 1)) + '° = ' + moins(nb(phi * DEG, 1)) + '°', l3 = Q < -1 ? 'φ < 0 : la machine fournit de la puissance réactive' : Q > 1 ? 'φ > 0 : la machine absorbe de la puissance réactive' : 'φ = 0 : facteur de puissance unitaire';
      texte(f.svg, 12, 22, l1, { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? l2 : l2 + ' ; ' + l3, { class: 'lab-muted' });
      if(N) texte(f.svg, 12, 58, l3, { class: 'lab-muted' });
      if(Math.abs(P.psi) < 0.5) texte(f.svg, f.W - 12, N ? 76 : 58, 'ψ = 0 : couple maximal par ampère (autopilotage)', { class: 'lab-green', 'text-anchor': 'end' });
      return { C, V };
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('mca-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'mas';
    const P = {};
    const CTRL = { mas: ['ch', 'Cr', 'Rr', 'fq'], dem: ['dm', 'ch', 'Cr', 'Jt', 'tr'], ms: ['Ex', 'Cr'], auto: ['Nv', 'Ia', 'ps'] };
    const TOUS = ['ch', 'Cr', 'Rr', 'fq', 'dm', 'Jt', 'tr', 'Ex', 'Nv', 'Ia', 'ps'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      $('Cr-val').textContent = nb(P.Cr, 0) + ' N·m'; $('Rr-val').textContent = nb(P.Rr, 2) + ' Ω'; $('fq-val').textContent = nb(P.fq, 1) + ' Hz (V = ' + nb(Math.min(230, 230 * P.fq / 50), 0) + ' V)';
      $('Jt-val').textContent = nb(P.Jt, 2) + ' kg·m²'; $('tr-val').textContent = nb(P.tr, 1) + ' s'; $('Ex-val').textContent = nb(P.Ex, 0) + ' V';
      $('Nv-val').textContent = nb(P.Nv, 0) + ' tr/min'; $('Ia-val').textContent = nb(P.Ia, 1) + ' A'; $('ps-val').textContent = moins(nb(P.ps, 0)) + '°';
    }
    function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) && !(c === 'tr' && P.dm !== 'rampe') ? '' : 'none'; }); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
    function legende(ctx, C, x, y, items){ items.forEach(([lib, c, tiret], i) => { ctx.font = '12px ' + POL; const tw = ctx.measureText(lib).width, yy = y + 18 * i; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, yy - 8, tw + 34, 16); ctx.globalAlpha = 1; ligne(ctx, [[x, yy], [x + 22, yy]], c, 2, tiret ? [5, 3] : null); txt(ctx, lib, x + 28, yy, C.ink, 'left', 12); }); }
    const point = (ctx, x, y, c, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r || 5, 0, TAU); ctx.fill(); };
    const Vf = fr => Math.min(230, 230 * fr / 50);
    const charge = (Os) => P.ch === 'cst' ? () => P.Cr : Om => P.Cr * Math.pow(Math.max(0, Om) / Os, 2);
    const kW = v => Math.abs(v) >= 1000 ? nb(v / 1000, 2) + ' kW' : nb(v, 0) + ' W';

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 50 : 62;

      if(mode === 'mas'){
        const fr = P.fq, V = Vf(fr), Os = TAU * fr / MAS.p, Cr = charge(TAU * 50 / MAS.p), OsMax = TAU * 75 / MAS.p;
        const g1 = compact ? { x: gx, y: 30, l: W - gx - 18, h: (H - 130) * 0.5 } : { x: gx, y: 30, l: W * 0.62 - gx, h: (H - 110) * 0.55 };
        const g2 = compact ? { x: gx, y: g1.y + g1.h + 40, l: W - gx - 18, h: (H - 130) * 0.28 } : { x: gx, y: g1.y + g1.h + 44, l: W * 0.62 - gx, h: (H - 110) * 0.45 };
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 2250, ymin: -50, ymax: 150, nx: 3, ny: 4, fmtX: null, fmtY: v => moins(nb(v, 0)), titreY: 'couple (N·m)' });
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 2250, ymin: 0, ymax: 80, nx: 3, ny: 2, fmtX: v => nb(v, 0), fmtY: v => nb(v, 0), titreY: 'courant de ligne (A)', titreX: 'N (tr/min)' });
        const qC = [], qI = [], qR = [];
        for(let i = 0; i <= 300; i++){ const Om = Math.min(OsMax, Os * 1.15) * i / 300, m = mas(V, fr, P.Rr, Om); qC.push([G1.X(trmin(Om)), G1.Y(Math.max(-50, Math.min(150, m.C)))]); qI.push([G2.X(trmin(Om)), G2.Y(Math.min(80, m.I))]); qR.push([G1.X(trmin(Om)), G1.Y(Math.min(150, Cr(Om)))]); }
        ligne(ctx, [[g1.x, G1.Y(0)], [g1.x + g1.l, G1.Y(0)]], C.muted, 1);
        ligne(ctx, qC, T.chap, 2.6); ligne(ctx, qR, C.amber, 2); ligne(ctx, qI, C.accent, 2.2);
        const pts = points(V, fr, P.Rr, Cr), st = pts.find(p => p.stable);
        pts.forEach(p => point(ctx, G1.X(trmin(p.Om)), G1.Y(Cr(p.Om)), p.stable ? C.green : C.accent2, 6));
        legende(ctx, C, g1.x + 12, g1.y + g1.h - 40, [['couple moteur', T.chap], ['couple de la charge', C.amber]]);
        // bilan des puissances au point stable
        let fin = [['Point de fonctionnement', 'aucun : le moteur cale']];
        if(st){
          const m = mas(V, fr, P.Rr, st.Om), Ptr = m.Ptr, Pjr = m.g * Ptr, Pm = Ptr - Pjr, Pa = Ptr;     // stator sans pertes dans le modèle
          point(ctx, G2.X(trmin(st.Om)), G2.Y(Math.min(80, m.I)), C.accent, 5);
          if(!compact){
            const bx = W * 0.62 + 50, bw = W * 0.38 - 80, by = 60, bh = H - 140, mx = Math.max(Pa, 1);
            txt(ctx, 'bilan des puissances', bx, 36, C.ink, 'left', 13, true);
            [['Pa = Ptr', Pa, T.chap], ['Pjr = g Ptr', Pjr, C.accent2], ['Pm = (1 − g) Ptr', Pm, C.green]].forEach(([l, v, c], k) => {
              const y = by + k * (bh / 3) + 8, w = bw * v / mx; ctx.fillStyle = c; ctx.globalAlpha = 0.7; ctx.fillRect(bx, y, Math.max(1, w), 26); ctx.globalAlpha = 1;
              txt(ctx, l, bx, y + 42, C.ink, 'left', 13, true); txt(ctx, kW(v), bx, y + 60, C.muted, 'left', 12);
            });
          }
          fin = [['Vitesse et glissement', nb(trmin(st.Om), 0) + ' tr/min ; g = ' + nb(100 * m.g, 2) + ' %'], ['Couple et puissance mécanique', nb(m.C, 1) + ' N·m ; ' + kW(Pm)], ['Pertes Joule rotor g Ptr', kW(Pjr) + ' (η ≤ ' + nb(100 * (1 - m.g), 1) + ' %)'], ['Courant de ligne, cos φ', nb(m.I, 1) + ' A ; ' + nb(m.cos, 3)]];
        }
        const Cd = mas(V, fr, P.Rr, 0).C;
        badge(!st ? 'Aucun point stable : la charge dépasse le couple maximal, le moteur cale' : Cd < Cr(0) ? 'Point stable possible, mais Cd < Cr : le moteur ne démarre pas seul' : 'Point stable sur la branche utile (entre Cmax et le synchronisme)', !st || Cd < Cr(0) ? 'critique' : '');
        info(fin.concat([['Couple maximal, glissement gM', nb(Cmax(V, fr), 0) + ' N·m ; gM = ' + nb(gM(P.Rr, fr), 3)]]));
        dessiner.etat = { mode, N: st ? trmin(st.Om) : null };
      }

      if(mode === 'dem'){
        // J dΩ/dt = Cem(Ω, t) − Cr(Ω), modèle de régime permanent à chaque instant
        const Os50 = TAU * 50 / MAS.p, Cr = charge(Os50), tf = P.dm === 'rampe' ? P.tr + 1.5 : 2.5, n = 1500, h = tf / n;
        // [tension de l'étoile équivalente, fréquence, facteur sur le courant de ligne] ; le modèle décrit le moteur couplé
        // en triangle (étoile équivalente sous 230 V) : en étoile, impédances équivalentes × 3, soit V/√3 pour le couple
        // (÷ 3) et encore ÷ √3 pour le courant (÷ 3 au total)
        const alim = t => { if(P.dm === 'direct') return [230, 50, 1]; if(P.dm === 'et') return t < 1.2 ? [230 / R3, 50, 1 / R3] : [230, 50, 1]; const fr = Math.max(1, Math.min(50, 50 * t / P.tr)); return [Vf(fr) * (1 + 0.15 * Math.max(0, 1 - fr / 10)), fr, 1]; };
        let Om = 0; const S = [];
        for(let k = 0; k <= n; k++){
          const t = k * h, [V, fr, kI] = alim(t), m = mas(V, fr, 1.2, Om);
          S.push([t, trmin(Om), m.C, m.I * kI, fr]);
          const dOm = (m.C - Cr(Om)) / P.Jt; Om = Math.max(0, Om + dOm * h);
        }
        const g1 = { x: gx, y: 30, l: W - gx - 18, h: (H - 140) * 0.36 }, g2 = { x: gx, y: g1.y + g1.h + 34, l: W - gx - 18, h: (H - 140) * 0.32 }, g3 = { x: gx, y: g2.y + g2.h + 34, l: W - gx - 18, h: (H - 140) * 0.32 };
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: tf, ymin: 0, ymax: 1600, nx: 5, ny: 2, fmtX: null, fmtY: v => nb(v, 0), titreY: 'vitesse (tr/min)' });
        ligne(ctx, S.map(q => [G1.X(q[0]), G1.Y(q[1])]), T.chap, 2.4);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: tf, ymin: 0, ymax: 150, nx: 5, ny: 3, fmtX: null, fmtY: v => nb(v, 0), titreY: 'couple moteur (N·m)' });
        ligne(ctx, S.map(q => [G2.X(q[0]), G2.Y(Math.min(150, q[2]))]), C.green, 2); ligne(ctx, S.map(q => [G2.X(q[0]), G2.Y(Math.min(150, Cr(q[1] * TAU / 60)))]), C.amber, 1.6, [5, 4]);
        const Imax = Math.max(...S.map(q => q[3])), G3 = I.graphe(T, g3, { xmin: 0, xmax: tf, ymin: 0, ymax: Math.max(20, Math.ceil(Imax / 20) * 20), nx: 5, ny: 2, fmtX: v => nb(v, 1) + ' s', fmtY: v => nb(v, 0), titreY: 'courant de ligne (A)', titreX: 't' });
        ligne(ctx, S.map(q => [G3.X(q[0]), G3.Y(q[3])]), C.accent, 2.2);
        const fin = S[n], In = mas(230, 50, 1.2, (1 - 0.06) * Os50).I, t95 = (S.find(q => q[1] >= 0.95 * fin[1]) || fin)[0];
        badge(P.dm === 'direct' ? 'Démarrage direct : courant d\'appel de ' + nb(Imax, 0) + ' A, soit ' + nb(Imax / In, 1) + ' fois le courant nominal' : P.dm === 'et' ? 'Étoile puis triangle : courant et couple divisés par 3 au démarrage (bascule à 1,2 s)' : 'Rampe à V/f constant : le moteur suit la fréquence, courant limité', P.dm === 'direct' ? 'critique' : '');
        info([['Courant de ligne maximal', nb(Imax, 0) + ' A (nominal ≈ ' + nb(In, 0) + ' A)'], ['Vitesse finale', nb(fin[1], 0) + ' tr/min'], ['Durée pour atteindre 95 %', nb(t95, 2) + ' s'], ['Couple de démarrage', nb(S[0][2], 0) + ' N·m (charge ' + nb(Cr(0), 0) + ' N·m)']]);
        dessiner.etat = { mode, Imax, fin: fin[1] };
      }

      if(mode === 'ms'){
        // sur le réseau 230 V, 50 Hz : C(θ) = 3 V E sin θ /(Lω Ωs) ; R négligée
        const V = 230, E = P.Ex, Cm = 3 * V * E / (MS.X * MS.Os), th0 = P.Cr <= Cm ? Math.asin(P.Cr / Cm) : null;
        const g1 = compact ? { x: gx, y: 30, l: W - gx - 18, h: (H - 120) * 0.45 } : { x: gx, y: 30, l: W * 0.5 - gx, h: H - 90 };
        const cmx = Math.ceil(3 * V * 300 / (MS.X * MS.Os) / 50) * 50;
        const G = I.graphe(T, g1, { xmin: -180, xmax: 180, ymin: -cmx, ymax: cmx, nx: 4, ny: 4, fmtX: v => moins(nb(v, 0)) + '°', fmtY: v => moins(nb(v, 0)), titreY: 'couple (N·m)', titreX: 'θ' });
        const q = []; for(let i = 0; i <= 200; i++){ const a = -180 + 360 * i / 200; q.push([G.X(a), G.Y(Cm * Math.sin(a / DEG))]); }
        ctx.fillStyle = C.green; ctx.globalAlpha = 0.08; ctx.fillRect(G.X(-90), g1.y, G.X(90) - G.X(-90), g1.h); ctx.globalAlpha = 1;
        ligne(ctx, [[g1.x, G.Y(0)], [g1.x + g1.l, G.Y(0)]], C.muted, 1);
        ligne(ctx, q, T.chap, 2.6); ligne(ctx, [[g1.x, G.Y(P.Cr)], [g1.x + g1.l, G.Y(P.Cr)]], C.amber, 1.8, [6, 4]);
        txt(ctx, 'zone stable |θ| < 90°', G.X(0), g1.y + 14, C.green, 'center', 12, true);
        if(th0 !== null){ point(ctx, G.X(th0 * DEG), G.Y(P.Cr), C.green, 6); point(ctx, G.X(180 - th0 * DEG), G.Y(P.Cr), C.accent2, 5); }
        // Fresnel au point de fonctionnement (I origine des phases n'est pas commode ici : V origine)
        const g2 = compact ? { x: 20, y: g1.y + g1.h + 50, l: W - 40, h: H - g1.y - g1.h - 70 } : { x: W * 0.5 + 30, y: 40, l: W * 0.5 - 50, h: H - 80 };
        let fin = [['Point de fonctionnement', 'décrochage : C > Cmax']];
        if(th0 !== null){
          // V = (V, 0) ; E = E e^{−jθ} ; jLωI = V − E
          const Ex = E * Math.cos(-th0), Ey = E * Math.sin(-th0), Dx = V - Ex, Dy = -Ey, Ix = Dy / MS.X, Iy = -Dx / MS.X, Im = Math.hypot(Ix, Iy), phi = -Math.atan2(Iy, Ix);
          const sc = Math.min(g2.l / (Math.max(V, E) * 1.3), g2.h / (Math.max(V, E) * 1.1)), ox = g2.x + 20, oy = g2.y + g2.h * 0.45, X = x => ox + x * sc, Y = y => oy - y * sc, kI = (Math.max(V, E) * 0.5 * sc) / Math.max(Im, 30);
          I.fleche(ctx, ox, oy, X(V), Y(0), T.chap, 3, 11); txt(ctx, 'V', X(V) + 8, Y(0), T.chap, 'left', 14, true);
          I.fleche(ctx, ox, oy, X(Ex), Y(Ey), C.green, 2.6, 10); txt(ctx, 'E', X(Ex) + 8, Y(Ey) + 6, C.green, 'left', 14, true);
          I.fleche(ctx, X(Ex), Y(Ey), X(V), Y(0), C.amber, 2, 9); txt(ctx, 'jLωI', X((Ex + V) / 2) + 8, Y(Ey / 2), C.amber, 'left', 12, true);
          I.fleche(ctx, ox, oy, ox + kI * Ix, oy - kI * Iy, C.accent, 2.2, 9); txt(ctx, 'I', ox + kI * Ix + 8, oy - kI * Iy, C.accent, 'left', 14, true);
          const Q = 3 * V * (V - E * Math.cos(th0)) / MS.X;
          fin = [['Angle interne θ', nb(th0 * DEG, 1) + '° (décrochage à 90°)'], ['Courant I', nb(Im, 1) + ' A'], ['Facteur de puissance', 'cos φ = ' + nb(Math.cos(phi), 3) + (Q < 0 ? ' (en avance)' : ' (en retard)')], ['Puissance réactive Q', (Q < 0 ? 'fournie : ' : 'absorbée : ') + nb(Math.abs(Q) / 1000, 2) + ' kvar']];
        }
        badge(th0 === null ? 'Décrochage : le couple demandé dépasse Cmax = 3VE/(Lω Ωs), le rotor ne suit plus le champ' : P.Ex > 230 * 1.0 && 3 * 230 * (230 - P.Ex * Math.cos(th0)) < 0 ? 'Machine surexcitée : elle fournit de la puissance réactive au réseau' : 'Machine sous-excitée : elle absorbe de la puissance réactive', th0 === null ? 'critique' : '');
        info(fin.concat([['Couple maximal (décrochage)', nb(Cm, 0) + ' N·m']]));
        dessiner.etat = { mode, th0 };
      }

      if(mode === 'auto'){
        // MSAP autopilotée : K = 1,464 V·s/rad (E = 230 V à 1 500 tr/min), R = 0,5 Ω, L ω = 6 Ω à 50 Hz, onduleur : V ≤ 230 V
        const K = 230 / MS.Os, Rs = 0.5, Lh = MS.X / (TAU * 50), Vmax = 230, ps = P.ps / DEG;
        const Vnec = (Om, Ia) => { const w = MS.p * Om, Ex = K * Om; const Vx = Ex * Math.cos(ps) + Rs * Ia, Vy = Ex * Math.sin(ps) + Lh * w * Ia; return Math.hypot(Vx, Vy); };
        const g1 = compact ? { x: gx, y: 30, l: W - gx - 18, h: (H - 130) * 0.5 } : { x: gx, y: 30, l: W * 0.55 - gx, h: H - 90 };
        const G = I.graphe(T, g1, { xmin: 0, xmax: 3000, ymin: 0, ymax: 400, nx: 3, ny: 4, fmtX: v => nb(v, 0), fmtY: v => nb(v, 0), titreY: 'tension par phase nécessaire (V)', titreX: 'N (tr/min)' });
        [10, 20, 30].forEach((Ia, k) => { const q = []; for(let i = 0; i <= 120; i++){ const N2 = 3000 * i / 120; q.push([G.X(N2), G.Y(Math.min(400, Vnec(N2 * TAU / 60, Ia)))]); } ligne(ctx, q, C.muted, 1, [4, 3]); txt(ctx, Ia + ' A', G.X(3000) - 4, G.Y(Math.min(390, Vnec(3000 * TAU / 60, Ia))) - 8, C.muted, 'right', 12); });
        const q = []; for(let i = 0; i <= 120; i++){ const N2 = 3000 * i / 120; q.push([G.X(N2), G.Y(Math.min(400, Vnec(N2 * TAU / 60, P.Ia)))]); } ligne(ctx, q, T.chap, 2.6);
        ligne(ctx, [[g1.x, G.Y(Vmax)], [g1.x + g1.l, G.Y(Vmax)]], C.accent2, 1.6, [6, 4]); txt(ctx, 'tension maximale de l\'onduleur', g1.x + 8, G.Y(Vmax) - 10, C.accent2, 'left', 12, true);
        const Om = P.Nv * TAU / 60, Vn = Vnec(Om, P.Ia), ok = Vn <= Vmax;
        point(ctx, G.X(P.Nv), G.Y(Math.min(400, Vn)), ok ? C.green : C.accent2, 6);
        // vitesse maximale à ce courant (dichotomie sur V = Vmax)
        let a = 0, b = 6000 * TAU / 60; for(let k = 0; k < 50; k++){ const m = (a + b) / 2; if(Vnec(m, P.Ia) > Vmax) b = m; else a = m; }
        const Nmax = trmin(a), Cem = 3 * K * P.Ia * Math.cos(ps), f = MS.p * P.Nv / 60;
        if(!compact){
          // Fresnel au point choisi (I origine des phases)
          const w = MS.p * Om, Ex = K * Om * Math.cos(ps), Ey = K * Om * Math.sin(ps), Vx = Ex + Rs * P.Ia, Vy = Ey + Lh * w * P.Ia;
          const bx = W * 0.55 + 50, by = H * 0.62, sc = Math.min((W * 0.45 - 90) / Math.max(Vn, 1), (H * 0.5) / Math.max(Vn, 1)) * 0.9;
          txt(ctx, 'Fresnel (I en phase de référence)', bx, 40, C.ink, 'left', 13, true);
          I.fleche(ctx, bx, by, bx + 6 * P.Ia, by, C.accent, 2.2, 9); txt(ctx, 'I', bx + 6 * P.Ia + 6, by + 14, C.accent, 'left', 13, true);
          I.fleche(ctx, bx, by, bx + Ex * sc, by - Ey * sc, C.green, 2.4, 10); txt(ctx, 'E = KΩ', bx + Ex * sc / 2, by - Ey * sc / 2 + 16, C.green, 'left', 12, true);
          I.fleche(ctx, bx + Ex * sc, by - Ey * sc, bx + Vx * sc, by - Vy * sc, C.amber, 2, 9);
          I.fleche(ctx, bx, by, bx + Vx * sc, by - Vy * sc, T.chap, 2.8, 11); txt(ctx, 'V', bx + Vx * sc + 8, by - Vy * sc, T.chap, 'left', 14, true);
        }
        badge(ok ? (Math.abs(P.ps) < 0.5 ? 'Autopilotage ψ = 0 : couple maximal par ampère, C = 3 K I comme pour une MCC' : 'ψ ≠ 0 : couple réduit d\'un facteur cos ψ à courant donné') : 'Tension nécessaire supérieure à celle de l\'onduleur : vitesse inaccessible à ce courant', ok ? '' : 'critique');
        info([['Couple C = 3 K I cos ψ', nb(Cem, 1) + ' N·m'], ['Fréquence statorique f = p N/60', nb(f, 1) + ' Hz'], ['Tension nécessaire V', nb(Vn, 0) + ' V (maximum 230 V)'], ['Vitesse maximale à ce courant', nb(Nmax, 0) + ' tr/min'], ['Puissance mécanique', kW(Cem * Om)]]);
        dessiner.etat = { mode, ok, Nmax };
      }
    }
    window.drawMca = dessiner;

    document.querySelectorAll('#mca-simu [data-mca-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.mcaMode;
      document.querySelectorAll('#mca-simu [data-mca-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#mca-simu .sim-controls input, #mca-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
    lire();
  })();
})();
