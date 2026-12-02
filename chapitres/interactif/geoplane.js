/* ===== Géométrie métrique des courbes planes, 2ᵉ année (geoplane, préfixe gpl) =====
   dépend : trace-maths
   Schémas interactifs du cours (§1 : longueur d'un arc approchée par des lignes polygonales ; §3-§4 : repère
   de Frenet et courbure signée de t ↦ (t, sin t) ; §5 : cercle osculateur de la parabole ; §6 : développée de
   l'ellipse ; §7 : enveloppe de l'échelle qui glisse (astroïde) et des segments A(s, 0)B(0, 1 − s)
   (parabole) ; §8 : normales à la parabole et leur enveloppe) et simulateur « Courbure et développée »
   (drawGpl) : repère de Frenet, cercle osculateur et courbure le long de la courbe, développée tracée par
   les centres de courbure, enveloppes de familles de droites. Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, TAU = M.TAU, PI = Math.PI;
  const fm = v => nb(v, v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2);
  const vec = (f, x1, y1, x2, y2, c, w) => { if(Math.hypot(x2 - x1, y2 - y1) > 2) M.fleche(f, x1, y1, x2, y2, c, w || 2); };
  // éléments de Frenet d'une courbe paramétrée p(t) (dérivées par différences centrées)
  function frenet(p, t){
    const h = 1e-4, a = p(t), b = p(t + h), c = p(t - h);
    const d1 = [(b[0] - c[0]) / (2 * h), (b[1] - c[1]) / (2 * h)], d2 = [(b[0] - 2 * a[0] + c[0]) / (h * h), (b[1] - 2 * a[1] + c[1]) / (h * h)];
    const v = Math.hypot(d1[0], d1[1]), T = [d1[0] / v, d1[1] / v], N = [-T[1], T[0]], g = (d1[0] * d2[1] - d1[1] * d2[0]) / (v * v * v);
    return { m: a, v, T, N, g, C: Math.abs(g) > 1e-9 ? [a[0] + N[0] / g, a[1] + N[1] / g] : null };
  }
  const longueur = (p, t0, t1, n) => { let L = 0, q = p(t0); for(let i = 1; i <= n; i++){ const r = p(t0 + (t1 - t0) * i / n); L += Math.hypot(r[0] - q[0], r[1] - q[1]); q = r; } return L; };

  /* ---------- §1 : longueur d'un arc ---------- */
  const card = t => [(1 - Math.cos(t)) * Math.cos(t), (1 - Math.cos(t)) * Math.sin(t)];
  I.figure('gpl-longueur', {
    titre: 'Longueur de la demi-cardioïde (égale à 4) approchée par des lignes polygonales inscrites',
    vue: [560, 300], vueEtroite: [360, 440],
    reglages: [{ id: 'n', lib: 'Nombre de segments n', min: 1, max: 40, pas: 1, val: 4, fmt: v => nb(v, 0) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, n = P.n;
      const g = Nn ? { x: 30, y: 20, l: 300, h: 270 } : { x: 30, y: 20, l: 300, h: 260 };
      const R = M.repere(f, g, { xmin: -2.3, xmax: 0.6, ymin: -0.3, ymax: -0.3 + 2.9 * g.h / g.l, gx: [-2, -1], gy: [1], nomX: 'x', nomY: 'y' });
      const q = []; for(let i = 0; i <= 200; i++) q.push(card(PI * i / 200));
      M.ligne(f, R, q, 'sk-chap', 2.6);
      const pts = []; for(let k = 0; k <= n; k++) pts.push(card(PI * k / n));
      M.ligne(f, R, pts, 'sk-accent2', 1.8);
      pts.forEach(p => M.point(f, R, p[0], p[1], 'fl-accent2', 3.2));
      const L = longueur(card, 0, PI, n);
      const tx = Nn ? 14 : 352, ty = Nn ? 316 : 60, dy = 21;
      texte(f.svg, tx, ty, 'arc t ↦ ((1 − cos t) cos t,', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, '(1 − cos t) sin t), t ∈ [0, π]', { class: 'lab-b' });
      texte(f.svg, tx, ty + 2 * dy, 'ligne polygonale (bleu) : ' + nb(L, 4), { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 3 * dy, 'longueur de l\'arc : 4', { class: 'lab-chap' });
      texte(f.svg, tx, ty + 4 * dy, 'écart ' + nb(4 - L, 4) + ' : toujours < 4', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §3-§4 : repère de Frenet, courbure ---------- */
  const sinus = t => [t, Math.sin(t)];
  I.figure('gpl-frenet', {
    titre: 'Repère de Frenet et courbure signée de t ↦ (t, sin t) ; cercle de courbure en tirets',
    vue: [560, 280], vueEtroite: [360, 440],
    reglages: [{ id: 't', lib: 'Paramètre t', min: -1, max: 7.3, pas: 0.02, val: 1.57, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, t = P.t;
      const g = Nn ? { x: 20, y: 20, l: 330, h: 250 } : { x: 20, y: 20, l: 340, h: 240 };
      const ky = g.h / g.l * 9.4;
      const R = M.repere(f, g, { xmin: -1.4, xmax: 8, ymin: -ky / 2, ymax: ky / 2, gx: [PI / 2, PI, 3 * PI / 2, 2 * PI], gy: [-1, 1], fx: v => ({ 1: 'π/2', 2: 'π', 3: '3π/2', 4: '2π' })[Math.round(v / (PI / 2))], nomX: 'x', nomY: 'y' });
      M.trace(f, R, Math.sin, -1.4, 8, { cls: 'sk-chap', w: 2.4 });
      const F = frenet(sinus, t), sc = R.X(1) - R.X(0);
      if(F.C && Math.abs(1 / F.g) < 20) el('circle', M.coupe(R, { cx: R.X(F.C[0]), cy: R.Y(F.C[1]), r: sc / Math.abs(F.g), class: 'sk-dash' }));
      if(F.C && Math.abs(1 / F.g) < 6) M.point(f, R, F.C[0], F.C[1], 'fl-ink', 3.5);
      vec(f, R.X(F.m[0]), R.Y(F.m[1]), R.X(F.m[0] + F.T[0]), R.Y(F.m[1] + F.T[1]), 'accent2', 2.2);
      vec(f, R.X(F.m[0]), R.Y(F.m[1]), R.X(F.m[0] + F.N[0]), R.Y(F.m[1] + F.N[1]), 'green', 2.2);
      M.point(f, R, F.m[0], F.m[1], 'fl-chap', 5);
      const tx = Nn ? 14 : 380, ty = Nn ? 300 : 56, dy = 21;
      texte(f.svg, tx, ty, 'T (bleu), N = T tourné de +π/2 (vert)', { class: 'lab-muted' });
      texte(f.svg, tx, ty + dy, 'courbure γ = ' + nb(F.g, 3), { class: 'lab-b' });
      texte(f.svg, tx, ty + 2 * dy, Math.abs(F.g) < 0.02 ? 'inflexion : γ = 0' : F.g > 0 ? 'γ > 0 : tourne à gauche' : 'γ < 0 : tourne à droite', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, Math.abs(F.g) > 0.02 ? 'rayon R = 1/|γ| = ' + nb(1 / Math.abs(F.g), 2) : 'rayon infini', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'centre C = M + (1/γ) N', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §5 : cercle osculateur ---------- */
  I.figure('gpl-osculateur', {
    titre: 'Cercles tangents en O à la parabole y = x²/2 : celui de rayon 1 est le cercle osculateur',
    vue: [560, 300], vueEtroite: [360, 440],
    reglages: [{ id: 'r', lib: 'Rayon du cercle tangent en O', min: 0.3, max: 2.5, pas: 0.01, val: 0.6, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, r = P.r;
      const g = Nn ? { x: 20, y: 20, l: 330, h: 280 } : { x: 20, y: 20, l: 330, h: 260 };
      const kx = 3.6 * g.l / g.h;
      const R = M.repere(f, g, { xmin: -kx / 2, xmax: kx / 2, ymin: -0.4, ymax: 3.2, gx: [-2, -1, 1, 2], gy: [1, 2, 3], nomX: 'x', nomY: 'y' });
      const sc = R.X(1) - R.X(0);
      el('circle', M.coupe(R, { cx: R.X(0), cy: R.Y(1), r: sc, class: 'sk-green', 'stroke-width': 1.2, 'stroke-dasharray': '5 4' }));
      el('circle', { cx: R.X(0), cy: R.Y(r), r: r * sc, class: Math.abs(r - 1) < 0.02 ? 'sk-green' : 'sk-accent', 'stroke-width': 2 });
      M.trace(f, R, x => x * x / 2, -kx / 2, kx / 2, { cls: 'sk-ink', w: 2.4 });
      M.point(f, R, 0, r, 'fl-accent', 3.5);
      // écart vertical près de O : x²/2 − (r − √(r² − x²)) ~ x²(1/2 − 1/(2r))
      const e = x => x * x / 2 - (r - Math.sqrt(Math.max(0, r * r - x * x)));
      const tx = Nn ? 14 : 372, ty = Nn ? 320 : 56, dy = 21;
      texte(f.svg, tx, ty, 'parabole y = x²/2 (noir)', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'cercle de rayon ' + nb(r, 2) + ' (rouge)', { class: 'lab-accent' });
      texte(f.svg, tx, ty + 2 * dy, 'écart en x = 0,3 : ' + sci(Math.abs(e(Math.min(0.3, r * 0.99))), 1), { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, 'rayon de courbure en O : 1', { class: 'lab-green' });
      texte(f.svg, tx, ty + 4 * dy, Math.abs(r - 1) < 0.02 ? 'cercle osculateur : écart en x⁴' : r < 1 ? 'r < 1 : le cercle tourne plus vite' : 'r > 1 : il tourne moins vite', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §6 : développée de l'ellipse ---------- */
  I.figure('gpl-developpee', {
    titre: 'Développée de l\'ellipse : lieu des centres de courbure, avec quatre pointes',
    vue: [560, 300], vueEtroite: [360, 460],
    reglages: [
      { id: 't', lib: 'Point M (paramètre t)', min: 0, max: 6.28, pas: 0.01, val: 0.52, fmt: v => nb(v, 2) },
      { id: 'b', lib: 'Demi-petit axe b (a = 3)', min: 1, max: 2.8, pas: 0.05, val: 2, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, a = 3, b = P.b, t = P.t;
      const g = Nn ? { x: 20, y: 20, l: 330, h: 290 } : { x: 20, y: 20, l: 340, h: 260 };
      const ky = 9 * g.h / g.l;
      const R = M.repere(f, g, { xmin: -4.5, xmax: 4.5, ymin: -ky / 2, ymax: ky / 2, gx: [-3, -2, -1, 1, 2, 3], gy: [-2, -1, 1, 2], nomX: 'x', nomY: 'y', quad: false });
      const c2 = a * a - b * b, ell = u => [a * Math.cos(u), b * Math.sin(u)], dev = u => [c2 / a * Math.cos(u) ** 3, -c2 / b * Math.sin(u) ** 3];
      for(let k = 0; k < 16; k++){ const u = TAU * k / 16, p = ell(u), q = dev(u); el('line', M.coupe(R, { x1: R.X(p[0]), y1: R.Y(p[1]), x2: R.X(q[0]), y2: R.Y(q[1]), class: 'sk-muted' })); }
      const qe = [], qd = []; for(let i = 0; i <= 240; i++){ const u = TAU * i / 240; qe.push(ell(u)); qd.push(dev(u)); }
      M.ligne(f, R, qe, 'sk-ink', 2.2); M.ligne(f, R, qd, 'sk-accent', 2.2);
      const F = frenet(ell, t), sc = R.X(1) - R.X(0), rr = 1 / Math.abs(F.g);
      el('circle', M.coupe(R, { cx: R.X(F.C[0]), cy: R.Y(F.C[1]), r: rr * sc, class: 'sk-accent2', 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }));
      el('line', M.coupe(R, { x1: R.X(F.m[0]), y1: R.Y(F.m[1]), x2: R.X(F.C[0]), y2: R.Y(F.C[1]), class: 'sk-accent2', 'stroke-width': 1.8 }));
      M.point(f, R, F.m[0], F.m[1], 'fl-chap', 5); M.point(f, R, F.C[0], F.C[1], 'fl-accent2', 4.5);
      const tx = Nn ? 14 : 384, ty = Nn ? 330 : 56, dy = 21;
      texte(f.svg, tx, ty, 'ellipse x = 3 cos t, y = b sin t', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'développée (rouge) :', { class: 'lab-accent' });
      texte(f.svg, tx, ty + 2 * dy, '(c²/a cos³t, −c²/b sin³t)', { class: 'lab-accent' });
      texte(f.svg, tx, ty + 3 * dy, 'rayon de courbure en M : ' + nb(rr, 2), { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 4 * dy, 'rayons aux sommets :', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 5 * dy, 'b²/a = ' + nb(b * b / a, 2) + ' et a²/b = ' + nb(a * a / b, 2), { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §7 : enveloppes ---------- */
  I.figure('gpl-enveloppe', {
    titre: 'Enveloppe d\'une famille de droites : chaque droite touche la courbe enveloppe en un point',
    vue: [560, 300], vueEtroite: [360, 460],
    reglages: [
      { id: 's', lib: 'Droite de la famille (paramètre)', min: 0.02, max: 0.98, pas: 0.01, val: 0.35, fmt: v => nb(v, 2) },
      { id: 'c', type: 'choix', lib: 'Famille', options: [['echelle', 'échelle qui glisse'], ['para', 'segments A(s, 0)B(0, 1 − s)']], val: 'echelle' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, ech = P.c === 'echelle', s = P.s;
      const g = Nn ? { x: 30, y: 20, l: 300, h: 300 } : { x: 30, y: 20, l: 270, h: 270 };
      const R = M.repere(f, g, { xmin: -0.08, xmax: 1.12, ymin: -0.08, ymax: 1.12, gx: [0.5, 1], gy: [0.5, 1], fx: fm, fy: fm, nomX: 'x', nomY: 'y' });
      // famille : A(α, 0), B(0, β) ; échelle α = cos θ, β = sin θ ; parabole α = s, β = 1 − s
      const AB = u => ech ? [Math.cos(u * PI / 2), Math.sin(u * PI / 2)] : [u, 1 - u];
      for(let k = 1; k < 20; k++){ const [al, be] = AB(k / 20); el('line', M.coupe(R, { x1: R.X(al), y1: R.Y(0), x2: R.X(0), y2: R.Y(be), class: 'sk-muted' })); }
      const env = ech ? (u => { const th = u * PI / 2; return [Math.cos(th) ** 3, Math.sin(th) ** 3]; }) : (u => [u * u, (1 - u) * (1 - u)]);
      const q = []; for(let i = 0; i <= 120; i++) q.push(env(i / 120));
      M.ligne(f, R, q, 'sk-accent', 2.6);
      const [al, be] = AB(s), E = env(s);
      el('line', M.coupe(R, { x1: R.X(al), y1: R.Y(0), x2: R.X(0), y2: R.Y(be), class: 'sk-accent2', 'stroke-width': 2.2 }));
      M.point(f, R, al, 0, 'fl-accent2', 4.5); M.point(f, R, 0, be, 'fl-accent2', 4.5); M.point(f, R, E[0], E[1], 'fl-chap', 5.5);
      texte(f.svg, R.X(al) + 4, R.Y(0) + 16, 'A', { class: 'lab-it lab-b' }); texte(f.svg, R.X(0) - 8, R.Y(be) + 4, 'B', { class: 'lab-it lab-b', 'text-anchor': 'end' }); texte(f.svg, R.X(E[0]) + 7, R.Y(E[1]) - 7, 'E', { class: 'lab-it lab-b lab-chap' });
      const tx = Nn ? 14 : 330, ty = Nn ? 360 : 60, dy = 21;
      texte(f.svg, tx, ty, ech ? 'échelle de longueur 1 :' : 'droites (AB), A(s, 0), B(0, 1 − s) :', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, ech ? 'enveloppe : astroïde x^⅔ + y^⅔ = 1' : 'enveloppe : √x + √y = 1 (parabole)', { class: 'lab-accent' });
      texte(f.svg, tx, ty + 2 * dy, 'point de contact E (' + nb(E[0], 3) + ' ; ' + nb(E[1], 3) + ')', { class: 'lab-chap' });
      texte(f.svg, tx, ty + 3 * dy, 'aucune droite ne trace la courbe :', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'elle apparaît comme leur bord', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §8 : normales à la parabole ---------- */
  I.figure('gpl-normales', {
    titre: 'Normales à la parabole y = x²/2 : leur enveloppe est la développée',
    vue: [560, 300], vueEtroite: [360, 460],
    reglages: [{ id: 'u', lib: 'Point M de la parabole (abscisse u)', min: -1.6, max: 1.6, pas: 0.01, val: 1, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, u = P.u;
      const g = Nn ? { x: 20, y: 20, l: 330, h: 300 } : { x: 20, y: 20, l: 330, h: 266 };
      const kx = 5 * g.l / g.h;
      const R = M.repere(f, g, { xmin: -kx / 2, xmax: kx / 2, ymin: -0.5, ymax: 4.5, gx: [-2, -1, 1, 2], gy: [1, 2, 3, 4], nomX: 'x', nomY: 'y' });
      const norm = (w, L) => [[w + L * w, w * w / 2 - L], [w - L * w, w * w / 2 + L]];   // M ± L·(−w, 1)
      for(let k = -10; k <= 10; k++){ const w = k / 5, [p, q] = norm(w, 4); el('line', M.coupe(R, { x1: R.X(p[0]), y1: R.Y(p[1]), x2: R.X(q[0]), y2: R.Y(q[1]), class: 'sk-muted' })); }
      M.trace(f, R, x => x * x / 2, -kx / 2, kx / 2, { cls: 'sk-ink', w: 2.4 });
      const d = []; for(let i = 0; i <= 200; i++){ const w = -1.7 + 3.4 * i / 200; d.push([-w * w * w, 1 + 1.5 * w * w]); }
      M.ligne(f, R, d, 'sk-accent', 2.6);
      const [p, q] = norm(u, 4);
      el('line', M.coupe(R, { x1: R.X(p[0]), y1: R.Y(p[1]), x2: R.X(q[0]), y2: R.Y(q[1]), class: 'sk-accent2', 'stroke-width': 2 }));
      const Cc = [-u * u * u, 1 + 1.5 * u * u];
      M.point(f, R, u, u * u / 2, 'fl-chap', 5); M.point(f, R, Cc[0], Cc[1], 'fl-accent2', 5);
      const tx = Nn ? 14 : 372, ty = Nn ? 350 : 56, dy = 21;
      texte(f.svg, tx, ty, 'M(' + nb(u, 2) + ' ; ' + nb(u * u / 2, 2) + ') et sa normale (bleu)', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'centre de courbure C :', { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 2 * dy, '(−u³ ; 1 + 3u²/2) = (' + nb(Cc[0], 2) + ' ; ' + nb(Cc[1], 2) + ')', { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 3 * dy, 'la normale touche la développée', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, '(rouge) en C ; pointe (0, 1)', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const CRB = {
    ellipse: { p: t => [3 * Math.cos(t), 2 * Math.sin(t)], T: [0, TAU], nom: 'ellipse (3 cos t, 2 sin t)' },
    cardio: { p: card, T: [0.05, TAU - 0.05], nom: 'cardioïde ((1 − cos t) cos t, (1 − cos t) sin t)' },
    parabole: { p: t => [t, t * t / 2], T: [-2.5, 2.5], nom: 'parabole y = x²/2' },
    cyclo: { p: t => [t - Math.sin(t), 1 - Math.cos(t)], T: [0.05, TAU - 0.05], nom: 'arche de cycloïde' },
    spirale: { p: t => [Math.exp(0.15 * t) * Math.cos(t), Math.exp(0.15 * t) * Math.sin(t)], T: [-6, 9], nom: 'spirale logarithmique' },
    sinus: { p: sinus, T: [-1, 7.3], nom: 'sinusoïde (t, sin t)' }
  };
  const FAM = {
    echelle: { L: u => { const th = u * PI / 2; return [[Math.cos(th), 0], [0, Math.sin(th)]]; }, E: u => { const th = u * PI / 2; return [Math.cos(th) ** 3, Math.sin(th) ** 3]; }, v: [-0.1, 1.15, -0.1, 1.15], nom: 'échelle de longueur 1 qui glisse : astroïde' },
    para: { L: u => [[u, 0], [0, 1 - u]], E: u => [u * u, (1 - u) * (1 - u)], v: [-0.1, 1.15, -0.1, 1.15], nom: 'segments A(s, 0)B(0, 1 − s) : arc de parabole' },
    normales: { L: u => { const t = u * TAU, F = frenet(CRB.ellipse.p, t); return [F.m, F.C]; }, E: u => frenet(CRB.ellipse.p, u * TAU).C, v: [-3.8, 3.8, -3, 3], nom: 'normales à l\'ellipse : développée' },
    tangentes: { L: u => { const t = u * TAU, F = frenet(card, t), m = F.m; return [[m[0] - F.T[0], m[1] - F.T[1]], [m[0] + F.T[0], m[1] + F.T[1]]]; }, E: u => card(u * TAU), v: [-2.4, 0.8, -1.6, 1.6], nom: 'tangentes à la cardioïde : la courbe elle-même' }
  };

  const dessiner = M.simulateur('gpl', {
    mode: 'frenet',
    modes: { frenet: ['crb', 't'], developpee: ['crb', 't', 'nn'], enveloppe: ['fam', 's', 'nn'] },
    fmt: { t: v => nb(v, 2), nn: v => nb(v, 0), s: v => nb(v, 2) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T, compact = W < 600;
      const ortho = (g, v) => { const k = Math.min(g.l / (v[1] - v[0]), g.h / (v[3] - v[2])), mx = (v[0] + v[1]) / 2, my = (v[2] + v[3]) / 2; return { xmin: mx - g.l / 2 / k, xmax: mx + g.l / 2 / k, ymin: my - g.h / 2 / k, ymax: my + g.h / 2 / k }; };
      const grad = (a, b) => { const p = I.pasRond((b - a) / 5), t = []; for(let v = Math.ceil(a / p) * p; v <= b + 1e-9; v += p) t.push(+v.toFixed(10)); return t; };
      const repere = (g, v, titre) => { const o = ortho(g, v); return M.repereToile(T, g, Object.assign(o, { gx: grad(o.xmin, o.xmax), gy: grad(o.ymin, o.ymax), fx: fm, fy: fm, nomX: 'x', nomY: 'y', titre })); };
      const bornes = pts => { let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity; pts.forEach(p => { if(!p || !isFinite(p[0]) || !isFinite(p[1])) return; a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); }); const m = Math.max(b - a, d - c) * 0.08; return [a - m, b + m, c - m, d + m]; };

      if(mode === 'frenet' || mode === 'developpee'){
        const Cb = CRB[P.crb], [t0, t1] = Cb.T, t = t0 + (t1 - t0) * P.t, F = frenet(Cb.p, t);
        S.$('t-val').textContent = nb(t, 2);
        const pts = [], cs = []; for(let i = 0; i <= 400; i++){ const u = t0 + (t1 - t0) * i / 400; pts.push(Cb.p(u)); if(mode === 'developpee'){ const G = frenet(Cb.p, u); cs.push(G.C && Math.hypot(G.C[0] - G.m[0], G.C[1] - G.m[1]) < 12 ? G.C : null); } }
        const g = compact || mode === 'developpee' ? { x: 40, y: 40, l: W - 60, h: (mode === 'frenet' ? H * 0.6 : H - 70) } : { x: 40, y: 40, l: W * 0.58 - 50, h: H - 70 };
        const v = bornes(pts.concat(mode === 'developpee' ? cs.filter(Boolean) : []));
        const R = repere(g, v, Cb.nom);
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        if(mode === 'developpee'){
          const nn = P.nn; for(let k = 0; k < nn; k++){ const u = t0 + (t1 - t0) * (k + 0.5) / nn, G = frenet(Cb.p, u); if(G.C) M.trait(ctx, [[R.X(G.m[0] - 6 * G.N[0]), R.Y(G.m[1] - 6 * G.N[1])], [R.X(G.m[0] + 12 * G.N[0]), R.Y(G.m[1] + 12 * G.N[1])]], C.muted, 0.8); }
          let seg = []; cs.forEach(c => { if(c) seg.push([R.X(c[0]), R.Y(c[1])]); else { if(seg.length > 1) M.trait(ctx, seg, C.accent, 2.4); seg = []; } }); if(seg.length > 1) M.trait(ctx, seg, C.accent, 2.4);
        }
        M.trait(ctx, pts.map(p => [R.X(p[0]), R.Y(p[1])]), T.chap, 2.6);
        const sc = R.X(1) - R.X(0);
        if(F.C){ ctx.strokeStyle = C.accent2; ctx.lineWidth = 1.4; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(R.X(F.C[0]), R.Y(F.C[1]), sc / Math.abs(F.g), 0, TAU); ctx.stroke(); ctx.setLineDash([]); M.trait(ctx, [[R.X(F.m[0]), R.Y(F.m[1])], [R.X(F.C[0]), R.Y(F.C[1])]], C.accent2, 1.2); M.disque(ctx, R.X(F.C[0]), R.Y(F.C[1]), 4.5, C.accent2); }
        M.pointe(ctx, R.X(F.m[0]), R.Y(F.m[1]), R.X(F.m[0]) + 46 * F.T[0], R.Y(F.m[1]) - 46 * F.T[1], C.accent2, 2.4);
        M.pointe(ctx, R.X(F.m[0]), R.Y(F.m[1]), R.X(F.m[0]) + 46 * F.N[0], R.Y(F.m[1]) - 46 * F.N[1], C.green, 2.4);
        M.disque(ctx, R.X(F.m[0]), R.Y(F.m[1]), 5.5, T.chap);
        ctx.restore();
        if(mode === 'frenet'){
          const g2 = compact ? { x: 50, y: g.y + g.h + 50, l: W - 70, h: H - (g.y + g.h + 50) - 26 } : { x: W * 0.58 + 30, y: 40, l: W * 0.42 - 54, h: H - 70 };
          const gs = []; for(let i = 0; i <= 300; i++){ const u = t0 + (t1 - t0) * i / 300; gs.push(frenet(Cb.p, u).g); }
          const lo = Math.max(-4, Math.min(0, ...gs)) - 0.2, hi = Math.min(4, Math.max(0, ...gs)) + 0.2;
          const R2 = M.repereToile(T, g2, { xmin: t0, xmax: t1, ymin: lo, ymax: hi, gx: grad(t0, t1), gy: grad(lo, hi), fx: fm, fy: fm, nomX: 't', titre: 'courbure γ(t)' });
          ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y - 2, g2.l, g2.h + 4); ctx.clip();
          M.trait(ctx, gs.map((y, i) => [R2.X(t0 + (t1 - t0) * i / 300), R2.Y(M.clamp(y, lo - 1, hi + 1))]), C.accent, 2.2);
          M.disque(ctx, R2.X(t), R2.Y(M.clamp(F.g, lo, hi)), 5, C.accent);
          ctx.restore();
        }
        const s = longueur(Cb.p, t0, t, 400);
        S.badge(Math.abs(F.g) < 1e-3 ? 'Courbure nulle : point d\'inflexion (ou portion rectiligne)' : F.g > 0 ? 'γ > 0 : la courbe tourne vers N, à gauche du sens de parcours' : 'γ < 0 : la courbe tourne à droite ; le centre de courbure est du côté opposé à N');
        S.info([['Point M(t)', '(' + nb(F.m[0], 3) + ' ; ' + nb(F.m[1], 3) + ')'], ['Vitesse ‖M\'(t)‖ = ds/dt', nb(F.v, 4)], ['Abscisse curviligne depuis l\'origine des t', nb(s, 4)], ['Courbure γ', nb(F.g, 4)], ['Rayon et centre de courbure', F.C ? nb(1 / Math.abs(F.g), 3) + ' ; (' + nb(F.C[0], 2) + ' ; ' + nb(F.C[1], 2) + ')' : 'rayon infini']]);
        return { g: F.g };
      }

      if(mode === 'enveloppe'){
        const Fm = FAM[P.fam], nn = P.nn, s = P.s;
        const g = { x: 40, y: 40, l: W - 60, h: H - 70 };
        const R = repere(g, Fm.v, Fm.nom);
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        const ligne = (L, c, lw) => { const [p, q] = L, d = [q[0] - p[0], q[1] - p[1]], k = 40; M.trait(ctx, [[R.X(p[0] - k * d[0]), R.Y(p[1] - k * d[1])], [R.X(p[0] + k * d[0]), R.Y(p[1] + k * d[1])]], c, lw); };
        for(let k = 0; k < nn; k++) ligne(Fm.L((k + 0.5) / nn), C.muted, 0.9);
        const q = []; for(let i = 0; i <= 200; i++){ const e = Fm.E(i / 200); if(e) q.push([R.X(e[0]), R.Y(e[1])]); }
        M.trait(ctx, q, C.accent, 2.8);
        const L = Fm.L(s), E = Fm.E(s);
        ligne(L, C.accent2, 2.2); M.disque(ctx, R.X(L[0][0]), R.Y(L[0][1]), 4, C.accent2); M.disque(ctx, R.X(L[1][0]), R.Y(L[1][1]), 4, C.accent2);
        if(E) M.disque(ctx, R.X(E[0]), R.Y(E[1]), 6, T.chap);
        ctx.restore();
        S.badge('Enveloppe : courbe tangente à chaque droite de la famille, au point où D(s) et D\'(s) se coupent');
        S.info([['Famille', Fm.nom], ['Nombre de droites tracées', nb(nn, 0)], ['Paramètre de la droite', nb(s, 2)], ['Point de contact', E ? '(' + nb(E[0], 3) + ' ; ' + nb(E[1], 3) + ')' : '—'], ['Méthode', 'résoudre D(s) : a(s)x + b(s)y = c(s) et sa dérivée en s']]);
        return {};
      }
    }
  });
  if(dessiner) window.drawGpl = dessiner;
})();
