/* ===== Énergie mécanique, 1ʳᵉ année (energie, préfixe eme) =====
   Schémas interactifs du cours (§6 : zones accessibles selon l'énergie mécanique ; §7 : équilibres du
   ressort transverse ; §9 : portrait de phase du pendule ; §12 : graphe de Ep et portrait de phase lus
   ensemble) et simulateur « Mouvement conservatif » : une bille sur un profil d'énergie potentielle
   (ressort, pendule, double puits, molécule) avec son portrait de phase, ses équilibres et la force
   qu'elle subit, l'effet d'un frottement fluide, et l'approximation harmonique au voisinage d'un
   équilibre stable. Grandeurs sans dimension (m = 1). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');

  /* profils d'énergie potentielle (sans dimension) : Ep, dérivée d, dérivée seconde d2, domaine,
     minimum de départ xe, équilibres [position, stable ?], énergie de la séparatrice (ou de la courbe
     limite entre état lié et état de diffusion), échelle des forces fr */
  const POT = {
    ressort: { nom: 'ressort (Ep = kx²/2)', Ep: x => x * x / 2, d: x => x, d2: () => 1, xa: -2.6, xb: 2.6, xe: 0, ymax: 3.2,
      eq: [[0, true]], eqTxt: 'x = 0 (stable)', fr: 1 },
    pendule: { nom: 'pendule (Ep = mgℓ(1 − cos θ))', Ep: x => 1 - Math.cos(x), d: x => Math.sin(x), d2: x => Math.cos(x), xa: -1.6 * Math.PI, xb: 1.6 * Math.PI, xe: 0, ymax: 3.2,
      eq: [[-TAU, true], [-Math.PI, false], [0, true], [Math.PI, false], [TAU, true]], eqTxt: 'θ = 0 (stable) ; θ = ±π (instable)', sep: 2, libSep: 'séparatrice', fr: 0.6 },
    double: { nom: 'double puits (ressort transverse comprimé)', Ep: x => x ** 4 - 2 * x * x, d: x => 4 * x ** 3 - 4 * x, d2: x => 12 * x * x - 4, xa: -1.9, xb: 1.9, xe: -1, ymax: 2.2,
      eq: [[-1, true], [0, false], [1, true]], eqTxt: 'x = ±1 (stables) ; x = 0 (instable)', sep: 0, libSep: 'séparatrice', fr: 2 },
    molecule: { nom: 'molécule diatomique (puits de Morse)', Ep: x => (1 - Math.exp(-(x - 1))) ** 2 - 1, d: x => 2 * (1 - Math.exp(-(x - 1))) * Math.exp(-(x - 1)), d2: x => { const e = Math.exp(-(x - 1)); return 2 * (2 * e * e - e); }, xa: 0.35, xb: 6, xe: 1, ymax: 1.2,
      eq: [[1, true]], eqTxt: 'x = 1 (stable)', sep: 0, libSep: 'limite lié / diffusion', fr: 0.6 }
  };
  const ordre = ['ressort', 'pendule', 'double', 'molecule'];

  /* bornes de la zone Ep ≤ E qui contient x (recherche pas à pas, puis dichotomie) ;
     null à une extrémité si la zone atteint le bord du domaine [a, b] */
  function zoneDe(Ep, E, x, a, b){
    const bord = (sens) => {
      const pas = (b - a) / 600; let u = x;
      while(true){
        const v = u + sens * pas;
        if(v < a || v > b) return null;
        if(Ep(v) > E){ let lo = u, hi = v; for(let i = 0; i < 40; i++){ const m = (lo + hi) / 2; if(Ep(m) > E) hi = m; else lo = m; } return (lo + hi) / 2; }
        u = v;
      }
    };
    return [bord(-1), bord(1)];
  }

  /* ================= Schémas du cours ================= */

  /* profil commun aux §6 et §12 : un puits profond, une barrière, un puits peu profond, Ep → 0 à l'infini */
  const EpZ = x => 1 / (x * x) - 2 / x + 1.3 * Math.exp(-((x - 3.2) ** 2) / 0.6);
  const dEpZ = x => -2 / (x * x * x) + 2 / (x * x) - 1.3 * Math.exp(-((x - 3.2) ** 2) / 0.6) * 2 * (x - 3.2) / 0.6;
  const EQZ = [[0.99853, true], [3.23058, false], [4.87733, true]], ESEP = EpZ(3.23058);
  // intervalles où EpZ ≤ E sur [xa, xb] : [début, fin, ouvert à droite ?], bornes affinées par dichotomie
  function zonesZ(E, xa, xb){
    const n = 1400, zones = []; let deb = null;
    const affine = (lo, hi) => { const sLo = EpZ(lo) <= E; for(let i = 0; i < 40; i++){ const m = (lo + hi) / 2; if((EpZ(m) <= E) === sLo) lo = m; else hi = m; } return (lo + hi) / 2; };
    for(let i = 0; i <= n; i++){
      const x = xa + (xb - xa) * i / n, ok = EpZ(x) <= E;
      if(ok && deb === null) deb = i ? affine(x - (xb - xa) / n, x) : x;
      if((!ok || i === n) && deb !== null){ zones.push([deb, ok ? xb : affine(x - (xb - xa) / n, x), ok && i === n]); deb = null; }
    }
    return zones;
  }

  /* §6 — zones où Ep ≤ Em, points de rebroussement, nature du mouvement, équilibres */
  I.figure('eme-zones', {
    titre: 'Zones accessibles : le mouvement n\'est possible que là où Ep(x) ≤ Em',
    vue: [580, 290], vueEtroite: [360, 320],
    reglages: [
      { id: 'em', lib: 'Énergie mécanique Em', min: -0.9, max: 1.2, pas: 0.02, val: 0.3, fmt: v => moins(nb(v, 2)) },
      { id: 'x0', lib: 'Position de départ x₀', min: 0.5, max: 6.5, pas: 0.05, val: 1.2, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, xa = 0.38, xb = 7, ya = -1.15, yb = 1.5;
      const x0 = 30, x1 = f.W - 16, y0 = f.H - 26, y1 = 72, X = x => x0 + (x1 - x0) * (x - xa) / (xb - xa), Y = e => y0 - (y0 - y1) * (e - ya) / (yb - ya);
      el('line', { x1: x0, y1: Y(0), x2: x1, y2: Y(0), class: 'sk-axis' }); el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 6, class: 'sk-axis' });
      texte(f.svg, x1, Y(0) - 6, 'x', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, x0 + 6, y1 - 6, 'énergie', { class: 'lab-muted' });
      const pts = []; for(let i = 0; i <= 400; i++){ const x = xa + (xb - xa) * i / 400; pts.push([X(x), Y(Math.min(yb, EpZ(x)))]); }
      el('polyline', { points: I.pts(pts), class: 'sk-ink', 'stroke-width': 2.4, fill: 'none' });
      const em = P.em, ye = Y(em);
      el('line', { x1: x0, y1: ye, x2: x1, y2: ye, class: 'sk-dash' });
      // intervalles où Ep ≤ Em ; on garde celui qui contient x₀
      const zones = zonesZ(em, xa, xb), xd = P.x0, accessible = EpZ(xd) <= em;
      zones.forEach(([a, b, inf]) => {
        const ici = xd >= a && xd <= b;
        el('line', { x1: X(a), y1: ye, x2: X(b), y2: ye, class: ici ? 'sk-green' : 'sk-accent2', 'stroke-width': ici ? 4 : 2.4 });
        if(a > xa + 0.01) el('circle', { cx: X(a), cy: ye, r: 4, class: ici ? 'fl-green' : 'fl-accent2' });
        if(!inf) el('circle', { cx: X(b), cy: ye, r: 4, class: ici ? 'fl-green' : 'fl-accent2' });
      });
      // équilibres : fonds de puits (stables, disque plein), sommet de la barrière (instable, cercle creux)
      EQZ.forEach(([q, st]) => {
        el('circle', { cx: X(q), cy: Y(EpZ(q)), r: 4.5, class: st ? 'fl-ink' : 'sk-amber fl-paper', 'stroke-width': 2 });
        texte(f.svg, X(q), Y(EpZ(q)) + (st ? 18 : -10), st ? 'stable' : 'instable', { class: 'lab-muted', 'text-anchor': 'middle' });
      });
      // bille à x₀ : vitesse √(2(Em − Ep))
      if(accessible){ el('circle', { cx: X(xd), cy: Y(EpZ(xd)), r: 7, class: 'fl-accent' }); el('line', { x1: X(xd), y1: Y(EpZ(xd)), x2: X(xd), y2: ye, class: 'sk-accent', 'stroke-width': 2 }); }
      else el('circle', { cx: X(xd), cy: Y(Math.min(yb, EpZ(xd))), r: 7, class: 'fl-muted-soft sk-muted' });
      const z = zones.find(([a, b]) => xd >= a && xd <= b);
      let msg;
      if(!accessible) msg = N ? 'x₀ inaccessible : Ep(x₀) > Em' : 'Position de départ inaccessible : Ep(x₀) > Em, il faudrait Ec < 0';
      else if(z[2]) msg = N ? 'état de diffusion' : 'État de diffusion : la zone accessible s\'étend à l\'infini';
      else msg = N ? 'état lié : allers-retours' : 'État lié : allers-retours entre deux points de rebroussement';
      texte(f.svg, 12, 22, msg, { class: 'lab-b' });
      texte(f.svg, 12, 40, accessible ? (z[2] ? 'rebroussement en x = ' + nb(z[0], 2) + ', puis départ vers l\'infini' : 'x entre ' + nb(z[0], 2) + ' et ' + nb(z[1], 2) + ' ; Ec(x₀) = ' + nb(em - EpZ(xd), 2)) : 'déplace x₀ ou augmente Em', { class: 'lab-muted' });
      texte(f.svg, 12, 58, N ? 'vert : zone du point ; bleu : autres zones' : 'vert : zone du point ; bleu : autres zones accessibles à la même énergie', { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — ressort transverse : Ep(x) = ½k(√(x² + d²) − ℓ₀)², équilibres et stabilité selon d */
  I.figure('eme-transverse', {
    titre: 'Ressort transverse : un ou trois équilibres selon la distance d à la glissière',
    vue: [620, 300], vueEtroite: [360, 460],
    reglages: [
      { id: 'd', lib: 'Distance d du point d\'attache', min: 0.05, max: 0.4, pas: 0.01, val: 0.15, fmt: v => nb(v, 2) + ' m' },
      { id: 'x', lib: 'Position x de la masse', min: -0.4, max: 0.4, pas: 0.01, val: 0.1, fmt: v => moins(nb(v, 2)) + ' m' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, k = 50, l0 = 0.25, d = P.d, x = P.x;
      const Ep = u => 0.5 * k * (Math.hypot(u, d) - l0) ** 2, F = u => -k * u * (1 - l0 / Math.hypot(u, d));
      // à gauche (ou en haut) : le dispositif
      const sx = N ? 150 : 135, ox = N ? 180 : 140, oy = N ? 175 : 210, ky = 300;
      el('rect', { x: ox - (N ? 160 : 125), y: oy, width: N ? 320 : 250, height: 6, class: 'fl-muted-soft' });
      const ax = ox, ay = oy - ky * d;
      el('rect', { x: ax - 20, y: ay - 10, width: 40, height: 10, class: 'fl-muted-soft' });
      const mx = ox + sx * x / 0.4 * (N ? 1 : 0.85), my = oy - 9;
      // ressort en zigzag de (ax, ay) à (mx, my)
      const L = Math.hypot(mx - ax, my - ay), ux = (mx - ax) / L, uy = (my - ay) / L, nx = -uy, ny = ux, p = [[ax, ay]];
      for(let i = 1; i < 14; i++){ const s = L * (0.1 + 0.8 * i / 14), e = (i % 2 ? 1 : -1) * 6; p.push([ax + ux * s + nx * e, ay + uy * s + ny * e]); }
      p.push([mx, my]); el('polyline', { points: I.pts(p), class: 'sk-ink', fill: 'none', 'stroke-width': 1.6 });
      el('rect', { x: mx - 12, y: my - 9, width: 24, height: 18, class: 'sk-ink fl-paper' });
      const Fx = F(x);
      if(Math.abs(Fx) > 0.05) el('line', { x1: mx, y1: my, x2: mx + Math.max(-70, Math.min(70, Fx * 9)), y2: my, class: 'sk-accent', 'stroke-width': 2.4, 'marker-end': 'url(#sk-arrow-accent)' });
      texte(f.svg, ax + 24, ay + 2, 'attache', { class: 'lab-muted' });
      texte(f.svg, ox, oy + 22, 'O', { class: 'lab-it', 'text-anchor': 'middle' });
      // à droite (ou en bas) : Ep(x)
      const g = N ? { x0: 34, x1: f.W - 14, y0: f.H - 26, y1: 250 } : { x0: 320, x1: f.W - 14, y0: f.H - 30, y1: 76 };
      const emax = 0.5 * k * (Math.hypot(0.4, 0.05) - l0) ** 2 * 1.05 + 0.2;
      const X = u => g.x0 + (g.x1 - g.x0) * (u + 0.42) / 0.84, Y = e => g.y0 - (g.y0 - g.y1) * e / emax;
      el('line', { x1: g.x0, y1: g.y0, x2: g.x1, y2: g.y0, class: 'sk-axis' }); el('line', { x1: X(0), y1: g.y0, x2: X(0), y2: g.y1 - 6, class: 'sk-axis' });
      texte(f.svg, g.x1, g.y0 - 6, 'x', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, X(0) + 6, g.y1 - 4, 'Ep (J)', { class: 'lab-muted' });
      const c = []; for(let i = 0; i <= 300; i++){ const u = -0.42 + 0.84 * i / 300; c.push([X(u), Y(Math.min(emax, Ep(u)))]); }
      el('polyline', { points: I.pts(c), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      // équilibres : x = 0 (stable si d > ℓ₀) et ±√(ℓ₀² − d²) si d < ℓ₀
      const eq = d < l0 ? [[0, false], [-Math.sqrt(l0 * l0 - d * d), true], [Math.sqrt(l0 * l0 - d * d), true]] : [[0, true]];
      eq.forEach(([u, st]) => el('circle', { cx: X(u), cy: Y(Ep(u)), r: 5, class: st ? 'fl-green' : 'fl-accent2' }));
      el('circle', { cx: X(x), cy: Y(Math.min(emax, Ep(x))), r: 6, class: 'fl-accent' });
      texte(f.svg, 12, 22, d < l0 ? (N ? 'd < ℓ₀ : trois équilibres' : 'd < ℓ₀ : x = 0 devient instable, deux équilibres stables en ±√(ℓ₀² − d²)') : (N ? 'd ≥ ℓ₀ : un seul équilibre' : 'd ≥ ℓ₀ : un seul équilibre, x = 0, stable'), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'vert : stable ; bleu : instable ; force F = −dEp/dx = ' + moins(nb(Fx, 2)) + ' N', { class: 'lab-muted' });
      return {};
    }
  });

  /* §9 — portrait de phase du pendule : courbes de niveau de Em, séparatrice en Em = 2mgℓ */
  I.figure('eme-phase', {
    titre: 'Portrait de phase du pendule : oscillations, séparatrice et révolutions',
    vue: [560, 300], vueEtroite: [360, 320],
    reglages: [{ id: 'e', lib: 'Énergie mécanique Em / (mgℓ)', min: 0.1, max: 3.5, pas: 0.05, val: 1, fmt: v => nb(v, 2) }],
    anim: { auto: false, vitesse: 1 },
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, xa = -1.3 * Math.PI, xb = 1.3 * Math.PI, vm = 2.9;
      const x0 = N ? 30 : 40, x1 = f.W - 14, ym = (f.H + 60) / 2, h = (f.H - 90) / 2, X = t => x0 + (x1 - x0) * (t - xa) / (xb - xa), Y = v => ym - h * v / vm;
      el('line', { x1: x0, y1: ym, x2: x1, y2: ym, class: 'sk-axis' }); el('line', { x1: X(0), y1: ym + h, x2: X(0), y2: ym - h - 6, class: 'sk-axis' });
      texte(f.svg, x1, ym - 6, 'θ', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, X(0) + 6, ym - h - 4, 'vitesse angulaire / ω₀', { class: 'lab-muted' });
      [[-Math.PI, '−π'], [Math.PI, 'π']].forEach(([t, l]) => texte(f.svg, X(t), ym + 16, l, { class: 'lab-muted', 'text-anchor': 'middle' }));
      const branche = (e, s, cls, w) => { // v = s √(2(e − (1 − cos θ)))
        let p = []; const out = [];
        for(let i = 0; i <= 500; i++){ const t = xa + (xb - xa) * i / 500, r = 2 * (e - (1 - Math.cos(t))); if(r >= 0){ p.push([X(t), Y(s * Math.sqrt(r))]); } else if(p.length){ out.push(p); p = []; } }
        if(p.length) out.push(p);
        out.forEach(q => el('polyline', { points: I.pts(q), class: cls, 'stroke-width': w, fill: 'none' }));
      };
      [0.3, 0.8, 1.4, 2.6, 3.3].forEach(e => { branche(e, 1, 'sk-grid', 1.2); branche(e, -1, 'sk-grid', 1.2); });
      branche(2, 1, 'sk-accent', 1.4); branche(2, -1, 'sk-accent', 1.4);
      const e = P.e, cls = e < 2 ? 'sk-accent2' : 'sk-chap';
      branche(e, 1, cls, 2.8); branche(e, -1, cls, 2.8);
      // point qui parcourt la courbe (intégration de θ¨ = −sin θ)
      const st = f.etat || (f.etat = { e: null });
      if(st.e !== e){ st.e = e; st.th = 0; st.om = Math.sqrt(2 * e); }
      const dt = Math.max(0, Math.min(0.05, f.t - (st.tp || 0))); st.tp = f.t;
      if(dt > 0){ const h2 = dt * 2.2, n = 8; for(let i = 0; i < n; i++){ const a1 = -Math.sin(st.th), om2 = st.om + a1 * h2 / n; st.th += om2 * h2 / n; st.om = om2; } if(st.th > Math.PI) st.th -= TAU; if(st.th < -Math.PI) st.th += TAU; }
      el('circle', { cx: X(st.th), cy: Y(st.om), r: 6, class: 'fl-accent' });
      el('circle', { cx: X(0), cy: ym, r: 4, class: 'fl-green' }); el('circle', { cx: X(Math.PI), cy: ym, r: 4, class: 'sk-amber fl-paper', 'stroke-width': 2 }); el('circle', { cx: X(-Math.PI), cy: ym, r: 4, class: 'sk-amber fl-paper', 'stroke-width': 2 });
      texte(f.svg, 12, 22, e < 2 ? 'Em < 2mgℓ : oscillations, courbe fermée autour du centre θ = 0' : (Math.abs(e - 2) < 0.03 ? 'Em = 2mgℓ : séparatrice' : 'Em > 2mgℓ : révolutions, θ croît sans cesse'), { class: 'lab-b' });
      texte(f.svg, 12, 40, e < 2 ? 'amplitude θmax = ' + nb(Math.acos(1 - e) * 180 / Math.PI, 0) + '°' : 'rouge : séparatrice, qui passe par les cols θ = ±π (équilibre instable)', { class: 'lab-muted' });
      return {};
    }
  });

  /* §12 — le graphe de Ep et le portrait de phase, sur le même axe des x : pour l'énergie choisie,
     chaque zone accessible donne une trajectoire de phase (fermée : état lié ; ouverte : diffusion) ;
     un point par zone parcourt les deux graphes à la fois */
  I.figure('eme-lecture', {
    titre: 'Graphe de l\'énergie potentielle et portrait de phase, sur le même axe des abscisses',
    vue: [560, 440], vueEtroite: [360, 540],
    reglages: [{ id: 'em', lib: 'Énergie mécanique Em', min: -0.9, max: 1.3, pas: 0.02, val: 0.3, fmt: v => moins(nb(v, 2)) }],
    anim: { auto: false, vitesse: 1 },
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, xa = 0.38, xb = 7, ta = -1.15, tb = 1.5, vm = 2.3, em = P.em;
      const gx0 = N ? 30 : 46, gx1 = f.W - 14, ty1 = 76, haut = (f.H - ty1 - 18) * 0.46, ty0 = ty1 + haut, py1 = ty0 + 26, py0 = f.H - 14;
      const X = x => gx0 + (gx1 - gx0) * (x - xa) / (xb - xa), Y = e => ty0 - (ty0 - ty1) * (e - ta) / (tb - ta);
      const yv0 = (py0 + py1) / 2, V = v => yv0 - (py0 - py1) / 2 * v / vm;
      // axes
      el('line', { x1: gx0, y1: Y(0), x2: gx1, y2: Y(0), class: 'sk-axis' }); el('line', { x1: gx0, y1: ty0, x2: gx0, y2: ty1 - 8, class: 'sk-axis' });
      el('line', { x1: gx0, y1: yv0, x2: gx1, y2: yv0, class: 'sk-axis' }); el('line', { x1: gx0, y1: py0, x2: gx0, y2: py1 - 8, class: 'sk-axis' });
      texte(f.svg, gx1, Y(0) + 16, 'x', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, gx1, yv0 - 6, 'x', { class: 'lab-it', 'text-anchor': 'end' });
      // trajectoire de phase d'énergie E sur [a, b] : branche basse de b à a puis branche haute de a à b
      // (une seule ligne, fermée pour un état lié ; ouverte à droite pour un état de diffusion)
      const courbe = (E, a, b, attrs) => {
        const p = [], n = 220, v = u => Math.sqrt(Math.max(0, 2 * (E - EpZ(u))));
        for(let i = n; i >= 0; i--){ const u = a + (b - a) * i / n; p.push([X(u), V(-v(u))]); }
        for(let i = 1; i <= n; i++){ const u = a + (b - a) * i / n; p.push([X(u), V(v(u))]); }
        el('polyline', Object.assign({ points: I.pts(p), fill: 'none' }, attrs));
      };
      // quelques trajectoires de fond, puis la séparatrice (énergie du sommet de la barrière)
      [-0.75, -0.2, 0.45, 1.15].forEach(E => zonesZ(E, xa, xb).forEach(([a, b]) => courbe(E, a, b, { class: 'sk-grid', 'stroke-width': 1.1 })));
      zonesZ(ESEP + 1e-9, xa, xb).forEach(([a, b]) => courbe(ESEP, a, b, { class: 'sk-accent', 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }));
      // profil Ep(x)
      const pts = []; for(let i = 0; i <= 500; i++){ const x = xa + (xb - xa) * i / 500; pts.push([X(x), Y(Math.min(tb, EpZ(x)))]); }
      el('polyline', { points: I.pts(pts), class: 'sk-ink', 'stroke-width': 2.4, fill: 'none' });
      el('line', { x1: gx0, y1: Y(em), x2: gx1, y2: Y(em), class: 'sk-dash' });
      texte(f.svg, gx1 - 2, Y(em) - 8, 'Em', { class: 'lab-it', 'text-anchor': 'end' });
      // zones accessibles et trajectoires pour Em
      const zones = zonesZ(em, xa, xb), rebr = [];
      zones.forEach(([a, b, inf]) => {
        const cls = inf ? 'sk-accent2' : 'sk-green', fl = inf ? 'fl-accent2' : 'fl-green';
        el('line', { x1: X(a), y1: Y(em), x2: X(b), y2: Y(em), class: cls, 'stroke-width': 3.4 });
        courbe(em, a, b, { class: cls, 'stroke-width': 2.4 });
        (inf ? [a] : [a, b]).forEach(q => {
          rebr.push(q);
          el('line', { x1: X(q), y1: Y(em), x2: X(q), y2: yv0, class: 'sk-grid', 'stroke-dasharray': '2 3' });
          el('circle', { cx: X(q), cy: Y(em), r: 3.6, class: fl }); el('circle', { cx: X(q), cy: yv0, r: 3.6, class: fl });
        });
        // sens de parcours : vers la droite en haut, vers la gauche en bas
        const c = inf ? Math.min(b - 0.4, a + 1.6) : EQZ.reduce((m, [q, st]) => (st && q > a && q < b) ? q : m, (a + b) / 2);
        const v = Math.sqrt(Math.max(0, 2 * (em - EpZ(c))));
        if(v > 0.12){
          const mk = 'url(#sk-arrow-' + (inf ? 'accent2' : 'green') + ')';
          el('line', { x1: X(c) - 8, y1: V(v), x2: X(c) + 8, y2: V(v), class: cls, 'stroke-width': 2, 'marker-end': mk });
          el('line', { x1: X(c) + 8, y1: V(-v), x2: X(c) - 8, y2: V(-v), class: cls, 'stroke-width': 2, 'marker-end': mk });
        }
      });
      // équilibres : centres (minimums) et col (maximum), sur les deux graphes
      EQZ.forEach(([q, st]) => {
        const cl = st ? 'fl-green' : 'sk-amber fl-paper';
        el('circle', { cx: X(q), cy: Y(EpZ(q)), r: 4.4, class: cl, 'stroke-width': 2 }); el('circle', { cx: X(q), cy: yv0, r: 4.4, class: cl, 'stroke-width': 2 });
        texte(f.svg, X(q), yv0 + 18, st ? 'centre' : 'col', { class: st ? 'lab-green' : 'lab-amber', 'text-anchor': 'middle' });
      });
      // un point par zone : lâché au repos à son point de rebroussement de gauche, il parcourt la zone
      const st = f.etat || (f.etat = { em: null });
      if(st.em !== em){ st.em = em; st.pts = zones.map(([a]) => ({ x: a + 1e-4, v: 0, a })); st.tp = f.t; }
      const dt = Math.max(0, Math.min(0.05, f.t - (st.tp || 0))); st.tp = f.t;
      if(dt > 0) st.pts.forEach(q => {
        const n = 30, h = dt * 1.6 / n;
        for(let i = 0; i < n; i++){ const v2 = q.v - dEpZ(q.x) * h / 2; q.x += v2 * h; q.v = v2 - dEpZ(q.x) * h / 2; }
        if(q.x > xb + 0.2){ q.x = q.a + 1e-4; q.v = 0; }        // état de diffusion : parti à l'infini, on recommence
      });
      st.pts.forEach(q => {
        if(q.x < xa || q.x > xb) return;
        el('line', { x1: X(q.x), y1: Y(EpZ(q.x)), x2: X(q.x), y2: V(q.v), class: 'sk-accent', 'stroke-width': 1, 'stroke-dasharray': '3 3' });
        el('line', { x1: X(q.x), y1: Y(EpZ(q.x)), x2: X(q.x), y2: Y(em), class: 'sk-accent', 'stroke-width': 2.2 });
        el('circle', { cx: X(q.x), cy: Y(EpZ(q.x)), r: 6.5, class: 'fl-accent' });
        el('circle', { cx: X(q.x), cy: V(q.v), r: 5.5, class: 'fl-accent' });
      });
      // nature des mouvements possibles
      const nL = zones.filter(z => !z[2]).length, nD = zones.length - nL;
      let msg;
      if(Math.abs(em - ESEP) < 0.015) msg = N ? 'Em au sommet de la barrière : séparatrice' : 'Em égale au sommet de la barrière : séparatrice, le col est atteint en un temps infini';
      else if(!nD) msg = nL > 1 ? (N ? 'deux états liés possibles' : 'Deux états liés possibles, un dans chaque puits : courbes fermées') : (N ? 'état lié dans le puits de gauche' : 'Un seul mouvement possible : état lié dans le puits de gauche');
      else if(nL) msg = N ? 'état lié à gauche, diffusion à droite' : 'État lié à gauche de la barrière, état de diffusion à droite';
      else msg = N ? 'état de diffusion au-dessus de la barrière' : 'Au-dessus de la barrière : un seul état, de diffusion (rebond sur le mur de gauche)';
      // titres des axes, en dernier sur un fond de papier (les pointillés des points de rebroussement passent dessous)
      [[ty1 - 4, 'énergie'], [py1 - 4, 'vitesse ẋ']].forEach(([y, s]) => {
        el('rect', { x: gx0 + 3, y: y - 13, width: s.length * 6.8 + 6, height: 17, class: 'fl-paper' });
        texte(f.svg, gx0 + 6, y, s, { class: 'lab-muted' });
      });
      texte(f.svg, 12, 20, msg, { class: 'lab-b' });
      texte(f.svg, 12, 38, 'points de rebroussement : x = ' + rebr.map(q => nb(q, 2)).join(' ; '), { class: 'lab-muted' });
      texte(f.svg, 12, 56, N ? 'vert : lié ; bleu : diffusion ; tirets : séparatrice' : 'vert : état lié (courbe fermée) ; bleu : état de diffusion (courbe ouverte) ; tirets : séparatrice', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('eme-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'conservatif', etat = null, cle = '';
    const P = {};
    const CTRL = { conservatif: ['pot', 'E', 'anim'], equilibres: ['pot', 'x0', 'anim'], frottement: ['pot', 'E', 'al', 'anim'], petits: ['pot', 'E', 'anim'] };
    const TOUS = ['pot', 'E', 'x0', 'al', 'anim'];
    const X0 = () => { const p = POT[P.nom]; return p.xa + (p.xb - p.xa) * P.x0; };
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      P.nom = ordre[Math.round(P.pot)];
      $('pot-val').textContent = POT[P.nom].nom; $('E-val').textContent = nb(P.E, 2); $('al-val').textContent = nb(P.al, 2); $('anim-val').textContent = P.anim ? 'oui' : 'non';
      if($('x0-val')) $('x0-val').textContent = (P.nom === 'pendule' ? 'θ₀ = ' : 'x₀ = ') + moins(nb(X0(), 2));
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    // légende : une entrée par ligne, ou (largeur donnée : téléphone) en lignes remplies de gauche à droite
    function legende(ctx, C, x, y, items, largeur){
      ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      const xg = x;
      items.forEach(([lib, c, tiret, rond]) => { const tw = ctx.measureText(lib).width;
        if(largeur && x > xg && x + tw + 30 > xg + largeur){ x = xg; y += 16; }
        ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        if(rond){ // pastilles des équilibres : pleine (stable), creuse (instable)
          ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(x + 5, y, 4.5, 0, TAU); ctx.fill();
          ctx.fillStyle = C.paper; ctx.strokeStyle = C.amber; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 16, y, 4.5, 0, TAU); ctx.fill(); ctx.stroke();
        } else { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); }
        ctx.fillStyle = C.ink; ctx.fillText(lib, x + 26, y);
        if(largeur) x += tw + 40; else y += 16; });
    }
    function pastille(ctx, C, x, y, stable){
      ctx.lineWidth = 2;
      if(stable){ ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); }
      else { ctx.fillStyle = C.paper; ctx.strokeStyle = C.amber; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill(); ctx.stroke(); }
    }
    // état initial : au fond du puits de départ avec l'énergie cinétique E (au-dessus du minimum),
    // ou, en mode « Équilibres et force », lâchée sans vitesse en x₀
    function initial(){
      const p = POT[P.nom], x = mode === 'equilibres' ? X0() : p.xe, v = mode === 'equilibres' ? 0 : Math.sqrt(2 * P.E);
      etat = { x, v, t: 0, trace: [], hist: [], xh: p.xe, vh: Math.sqrt(2 * P.E) };
      // un tour de trajectoire calculé d'emblée : portrait de phase et x(t) visibles même sans animation
      const n = mode === 'petits' ? 600 : mode === 'frottement' ? 120 : mode === 'equilibres' ? 1 : 260;
      for(let i = 0; i < n; i++) pas(0.05);
    }
    function pas(dt){
      const p = POT[P.nom], al = mode === 'frottement' ? P.al : 0, n = 40, h = dt / n, k2 = mode === 'petits' ? p.d2(p.xe) : 0;
      for(let i = 0; i < n; i++){
        // Verlet (frottement traité de façon semi-implicite)
        const a = -p.d(etat.x) - al * etat.v; const vm = etat.v + a * h / 2; etat.x += vm * h; const a2 = -p.d(etat.x); etat.v = (vm + a2 * h / 2) / (1 + al * h / 2);
        if(mode === 'petits'){ const ah = -k2 * (etat.xh - p.xe); etat.vh += ah * h; etat.xh += etat.vh * h; }
        etat.t += h;
      }
      if(P.nom === 'pendule' && mode !== 'equilibres'){ if(etat.x > Math.PI) etat.x -= TAU; if(etat.x < -Math.PI) etat.x += TAU; }
      etat.trace.push([etat.x, etat.v]); if(etat.trace.length > 900) etat.trace.shift();
      etat.hist.push([etat.t, etat.x, etat.v, etat.xh]); if(etat.hist.length > 1500) etat.hist.shift();
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const k = mode + P.nom + (mode === 'equilibres' ? P.x0 : P.E) + (mode === 'frottement' ? P.al : '');
      if(!etat || k !== cle){ cle = k; initial(); }
      const { ctx, W, H, C } = T, compact = W < 640, p = POT[P.nom], Em = p.Ep(etat.x) + etat.v * etat.v / 2;
      const x0 = X0(), E0 = mode === 'equilibres' ? p.Ep(x0) : p.Ep(p.xe) + P.E, nomX = P.nom === 'pendule' ? 'θ' : 'x';
      // cadre 1 : profil Ep(x) et bille ; cadre 2 : portrait de phase (x(t) en mode petits, force en mode équilibres)
      const g1 = compact ? { x: 46, y: 30, l: W - 62, h: H * 0.5 - 70 } : { x: 54, y: 30, l: W * 0.5 - 80, h: H - 74 };
      const g2 = compact ? { x: 46, y: H * 0.5 + 10, l: W - 62, h: H * 0.5 - 48 } : { x: W * 0.5 + 40, y: 30, l: W * 0.5 - 56, h: H - 74 };
      const emin = p.Ep(p.xe), G1 = I.graphe(T, g1, { xmin: p.xa, xmax: p.xb, ymin: emin - 0.15, ymax: p.ymax, nx: 4, ny: 3, fmtX: v => moins(nb(v, 1)), fmtY: v => moins(nb(v, 1)), titreY: 'énergie (unités du profil)', titreX: nomX });
      ctx.save(); ctx.beginPath(); ctx.rect(g1.x, g1.y, g1.l, g1.h); ctx.clip();
      // zones accessibles (Ep ≤ Em initiale) en fond
      ctx.fillStyle = C.green; ctx.globalAlpha = 0.12;
      for(let i = 0; i < 300; i++){ const x = p.xa + (p.xb - p.xa) * i / 300; if(p.Ep(x) <= E0) ctx.fillRect(G1.X(x), g1.y, g1.l / 300 + 1, g1.h); }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = T.chap; ctx.lineWidth = 2.6; ctx.beginPath(); for(let i = 0; i <= 400; i++){ const x = p.xa + (p.xb - p.xa) * i / 400; i ? ctx.lineTo(G1.X(x), G1.Y(p.Ep(x))) : ctx.moveTo(G1.X(x), G1.Y(p.Ep(x))); } ctx.stroke();
      if(mode === 'petits'){ const k2 = p.d2(p.xe); ctx.strokeStyle = C.muted; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.6; ctx.beginPath(); for(let i = 0; i <= 300; i++){ const x = p.xa + (p.xb - p.xa) * i / 300, e = emin + k2 * (x - p.xe) ** 2 / 2; i ? ctx.lineTo(G1.X(x), G1.Y(e)) : ctx.moveTo(G1.X(x), G1.Y(e)); } ctx.stroke(); ctx.setLineDash([]); }
      ctx.strokeStyle = C.green; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(g1.x, G1.Y(E0)); ctx.lineTo(g1.x + g1.l, G1.Y(E0)); ctx.stroke(); ctx.setLineDash([]);
      if(mode === 'frottement'){ ctx.strokeStyle = C.accent; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(g1.x, G1.Y(Em)); ctx.lineTo(g1.x + g1.l, G1.Y(Em)); ctx.stroke(); }
      // points de rebroussement de la zone où se trouve la bille (mouvement conservatif)
      let zone = [null, null];
      if(mode === 'conservatif' || mode === 'equilibres'){
        zone = zoneDe(p.Ep, E0 + 1e-9, Math.max(p.xa, Math.min(p.xb, mode === 'equilibres' ? x0 : p.xe)), p.xa, p.xb);
        zone.forEach(q => { if(q !== null){ ctx.fillStyle = C.green; ctx.beginPath(); ctx.arc(G1.X(q), G1.Y(E0), 4.5, 0, TAU); ctx.fill(); } });
      }
      // équilibres : pastille pleine (stable), creuse (instable)
      p.eq.forEach(([q, s]) => { if(q >= p.xa && q <= p.xb) pastille(ctx, C, G1.X(q), G1.Y(p.Ep(q)), s); });
      // tangente en x₀ (mode équilibres) : sa pente est dEp/dx = −F
      if(mode === 'equilibres'){
        const pe = p.d(x0), dx = (p.xb - p.xa) / 9;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(G1.X(x0 - dx), G1.Y(p.Ep(x0) - pe * dx)); ctx.lineTo(G1.X(x0 + dx), G1.Y(p.Ep(x0) + pe * dx)); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(G1.X(x0), G1.Y(p.Ep(x0)), 6, 0, TAU); ctx.fill(); ctx.stroke();
      }
      const xb = etat.x, yb = G1.Y(p.Ep(xb));
      if(xb >= p.xa && xb <= p.xb){ ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G1.X(xb), yb - 7, 7, 0, TAU); ctx.fill();
        // barre Ec : de la courbe à la droite Em
        ctx.strokeStyle = C.amber; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(G1.X(xb) + 12, yb); ctx.lineTo(G1.X(xb) + 12, G1.Y(Em)); ctx.stroke();
        // force F = −dEp/dx, horizontale, vers les Ep décroissantes
        const F = -p.d(xb), lg = Math.sign(F) * Math.min(56, 36 * Math.abs(F) / p.fr);
        if(Math.abs(lg) > 5) I.fleche(ctx, G1.X(xb), yb - 7, G1.X(xb) + lg, yb - 7, C.ink, 2.4, 9);
      }
      ctx.restore();
      const cleEq = [compact ? 'stable, instable' : 'équilibres : stable, instable', null, false, true], lg = compact ? g1.l - 16 : 0;
      legende(ctx, C, g1.x + 8, g1.y + 12, mode === 'petits' ? [['Ep(x)', T.chap], ['approximation parabolique', C.muted, true]]
        : mode === 'equilibres' ? [['Ep(x)', T.chap], [compact ? 'tangente en x₀' : 'tangente en x₀ (pente dEp/dx = −F)', C.ink, true], [compact ? 'force' : 'force sur la bille', C.ink], cleEq]
        : [['Ep(x)', T.chap], ['énergie initiale', C.green, true], [compact ? 'Ec' : 'Ec (hauteur au-dessus de la courbe)', C.amber], [compact ? 'force' : 'force sur la bille', C.ink], cleEq], lg);
      const vmax = Math.sqrt(2 * (p.ymax - emin)) * 1.05;
      if(mode === 'conservatif' || mode === 'frottement'){
        const G2 = I.graphe(T, g2, { xmin: p.xa, xmax: p.xb, ymin: -vmax, ymax: vmax, nx: 4, ny: 2, fmtX: v => moins(nb(v, 1)), fmtY: v => moins(nb(v, 1)), titreY: 'vitesse (portrait de phase)', titreX: nomX });
        ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y, g2.l, g2.h); ctx.clip();
        const niveau = (e, coul, lw, tiret) => [1, -1].forEach(s => { ctx.strokeStyle = coul; ctx.lineWidth = lw; ctx.setLineDash(tiret ? [6, 4] : []); ctx.beginPath(); let on = false; for(let i = 0; i <= 500; i++){ const x = p.xa + (p.xb - p.xa) * i / 500, r = 2 * (e - p.Ep(x)); if(r >= 0){ const X = G2.X(x), Y = G2.Y(s * Math.sqrt(r)); on ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); on = true; } else on = false; } ctx.stroke(); ctx.setLineDash([]); });
        // courbes de niveau Em = constante (fond), puis séparatrice (ou courbe limite)
        [0.15, 0.5, 1, 1.5, 2, 2.6].forEach(e => niveau(emin + e, C.grid, 1.2, false));
        if(p.sep !== undefined) niveau(p.sep + 1e-9, T.chap, 1.6, true);
        ctx.strokeStyle = C.accent; ctx.lineWidth = 2.2; ctx.beginPath(); etat.trace.forEach((q, i) => { const X = G2.X(q[0]), Y = G2.Y(q[1]); (i && Math.abs(q[0] - etat.trace[i - 1][0]) < 1) ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); }); ctx.stroke();
        p.eq.forEach(([q, s]) => { if(q >= p.xa && q <= p.xb) pastille(ctx, C, G2.X(q), G2.Y(0), s); });
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G2.X(etat.x), G2.Y(etat.v), 5, 0, TAU); ctx.fill();
        ctx.restore();
        legende(ctx, C, g2.x + 8, g2.y + 12, [[compact ? 'trajectoire' : 'trajectoire de la bille', C.accent]].concat(p.sep !== undefined ? [[p.libSep, T.chap, true]] : []), compact ? g2.l - 16 : 0);
      } else if(mode === 'equilibres'){
        // force F(x) = −dEp/dx : nulle aux équilibres ; stable si elle passe du + au − (elle ramène)
        let fmin = 0, fmax = 0; for(let i = 0; i <= 300; i++){ const F = -p.d(p.xa + (p.xb - p.xa) * i / 300); fmin = Math.min(fmin, F); fmax = Math.max(fmax, F); }
        const fl = Math.min(Math.max(fmax, -fmin), 4 * p.fr) * 1.1;
        const G2 = I.graphe(T, g2, { xmin: p.xa, xmax: p.xb, ymin: -fl, ymax: fl, nx: 4, ny: 2, fmtX: v => moins(nb(v, 1)), fmtY: v => moins(nb(v, 1)), titreY: 'force F = −dEp/d' + nomX, titreX: nomX });
        ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y, g2.l, g2.h); ctx.clip();
        ctx.strokeStyle = C.muted; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(g2.x, G2.Y(0)); ctx.lineTo(g2.x + g2.l, G2.Y(0)); ctx.stroke();
        ctx.strokeStyle = C.accent2; ctx.lineWidth = 2.4; ctx.beginPath(); for(let i = 0; i <= 400; i++){ const x = p.xa + (p.xb - p.xa) * i / 400; i ? ctx.lineTo(G2.X(x), G2.Y(-p.d(x))) : ctx.moveTo(G2.X(x), G2.Y(-p.d(x))); } ctx.stroke();
        p.eq.forEach(([q, s]) => { if(q >= p.xa && q <= p.xb) pastille(ctx, C, G2.X(q), G2.Y(0), s); });
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.fillStyle = C.paper; ctx.beginPath(); ctx.arc(G2.X(x0), G2.Y(-p.d(x0)), 6, 0, TAU); ctx.fill(); ctx.stroke();
        if(xb >= p.xa && xb <= p.xb){ ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G2.X(xb), G2.Y(-p.d(xb)), 5, 0, TAU); ctx.fill(); }
        ctx.restore();
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText('F > 0 : poussée vers la droite', g2.x + 8, g2.y + 14); ctx.fillText('F < 0 : poussée vers la gauche', g2.x + 8, g2.y + g2.h - 14);
      } else {
        const tm = Math.max(30, etat.t), xs = etat.hist.map(q => q[1]).concat(etat.hist.map(q => q[3])), lo = Math.min(...xs), hi = Math.max(...xs), mg = 0.1 * (hi - lo + 0.1);
        const G2 = I.graphe(T, g2, { xmin: tm - 30, xmax: tm, ymin: lo - mg, ymax: hi + mg, nx: 3, ny: 2, fmtX: v => nb(v, 0), fmtY: v => moins(nb(v, 2)), titreY: P.nom === 'pendule' ? 'θ(t)' : 'x(t)', titreX: 't' });
        ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y, g2.l, g2.h); ctx.clip();
        [[1, T.chap, false], [3, C.muted, true]].forEach(([j, c, tiret]) => { ctx.strokeStyle = c; ctx.lineWidth = tiret ? 1.6 : 2.4; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); etat.hist.forEach((q, i) => i ? ctx.lineTo(G2.X(q[0]), G2.Y(q[j])) : ctx.moveTo(G2.X(q[0]), G2.Y(q[j]))); ctx.stroke(); ctx.setLineDash([]); });
        ctx.restore();
        legende(ctx, C, g2.x + 8, g2.y + 12, [['mouvement exact', T.chap], [compact ? 'harmonique équivalent' : 'oscillateur harmonique équivalent', C.muted, true]], compact ? g2.l - 16 : 0);
      }
      // nature du mouvement
      const barriere = p.sep !== undefined ? p.sep : Infinity, lie = E0 < barriere - 1e-9;
      const k2 = p.d2(p.xe), w0 = Math.sqrt(k2);
      const nomBar = P.nom === 'pendule' ? 'Énergie pour faire un tour (au-dessus du fond)' : P.nom === 'molecule' ? 'Énergie de dissociation (au-dessus du fond)' : 'Hauteur de la barrière (au-dessus du fond)';
      if(mode === 'conservatif'){
        badge(lie ? (P.nom === 'double' ? 'État lié dans un seul puits : la bille ne franchit pas la barrière' : 'État lié : mouvement périodique entre deux points de rebroussement')
          : (P.nom === 'pendule' ? 'Révolutions : le pendule fait des tours complets' : P.nom === 'double' ? 'État lié au-dessus de la barrière : la bille passe d\'un puits à l\'autre' : 'État de diffusion : la molécule se dissocie'),
          lie || P.nom === 'double' ? '' : 'critique');
        const rb = zone.filter(q => q !== null).map(q => moins(nb(q, 2)));
        info([['Énergie mécanique (conservée)', moins(nb(Em, 3))], ['Énergie potentielle Ep', moins(nb(p.Ep(etat.x), 3))], ['Énergie cinétique Ec', nb(etat.v * etat.v / 2, 3)],
          ['Points de rebroussement', rb.length === 2 ? rb.join(' et ') : rb.length === 1 ? rb[0] + ', puis départ à l\'infini' : 'aucun : la vitesse ne s\'annule jamais'],
          P.nom === 'ressort' ? ['Profil', POT[P.nom].nom] : [nomBar, nb(barriere - emin, 2)]]);
      } else if(mode === 'equilibres'){
        const F0 = -p.d(x0), c0 = p.d2(x0), proche = p.eq.find(([q]) => Math.abs(q - x0) < 0.012 * (p.xb - p.xa));
        badge(proche ? (proche[1] ? 'Équilibre stable : Ep minimale, la force ramène la bille vers cette position' : 'Équilibre instable : Ep maximale, au moindre écart la force éloigne la bille')
          : 'Lâchée en ' + nomX + '₀, la bille part vers les Ep décroissantes : vers la ' + (F0 > 0 ? 'droite' : 'gauche'), proche && !proche[1] ? 'critique' : '');
        info([['Position de lâcher ' + nomX + '₀', moins(nb(x0, 2))], ['Énergie potentielle Ep(' + nomX + '₀)', moins(nb(p.Ep(x0), 3))], ['Force F = −dEp/d' + nomX + ' en ' + nomX + '₀', moins(nb(F0, 2))],
          ['Courbure Ep″(' + nomX + '₀) (> 0 : creux)', moins(nb(c0, 2))], ['Équilibres du profil', p.eqTxt]]);
      } else if(mode === 'frottement'){
        const fini = Em < emin + 0.002;
        let fin;
        if(P.nom === 'double') fin = Em > 0 ? 'pas encore fixé (Em au-dessus de la barrière)' : etat.x < 0 ? 'x = −1 (puits de gauche)' : 'x = +1 (puits de droite)';
        else if(P.nom === 'pendule') fin = Em > 2 ? 'pas encore fixé (le pendule fait des tours)' : 'θ = 0 (position basse)';
        else if(P.nom === 'molecule') fin = Em > 0 ? 'aucun si la molécule se dissocie' : 'x = 1 (fond du puits)';
        else fin = 'x = 0 (fond du puits)';
        badge(fini ? 'Énergie dissipée : la bille s\'arrête au fond d\'un puits' : 'Le frottement dissipe l\'énergie : Em diminue, le portrait de phase s\'enroule', '');
        info([['Énergie initiale', moins(nb(E0, 3))], ['Énergie mécanique maintenant', moins(nb(Em, 3))], ['Énergie dissipée (travail du frottement, au signe près)', nb(E0 - Em, 3)], ['Équilibre final (stable)', fin], ['Facteur de qualité au fond du puits', P.al > 0 ? nb(w0 / P.al, 1) : 'infini']]);
      } else {
        // période mesurée sur l'historique (passages par xe en montant)
        const pa = []; for(let i = 1; i < etat.hist.length; i++) if(etat.hist[i - 1][1] < p.xe && etat.hist[i][1] >= p.xe) pa.push(etat.hist[i][0]);
        const Tm = pa.length > 1 ? (pa[pa.length - 1] - pa[0]) / (pa.length - 1) : NaN;
        if(P.nom === 'ressort') badge('Profil exactement parabolique : oscillateur harmonique à toute amplitude', '');
        else badge(lie ? (P.E < 0.15 * (barriere - emin) ? 'Petites oscillations : l\'approximation harmonique est excellente' : 'Grande amplitude : le mouvement s\'écarte de l\'oscillateur harmonique') : 'Hors du puits : l\'approximation harmonique n\'a plus de sens', lie ? '' : 'critique');
        info([['Courbure au fond Ep″(xe) = ω₀² (m = 1)', nb(k2, 2)], ['Période harmonique 2π/ω₀', nb(TAU / w0, 3)], ['Période mesurée', isFinite(Tm) ? nb(Tm, 3) + (lie ? ' (' + (Tm >= TAU / w0 ? '+' : '−') + nb(Math.abs(100 * (Tm * w0 / TAU - 1)), 1) + ' %)' : '') : '—'], ['Énergie au-dessus du fond', nb(P.E, 2)], ['Profil', POT[P.nom].nom]]);
      }
      dessiner.etat = { mode, Em, E0, x: etat.x, lie };
    }
    window.drawEme = dessiner;

    document.querySelectorAll('#eme-simu [data-eme-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.emeMode; cle = '';
      document.querySelectorAll('#eme-simu [data-eme-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#eme-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && I.affiche(canvas), avance: dt => { if(etat) pas(dt * 1.6); dessiner(); } });
    lire();
  })();
})();
