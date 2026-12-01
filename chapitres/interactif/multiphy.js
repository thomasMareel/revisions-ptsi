/* ===== Modélisation multiphysique, 2ᵉ année (multiphy, préfixe mph) =====
   Schémas interactifs du cours (§5 : analogie force-tension, masse-ressort-amortisseur et circuit RLC série ;
   raideur d'une chambre de vérin, air ou huile ; §7 : transmission élastique à deux inerties, antirésonance et
   résonance ; non-linéarités usuelles : saturation, frottement sec, jeu) et simulateur « Modèles multiphysiques »
   (drawMph) : motorisation d'un convoyeur (modèle causal complet et modèle réduit, puissances portées par
   chaque lien), boucle de vitesse sur une transmission élastique (critère ωa ≥ 5 à 10 ωc0), axe de position
   avec saturation, frottement sec et jeu comparé à son modèle linéaire. Données du cours (plateau tournant :
   Jm = 2 × 10⁻³, Jc = 6 × 10⁻³ kg·m², arbre d'acier Ø 12 mm × 0,5 m). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, sci = I.sci;
  const moins = t => String(t).replace(/-/g, '−');
  const courbe = (f, pts, cls, w, tiret) => f.el('polyline', Object.assign({ points: I.pts(pts), class: cls, fill: 'none', 'stroke-width': w || 2.2 }, tiret ? { 'stroke-dasharray': tiret } : {}));
  function cadre(f, g, o){
    const { el, texte } = f, X = v => g.x + (v - o.xmin) / (o.xmax - o.xmin) * g.l, Y = v => g.y + g.h - (v - o.ymin) / (o.ymax - o.ymin) * g.h;
    (o.gx || []).forEach((v, i, t) => { el('line', { x1: X(v), y1: g.y, x2: X(v), y2: g.y + g.h, class: 'sk-grid' }); if(o.fx) texte(f.svg, X(v), g.y + g.h + 15, o.fx(v), { class: 'lab-muted', 'text-anchor': i > 0 && i === t.length - 1 ? 'end' : 'middle' }); });
    (o.gy || []).forEach(v => { el('line', { x1: g.x, y1: Y(v), x2: g.x + g.l, y2: Y(v), class: 'sk-grid' }); if(o.fy) texte(f.svg, g.x - 5, Y(v) + 4, o.fy(v), { class: 'lab-muted', 'text-anchor': 'end' }); });
    el('rect', { x: g.x, y: g.y, width: g.l, height: g.h, class: 'sk-axis', fill: 'none' });
    if(o.ty) texte(f.svg, g.x + 4, g.y - 6, o.ty, { class: 'lab-muted' });
    if(o.tx) texte(f.svg, g.x + g.l, g.y + g.h + (o.fx ? 30 : 15), o.tx, { class: 'lab-muted', 'text-anchor': 'end' });
    return { X, Y, Yc: v => Y(Math.max(o.ymin, Math.min(o.ymax, v))) };
  }
  // réponse indicielle d'un 2ᵉ ordre m x'' + c x' + k x = k (x∞ = 1), intégration RK4
  function ordre2(m, c, k, tf, n){ const h = tf / n, S = [[0, 0]]; let x = 0, v = 0; const a = (x, v) => (k - c * v - k * x) / m;
    for(let i = 1; i <= n; i++){ const k1x = v, k1v = a(x, v), k2x = v + h / 2 * k1v, k2v = a(x + h / 2 * k1x, v + h / 2 * k1v), k3x = v + h / 2 * k2v, k3v = a(x + h / 2 * k2x, v + h / 2 * k2v), k4x = v + h * k3v, k4v = a(x + h * k3x, v + h * k3v);
      x += h / 6 * (k1x + 2 * k2x + 2 * k3x + k4x); v += h / 6 * (k1v + 2 * k2v + 2 * k3v + k4v); S.push([i * h, x]); } return S; }

  /* §5 — analogie force-tension : m ↔ L, c ↔ R, k ↔ 1/C */
  I.figure('mph-analogie', {
    titre: 'Analogie force-tension : un système masse-ressort-amortisseur et un circuit RLC série ont la même réponse',
    vue: [560, 320], vueEtroite: [360, 470],
    reglages: [
      { id: 'm', lib: 'Masse m ↔ inductance L', min: 0.5, max: 5, pas: 0.1, val: 2, fmt: v => nb(v, 1) + ' kg ↔ ' + nb(v, 1) + ' H' },
      { id: 'k', lib: 'Raideur k ↔ 1/C', min: 50, max: 800, pas: 10, val: 200, fmt: v => nb(v, 0) + ' N/m ↔ C = ' + nb(1000 / v, 1) + ' mF' },
      { id: 'c', lib: 'Amortisseur c ↔ résistance R', min: 1, max: 80, pas: 1, val: 12, fmt: v => nb(v, 0) + ' N·s/m ↔ ' + nb(v, 0) + ' Ω' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, w0 = Math.sqrt(P.k / P.m), xi = P.c / (2 * Math.sqrt(P.k * P.m));
      // petits schémas : mécanique et électrique
      const sx = N ? 20 : 20, sy = N ? 80 : 64;
      el('line', { x1: sx, y1: sy, x2: sx, y2: sy + 80, class: 'sk-ink', 'stroke-width': 3 });
      const zig = []; for(let i = 0; i <= 8; i++) zig.push([sx + 10 + 6 * i, sy + 20 + (i % 2 ? -7 : 7) * (i > 0 && i < 8 ? 1 : 0)]); courbe(f, zig, 'sk-ink', 1.6);
      el('line', { x1: sx, y1: sy + 60, x2: sx + 22, y2: sy + 60, class: 'sk-ink', 'stroke-width': 1.6 }); el('rect', { x: sx + 22, y: sy + 52, width: 20, height: 16, class: 'sk-ink', fill: 'none' }); el('line', { x1: sx + 32, y1: sy + 60, x2: sx + 58, y2: sy + 60, class: 'sk-ink', 'stroke-width': 1.6 });
      el('rect', { x: sx + 58, y: sy + 8, width: 40, height: 64, class: 'fl-chap', opacity: 0.8 }); texte(f.svg, sx + 78, sy + 45, 'm', { class: 'lab-b', 'text-anchor': 'middle' });
      texte(f.svg, sx + 30, sy + 8, 'k', { class: 'lab-it' }); texte(f.svg, sx + 30, sy + 90, 'c', { class: 'lab-it' });
      const ex = N ? 200 : 140, ey = sy;
      el('rect', { x: ex, y: ey + 10, width: 100, height: 62, rx: 4, class: 'sk-ink', fill: 'none' });
      el('rect', { x: ex + 14, y: ey + 3, width: 22, height: 14, class: 'fl-paper sk-ink' }); texte(f.svg, ex + 25, ey - 4, 'R', { class: 'lab-it', 'text-anchor': 'middle' });
      el('rect', { x: ex + 52, y: ey + 3, width: 26, height: 14, class: 'fl-chap', opacity: 0.8 }); texte(f.svg, ex + 65, ey - 4, 'L', { class: 'lab-it', 'text-anchor': 'middle' });
      el('line', { x1: ex + 94, y1: ey + 34, x2: ex + 106, y2: ey + 34, class: 'sk-ink', 'stroke-width': 2 }); el('line', { x1: ex + 94, y1: ey + 42, x2: ex + 106, y2: ey + 42, class: 'sk-ink', 'stroke-width': 2 }); texte(f.svg, ex + 112, ey + 42, 'C', { class: 'lab-it' });
      el('circle', { cx: ex, cy: ey + 41, r: 9, class: 'fl-paper sk-ink' }); texte(f.svg, ex - 14, ey + 45, 'u', { class: 'lab-it', 'text-anchor': 'end' });
      // réponse commune
      const tf = Math.min(6, Math.max(1.2, 10 / (xi * w0 + 0.2))), S = ordre2(P.m, P.c, P.k, tf, 800);
      const g = N ? { x: 44, y: 200, l: 302, h: 230 } : { x: 300, y: 60, l: 246, h: 220 };
      const ymax = Math.max(1.2, ...S.map(s => s[1])) * 1.05;
      const G = cadre(f, g, { xmin: 0, xmax: tf, ymin: 0, ymax, gx: [0, tf / 2, tf], fx: v => nb(v, 1) + ' s', gy: [0, 1], fy: v => nb(v, 0), ty: 'x/x∞ et q/q∞ (échelon)' });
      el('line', { x1: g.x, y1: G.Y(1), x2: g.x + g.l, y2: G.Y(1), class: 'sk-dash', 'stroke-width': 1 });
      courbe(f, S.map(([t, x]) => [G.X(t), G.Y(x)]), 'sk-chap', 2.6);
      texte(f.svg, 12, 22, N ? 'ω₀ = ' + nb(w0, 2) + ' rad/s ; ξ = ' + nb(xi, 2) : 'ω₀ = √(k/m) = 1/√(LC) = ' + nb(w0, 2) + ' rad/s ; ξ = c/(2√(km)) = (R/2)√(C/L) = ' + nb(xi, 2), { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'même équation, même réponse' : 'même équation différentielle : mêmes ω₀, ξ, même réponse ; masses de même vitesse ↔ dipôles en série', { class: 'lab-muted' });
      return {};
    }
  });

  /* §5 — raideur d'une chambre de vérin : air (n = 1 ou 1,4) ou huile, masse 10 kg */
  I.figure('mph-verin', {
    titre: 'Une chambre de vérin est un ressort : coussin d\'air souple, huile très raide',
    vue: [560, 290], vueEtroite: [360, 400],
    reglages: [
      { id: 'fl', type: 'choix', lib: 'Fluide', options: [['iso', 'air, évolution lente'], ['adia', 'air, évolution rapide'], ['huile', 'huile']], val: 'adia' },
      { id: 'L', lib: 'Longueur de la chambre', min: 2, max: 30, pas: 1, val: 10, fmt: v => nb(v, 0) + ' cm' },
      { id: 'p', lib: 'Pression absolue', min: 2, max: 10, pas: 0.5, val: 6, fmt: v => nb(v, 1) + ' bar' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, S = Math.PI * 0.025 * 0.025, V = S * P.L / 100, p = P.p * 1e5, m = 10;
      const k = P.fl === 'huile' ? 1.4e9 * S * S / V : (P.fl === 'adia' ? 1.4 : 1) * p * S * S / V, f0 = Math.sqrt(k / m) / TAU;
      const tf = P.fl === 'huile' ? 0.05 : 1, xi = 0.03;
      const g = N ? { x: 40, y: 80, l: 306, h: 270 } : { x: 44, y: 60, l: 502, h: 196 };
      const G = cadre(f, g, { xmin: 0, xmax: tf, ymin: -1.1, ymax: 1.1, gx: [0, tf / 4, tf / 2, 3 * tf / 4, tf], fx: v => nb(1000 * v, 0) + ' ms', gy: [-1, 0, 1], fy: v => moins(nb(v, 0)), ty: 'déplacement de la charge après un choc (relatif)' });
      const w = TAU * f0, wd = w * Math.sqrt(1 - xi * xi), q = []; for(let i = 0; i <= 900; i++){ const t = tf * i / 900; q.push([G.X(t), G.Y(Math.exp(-xi * w * t) * Math.sin(wd * t))]); }
      courbe(f, q, 'sk-chap', 1.8);
      texte(f.svg, 12, 22, 'k = ' + (k < 1e6 ? nb(k / 1000, 1) + ' N/mm' : sci(k, 2) + ' N/m') + ' ; avec 10 kg : f₀ = ' + nb(f0, 1) + ' Hz', { class: 'lab-b' });
      texte(f.svg, 12, 40, P.fl === 'huile' ? 'k = B S²/V (B ≈ 1,4 × 10⁹ Pa) : raideur énorme, positionnement précis possible' : 'k = n p S²/V (vérin Ø 50 mm) : la charge rebondit sur son coussin d\'air', { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — transmission élastique : Ωm/Cm rigide et à deux inerties (plateau tournant de l'exemple) */
  const PLT = { Jm: 2e-3, Jc: 6e-3, G: 80e9, xi: 0.05 };
  function deuxInerties(d, l){ const I0 = Math.PI * Math.pow(d, 4) / 32, k = PLT.G * I0 / l, Je = PLT.Jm * PLT.Jc / (PLT.Jm + PLT.Jc), c = 2 * PLT.xi * Math.sqrt(k * Je); return { k, c, wr: Math.sqrt(k / Je), wa: Math.sqrt(k / PLT.Jc) }; }
  // |Ωm/Cm| (jω) = |Jc s² + c s + k| / |s (Jm Jc s² + c (Jm + Jc) s + k (Jm + Jc))|
  function gainDI(T, w){ const s2 = -w * w, nr = PLT.Jc * s2 + T.k, ni = T.c * w, dr0 = PLT.Jm * PLT.Jc * s2 + T.k * (PLT.Jm + PLT.Jc), di0 = T.c * (PLT.Jm + PLT.Jc) * w; return Math.hypot(nr, ni) / (w * Math.hypot(dr0, di0)); }
  I.figure('mph-deuxinerties', {
    titre: 'Transmission élastique : antirésonance puis résonance, vues de l\'arbre moteur',
    vue: [560, 320], vueEtroite: [360, 440],
    reglages: [
      { id: 'd', lib: 'Diamètre de l\'arbre', min: 6, max: 24, pas: 1, val: 12, fmt: v => nb(v, 0) + ' mm' },
      { id: 'l', lib: 'Longueur de l\'arbre', min: 0.1, max: 1, pas: 0.05, val: 0.5, fmt: v => nb(v, 2) + ' m' },
      { id: 'wc', lib: 'Coupure de la boucle de vitesse ωc0', min: 20, max: 300, pas: 5, val: 40, fmt: v => nb(v, 0) + ' rad/s' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, T = deuxInerties(P.d / 1000, P.l), J = PLT.Jm + PLT.Jc;
      const g = N ? { x: 44, y: 96, l: 302, h: 300 } : { x: 48, y: 64, l: 498, h: 220 };
      const G = cadre(f, g, { xmin: 1, xmax: 4, ymin: -40, ymax: 40, gx: [1, 2, 3, 4], fx: v => nb(Math.pow(10, v), 0), gy: [-40, -20, 0, 20, 40], fy: v => moins(nb(v, 0)), ty: '|Ωm/Cm| (dB, référence 1 rad/s par N·m)', tx: 'ω (rad/s)' });
      const qr = [], qd = []; for(let i = 0; i <= 400; i++){ const l = 1 + 3 * i / 400, w = Math.pow(10, l); qr.push([G.X(l), G.Yc(20 * Math.log10(1 / (J * w)))]); qd.push([G.X(l), G.Yc(20 * Math.log10(gainDI(T, w)))]); }
      courbe(f, qr, 'sk-muted', 1.6, '6 4'); courbe(f, qd, 'sk-chap', 2.6);
      [[T.wa, 'ωa', 'accent2'], [T.wr, 'ωr', 'accent'], [P.wc, 'ωc0', 'green']].forEach(([w, l, c]) => { const x = G.X(Math.log10(w)); if(x > g.x && x < g.x + g.l){ el('line', { x1: x, y1: g.y, x2: x, y2: g.y + g.h, class: 'sk-' + c, 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }); texte(f.svg, x + 4, g.y + 14 + (l === 'ωr' ? 16 : 0), l, { class: 'lab-b lab-' + c }); } });
      const r = T.wa / P.wc, ok = r >= 5;
      texte(f.svg, 12, 22, 'kθ = ' + nb(T.k, 0) + ' N·m/rad : ωa = ' + nb(T.wa, 0) + ' rad/s, ωr = ' + nb(T.wr, 0) + ' rad/s', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'ωa/ωc0 = ' + nb(r, 1) + (ok ? ' ≥ 5 : le modèle rigide (tirets) suffit' : ' < 5 : il faut un modèle déformable'), { class: ok ? 'lab-green' : 'lab-accent2' });
      if(N) texte(f.svg, 12, 58, 'tirets : modèle rigide J = Jm + Jc', { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — non-linéarités : caractéristique et réponse à une sinusoïde */
  I.figure('mph-nonlin', {
    titre: 'Trois non-linéarités à reconnaître : saturation, frottement sec, jeu',
    vue: [560, 290], vueEtroite: [360, 440],
    reglages: [
      { id: 'nl', type: 'choix', lib: 'Non-linéarité', options: [['sat', 'saturation'], ['fs', 'frottement sec'], ['jeu', 'jeu']], val: 'sat' },
      { id: 'A', lib: 'Amplitude de l\'entrée', min: 0.2, max: 2, pas: 0.05, val: 1.5, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, A = P.A, lim = 1, Cs = 0.5, j = 0.6;
      // caractéristique
      const gc = N ? { x: 40, y: 80, l: 140, h: 140 } : { x: 44, y: 64, l: 180, h: 180 };
      const C1 = cadre(f, gc, { xmin: -2, xmax: 2, ymin: -2, ymax: 2, gx: [0], gy: [0], ty: P.nl === 'fs' ? 'couple de frottement' : 'sortie', tx: P.nl === 'fs' ? 'vitesse' : 'entrée' });
      const car = [];
      if(P.nl === 'sat') for(let i = 0; i <= 100; i++){ const x = -2 + 4 * i / 100; car.push([C1.X(x), C1.Y(Math.max(-lim, Math.min(lim, x)))]); }
      if(P.nl === 'fs'){ car.push([C1.X(-2), C1.Y(-Cs)], [C1.X(0), C1.Y(-Cs)], [C1.X(0), C1.Y(Cs)], [C1.X(2), C1.Y(Cs)]); }
      if(P.nl === 'jeu'){ const h = j / 2; car.push([C1.X(-2 + h), C1.Y(-2)], [C1.X(2 + h), C1.Y(2)]); const car2 = [[C1.X(-2 - h), C1.Y(-2)], [C1.X(2 - h), C1.Y(2)]]; courbe(f, car2, 'sk-chap', 2.4); }
      courbe(f, car, 'sk-chap', 2.4);
      // réponse temporelle à une sinusoïde
      const gt = N ? { x: 40, y: 270, l: 306, h: 150 } : { x: 270, y: 64, l: 276, h: 180 };
      const G = cadre(f, gt, { xmin: 0, xmax: 2, ymin: -2.1, ymax: 2.1, gy: [0], tx: 't / T' });
      const e = [], s = []; let out = 0, sortieJeu = 0;
      for(let i = 0; i <= 400; i++){ const t = 2 * i / 400, x = A * Math.sin(TAU * t); e.push([G.X(t), G.Y(x)]);
        if(P.nl === 'sat') out = Math.max(-lim, Math.min(lim, x));
        else if(P.nl === 'fs'){ const v = Math.cos(TAU * t); out = Math.abs(v) < 1e-9 ? out : Cs * Math.sign(v); }
        else { if(x - sortieJeu > j / 2) sortieJeu = x - j / 2; else if(sortieJeu - x > j / 2) sortieJeu = x + j / 2; out = sortieJeu; }
        s.push([G.X(t), G.Y(out)]); }
      courbe(f, e, 'sk-muted', 1.4); courbe(f, s, 'sk-accent', 2.4);
      texte(f.svg, 12, 22, P.nl === 'sat' ? 'saturation à ± 1 : la sortie est écrêtée dès que |entrée| > 1' : P.nl === 'fs' ? 'frottement sec : couple ± Cs dès qu\'il y a mouvement, quelle que soit la vitesse' : 'jeu de 0,6 : la sortie ne suit qu\'après rattrapage du jeu (cycle)', { class: 'lab-b' });
      texte(f.svg, 12, 40, P.nl === 'sat' ? (A > 1 ? 'grand signal : réponse plus lente que prévue par le modèle linéaire' : 'petit signal : comportement linéaire') : P.nl === 'fs' ? 'effets : seuil de démarrage, zone morte, erreur statique en position' : 'effets : imprécision de position, oscillations entretenues en boucle fermée', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('mph-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'conv';
    const P = {};
    const CTRL = { conv: ['u', 'M', 'Lm', 'Fr'], elas: ['d', 'lg', 'wc'], nl: ['Kp', 'Um', 'Cs', 'jeu', 'amp'] };
    const TOUS = ['u', 'M', 'Lm', 'Fr', 'd', 'lg', 'wc', 'Kp', 'Um', 'Cs', 'jeu', 'amp'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      $('u-val').textContent = nb(P.u, 1) + ' V'; $('M-val').textContent = nb(P.M, 0) + ' kg'; $('Lm-val').textContent = nb(P.Lm, 1) + ' mH'; $('Fr-val').textContent = nb(P.Fr, 0) + ' N';
      $('d-val').textContent = nb(P.d, 0) + ' mm'; $('lg-val').textContent = nb(P.lg, 2) + ' m'; $('wc-val').textContent = nb(P.wc, 0) + ' rad/s';
      $('Kp-val').textContent = nb(P.Kp, 1) + ' V/rad'; $('Um-val').textContent = nb(P.Um, 0) + ' V'; $('Cs-val').textContent = nb(P.Cs, 3) + ' N·m'; $('jeu-val').textContent = nb(P.jeu, 1) + '°'; $('amp-val').textContent = nb(P.amp, 0) + '°';
    }
    function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; }); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
    function legende(ctx, C, x, y, items){ items.forEach(([lib, c, tiret], i) => { ctx.font = '12px ' + POL; const tw = ctx.measureText(lib).width, yy = y + 18 * i; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, yy - 8, tw + 34, 16); ctx.globalAlpha = 1; ligne(ctx, [[x, yy], [x + 22, yy]], c, 2, tiret ? [5, 3] : null); txt(ctx, lib, x + 28, yy, C.ink, 'left', 12); }); }
    const W2 = v => Math.abs(v) >= 1000 ? nb(v / 1000, 2) + ' kW' : nb(v, 1) + ' W';

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 600, gx = compact ? 52 : 64;

      if(mode === 'conv'){
        // MCC R = 1 Ω, K = 0,05 N·m/A, Jm = 4 × 10⁻⁵ kg·m², fv = 2 × 10⁻⁶ N·m·s ; réducteur k = 1/20, rouleau r = 3 cm
        const R = 1, L = P.Lm / 1000, K = 0.05, Jm = 4e-5, fv = 2e-6, kr = 0.03 / 20, Jeq = Jm + P.M * kr * kr, Cr = kr * P.Fr;
        const tf = 0.25, n = 5000, h = tf / n; let i = 0, w = 0; const S = [[0, 0, 0]];
        for(let s = 1; s <= n; s++){ const di = (P.u - R * i - K * w) / L, dw = (K * i - Cr * (w > 0 || K * i > Cr ? 1 : 0) - fv * w) / Jeq; i += h * di; w = Math.max(0, w + h * dw); S.push([s * h, i, w]); }
        const tm = R * Jeq / (K * K), te = L / R, wInf = Math.max(0, (K * P.u - R * Cr) / (K * K + R * fv)), red = t => wInf * (1 - Math.exp(-t / tm));
        const g1 = { x: gx, y: 30, l: W - gx - 18, h: (H - 120) * 0.55 }, g2 = { x: gx, y: g1.y + g1.h + 44, l: W - gx - 18, h: (H - 120) * 0.45 };
        const wmax = Math.max(10, ...S.map(s => s[2])) * 1.1, imax = Math.max(1, ...S.map(s => s[1])) * 1.1;
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 250, ymin: 0, ymax: wmax, nx: 5, ny: 4, fmtX: null, fmtY: v => nb(v, 0), titreY: 'vitesse du moteur ωm (rad/s)' });
        ligne(ctx, S.filter((_, k) => k % 10 === 0).map(s => [G1.X(1000 * s[0]), G1.Y(s[2])]), T.chap, 2.6);
        const qr = []; for(let k = 0; k <= 200; k++){ const t = tf * k / 200; qr.push([G1.X(1000 * t), G1.Y(red(t))]); } ligne(ctx, qr, C.accent, 1.6, [6, 4]);
        legende(ctx, C, g1.x + g1.l - (compact ? 170 : 240), g1.y + g1.h - 40, [['modèle complet (L, R, K, J)', T.chap], ['modèle réduit 1/K /(1 + τm p)', C.accent, true]]);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 250, ymin: 0, ymax: imax, nx: 5, ny: 3, fmtX: v => nb(v, 0) + ' ms', fmtY: v => nb(v, 1), titreY: 'courant d\'induit i (A)', titreX: 't' });
        ligne(ctx, S.filter((_, k) => k % 10 === 0).map(s => [G2.X(1000 * s[0]), G2.Y(s[1])]), C.green, 2.2);
        const fin = S[n], v = kr * fin[2], Pe = P.u * fin[1], Pm = K * fin[1] * fin[2], Pt = P.Fr * v;
        badge(te < tm / 10 ? 'τe ≪ τm : le modèle réduit du premier ordre suffit pour la vitesse (mais pas pour le pic de courant)' : 'τe n\'est plus négligeable devant τm : garder le modèle complet', te < tm / 10 ? '' : 'critique');
        info([['Constantes de temps τe = L/R, τm = R Jeq/K²', nb(1000 * te, 2) + ' ms ; ' + nb(1000 * tm, 1) + ' ms'], ['Inertie équivalente Jeq = Jm + M k² r²', sci(Jeq, 2) + ' kg·m²'], ['Vitesse de la bande en régime établi', nb(1000 * v, 1) + ' mm/s'], ['Puissances : électrique, rotation, translation', W2(Pe) + ' ; ' + W2(Pm) + ' ; ' + W2(Pt)], ['Pic de courant au démarrage', nb(Math.max(...S.map(s => s[1])), 2) + ' A']]);
        dessiner.etat = { mode, te, tm };
      }

      if(mode === 'elas'){
        // boucle de vitesse P sur l'arbre moteur (capteur côté moteur), boucle de courant du 1ᵉʳ ordre (0,5 ms) ; réglage « rigide » : Kv = ωc0 (Jm + Jc)
        const Tm = deuxInerties(P.d / 1000, P.lg), Jm = PLT.Jm, Jc = PLT.Jc, Kv = P.wc * (Jm + Jc), ti = 5e-4;
        const tf = Math.min(0.4, Math.max(0.08, 8 / P.wc)), n = 20000, h = tf / n; let wm = 0, wc2 = 0, ph = 0, Cm = 0; const S = [];
        for(let s = 0; s <= n; s++){ const Cc = Kv * (1 - wm); Cm += h * (Cc - Cm) / ti; const Ct = Tm.k * ph + Tm.c * (wm - wc2); wm += h * (Cm - Ct) / Jm; wc2 += h * Ct / Jc; ph += h * (wm - wc2); if(s % 20 === 0) S.push([s * h, wm, wc2]); if(!isFinite(wm) || Math.abs(wm) > 1e3) break; }
        const diverge = S.length < n / 20 || Math.abs(S[S.length - 1][1]) > 50;
        const g1 = compact ? { x: gx, y: 30, l: W - gx - 18, h: (H - 120) * 0.5 } : { x: gx, y: 30, l: W * 0.58 - gx, h: H - 84 };
        const ym = diverge ? 3 : Math.max(1.3, ...S.map(s => Math.max(s[1], s[2]))) * 1.05;
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 1000 * tf, ymin: diverge ? -3 : 0, ymax: ym, nx: 4, ny: 3, fmtX: v => nb(v, 0) + ' ms', fmtY: v => moins(nb(v, 1)), titreY: 'vitesses (consigne unité)', titreX: 't' });
        ctx.save(); ctx.beginPath(); ctx.rect(g1.x, g1.y, g1.l, g1.h); ctx.clip();
        ligne(ctx, [[g1.x, G1.Y(1)], [g1.x + g1.l, G1.Y(1)]], C.ink, 1, [4, 4]);
        ligne(ctx, S.map(s => [G1.X(1000 * s[0]), G1.Y(s[1])]), T.chap, 2.2); ligne(ctx, S.map(s => [G1.X(1000 * s[0]), G1.Y(s[2])]), C.accent, 2.2);
        const qr = []; for(let k = 0; k <= 200; k++){ const t = tf * k / 200; qr.push([G1.X(1000 * t), G1.Y(1 - Math.exp(-P.wc * t))]); } ligne(ctx, qr, C.muted, 1.4, [6, 4]);
        ctx.restore();
        legende(ctx, C, g1.x + 12, g1.y + g1.h - 58, [['moteur ωm (mesurée)', T.chap], ['plateau ωc', C.accent], ['modèle rigide', C.muted, true]]);
        const g2 = compact ? { x: gx, y: g1.y + g1.h + 44, l: W - gx - 18, h: (H - 120) * 0.5 } : { x: W * 0.58 + 50, y: 30, l: W * 0.42 - 68, h: H - 84 };
        const G2 = I.graphe(T, g2, { xmin: 1, xmax: 4, ymin: -40, ymax: 40, nx: 3, ny: 4, fmtX: v => nb(Math.pow(10, v), 0), fmtY: v => moins(nb(v, 0)), titreY: '|Ωm/Cm| (dB)', titreX: 'ω' });
        const q2 = [], q3 = []; for(let k = 0; k <= 300; k++){ const l = 1 + 3 * k / 300, w = Math.pow(10, l); q2.push([G2.X(l), G2.Y(Math.max(-40, Math.min(40, 20 * Math.log10(gainDI(Tm, w)))))]); q3.push([G2.X(l), G2.Y(Math.max(-40, Math.min(40, 20 * Math.log10(1 / ((Jm + Jc) * w)))))]); }
        ligne(ctx, q3, C.muted, 1.2, [5, 4]); ligne(ctx, q2, T.chap, 2.2);
        [[Tm.wa, C.accent2], [P.wc, C.green]].forEach(([w, c]) => { const x = G2.X(Math.log10(w)); if(x > g2.x && x < g2.x + g2.l) ligne(ctx, [[x, g2.y], [x, g2.y + g2.h]], c, 1.2, [3, 3]); });
        const r = Tm.wa / P.wc;
        badge(diverge ? 'Instable : la résonance mécanique, proche de la coupure, déstabilise la boucle' : r >= 5 ? 'ωa ≥ 5 ωc0 : la transmission se comporte comme un solide indéformable' : 'ωa < 5 ωc0 : vibrations du plateau, le modèle rigide ne prévoit plus la réponse', diverge || r < 5 ? 'critique' : '');
        info([['Raideur de torsion kθ = G I₀/ℓ', nb(Tm.k, 0) + ' N·m/rad'], ['Antirésonance ωa = √(kθ/Jc)', nb(Tm.wa, 0) + ' rad/s'], ['Résonance ωr', nb(Tm.wr, 0) + ' rad/s'], ['Rapport ωa/ωc0', nb(r, 2) + ' (à garder ≥ 5 à 10)'], ['Gain de la boucle Kv = ωc0 (Jm + Jc)', nb(Kv, 3) + ' N·m·s/rad']]);
        dessiner.etat = { mode, r, diverge };
      }

      if(mode === 'nl'){
        // axe : u = sat(Kp (θref − θs)), moteur J θ'' = Kt u /R… simplifié : J θm'' = Ku u − fv θm' − frottement sec ; charge liée par un jeu (inertie négligeable)
        const J = 2e-3, Ku = 0.02, fv = 0.05, A = P.amp / 57.2958   /* fv : frottement visqueux et f.c.é.m. regroupés */, j = P.jeu / 57.2958, tf = 1.5, n = 30000, h = tf / n;
        const sim = (nl) => { let th = 0, w = 0, ths = 0; const S = []; for(let s = 0; s <= n; s++){ const e = A - (nl ? ths : th); let u = P.Kp * e; if(nl) u = Math.max(-P.Um, Math.min(P.Um, u)); const Cm = Ku * u - fv * w; let acc;
              if(nl && P.Cs > 0){ if(Math.abs(w) < 1e-4 && Math.abs(Cm) <= P.Cs){ acc = 0; w = 0; } else acc = (Cm - P.Cs * Math.sign(Math.abs(w) < 1e-4 ? Cm : w)) / J; } else acc = Cm / J;
              w += h * acc; th += h * w; if(nl){ if(th - ths > j / 2) ths = th - j / 2; else if(ths - th > j / 2) ths = th + j / 2; } else ths = th;
              if(s % 30 === 0) S.push([s * h, 57.2958 * ths, u]); } return S; };
        const L = sim(false), NL = sim(true);
        const g1 = { x: gx, y: 30, l: W - gx - 18, h: (H - 120) * 0.62 }, g2 = { x: gx, y: g1.y + g1.h + 44, l: W - gx - 18, h: (H - 120) * 0.38 };
        const ym = Math.max(P.amp * 1.3, ...L.map(s => s[1]), ...NL.map(s => s[1])) * 1.05;
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: tf, ymin: 0, ymax: ym, nx: 5, ny: 4, fmtX: null, fmtY: v => nb(v, 0) + '°', titreY: 'position de la charge θs' });
        ligne(ctx, [[g1.x, G1.Y(P.amp)], [g1.x + g1.l, G1.Y(P.amp)]], C.ink, 1, [4, 4]);
        ligne(ctx, L.map(s => [G1.X(s[0]), G1.Y(s[1])]), C.muted, 1.6, [6, 4]); ligne(ctx, NL.map(s => [G1.X(s[0]), G1.Y(s[1])]), T.chap, 2.4);
        legende(ctx, C, g1.x + g1.l - (compact ? 170 : 230), g1.y + g1.h - 40, [['modèle linéaire', C.muted, true], ['avec non-linéarités', T.chap]]);
        const um = Math.max(P.Um, ...L.map(s => Math.abs(s[2]))) * 1.1;
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: tf, ymin: -um, ymax: um, nx: 5, ny: 2, fmtX: v => nb(v, 1) + ' s', fmtY: v => moins(nb(v, 0)), titreY: 'commande u (V)', titreX: 't' });
        ligne(ctx, L.map(s => [G2.X(s[0]), G2.Y(s[2])]), C.muted, 1.4, [6, 4]); ligne(ctx, NL.map(s => [G2.X(s[0]), G2.Y(s[2])]), C.accent, 2);
        ligne(ctx, [[g2.x, G2.Y(P.Um)], [g2.x + g2.l, G2.Y(P.Um)]], C.accent2, 1, [2, 3]); ligne(ctx, [[g2.x, G2.Y(-P.Um)], [g2.x + g2.l, G2.Y(-P.Um)]], C.accent2, 1, [2, 3]);
        const finNL = NL[NL.length - 1][1], errStat = P.amp - finNL, osc = Math.max(...NL.slice(-60).map(s => s[1])) - Math.min(...NL.slice(-60).map(s => s[1]));
        const zm = 57.2958 * P.Cs / (Ku * P.Kp);
        badge(osc > 0.3 ? 'Oscillation entretenue (cycle limite) : le jeu dans la boucle empêche de se stabiliser' : Math.abs(errStat) > 0.2 ? 'Erreur statique : le frottement sec bloque l\'axe dès que Ku Kp |ε| < Cs (zone morte)' : 'Saturation : grand échelon plus lent que prévu par le modèle linéaire', osc > 0.3 || Math.abs(errStat) > 0.2 ? 'critique' : '');
        info([['Position finale (consigne ' + nb(P.amp, 0) + '°)', nb(finNL, 2) + '°'], ['Erreur statique', moins(nb(errStat, 2)) + '° (zone morte prévue ± ' + nb(zm, 2) + '°)'], ['Amplitude d\'oscillation finale', nb(osc, 2) + '°'], ['Commande maximale (linéaire)', nb(Math.max(...L.map(s => Math.abs(s[2]))), 0) + ' V (saturation ' + nb(P.Um, 0) + ' V)']]);
        dessiner.etat = { mode, errStat, osc };
      }
    }
    window.drawMph = dessiner;

    document.querySelectorAll('#mph-simu [data-mph-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.mphMode;
      document.querySelectorAll('#mph-simu [data-mph-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#mph-simu .sim-controls input, #mph-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
    lire();
  })();
})();
