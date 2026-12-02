/* ===== Fonctions de plusieurs variables, 2ᵉ année (fpv, préfixe fpv) =====
   dépend : trace-maths
   Schémas interactifs du cours (§1 : point intérieur, adhérent ou extérieur à un ouvert, boule ouverte ;
   §4 : gradient orthogonal aux lignes de niveau et dérivée selon un vecteur ; §7 : lignes de niveau autour
   des points critiques ; §8 : nature d'un point critique par la hessienne, surface en trois dimensions ;
   §9 : extremums sur le disque fermé) et simulateur « Fonctions de deux variables » (drawFpv) : lignes de
   niveau, champ de gradient et dérivée directionnelle ; points critiques et leur nature (surface en trois
   dimensions, glisser pour tourner) ; règle de la chaîne le long d'une courbe. Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, TAU = M.TAU, PI = Math.PI;
  const fm = v => nb(v, v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2);
  const vec = (f, x1, y1, x2, y2, c, w) => { if(Math.hypot(x2 - x1, y2 - y1) > 2) M.fleche(f, x1, y1, x2, y2, c, w || 2); };
  // isolignes dans un schéma SVG : grille n × n sur le repère R
  function niveauxSVG(f, R, fn, niveaux, cls, n, w, tiret){
    n = n || 90; const o = R.o, g = [];
    for(let j = 0; j <= n; j++){ const y = o.ymax - (o.ymax - o.ymin) * j / n, row = []; for(let i = 0; i <= n; i++) row.push(fn(o.xmin + (o.xmax - o.xmin) * i / n, y)); g.push(row); }
    const c = I.cheminSVG();
    I.isolignes(c, g, niveaux, i => R.X(o.xmin + (o.xmax - o.xmin) * i / n), j => R.Y(o.ymax - (o.ymax - o.ymin) * j / n));
    const at = { d: c.d, class: cls || 'sk-accent2', fill: 'none', 'stroke-width': w || 1.4 }; if(tiret) at['stroke-dasharray'] = tiret;
    if(c.d) f.el('path', at);
  }

  /* ---------- §1 : topologie ---------- */
  I.figure('fpv-topologie', {
    titre: 'Ouvert, point intérieur, point adhérent : une boule autour du point reste-t-elle dans Ω ?',
    vue: [560, 260], vueEtroite: [360, 400],
    reglages: [
      { id: 'x', lib: 'Abscisse du point', min: -2.6, max: 2.6, pas: 0.02, val: 0.6, fmt: v => nb(v, 2) },
      { id: 'y', lib: 'Ordonnée du point', min: -1.6, max: 1.6, pas: 0.02, val: 0.3, fmt: v => nb(v, 2) },
      { id: 'r', lib: 'Rayon de la boule', min: 0.05, max: 1, pas: 0.01, val: 0.3, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit;
      const g = Nn ? { x: 20, y: 20, l: 320, h: 220 } : { x: 20, y: 20, l: 330, h: 224 };
      const R = M.repere(f, g, { xmin: -2.9, xmax: 2.9, ymin: -2, ymax: 2, gx: [], gy: [], fx: null, fy: null, quad: false, origine: false });
      const a = 2, b = 1.3, bord = []; for(let i = 0; i <= 200; i++){ const t = TAU * i / 200; bord.push([a * Math.cos(t) + 0.25 * Math.cos(3 * t), b * Math.sin(t)]); }
      el('polygon', { points: I.pts(bord.map(p => [R.X(p[0]), R.Y(p[1])])), class: 'fl-accent2-soft' });
      el('polygon', { points: I.pts(bord.map(p => [R.X(p[0]), R.Y(p[1])])), class: 'sk-accent2', fill: 'none', 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
      texte(f.svg, R.X(-1.5), R.Y(0.95), 'Ω', { class: 'lab-it lab-b lab-accent2' });
      // distance au bord (échantillonnage) et position
      const px = P.x, py = P.y; let d = Infinity; bord.forEach(q => { d = Math.min(d, Math.hypot(q[0] - px, q[1] - py)); });
      // dedans : nombre d'intersections d'une demi-droite horizontale avec le bord
      let k = 0; for(let i = 0; i < bord.length - 1; i++){ const [x1, y1] = bord[i], [x2, y2] = bord[i + 1]; if((y1 > py) !== (y2 > py) && px < x1 + (py - y1) * (x2 - x1) / (y2 - y1)) k++; }
      const dedans = k % 2 === 1, surBord = d < 0.04;
      const sc = R.X(1) - R.X(0), inclus = dedans && P.r < d - 1e-9;
      el('circle', { cx: R.X(px), cy: R.Y(py), r: P.r * sc, class: inclus ? 'fl-green-soft' : 'fl-amber-soft' });
      el('circle', { cx: R.X(px), cy: R.Y(py), r: P.r * sc, class: inclus ? 'sk-green' : 'sk-amber', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' });
      el('circle', { cx: R.X(px), cy: R.Y(py), r: 4.5, class: 'fl-ink' });
      const tx = Nn ? 14 : 362, ty = Nn ? 270 : 60, dy = 21;
      const st = surBord ? 'point du bord : adhérent, non intérieur' : dedans ? 'point intérieur à Ω' : (d < P.r ? 'hors de Ω' : 'non adhérent à Ω');
      texte(f.svg, tx, ty, st, { class: 'lab-b ' + (surBord ? 'lab-amber' : dedans ? 'lab-green' : 'lab-accent') });
      texte(f.svg, tx, ty + dy, 'distance au bord : ' + nb(d, 2), { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, inclus ? 'la boule est incluse dans Ω' : dedans ? 'boule trop grande : r ≥ distance' : surBord ? 'toute boule rencontre Ω' : 'une petite boule évite Ω', { class: 'lab-muted' });
      if(surBord) texte(f.svg, tx, ty + 3 * dy, 'et son complémentaire', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'bord en tirets : non compris', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 5 * dy, 'Ω ouvert : points tous intérieurs', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §4 : gradient et dérivée selon un vecteur ---------- */
  const Tf = (x, y) => 20 - x * x - 2 * y * y;
  I.figure('fpv-gradient', {
    titre: 'Le gradient est orthogonal aux lignes de niveau ; la dérivée selon u vaut ⟨∇T, u⟩',
    vue: [560, 300], vueEtroite: [360, 470],
    reglages: [
      { id: 'phi', lib: 'Direction de u (angle)', min: 0, max: 360, pas: 1, val: 53, fmt: v => nb(v, 0) + '°' },
      { id: 'x', lib: 'Abscisse de A', min: -2.5, max: 2.5, pas: 0.05, val: 1, fmt: v => nb(v, 2) },
      { id: 'y', lib: 'Ordonnée de A', min: -2, max: 2, pas: 0.05, val: 1, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit;
      const g = Nn ? { x: 30, y: 20, l: 310, h: 250 } : { x: 30, y: 20, l: 320, h: 256 };
      const R = M.repere(f, g, { xmin: -3.3, xmax: 3.3, ymin: -2.6, ymax: 2.6, gx: [-3, -2, -1, 1, 2, 3], gy: [-2, -1, 1, 2], nomX: 'x', nomY: 'y' });
      niveauxSVG(f, R, Tf, [11, 13, 15, 17, 19], 'sk-accent2', 90, 1.4);
      const x = P.x, y = P.y, gr = [-2 * x, -4 * y], ph = P.phi * PI / 180, u = [Math.cos(ph), Math.sin(ph)], du = gr[0] * u[0] + gr[1] * u[1], ng = Math.hypot(gr[0], gr[1]);
      const sc = R.X(1) - R.X(0), k = 0.25 * sc;
      if(ng > 1e-9){ const tg = [-gr[1] / ng, gr[0] / ng]; el('line', M.coupe(R, { x1: R.X(x - 1.2 * tg[0]), y1: R.Y(y - 1.2 * tg[1]), x2: R.X(x + 1.2 * tg[0]), y2: R.Y(y + 1.2 * tg[1]), class: 'sk-ink', 'stroke-dasharray': '5 4', 'stroke-width': 1.2 })); }
      vec(f, R.X(x), R.Y(y), R.X(x) + k * gr[0], R.Y(y) - k * gr[1], 'green', 2.4);
      vec(f, R.X(x), R.Y(y), R.X(x) + 0.9 * sc * u[0], R.Y(y) - 0.9 * sc * u[1], 'accent', 2.2);
      M.point(f, R, x, y, 'fl-ink', 4.5);
      texte(f.svg, R.X(x) - 8, R.Y(y) + 16, 'A', { class: 'lab-it lab-b', 'text-anchor': 'end' });
      const tx = Nn ? 14 : 372, ty = Nn ? 306 : 50, dy = 21;
      texte(f.svg, tx, ty, 'T(x, y) = 20 − x² − 2y²', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'niveaux 11, 13, …, 19 (bleu)', { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 2 * dy, '∇T(A) = (' + nb(gr[0], 2) + ' ; ' + nb(gr[1], 2) + ') (vert)', { class: 'lab-green' });
      texte(f.svg, tx, ty + 3 * dy, 'u = (' + nb(u[0], 2) + ' ; ' + nb(u[1], 2) + ') (rouge)', { class: 'lab-accent' });
      texte(f.svg, tx, ty + 4 * dy, 'dérivée selon u : ' + nb(du, 2), { class: 'lab-b' });
      texte(f.svg, tx, ty + 5 * dy, Math.abs(du) < 0.05 * (ng || 1) ? 'u tangent à la ligne de niveau' : du > 0 ? 'T croît dans la direction u' : 'T décroît dans la direction u', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 6 * dy, 'pente maximale ‖∇T(A)‖ = ' + nb(ng, 2), { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §7 : lignes de niveau et points critiques ---------- */
  const Fc = (x, y) => y * (y - 2 * x + x * x);
  I.figure('fpv-critiques', {
    titre: 'Lignes de niveau de f(x, y) = y(y − 2x + x²) : deux cols et un minimum local',
    vue: [560, 300], vueEtroite: [360, 470],
    reglages: [{ id: 'c', lib: 'Niveau mis en évidence c', min: -0.6, max: 1, pas: 0.01, val: -0.15, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit;
      const g = Nn ? { x: 30, y: 20, l: 310, h: 260 } : { x: 30, y: 20, l: 330, h: 258 };
      const R = M.repere(f, g, { xmin: -1, xmax: 3, ymin: -1, ymax: 2, gx: [1, 2, 3], gy: [-1, 1, 2], nomX: 'x', nomY: 'y' });
      niveauxSVG(f, R, Fc, [-0.2, -0.1, 0.1, 0.25, 0.5, 1], 'sk-muted', 110, 1.2);
      niveauxSVG(f, R, Fc, [0], 'sk-ink', 110, 1.8);
      niveauxSVG(f, R, Fc, [P.c], 'sk-chap', 140, 2.6);
      [[0, 0, 'col', 'fl-amber'], [2, 0, 'col', 'fl-amber'], [1, 0.5, 'minimum local', 'fl-green']].forEach(([a, b, n, c]) => { M.point(f, R, a, b, c, 5); });
      texte(f.svg, R.X(1) + 8, R.Y(0.5) - 8, 'min', { class: 'lab-green lab-b' });
      const tx = Nn ? 14 : 372, ty = Nn ? 318 : 50, dy = 21;
      texte(f.svg, tx, ty, 'niveau c = ' + nb(P.c, 2) + ' (couleur)', { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + dy, 'niveau 0 : y = 0 et y = 2x − x²', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, 'cols (0, 0) et (2, 0) (orange)', { class: 'lab-amber' });
      texte(f.svg, tx, ty + 3 * dy, 'minimum local en (1, ½) : f = −¼', { class: 'lab-green' });
      texte(f.svg, tx, ty + 4 * dy, P.c < -0.25 ? 'c < −¼ : loin du minimum' : P.c < 0 ? '−¼ < c < 0 : courbe fermée' : 'c ≥ 0 : branches infinies', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 5 * dy, 'f non minorée : min. non global', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §8 : hessienne, surface en trois dimensions ---------- */
  const W3 = p => [p[0], p[2], -p[1]];
  I.figure('fpv-hessienne', {
    titre: 'Nature d\'un point critique par la hessienne : minimum, maximum ou col',
    vue: [560, 300], vueEtroite: [360, 470],
    troisD: { az: 35, el: 24, f: 74, D: 12, dy: 10, fEtroit: 60 },
    reglages: [
      { id: 's', lib: 's = ∂²f/∂x∂y', min: -2, max: 2, pas: 0.05, val: 0.5, fmt: v => nb(v, 2) },
      { id: 'r', lib: 'r = ∂²f/∂x²', min: -2, max: 2, pas: 0.05, val: 1, fmt: v => nb(v, 2) },
      { id: 't', lib: 't = ∂²f/∂y²', min: -2, max: 2, pas: 0.05, val: 1.2, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, r = P.r, s = P.s, t = P.t;
      const z = (x, y) => (r * x * x + 2 * s * x * y + t * y * y) / 2, k = 0.55;
      const prims = [], n = 14, L = 1.4;
      for(let i = 0; i <= n; i++){
        const a = -L + 2 * L * i / n, l1 = [], l2 = [];
        for(let j = 0; j <= 30; j++){ const b = -L + 2 * L * j / 30; l1.push(W3([a, b, Math.max(-1.6, Math.min(1.6, k * z(a, b)))])); l2.push(W3([b, a, Math.max(-1.6, Math.min(1.6, k * z(b, a)))])); }
        prims.push({ k: 'ligne', pts: l1, c: 'chap', l: 1.1 }, { k: 'ligne', pts: l2, c: 'chap', l: 1.1 });
      }
      prims.push({ k: 'poly', pts: [[-L, 0, -L], [L, 0, -L], [L, 0, L], [-L, 0, L]].map(p => [p[0], 0, p[2]]), c: 'ink', a: 0.08 });
      const sx = [], sy = []; for(let j = 0; j <= 30; j++){ const b = -L + 2 * L * j / 30; sx.push(W3([b, 0, Math.max(-1.6, Math.min(1.6, k * z(b, 0)))])); sy.push(W3([0, b, Math.max(-1.6, Math.min(1.6, k * z(0, b)))])); }
      prims.push({ k: 'ligne', pts: sx, c: 'green', l: 2.6 }, { k: 'ligne', pts: sy, c: 'accent', l: 2.6 });
      prims.push({ k: 'seg', a: [0, 0, 0], b: [0, 1.7, 0], c: 'axis', fleche: true }, { k: 'txt', p: [0, 1.85, 0], t: 'z', c: 'ink', it: true });
      prims.push({ k: 'pt', p: [0, 0, 0], r: 4.5, c: 'ink', opac: true });
      f.scene(prims);
      const det = r * t - s * s, nat = det > 1e-9 ? (r > 0 ? 'minimum local' : 'maximum local') : det < -1e-9 ? 'col (point selle)' : 'cas douteux : on ne peut pas conclure';
      const tx = Nn ? 14 : 384, ty = Nn ? 360 : 40, dy = 21;
      texte(f.svg, tx, ty, 'H = (r s ; s t) en O', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'rt − s² = ' + nb(det, 3), { class: 'lab-b ' + (det > 0 ? 'lab-green' : det < 0 ? 'lab-accent' : 'lab-amber') });
      texte(f.svg, tx, ty + 2 * dy, nat, { class: 'lab-b' });
      texte(f.svg, tx, ty + 3 * dy, 'section y = 0 (vert), x = 0 (rouge)', { class: 'lab-muted' });
      if(!Nn) texte(f.svg, tx, ty + 4 * dy, 'plan tangent horizontal grisé', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §9 : extremums sur le disque fermé ---------- */
  const Fd = (x, y) => x * x + 2 * y * y - x;
  I.figure('fpv-compact', {
    titre: 'Extremums de x² + 2y² − x sur le disque unité fermé : minimum intérieur, maximum sur le bord',
    vue: [560, 290], vueEtroite: [360, 520],
    reglages: [{ id: 'th', lib: 'Point du cercle (angle θ)', min: 0, max: 360, pas: 1, val: 60, fmt: v => nb(v, 0) + '°' }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, th = P.th * PI / 180;
      const g = Nn ? { x: 40, y: 20, l: 280, h: 250 } : { x: 24, y: 20, l: 250, h: 240 };
      const R = M.repere(f, g, { xmin: -1.3, xmax: 1.3, ymin: -1.2, ymax: 1.2, gx: [-1, 1], gy: [-1, 1], nomX: 'x', nomY: 'y' });
      const sc = R.X(1) - R.X(0);
      el('circle', { cx: R.X(0), cy: R.Y(0), r: sc, class: 'fl-accent2-soft' });
      niveauxSVG(f, R, (x, y) => x * x + y * y <= 1.0001 ? Fd(x, y) : NaN, [0, 0.5, 1, 1.5, 2], 'sk-accent2', 100, 1.2);
      niveauxSVG(f, R, Fd, [2.25], 'sk-ink', 120, 1.4, '5 4');
      el('circle', { cx: R.X(0), cy: R.Y(0), r: sc, class: 'sk-ink', 'stroke-width': 1.8 });
      M.point(f, R, 0.5, 0, 'fl-green', 5);
      [Math.sqrt(3) / 2, -Math.sqrt(3) / 2].forEach(y => M.point(f, R, -0.5, y, 'fl-accent', 5));
      const px = Math.cos(th), py = Math.sin(th);
      M.point(f, R, px, py, 'fl-chap', 5.5);
      const gr = [2 * px - 1, 4 * py], ng = Math.hypot(...gr) || 1;
      vec(f, R.X(px), R.Y(py), R.X(px) + 42 * gr[0] / ng, R.Y(py) - 42 * gr[1] / ng, 'green', 2);
      // f sur le bord en fonction de θ
      const g2 = Nn ? { x: 40, y: 320, l: 290, h: 130 } : { x: 320, y: 30, l: 220, h: 170 };
      const h = u => 1 + Math.sin(u) ** 2 - Math.cos(u);
      const R2 = M.repere(f, g2, { xmin: 0, xmax: TAU, ymin: 0, ymax: 2.5, gx: [PI / 2, PI, 3 * PI / 2, TAU], gy: [1, 2], fx: v => ({ 1: 'π/2', 2: 'π', 3: '3π/2', 4: '2π' })[Math.round(v / (PI / 2))], nomX: 'θ' });
      el('line', { x1: g2.x, y1: R2.Y(2.25), x2: g2.x + g2.l, y2: R2.Y(2.25), class: 'sk-accent', 'stroke-dasharray': '5 4', 'stroke-width': 1.2 });
      M.trace(f, R2, h, 0, TAU, { cls: 'sk-chap', w: 2.2 });
      M.point(f, R2, th, h(th), 'fl-chap', 5);
      const tx = Nn ? 14 : 320, ty = Nn ? 488 : 234, dy = 20;
      texte(f.svg, tx, ty, 'sur le bord : f(cos θ, sin θ) = ' + nb(h(th), 3), { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'max 9/4 en θ = ±2π/3 ; min −¼ en (½, 0)', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const FONCS = {
    temp: { f: Tf, g: (x, y) => [-2 * x, -4 * y], v: [-3, 3, -2.4, 2.4], niv: [6, 8, 10, 12, 14, 16, 18, 19.5], nom: 'T = 20 − x² − 2y²', z: 0.12, z0: 20 },
    cours: { f: Fc, g: (x, y) => [y * (2 * x - 2), 2 * y - 2 * x + x * x], v: [-1, 3, -1, 2], niv: [-0.2, -0.1, 0, 0.1, 0.25, 0.5, 1], nom: 'f = y(y − 2x + x²)', z: 0.6, z0: 0 },
    selle: { f: (x, y) => x * x - y * y, g: (x, y) => [2 * x, -2 * y], v: [-2, 2, -2, 2], niv: [-3, -2, -1, -0.3, 0, 0.3, 1, 2, 3], nom: 'f = x² − y² (col)', z: 0.35, z0: 0 },
    singe: { f: (x, y) => x * x * x - 3 * x * y * y, g: (x, y) => [3 * x * x - 3 * y * y, -6 * x * y], v: [-1.6, 1.6, -1.6, 1.6], niv: [-2, -1, -0.4, 0, 0.4, 1, 2], nom: 'f = x³ − 3xy² (selle de singe)', z: 0.3, z0: 0 },
    sinsin: { f: (x, y) => Math.sin(x) * Math.sin(y), g: (x, y) => [Math.cos(x) * Math.sin(y), Math.sin(x) * Math.cos(y)], v: [-3.2, 3.2, -3.2, 3.2], niv: [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9], nom: 'f = sin x sin y', z: 0.8, z0: 0 },
    bosse: { f: (x, y) => (x * x + y * y) * Math.exp(-(x * x + y * y)), g: (x, y) => { const r2 = x * x + y * y, k = 2 * (1 - r2) * Math.exp(-r2); return [k * x, k * y]; }, v: [-2.4, 2.4, -2.4, 2.4], niv: [0.05, 0.15, 0.25, 0.32, 0.36], nom: 'f = (x² + y²) exp(−x² − y²)', z: 2.5, z0: 0 }
  };
  const hess = (F, x, y) => { const h = 1e-4, gx = (a, b) => F.g(a, b)[0], gy = (a, b) => F.g(a, b)[1]; return [(gx(x + h, y) - gx(x - h, y)) / (2 * h), (gx(x, y + h) - gx(x, y - h)) / (2 * h), (gy(x, y + h) - gy(x, y - h)) / (2 * h)]; };
  function critiques(F){
    const [xa, xb, ya, yb] = F.v, out = [];
    for(let i = 0; i <= 14; i++) for(let j = 0; j <= 14; j++){
      let x = xa + (xb - xa) * i / 14, y = ya + (yb - ya) * j / 14;
      for(let k = 0; k < 40; k++){ const g = F.g(x, y), [r, s, t] = hess(F, x, y), d = r * t - s * s; if(Math.abs(d) < 1e-12) break; const dx = (t * g[0] - s * g[1]) / d, dy = (r * g[1] - s * g[0]) / d; x -= dx; y -= dy; if(Math.hypot(dx, dy) < 1e-12) break; }
      const g = F.g(x, y);
      if(Math.hypot(g[0], g[1]) < 1e-8 && x >= xa && x <= xb && y >= ya && y <= yb && !out.some(p => Math.hypot(p[0] - x, p[1] - y) < 1e-4)) out.push([x, y]);
    }
    return out.map(([x, y]) => { const [r, s, t] = hess(F, x, y), d = r * t - s * s; return { x, y, r, s, t, d, nat: d > 1e-6 ? (r > 0 ? 'minimum' : 'maximum') : d < -1e-6 ? 'col' : 'douteux' }; });
  }
  const COURBES = {
    cercle: { p: (t, a) => [a * Math.cos(t), a * Math.sin(t)], d: (t, a) => [-a * Math.sin(t), a * Math.cos(t)], nom: 'cercle de rayon a' },
    droite: { p: (t, a) => [t / 2 - 1.5, a * (t / 2 - 1.5) + 0.3], d: (t, a) => [0.5, a / 2], nom: 'droite de pente a' },
    ellipse: { p: (t, a) => [1.6 * Math.cos(t), a * Math.sin(t)], d: (t, a) => [-1.6 * Math.sin(t), a * Math.cos(t)], nom: 'ellipse de demi-axes 1,6 et a' }
  };
  const vue = I.vue3D({ az: 35, el: 28, f: 120, D: 10 });
  let attache = false;
  function carte(T, R, F, niveaux, c){                   // isolignes sur la toile
    const o = R.o, n = 120, g = [];
    for(let j = 0; j <= n; j++){ const y = o.ymax - (o.ymax - o.ymin) * j / n, row = []; for(let i = 0; i <= n; i++) row.push(F(o.xmin + (o.xmax - o.xmin) * i / n, y)); g.push(row); }
    T.ctx.strokeStyle = c; T.ctx.lineWidth = 1.3;
    I.isolignes(T.ctx, g, niveaux, i => R.X(o.xmin + (o.xmax - o.xmin) * i / n), j => R.Y(o.ymax - (o.ymax - o.ymin) * j / n));
  }
  const grad = (a, b) => { const p = I.pasRond((b - a) / 5), t = []; for(let v = Math.ceil(a / p) * p; v <= b + 1e-9; v += p) t.push(+v.toFixed(10)); return t; };

  const dessiner = M.simulateur('fpv', {
    mode: 'niveaux',
    modes: { niveaux: ['fn', 'mx', 'my', 'phi'], hessienne: ['fn'], chaine: ['fn', 'crb', 'a', 'tc'] },
    fmt: { mx: v => nb(v, 2), my: v => nb(v, 2), phi: v => nb(v, 0) + '°', a: v => nb(v, 2), tc: v => nb(v, 2) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T, compact = W < 600, F = FONCS[P.fn], [xa, xb, ya, yb] = F.v;
      if(!attache && S.$('canvas')){ attache = true; vue.attacher(S.$('canvas'), () => { if(window.drawFpv) window.drawFpv(); }, { horizontalSeul: true }); }
      const carre = (g) => {                             // fenêtre orthonormée dans le cadre g
        const k = Math.min(g.l / (xb - xa), g.h / (yb - ya)), mx = (xa + xb) / 2, my = (ya + yb) / 2;
        return { xmin: mx - g.l / 2 / k, xmax: mx + g.l / 2 / k, ymin: my - g.h / 2 / k, ymax: my + g.h / 2 / k };
      };

      if(mode === 'niveaux'){
        const g = compact ? { x: 36, y: 40, l: W - 56, h: H - 70 } : { x: 46, y: 40, l: W - 70, h: H - 70 };
        const o = carre(g), R = M.repereToile(T, g, Object.assign(o, { gx: grad(o.xmin, o.xmax), gy: grad(o.ymin, o.ymax), fx: fm, fy: fm, nomX: 'x', nomY: 'y', titre: F.nom + ' : lignes de niveau et champ de gradient' }));
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        carte(T, R, F.f, F.niv, C.accent2);
        // champ de gradient (flèches courtes, longueur relative)
        let gm = 0; const pts = [];
        for(let i = 1; i < 12; i++) for(let j = 1; j < 9; j++){ const x = o.xmin + (o.xmax - o.xmin) * i / 12, y = o.ymin + (o.ymax - o.ymin) * j / 9, v = F.g(x, y); gm = Math.max(gm, Math.hypot(v[0], v[1])); pts.push([x, y, v]); }
        const L = Math.min(g.l / 12, g.h / 9) * 0.8;
        ctx.globalAlpha = 0.55; pts.forEach(([x, y, v]) => { const n = Math.hypot(v[0], v[1]); if(n / gm > 0.03) M.pointe(ctx, R.X(x), R.Y(y), R.X(x) + L * v[0] / gm, R.Y(y) - L * v[1] / gm, C.green, 1.2); }); ctx.globalAlpha = 1;
        const mx = M.clamp(P.mx, xa, xb), my = M.clamp(P.my, ya, yb), gv = F.g(mx, my), ng = Math.hypot(gv[0], gv[1]), ph = P.phi * PI / 180, u = [Math.cos(ph), Math.sin(ph)], du = gv[0] * u[0] + gv[1] * u[1];
        const sc = R.X(1) - R.X(0);
        if(ng > 1e-9){ const tg = [-gv[1] / ng, gv[0] / ng]; M.trait(ctx, [[R.X(mx - tg[0]), R.Y(my - tg[1])], [R.X(mx + tg[0]), R.Y(my + tg[1])]], C.ink, 1.2, [5, 4]); M.pointe(ctx, R.X(mx), R.Y(my), R.X(mx) + 60 * gv[0] / ng, R.Y(my) - 60 * gv[1] / ng, C.green, 2.6); }
        M.pointe(ctx, R.X(mx), R.Y(my), R.X(mx) + 55 * u[0], R.Y(my) - 55 * u[1], C.accent, 2.4);
        M.disque(ctx, R.X(mx), R.Y(my), 5.5, T.chap);
        ctx.restore();
        S.badge(Math.abs(du) < 0.02 * (ng || 1) ? 'u tangent à la ligne de niveau : dérivée directionnelle nulle' : du > 0 ? 'f croît dans la direction u (angle aigu avec le gradient)' : 'f décroît dans la direction u (angle obtus avec le gradient)');
        S.info([['f(M)', nb(F.f(mx, my), 4)], ['∇f(M) (vert)', '(' + nb(gv[0], 3) + ' ; ' + nb(gv[1], 3) + ')'], ['Direction u (rouge)', '(' + nb(u[0], 3) + ' ; ' + nb(u[1], 3) + ')'], ['Dérivée selon u : ⟨∇f, u⟩', nb(du, 4)], ['Pente maximale ‖∇f(M)‖', nb(ng, 4)]]);
        return { du };
      }

      if(mode === 'hessienne'){
        const cr = critiques(F);
        vue.cx = compact ? W / 2 : W * 0.42; vue.cy = H * 0.56; vue.f = Math.min(W * (compact ? 0.32 : 0.24), H * 0.34);
        const sx = 2 / (xb - xa), sy = 2 / (yb - ya), zc = v => Math.max(-1.4, Math.min(1.4, F.z * (v - F.z0)));
        const Wp = (x, y, z) => [(x - (xa + xb) / 2) * sx, z, -(y - (ya + yb) / 2) * sy];
        const prims = [], n = 22;
        for(let i = 0; i <= n; i++){
          const a = xa + (xb - xa) * i / n, b = ya + (yb - ya) * i / n, l1 = [], l2 = [];
          for(let j = 0; j <= 40; j++){ const y = ya + (yb - ya) * j / 40, x = xa + (xb - xa) * j / 40; l1.push(Wp(a, y, zc(F.f(a, y)))); l2.push(Wp(x, b, zc(F.f(x, b)))); }
          prims.push({ k: 'ligne', pts: l1, c: 'chap', l: 1 }, { k: 'ligne', pts: l2, c: 'chap', l: 1 });
        }
        const coul = { minimum: 'green', maximum: 'accent', col: 'amber', douteux: 'ink' };
        cr.forEach(p => { prims.push({ k: 'pt', p: Wp(p.x, p.y, zc(F.f(p.x, p.y))), r: 6, c: coul[p.nat], opac: true }); });
        prims.push({ k: 'seg', a: Wp(xa, ya, -1.4), b: Wp(xb, ya, -1.4), c: 'axis' }, { k: 'seg', a: Wp(xa, ya, -1.4), b: Wp(xa, yb, -1.4), c: 'axis' });
        prims.push({ k: 'txt', p: Wp(xb, ya, -1.4), t: 'x', it: true, dx: 6 }, { k: 'txt', p: Wp(xa, yb, -1.4), t: 'y', it: true, dx: -12 });
        I.scene3D(vue, prims, T);
        M.txt(ctx, F.nom + ' : surface et points critiques', 16, 22, C.ink, 'left', 13, true);
        M.txt(ctx, 'vert : minimum, rouge : maximum, orange : col ; glisser pour tourner', 16, 42, C.muted, 'left', 13);
        const lst = cr.slice(0, 5).map(p => '(' + nb(p.x, 2) + ' ; ' + nb(p.y, 2) + ') ' + p.nat + ', rt − s² = ' + nb(p.d, 2));
        S.badge(cr.length + ' point(s) critique(s) dans la fenêtre : rt − s² > 0 extremum (r > 0 : min), < 0 col, = 0 douteux');
        S.info([1, 2, 3, 4, 5].map(i => lst[i - 1] ? ['Point critique ' + i, lst[i - 1]] : ['', '']));
        return { n: cr.length };
      }

      if(mode === 'chaine'){
        const Cb = COURBES[P.crb], a = P.a, tc = P.tc;
        const g = compact ? { x: 36, y: 40, l: W - 56, h: H * 0.5 } : { x: 46, y: 40, l: W * 0.55 - 60, h: H - 70 };
        const o = carre(g), R = M.repereToile(T, g, Object.assign(o, { gx: grad(o.xmin, o.xmax), gy: grad(o.ymin, o.ymax), fx: fm, fy: fm, nomX: 'x', nomY: 'y', titre: F.nom + ', courbe γ : ' + Cb.nom }));
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        carte(T, R, F.f, F.niv, C.accent2);
        const T0 = Cb === COURBES.droite ? 0 : 0, T1 = Cb === COURBES.droite ? 6 : TAU;
        const q = []; for(let i = 0; i <= 300; i++) q.push(Cb.p(T0 + (T1 - T0) * i / 300, a));
        M.trait(ctx, q.map(p => [R.X(p[0]), R.Y(p[1])]), T.chap, 2.4);
        const t = T0 + (T1 - T0) * tc, p = Cb.p(t, a), d = Cb.d(t, a), gv = F.g(p[0], p[1]);
        M.pointe(ctx, R.X(p[0]), R.Y(p[1]), R.X(p[0]) + 40 * d[0] / Math.hypot(...d), R.Y(p[1]) - 40 * d[1] / Math.hypot(...d), C.ink, 2);
        if(Math.hypot(...gv) > 1e-9) M.pointe(ctx, R.X(p[0]), R.Y(p[1]), R.X(p[0]) + 50 * gv[0] / Math.hypot(...gv), R.Y(p[1]) - 50 * gv[1] / Math.hypot(...gv), C.green, 2.2);
        M.disque(ctx, R.X(p[0]), R.Y(p[1]), 5.5, T.chap);
        ctx.restore();
        // g(t) = f(γ(t)) et g'(t) = ⟨∇f(γ(t)), γ'(t)⟩
        const g2 = compact ? { x: 50, y: g.y + g.h + 54, l: W - 70, h: H - (g.y + g.h + 54) - 28 } : { x: W * 0.55 + 30, y: 40, l: W * 0.45 - 54, h: H - 70 };
        const gs = [], ds = []; for(let i = 0; i <= 300; i++){ const u = T0 + (T1 - T0) * i / 300, pp = Cb.p(u, a), dd = Cb.d(u, a), gg = F.g(pp[0], pp[1]); gs.push(F.f(pp[0], pp[1])); ds.push(gg[0] * dd[0] + gg[1] * dd[1]); }
        const lo = Math.min(...gs, ...ds), hi = Math.max(...gs, ...ds), pad = (hi - lo) * 0.1 || 1;
        const R2 = M.repereToile(T, g2, { xmin: T0, xmax: T1, ymin: lo - pad, ymax: hi + pad, gx: grad(T0, T1), gy: grad(lo - pad, hi + pad), fx: fm, fy: fm, nomX: 't', titre: 'g(t) = f(γ(t)) (couleur) et g\'(t) = ⟨∇f, γ\'⟩ (rouge)' });
        M.trait(ctx, gs.map((v, i) => [R2.X(T0 + (T1 - T0) * i / 300), R2.Y(v)]), T.chap, 2.4);
        M.trait(ctx, ds.map((v, i) => [R2.X(T0 + (T1 - T0) * i / 300), R2.Y(v)]), C.accent, 2);
        M.trait(ctx, [[R2.X(t), g2.y], [R2.X(t), g2.y + g2.h]], C.muted, 1, [3, 3]);
        const gp = gv[0] * d[0] + gv[1] * d[1], h = 1e-5, num = (F.f(...Cb.p(t + h, a)) - F.f(...Cb.p(t - h, a))) / (2 * h);
        S.badge(Math.abs(gp) < 0.02 * (Math.hypot(...gv) * Math.hypot(...d) || 1) ? 'g\'(t) = 0 : γ\' est tangent à la ligne de niveau (∇f ⊥ γ\')' : 'Règle de la chaîne : g\'(t) = ∂f/∂x · x\'(t) + ∂f/∂y · y\'(t)');
        S.info([['γ(t)', '(' + nb(p[0], 3) + ' ; ' + nb(p[1], 3) + ')'], ['g(t) = f(γ(t))', nb(F.f(p[0], p[1]), 4)], ['g\'(t) par la règle de la chaîne', nb(gp, 5)], ['g\'(t) par taux d\'accroissement', nb(num, 5)], ['∇f(γ(t)) (vert)', '(' + nb(gv[0], 3) + ' ; ' + nb(gv[1], 3) + ')']]);
        return { gp };
      }
    }
  });
  if(dessiner) window.drawFpv = dessiner;
})();
