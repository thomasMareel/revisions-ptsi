/* ===== Courbes du plan et coniques, 2ᵉ année (coniques, préfixe con) =====
   dépend : trace-maths
   Schémas interactifs du cours (§3 : lignes de niveau et gradients de (x² + y²)² − 2(x² − y²), lemniscate ;
   §4 : foyer, directrice, excentricité ; §5 : parabole, tangente médiatrice de [FH] ; §6 : ellipse,
   MF + MF' = 2a et directrices ; §7 : hyperbole, |MF − MF'| = 2a et asymptotes) et simulateur « Coniques »
   (drawConiques, remplace l'ancien simulateur d'index.html) : équation polaire r = p/(1 − e cos θ) et
   MF = e·MH ; définition bifocale de l'ellipse et de l'hyperbole ; tangentes et propriétés de réflexion
   (§9). Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, TAU = M.TAU, PI = Math.PI;
  const fm = v => nb(v, v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2);
  const vec = (f, x1, y1, x2, y2, c, w) => { if(Math.hypot(x2 - x1, y2 - y1) > 2) M.fleche(f, x1, y1, x2, y2, c, w || 2); };
  const ortho = (g, v) => { const k = Math.min(g.l / (v[1] - v[0]), g.h / (v[3] - v[2])), mx = (v[0] + v[1]) / 2, my = (v[2] + v[3]) / 2; return { xmin: mx - g.l / 2 / k, xmax: mx + g.l / 2 / k, ymin: my - g.h / 2 / k, ymax: my + g.h / 2 / k }; };
  const seg = (f, R, a, b, cls, w, tiret) => { const at = { x1: R.X(a[0]), y1: R.Y(a[1]), x2: R.X(b[0]), y2: R.Y(b[1]), class: cls, 'stroke-width': w || 1.6 }; if(tiret) at['stroke-dasharray'] = tiret; f.el('line', M.coupe(R, at)); };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function niveauxSVG(f, R, fn, niveaux, cls, n, w){
    n = n || 120; const o = R.o, g = [];
    for(let j = 0; j <= n; j++){ const y = o.ymax - (o.ymax - o.ymin) * j / n, row = []; for(let i = 0; i <= n; i++) row.push(fn(o.xmin + (o.xmax - o.xmin) * i / n, y)); g.push(row); }
    const c = I.cheminSVG();
    I.isolignes(c, g, niveaux, i => R.X(o.xmin + (o.xmax - o.xmin) * i / n), j => R.Y(o.ymax - (o.ymax - o.ymin) * j / n));
    if(c.d) f.el('path', { d: c.d, class: cls, fill: 'none', 'stroke-width': w || 1.4 });
  }
  // conique de foyer O et de directrice x = −h : r = p/(1 − e cos θ), p = e h (les deux branches si e > 1)
  const polaire = (e, h) => { const p = e * h, out = []; let cur = []; for(let i = 0; i <= 720; i++){ const th = TAU * i / 720, d = 1 - e * Math.cos(th); if(Math.abs(d) < 0.02){ if(cur.length > 1) out.push(cur); cur = []; continue; } const r = p / d; if(Math.abs(r) > 40){ if(cur.length > 1) out.push(cur); cur = []; continue; } cur.push([r * Math.cos(th), r * Math.sin(th)]); } if(cur.length > 1) out.push(cur); return out; };

  /* ---------- §3 : lignes de niveau et gradient ---------- */
  const Fl = (x, y) => (x * x + y * y) ** 2 - 2 * (x * x - y * y), Gl = (x, y) => { const r = x * x + y * y; return [4 * x * r - 4 * x, 4 * y * r + 4 * y]; };
  I.figure('con-niveaux', {
    titre: 'Lignes de niveau de (x² + y²)² − 2(x² − y²) ; le niveau 0 est la lemniscate',
    vue: [560, 280], vueEtroite: [360, 400],
    reglages: [{ id: 'c', lib: 'Niveau c', min: -0.95, max: 1.5, pas: 0.01, val: 0.5, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, c = P.c;
      const g = Nn ? { x: 20, y: 20, l: 330, h: 220 } : { x: 20, y: 20, l: 340, h: 240 };
      const R = M.repere(f, g, Object.assign(ortho(g, [-1.8, 1.8, -1.05, 1.05]), { gx: [-1, 1], gy: [-1, 1], nomX: 'x', nomY: 'y' }));
      niveauxSVG(f, R, Fl, [-0.75, -0.4, 0.5, 1.5].filter(v => Math.abs(v - c) > 0.03), 'sk-muted', 140, 1.1);
      niveauxSVG(f, R, Fl, [0], 'sk-ink', 160, 1.8);
      niveauxSVG(f, R, Fl, [c], 'sk-chap', 180, 2.6);
      // gradients le long de la ligne de niveau c (points obtenus par rayons)
      for(let k = 0; k < 16; k++){
        const th = TAU * (k + 0.5) / 16, u = [Math.cos(th), Math.sin(th)];
        // r⁴ − 2r²cos 2θ = c : r² = cos 2θ ± √(cos² 2θ + c)
        const c2 = Math.cos(2 * th), dd = c2 * c2 + c; if(dd < 0) continue;
        [c2 + Math.sqrt(dd), c2 - Math.sqrt(dd)].forEach(r2 => { if(r2 <= 1e-6) return; const r = Math.sqrt(r2), p = [r * u[0], r * u[1]], gr = Gl(p[0], p[1]), ng = Math.hypot(...gr); if(ng < 1e-6) return; vec(f, R.X(p[0]), R.Y(p[1]), R.X(p[0]) + 22 * gr[0] / ng, R.Y(p[1]) - 22 * gr[1] / ng, 'green', 1.4); });
      }
      M.point(f, R, 0, 0, 'fl-accent', 4);
      const tx = Nn ? 14 : 376, ty = Nn ? 280 : 56, dy = 21;
      texte(f.svg, tx, ty, 'niveau c = ' + nb(c, 2) + ' (couleur)', { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + dy, 'gradients (vert) : orthogonaux', { class: 'lab-green' });
      texte(f.svg, tx, ty + 2 * dy, 'aux lignes de niveau', { class: 'lab-green' });
      texte(f.svg, tx, ty + 3 * dy, 'niveau 0 : lemniscate (noir)', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'O : col, ∇f = 0 ; min. en (±1, 0)', { class: 'lab-accent' });
      return {};
    }
  });

  /* ---------- §4 : foyer, directrice, excentricité ---------- */
  I.figure('con-excentricite', {
    titre: 'Même foyer, même directrice : MF = e·MH donne une ellipse (e < 1), une parabole (e = 1) ou une hyperbole (e > 1)',
    vue: [560, 300], vueEtroite: [360, 460],
    reglages: [
      { id: 'e', lib: 'Excentricité e', min: 0.2, max: 2.5, pas: 0.01, val: 0.6, fmt: v => nb(v, 2) },
      { id: 'th', lib: 'Point M (angle polaire depuis F)', min: 0, max: 360, pas: 1, val: 70, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, e = P.e, h = 1.5, p = e * h;
      const g = Nn ? { x: 20, y: 20, l: 330, h: 290 } : { x: 20, y: 20, l: 320, h: 270 };
      const R = M.repere(f, g, Object.assign(ortho(g, [-3, 5, -3.6, 3.6]), { gx: [-2, 2, 4], gy: [-2, 2], nomX: 'x', nomY: 'y' }));
      const o = R.o;
      seg(f, R, [-h, o.ymin], [-h, o.ymax], 'sk-ink', 1.6);
      texte(f.svg, R.X(-h) - 6, R.Y(o.ymax) + 16, 'D', { class: 'lab-it lab-b', 'text-anchor': 'end' });
      polaire(e, h).forEach(q => M.ligne(f, R, q.map(r => [M.clamp(r[0], o.xmin - 1, o.xmax + 1), M.clamp(r[1], o.ymin - 1, o.ymax + 1)]), 'sk-chap', 2.4));
      const th = P.th * PI / 180, d = 1 - e * Math.cos(th);
      M.point(f, R, 0, 0, 'fl-accent', 4.5); texte(f.svg, R.X(0) + 6, R.Y(0) + 16, 'F', { class: 'lab-it lab-b lab-accent' });
      if(Math.abs(d) > 0.03){
        const r = p / d, m = [r * Math.cos(th), r * Math.sin(th)];
        if(m[0] > o.xmin && m[0] < o.xmax && m[1] > o.ymin && m[1] < o.ymax){
          seg(f, R, [0, 0], m, 'sk-accent', 2); seg(f, R, m, [-h, m[1]], 'sk-accent2', 2);
          M.point(f, R, m[0], m[1], 'fl-ink', 5); M.point(f, R, -h, m[1], 'fl-accent2', 3.5);
          texte(f.svg, R.X(m[0]) + 7, R.Y(m[1]) - 7, 'M', { class: 'lab-it lab-b' }); texte(f.svg, R.X(-h) - 6, R.Y(m[1]) - 6, 'H', { class: 'lab-it lab-accent2', 'text-anchor': 'end' });
          const tx = Nn ? 14 : 360, ty = Nn ? 336 : 56, dy = 21;
          texte(f.svg, tx, ty, e < 0.995 ? 'e < 1 : ellipse' : e <= 1.005 ? 'e = 1 : parabole' : 'e > 1 : hyperbole', { class: 'lab-b lab-chap' });
          texte(f.svg, tx, ty + dy, 'MF = ' + nb(dist(m, [0, 0]), 3) + ' (rouge)', { class: 'lab-accent' });
          texte(f.svg, tx, ty + 2 * dy, 'MH = ' + nb(Math.abs(m[0] + h), 3) + ' (bleu)', { class: 'lab-accent2' });
          texte(f.svg, tx, ty + 3 * dy, 'MF / MH = ' + nb(dist(m, [0, 0]) / Math.abs(m[0] + h), 3) + ' = e', { class: 'lab-b' });
          texte(f.svg, tx, ty + 4 * dy, 'r = p/(1 − e cos θ), p = ' + nb(p, 2), { class: 'lab-muted' });
        }
      }
      return {};
    }
  });

  /* ---------- §5 : la parabole ---------- */
  I.figure('con-parabole', {
    titre: 'Parabole y² = 4x : la tangente en M est la médiatrice de [FH] et la bissectrice de l\'angle FMH',
    vue: [560, 300], vueEtroite: [360, 460],
    reglages: [{ id: 'y', lib: 'Ordonnée du point M', min: -3.2, max: 3.2, pas: 0.02, val: 2, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, yM = P.y, m = [yM * yM / 4, yM], F = [1, 0], Hp = [-1, yM], Ip = [0, yM / 2];
      const g = Nn ? { x: 20, y: 20, l: 330, h: 290 } : { x: 20, y: 20, l: 320, h: 270 };
      const R = M.repere(f, g, Object.assign(ortho(g, [-1.8, 4, -3.4, 3.4]), { gx: [-1, 1, 2, 3], gy: [-2, 2], nomX: 'x', nomY: 'y' }));
      const o = R.o;
      seg(f, R, [-1, o.ymin], [-1, o.ymax], 'sk-ink', 1.4);
      const q = []; for(let i = 0; i <= 200; i++){ const y = -3.6 + 7.2 * i / 200; q.push([y * y / 4, y]); } M.ligne(f, R, q, 'sk-chap', 2.6);
      seg(f, R, F, m, 'sk-accent', 1.8); seg(f, R, m, Hp, 'sk-accent2', 1.8); seg(f, R, F, Hp, 'sk-muted', 1.2, '4 3');
      // tangente : direction (y/2, 1) ; passe par I
      const dvec = [yM / 2, 1], nd = Math.hypot(...dvec), u = [dvec[0] / nd, dvec[1] / nd];
      seg(f, R, [m[0] - 4 * u[0], m[1] - 4 * u[1]], [m[0] + 4 * u[0], m[1] + 4 * u[1]], 'sk-green', 2);
      // rayon réfléchi : parallèle à l'axe, venant de la droite
      seg(f, R, m, [o.xmax, m[1]], 'sk-amber', 1.6, '6 4');
      M.point(f, R, F[0], F[1], 'fl-accent', 4.5); M.point(f, R, m[0], m[1], 'fl-ink', 5); M.point(f, R, Hp[0], Hp[1], 'fl-accent2', 4); M.point(f, R, Ip[0], Ip[1], 'fl-green', 4);
      texte(f.svg, R.X(F[0]) + 4, R.Y(F[1]) + 16, 'F', { class: 'lab-it lab-b lab-accent' }); texte(f.svg, R.X(m[0]) + 7, R.Y(m[1]) - 7, 'M', { class: 'lab-it lab-b' }); texte(f.svg, R.X(Hp[0]) - 6, R.Y(Hp[1]) - 6, 'H', { class: 'lab-it lab-accent2', 'text-anchor': 'end' }); texte(f.svg, R.X(Ip[0]) + 6, R.Y(Ip[1]) + 4, 'I', { class: 'lab-it lab-green' });
      const tx = Nn ? 14 : 360, ty = Nn ? 336 : 56, dy = 21;
      texte(f.svg, tx, ty, 'MF = MH = ' + nb(dist(m, F), 3), { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'tangente (vert) : médiatrice de [FH]', { class: 'lab-green' });
      texte(f.svg, tx, ty + 2 * dy, 'elle passe par le milieu I', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, 'rayon parallèle à l\'axe (orange) :', { class: 'lab-amber' });
      texte(f.svg, tx, ty + 4 * dy, 'il se réfléchit vers F', { class: 'lab-amber' });
      return {};
    }
  });

  /* ---------- §6 : l'ellipse ---------- */
  I.figure('con-ellipse', {
    titre: 'Ellipse : MF + MF\' = 2a, et MF = e·MH avec la directrice associée à F',
    vue: [560, 280], vueEtroite: [360, 440],
    reglages: [
      { id: 't', lib: 'Point M (paramètre t)', min: 0, max: 6.28, pas: 0.01, val: 1.1, fmt: v => nb(v, 2) },
      { id: 'b', lib: 'Demi-petit axe b (a = 3)', min: 0.8, max: 2.9, pas: 0.05, val: 2, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, a = 3, b = P.b, c = Math.sqrt(a * a - b * b), e = c / a, t = P.t;
      const g = Nn ? { x: 20, y: 20, l: 330, h: 240 } : { x: 20, y: 20, l: 340, h: 240 };
      const R = M.repere(f, g, Object.assign(ortho(g, [-5.3, 5.3, -3.2, 3.2]), { gx: [-4, -2, 2, 4], gy: [-2, 2], nomX: 'x', nomY: 'y' }));
      const o = R.o, xd = a / e;
      if(xd < o.xmax) { seg(f, R, [xd, o.ymin], [xd, o.ymax], 'sk-ink', 1.2, '6 4'); seg(f, R, [-xd, o.ymin], [-xd, o.ymax], 'sk-ink', 1.2, '6 4'); }
      const q = []; for(let i = 0; i <= 200; i++){ const u = TAU * i / 200; q.push([a * Math.cos(u), b * Math.sin(u)]); } M.ligne(f, R, q, 'sk-chap', 2.6);
      const m = [a * Math.cos(t), b * Math.sin(t)], F = [c, 0], F2 = [-c, 0];
      seg(f, R, F, m, 'sk-accent', 1.8); seg(f, R, F2, m, 'sk-accent2', 1.8);
      if(xd < o.xmax) { seg(f, R, m, [xd, m[1]], 'sk-amber', 1.4, '3 3'); }
      M.point(f, R, F[0], 0, 'fl-accent', 4.5); M.point(f, R, F2[0], 0, 'fl-accent2', 4.5); M.point(f, R, m[0], m[1], 'fl-ink', 5);
      texte(f.svg, R.X(F[0]), R.Y(0) + 16, 'F', { class: 'lab-it lab-b lab-accent', 'text-anchor': 'middle' }); texte(f.svg, R.X(F2[0]), R.Y(0) + 16, 'F\'', { class: 'lab-it lab-b lab-accent2', 'text-anchor': 'middle' });
      const tx = Nn ? 14 : 376, ty = Nn ? 286 : 50, dy = 21;
      texte(f.svg, tx, ty, 'c = √(a² − b²) = ' + nb(c, 3), { class: 'lab-muted' });
      texte(f.svg, tx, ty + dy, 'e = c/a = ' + nb(e, 3), { class: 'lab-b' });
      texte(f.svg, tx, ty + 2 * dy, 'MF + MF\' = ' + nb(dist(m, F) + dist(m, F2), 3) + ' = 2a', { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + 3 * dy, 'directrices x = ±a/e = ±' + nb(xd, 2), { class: 'lab-muted' });
      if(xd < o.xmax) texte(f.svg, tx, ty + 4 * dy, 'MF / MH = ' + nb(dist(m, F) / Math.abs(xd - m[0]), 3) + ' (orange)', { class: 'lab-amber' });
      return {};
    }
  });

  /* ---------- §7 : l'hyperbole ---------- */
  I.figure('con-hyperbole', {
    titre: 'Hyperbole x²/a² − y²/b² = 1 : |MF − MF\'| = 2a, asymptotes y = ±(b/a)x',
    vue: [560, 290], vueEtroite: [360, 450],
    reglages: [
      { id: 'u', lib: 'Point M (paramètre u)', min: -2, max: 2, pas: 0.01, val: 0.8, fmt: v => nb(v, 2) },
      { id: 'b', lib: 'Demi-axe b (a = 4)', min: 1, max: 6, pas: 0.05, val: 3, fmt: v => nb(v, 2) },
      { id: 'br', type: 'choix', lib: 'Branche', options: [['d', 'droite'], ['g', 'gauche']], val: 'd' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, a = 4, b = P.b, c = Math.hypot(a, b), u = P.u, s = P.br === 'd' ? 1 : -1;
      const g = Nn ? { x: 20, y: 20, l: 330, h: 260 } : { x: 20, y: 20, l: 340, h: 250 };
      const R = M.repere(f, g, Object.assign(ortho(g, [-10, 10, -7, 7]), { gx: [-8, -4, 4, 8], gy: [-5, 5], nomX: 'x', nomY: 'y' }));
      const o = R.o;
      [1, -1].forEach(k => M.ligne(f, R, [[o.xmin, k * b / a * o.xmin], [o.xmax, k * b / a * o.xmax]], 'sk-muted', 1.2, '6 4'));
      [1, -1].forEach(k => { const q = []; for(let i = 0; i <= 160; i++){ const v = -2.6 + 5.2 * i / 160; q.push([k * a * Math.cosh(v), b * Math.sinh(v)]); } M.ligne(f, R, q.map(p => [M.clamp(p[0], o.xmin - 1, o.xmax + 1), M.clamp(p[1], o.ymin - 1, o.ymax + 1)]), 'sk-chap', 2.4); });
      const m = [s * a * Math.cosh(u), b * Math.sinh(u)], F = [c, 0], F2 = [-c, 0];
      seg(f, R, F, m, 'sk-accent', 1.8); seg(f, R, F2, m, 'sk-accent2', 1.8);
      M.point(f, R, F[0], 0, 'fl-accent', 4.5); M.point(f, R, F2[0], 0, 'fl-accent2', 4.5); M.point(f, R, m[0], m[1], 'fl-ink', 5);
      texte(f.svg, R.X(F[0]), R.Y(0) + 16, 'F', { class: 'lab-it lab-b lab-accent', 'text-anchor': 'middle' }); texte(f.svg, R.X(F2[0]), R.Y(0) + 16, 'F\'', { class: 'lab-it lab-b lab-accent2', 'text-anchor': 'middle' });
      const tx = Nn ? 14 : 376, ty = Nn ? 306 : 50, dy = 21;
      texte(f.svg, tx, ty, 'c = √(a² + b²) = ' + nb(c, 3), { class: 'lab-muted' });
      texte(f.svg, tx, ty + dy, 'e = c/a = ' + nb(c / a, 3) + ' > 1', { class: 'lab-b' });
      texte(f.svg, tx, ty + 2 * dy, 'MF − MF\' = ' + nb(dist(m, F) - dist(m, F2), 3), { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + 3 * dy, '|MF − MF\'| = 2a = 8', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'asymptotes y = ±' + nb(b / a, 2) + ' x', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const dessiner = M.simulateur('con', {
    mode: 'excentricite',
    modes: { excentricite: ['e', 'p', 'th'], bifocale: ['type', 'a', 'c', 'tb'], reflexion: ['cn', 'tr'] },
    fmt: { e: v => nb(v, 2), p: v => nb(v, 1), th: v => nb(v, 0) + '°', a: v => nb(v, 1), c: v => nb(v, 1), tb: v => nb(v, 2), tr: v => nb(v, 2) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T;
      const g = { x: 40, y: 40, l: W - 60, h: H - 70 };
      const grad = (a, b) => { const p = I.pasRond((b - a) / 6), t = []; for(let v = Math.ceil(a / p) * p; v <= b + 1e-9; v += p) t.push(+v.toFixed(10)); return t; };
      const repere = (v, titre) => { const o = ortho(g, v); return M.repereToile(T, g, Object.assign(o, { gx: grad(o.xmin, o.xmax), gy: grad(o.ymin, o.ymax), fx: fm, fy: fm, nomX: 'x', nomY: 'y', titre })); };
      const ln = (R, a, b, c, lw, ti) => M.trait(ctx, [[R.X(a[0]), R.Y(a[1])], [R.X(b[0]), R.Y(b[1])]], c, lw || 1.8, ti);
      const pt = (R, p, c, r) => M.disque(ctx, R.X(p[0]), R.Y(p[1]), r || 5, c);
      const nom = (R, p, s, c, dx, dy) => M.txt(ctx, s, R.X(p[0]) + (dx || 8), R.Y(p[1]) + (dy || -10), c, 'left', 14, true, true);

      if(mode === 'excentricite'){
        const e = P.e, p = P.p, h = p / e, th = P.th * PI / 180;
        const R = repere([-h - 1, Math.max(4, e < 1 ? p / (1 - e) + 1 : 6), -Math.max(3, p * 1.8), Math.max(3, p * 1.8)], 'foyer F = O, directrice x = −p/e : r = p/(1 − e cos θ)');
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        ln(R, [-h, R.o.ymin], [-h, R.o.ymax], C.ink, 1.6);
        polaire(e, h).forEach(q => M.trait(ctx, q.map(r => [R.X(r[0]), R.Y(r[1])]), T.chap, 2.6));
        pt(R, [0, 0], C.accent); nom(R, [0, 0], 'F', C.accent, 6, 18);
        const d = 1 - e * Math.cos(th);
        let mf = null, mh = null;
        if(Math.abs(d) > 0.02){ const r = p / d, m = [r * Math.cos(th), r * Math.sin(th)]; ln(R, [0, 0], m, C.accent, 2); ln(R, m, [-h, m[1]], C.accent2, 2); pt(R, m, C.ink); pt(R, [-h, m[1]], C.accent2, 4); nom(R, m, 'M', C.ink); mf = dist(m, [0, 0]); mh = Math.abs(m[0] + h); }
        ctx.restore();
        const nat = e < 0.995 ? 'ellipse' : e <= 1.005 ? 'parabole' : 'hyperbole';
        S.badge('e = ' + nb(e, 2) + ' : ' + nat + (e < 0.995 ? ' (courbe fermée)' : e <= 1.005 ? ' (une branche infinie)' : ' (deux branches)'));
        S.info([['Nature', nat], ['Paramètre p = e × distance (F, D)', nb(p, 2)], ['MF (rouge)', mf === null ? '—' : nb(mf, 3)], ['MH (bleu)', mh === null ? '—' : nb(mh, 3)], ['MF / MH', mf === null ? '—' : nb(mf / mh, 3)]]);
        return { nat };
      }

      if(mode === 'bifocale'){
        const ell = P.type === 'ellipse', a = P.a, c = P.c, t = P.tb;
        if(ell && c >= a) { S.badge('Il faut c < a pour une ellipse : augmenter a ou diminuer c', 'critique'); }
        if(!ell && c <= a) { S.badge('Il faut c > a pour une hyperbole : augmenter c ou diminuer a', 'critique'); }
        const ok = ell ? c < a : c > a, b = ok ? Math.sqrt(Math.abs(a * a - c * c)) : 0;
        const L = Math.max(a, c) * 1.6 + 1;
        const R = repere([-L, L, -L * 0.7, L * 0.7], ell ? 'ellipse : points M tels que MF + MF\' = 2a' : 'hyperbole : points M tels que |MF − MF\'| = 2a');
        const F = [c, 0], F2 = [-c, 0];
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        pt(R, F, C.accent); pt(R, F2, C.accent2); nom(R, F, 'F', C.accent, -4, 20); nom(R, F2, 'F\'', C.accent2, -6, 20);
        if(ok){
          if(ell){ const q = []; for(let i = 0; i <= 240; i++){ const u = TAU * i / 240; q.push([a * Math.cos(u), b * Math.sin(u)]); } M.trait(ctx, q.map(p => [R.X(p[0]), R.Y(p[1])]), T.chap, 2.6); }
          else { [1, -1].forEach(k => { const q = []; for(let i = 0; i <= 200; i++){ const v = -3 + 6 * i / 200; q.push([k * a * Math.cosh(v), b * Math.sinh(v)]); } M.trait(ctx, q.map(p => [R.X(p[0]), R.Y(p[1])]), T.chap, 2.6); }); const o = R.o; [1, -1].forEach(k => ln(R, [o.xmin, k * b / a * o.xmin], [o.xmax, k * b / a * o.xmax], C.muted, 1.2, [6, 4])); }
          const m = ell ? [a * Math.cos(t * TAU), b * Math.sin(t * TAU)] : [a * Math.cosh((t - 0.5) * 4), b * Math.sinh((t - 0.5) * 4)];
          ln(R, F, m, C.accent, 2.2); ln(R, F2, m, C.accent2, 2.2); pt(R, m, C.ink); nom(R, m, 'M', C.ink);
          ctx.restore();
          const s1 = dist(m, F), s2 = dist(m, F2);
          S.badge(ell ? 'Construction du jardinier : un fil de longueur 2a attaché en F et F\'' : 'Différence des distances aux foyers constante, égale à 2a');
          S.info([['a, b, c', nb(a, 2) + ' ; ' + nb(b, 3) + ' ; ' + nb(c, 2)], ['Excentricité e = c/a', nb(c / a, 3)], ['MF (rouge) et MF\' (bleu)', nb(s1, 3) + ' et ' + nb(s2, 3)], [ell ? 'MF + MF\'' : 'MF\' − MF', nb(ell ? s1 + s2 : s2 - s1, 4)], ['2a', nb(2 * a, 2)]]);
        } else { ctx.restore(); S.info([['a, c', nb(a, 2) + ' ; ' + nb(c, 2)], ['Condition', ell ? 'c < a' : 'c > a'], ['', ''], ['', ''], ['', '']]); }
        return { ok };
      }

      if(mode === 'reflexion'){
        const cn = P.cn, tr = P.tr;
        let R, curve, m, tang, F, F2 = null;
        if(cn === 'parabole'){ const yM = (tr - 0.5) * 6; R = repere([-2, 6, -4, 4], 'parabole y² = 4x : les rayons parallèles à l\'axe convergent en F'); m = [yM * yM / 4, yM]; tang = [yM / 2, 1]; F = [1, 0]; curve = []; for(let i = 0; i <= 200; i++){ const y = -4.5 + 9 * i / 200; curve.push([y * y / 4, y]); } }
        else if(cn === 'ellipse'){ const a = 3, b = 2, c = Math.sqrt(5), t = tr * TAU; R = repere([-4, 4, -2.8, 2.8], 'ellipse : un rayon issu de F se réfléchit vers F\''); m = [a * Math.cos(t), b * Math.sin(t)]; tang = [-a * Math.sin(t), b * Math.cos(t)]; F = [c, 0]; F2 = [-c, 0]; curve = []; for(let i = 0; i <= 200; i++){ const u = TAU * i / 200; curve.push([a * Math.cos(u), b * Math.sin(u)]); } }
        else { const a = 2, b = 1.5, c = 2.5, v = (tr - 0.5) * 3; R = repere([-6, 6, -4, 4], 'hyperbole : la tangente est bissectrice de FMF\''); m = [a * Math.cosh(v), b * Math.sinh(v)]; tang = [a * Math.sinh(v), b * Math.cosh(v)]; F = [c, 0]; F2 = [-c, 0]; curve = []; for(let i = 0; i <= 200; i++){ const u = -2.5 + 5 * i / 200; curve.push([a * Math.cosh(u), b * Math.sinh(u)]); } }
        const nt = Math.hypot(...tang), u = [tang[0] / nt, tang[1] / nt], n = [-u[1], u[0]];
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        M.trait(ctx, curve.map(p => [R.X(p[0]), R.Y(p[1])]), T.chap, 2.6);
        ln(R, [m[0] - 8 * u[0], m[1] - 8 * u[1]], [m[0] + 8 * u[0], m[1] + 8 * u[1]], C.green, 1.8);
        ln(R, [m[0] - 1.2 * n[0], m[1] - 1.2 * n[1]], [m[0] + 1.2 * n[0], m[1] + 1.2 * n[1]], C.muted, 1.2, [5, 4]);
        // rayons : incident et réfléchi (symétrique par rapport à la normale)
        const refl = d => { const k = d[0] * n[0] + d[1] * n[1]; return [d[0] - 2 * k * n[0], d[1] - 2 * k * n[1]]; };
        let inc, out;
        if(cn === 'parabole'){ inc = [-1, 0]; out = refl(inc); M.pointe(ctx, R.X(m[0] + 5), R.Y(m[1]), R.X(m[0]), R.Y(m[1]), C.amber, 2.2); ln(R, m, F, C.amber, 2.2, [6, 4]); }
        else { const d = [m[0] - F[0], m[1] - F[1]], L = Math.hypot(...d); inc = [d[0] / L, d[1] / L]; out = refl(inc); M.pointe(ctx, R.X(F[0]), R.Y(F[1]), R.X(m[0]), R.Y(m[1]), C.amber, 2.2); M.pointe(ctx, R.X(m[0]), R.Y(m[1]), R.X(m[0] + 3 * out[0]), R.Y(m[1] + 3 * out[1]), C.amber, 2.2); if(F2) ln(R, m, F2, C.accent2, 1.2, [3, 3]); }
        pt(R, F, C.accent); nom(R, F, 'F', C.accent, -4, 20); if(F2){ pt(R, F2, C.accent2); nom(R, F2, 'F\'', C.accent2, -6, 20); } pt(R, m, C.ink); nom(R, m, 'M', C.ink);
        ctx.restore();
        // angles avec la normale
        const toF = [F[0] - m[0], F[1] - m[1]], a1 = Math.acos(Math.abs(toF[0] * n[0] + toF[1] * n[1]) / Math.hypot(...toF)) * 180 / PI;
        const other = cn === 'parabole' ? [1, 0] : [F2[0] - m[0], F2[1] - m[1]], a2 = Math.acos(Math.abs(other[0] * n[0] + other[1] * n[1]) / Math.hypot(...other)) * 180 / PI;
        S.badge(cn === 'parabole' ? 'Réflexion : tout rayon parallèle à l\'axe se réfléchit en passant par le foyer (antennes, phares)' : cn === 'ellipse' ? 'Réflexion : un rayon issu de F repasse par F\' (salles elliptiques, lithotripteur)' : 'La tangente en M est la bissectrice intérieure de l\'angle FMF\'');
        S.info([['Conique', cn], ['Point M', '(' + nb(m[0], 3) + ' ; ' + nb(m[1], 3) + ')'], ['Angle entre la normale et (MF)', nb(a1, 2) + '°'], ['Angle entre la normale et ' + (cn === 'parabole' ? 'l\'axe' : '(MF\')'), nb(a2, 2) + '°'], ['Conclusion', Math.abs(a1 - a2) < 0.05 ? 'angles égaux : loi de la réflexion' : 'angles différents']]);
        return { a1, a2 };
      }
    }
  });
  if(dessiner) window.drawConiques = dessiner;
})();
