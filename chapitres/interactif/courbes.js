/* ===== Courbes planes paramétrées, 2ᵉ année (courbes, préfixe crb) =====
   dépend : trace-maths
   Schémas interactifs du cours (§1 : projection de O sur les tangentes d'un cercle, lieu en cardioïde ;
   §2 : sécante qui pivote vers la tangente ; §3 : symétries de x = sin 2t, y = sin 3t ; §4 : allure locale
   selon la parité de p et q ; §5 : branches infinies et asymptotes ; §6 : cardioïde ; §7 : asymptote et
   rebroussement) et simulateur « Courbes paramétrées » (drawCourbesParam, remplace l'ancien simulateur
   d'index.html) : tracé, vitesse et points stationnaires ; étude locale en un point stationnaire (entiers
   caractéristiques p et q calculés) ; branches infinies (y/x, y − ax et asymptote).
   Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, TAU = M.TAU, PI = Math.PI;
  const fm = v => nb(v, v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2);
  const vec = (f, x1, y1, x2, y2, c, w) => { if(Math.hypot(x2 - x1, y2 - y1) > 2) M.fleche(f, x1, y1, x2, y2, c, w || 2); };
  const ortho = (g, v) => { const k = Math.min(g.l / (v[1] - v[0]), g.h / (v[3] - v[2])), mx = (v[0] + v[1]) / 2, my = (v[2] + v[3]) / 2; return { xmin: mx - g.l / 2 / k, xmax: mx + g.l / 2 / k, ymin: my - g.h / 2 / k, ymax: my + g.h / 2 / k }; };
  const arc = (p, a, b, n) => { const q = []; for(let i = 0; i <= (n || 300); i++) q.push(p(a + (b - a) * i / (n || 300))); return q; };
  const coupe = (q, lim) => { const out = []; let cur = []; q.forEach(p => { if(isFinite(p[0]) && isFinite(p[1]) && Math.abs(p[0]) < lim && Math.abs(p[1]) < lim) cur.push(p); else { if(cur.length > 1) out.push(cur); cur = []; } }); if(cur.length > 1) out.push(cur); return out; };

  /* ---------- §1 : un lieu défini géométriquement ---------- */
  I.figure('crb-podaire', {
    titre: 'Projection H de O sur la tangente en P au cercle : H décrit une cardioïde',
    vue: [560, 300], vueEtroite: [360, 450],
    anim: { vitesse: 0.6 },
    reglages: [{ id: 'phi', lib: 'Position de P sur le cercle (angle)', min: 0, max: 360, pas: 1, val: 60, fmt: v => nb(v, 0) + '°' }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, ph = (P.phi * PI / 180 + (f.t || 0)) % TAU;
      const g = Nn ? { x: 20, y: 20, l: 330, h: 280 } : { x: 20, y: 20, l: 300, h: 260 };
      const R = M.repere(f, g, Object.assign(ortho(g, [-2.4, 0.6, -1.6, 1.6]), { gx: [-2, -1], gy: [-1, 1], nomX: 'x', nomY: 'y' }));
      const sc = R.X(1) - R.X(0), H = u => { const p = [-1 + Math.cos(u), Math.sin(u)], d = [-Math.sin(u), Math.cos(u)], k = -(p[0] * d[0] + p[1] * d[1]); return [p[0] + k * d[0], p[1] + k * d[1]]; };
      el('circle', M.coupe(R, { cx: R.X(-1), cy: R.Y(0), r: sc, class: 'sk-ink', 'stroke-width': 1.6 }));
      M.ligne(f, R, arc(H, 0, TAU, 240), 'sk-accent', 2.2);
      const p = [-1 + Math.cos(ph), Math.sin(ph)], d = [-Math.sin(ph), Math.cos(ph)], h = H(ph);
      el('line', M.coupe(R, { x1: R.X(p[0] - 3 * d[0]), y1: R.Y(p[1] - 3 * d[1]), x2: R.X(p[0] + 3 * d[0]), y2: R.Y(p[1] + 3 * d[1]), class: 'sk-dash' }));
      el('line', M.coupe(R, { x1: R.X(0), y1: R.Y(0), x2: R.X(h[0]), y2: R.Y(h[1]), class: 'sk-accent2', 'stroke-width': 1.6 }));
      M.point(f, R, -1, 0, 'fl-ink', 3); M.point(f, R, p[0], p[1], 'fl-ink', 4.5); M.point(f, R, h[0], h[1], 'fl-chap', 5.5);
      texte(f.svg, R.X(p[0]) + 7, R.Y(p[1]) - 7, 'P', { class: 'lab-it lab-b' }); texte(f.svg, R.X(h[0]) - 8, R.Y(h[1]) - 7, 'H', { class: 'lab-it lab-b lab-chap', 'text-anchor': 'end' }); texte(f.svg, R.X(-1) + 5, R.Y(0) + 15, 'Ω', { class: 'lab-it' });
      const tx = Nn ? 14 : 344, ty = Nn ? 330 : 60, dy = 21;
      texte(f.svg, tx, ty, 'cercle de centre Ω(−1, 0), de rayon 1', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'tangente en P (tirets)', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, 'H : projeté orthogonal de O', { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 3 * dy, 'lieu de H : cardioïde (rouge)', { class: 'lab-accent' });
      return {};
    }
  });

  /* ---------- §2 : tangente comme limite des sécantes ---------- */
  I.figure('crb-tangente', {
    titre: 'Quand t tend vers t₀, la sécante (M(t₀)M(t)) pivote vers la tangente',
    vue: [560, 280], vueEtroite: [360, 420],
    reglages: [{ id: 'h', lib: 'Écart t − t₀', min: 0.02, max: 2, pas: 0.01, val: 1.2, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, t0 = PI / 6, h = P.h;
      const g = Nn ? { x: 20, y: 20, l: 330, h: 230 } : { x: 20, y: 20, l: 330, h: 230 };
      const R = M.repere(f, g, Object.assign(ortho(g, [-2.4, 2.4, -1.5, 1.5]), { gx: [-2, -1, 1, 2], gy: [-1, 1], nomX: 'x', nomY: 'y' }));
      const e = t => [2 * Math.cos(t), Math.sin(t)];
      M.ligne(f, R, arc(e, 0, TAU, 200), 'sk-chap', 2.4);
      const a = e(t0), b = e(t0 + h), v = [-2 * Math.sin(t0), Math.cos(t0)], d = [b[0] - a[0], b[1] - a[1]], nd = Math.hypot(...d);
      el('line', M.coupe(R, { x1: R.X(a[0] - 3 * d[0] / nd), y1: R.Y(a[1] - 3 * d[1] / nd), x2: R.X(a[0] + 4 * d[0] / nd), y2: R.Y(a[1] + 4 * d[1] / nd), class: 'sk-accent2', 'stroke-width': 1.8, 'stroke-dasharray': '6 4' }));
      const nv = Math.hypot(...v);
      el('line', M.coupe(R, { x1: R.X(a[0] - 3 * v[0] / nv), y1: R.Y(a[1] - 3 * v[1] / nv), x2: R.X(a[0] + 3 * v[0] / nv), y2: R.Y(a[1] + 3 * v[1] / nv), class: 'sk-green', 'stroke-width': 1.6 }));
      M.point(f, R, a[0], a[1], 'fl-ink', 5); M.point(f, R, b[0], b[1], 'fl-accent2', 5);
      const ang = Math.acos(Math.min(1, Math.abs(d[0] * v[0] + d[1] * v[1]) / (nd * nv))) * 180 / PI;
      const tx = Nn ? 14 : 372, ty = Nn ? 296 : 56, dy = 21;
      texte(f.svg, tx, ty, 'ellipse (2 cos t, sin t)', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 't₀ = π/6, t = t₀ + ' + nb(h, 2), { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, 'sécante (tirets bleus)', { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 3 * dy, 'tangente, dirigée par M\'(t₀) (vert)', { class: 'lab-green' });
      texte(f.svg, tx, ty + 4 * dy, 'angle entre les deux : ' + nb(ang, 1) + '°', { class: 'lab-b' });
      return {};
    }
  });

  /* ---------- §3 : réduire le domaine d'étude ---------- */
  I.figure('crb-symetries', {
    titre: 'x = sin 2t, y = sin 3t : l\'arc t ∈ [0, π/2] et ses symétriques donnent toute la courbe',
    vue: [560, 300], vueEtroite: [360, 460],
    reglages: [{ id: 'tm', lib: 'Tracé jusqu\'à t =', min: 0.05, max: 6.28, pas: 0.01, val: 3.14, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, tm = P.tm;
      const g = Nn ? { x: 20, y: 20, l: 330, h: 300 } : { x: 20, y: 20, l: 290, h: 270 };
      const R = M.repere(f, g, Object.assign(ortho(g, [-1.2, 1.2, -1.2, 1.2]), { gx: [-1, 1], gy: [-1, 1], nomX: 'x', nomY: 'y' }));
      const p = t => [Math.sin(2 * t), Math.sin(3 * t)];
      M.ligne(f, R, arc(p, 0, TAU, 300), 'sk-muted', 1);
      const cls = ['sk-chap', 'sk-accent2', 'sk-green', 'sk-green'];
      for(let k = 0; k < 4; k++){ const a = k * PI / 2, b = Math.min(tm, (k + 1) * PI / 2); if(b > a) M.ligne(f, R, arc(p, a, b, 80), cls[k], k === 0 ? 3 : 2.2); }
      const m = p(tm); M.point(f, R, m[0], m[1], 'fl-ink', 4.5);
      const tx = Nn ? 14 : 330, ty = Nn ? 360 : 56, dy = 21;
      texte(f.svg, tx, ty, 't ∈ [0, π/2] : arc étudié (épais)', { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + dy, 'M(π − t) : symétrique / (Oy) (bleu)', { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 2 * dy, 'M(t + π) : symétrique / (Ox) (vert)', { class: 'lab-green' });
      texte(f.svg, tx, ty + 3 * dy, 'période 2π : tout est tracé', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'M(t) = (' + nb(m[0], 2) + ' ; ' + nb(m[1], 2) + ')', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §4 : étude locale, entiers p et q ---------- */
  const LOC = {
    '12': { p: 1, q: 2, par: 'p impair, q pair', nom: 'point ordinaire', f: t => [t, t * t] },
    '13': { p: 1, q: 3, par: 'p et q impairs', nom: 'inflexion', f: t => [t, t * t * t] },
    '23': { p: 2, q: 3, par: 'p pair, q impair', nom: 'rebroussement de 1ʳᵉ espèce', f: t => [t * t, t * t * t] },
    '24': { p: 2, q: 4, par: 'p et q pairs', nom: 'rebroussement de 2ᵉ espèce', f: t => [t * t, t ** 4 + t ** 5] }
  };
  I.figure('crb-locale', {
    titre: 'Allure locale en M₀ selon la parité des entiers caractéristiques p et q',
    vue: [560, 280], vueEtroite: [360, 460],
    reglages: [
      { id: 't', lib: 'Paramètre t (M₀ en t = 0)', min: -1, max: 1, pas: 0.01, val: 0.6, fmt: v => nb(v, 2) },
      { id: 'c', type: 'choix', lib: 'Entiers (p, q)', options: [['12', '(1, 2)'], ['13', '(1, 3)'], ['23', '(2, 3)'], ['24', '(2, 4)']], val: '23' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, L = LOC[P.c], t = P.t;
      const g = Nn ? { x: 20, y: 20, l: 330, h: 260 } : { x: 20, y: 20, l: 310, h: 240 };
      const R = M.repere(f, g, Object.assign(ortho(g, [-1.1, 1.2, -1.1, 1.3]), { gx: [], gy: [], fx: null, fy: null, quad: false, origine: false }));
      el('line', M.coupe(R, { x1: R.X(-1.2), y1: R.Y(0), x2: R.X(1.2), y2: R.Y(0), class: 'sk-dash' }));
      M.ligne(f, R, arc(L.f, -1, 1, 300), 'sk-chap', 2.6);
      const b = L.p === 1 && L.q === 2 ? [0, 1] : [0, 1];
      vec(f, R.X(0), R.Y(0), R.X(0.55), R.Y(0), 'accent2', 2.4); vec(f, R.X(0), R.Y(0), R.X(0), R.Y(0.55), 'green', 2.4);
      texte(f.svg, R.X(0.55) + 4, R.Y(0) + 16, 'a', { class: 'lab-it lab-b lab-accent2' }); texte(f.svg, R.X(0) - 8, R.Y(0.55), 'b', { class: 'lab-it lab-b lab-green', 'text-anchor': 'end' });
      const m = L.f(t); M.point(f, R, m[0], m[1], 'fl-ink', 4.5); M.point(f, R, 0, 0, 'fl-chap', 4);
      texte(f.svg, R.X(0) + 6, R.Y(0) + 16, 'M₀', { class: 'lab-it' });
      const tx = Nn ? 14 : 352, ty = Nn ? 310 : 56, dy = 21;
      texte(f.svg, tx, ty, 'M(t) − M₀ ≈ (tᵖ/p!) a + (t^q/q!) b'.replace('t^q', 't' + M.exp('q')), { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'p = ' + L.p + ', q = ' + L.q + ' : ' + L.par, { class: 'lab-b' });
      texte(f.svg, tx, ty + 2 * dy, L.nom, { class: 'lab-chap' });
      texte(f.svg, tx, ty + 3 * dy, 'a dirige la tangente (tirets),', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'b indique le côté de la courbe', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §5 : branches infinies ---------- */
  const BR = t => [t * t / (t - 1), t * t * t / (t * t - 1)];
  I.figure('crb-branches', {
    titre: 'Branches infinies de x = t²/(t − 1), y = t³/(t² − 1) et leurs trois asymptotes',
    vue: [560, 300], vueEtroite: [360, 460],
    reglages: [{ id: 't', lib: 'Paramètre t', min: -5, max: 5, pas: 0.01, val: 1.3, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit;
      let t = P.t; if(Math.abs(t - 1) < 0.03) t = 1 + 0.03 * Math.sign(t - 1 || 1); if(Math.abs(t + 1) < 0.03) t = -1 + 0.03 * Math.sign(t + 1 || 1);
      const g = Nn ? { x: 20, y: 20, l: 330, h: 300 } : { x: 20, y: 20, l: 300, h: 270 };
      const R = M.repere(f, g, Object.assign(ortho(g, [-5, 7, -6, 6]), { gx: [-4, -2, 2, 4, 6], gy: [-4, -2, 2, 4], nomX: 'x', nomY: 'y' }));
      const o = R.o, lim = 30;
      const dr = (a, b, c) => { const pts = [[o.xmin, a * o.xmin + b], [o.xmax, a * o.xmax + b]]; M.ligne(f, R, pts, c, 1.4, '6 4'); };
      el('line', M.coupe(R, { x1: R.X(-0.5), y1: g.y, x2: R.X(-0.5), y2: g.y + g.h, class: 'sk-green', 'stroke-width': 1.4, 'stroke-dasharray': '6 4' }));
      dr(0.5, 0.25, 'sk-accent2'); dr(1, -1, 'sk-amber');
      [[-30, -1.001], [-0.999, 0.999], [1.001, 30]].forEach(([a, b]) => coupe(arc(BR, a, b, 600), lim).forEach(q => M.ligne(f, R, q.map(p => [M.clamp(p[0], o.xmin - 1, o.xmax + 1), M.clamp(p[1], o.ymin - 1, o.ymax + 1)]), 'sk-chap', 2.2)));
      const m = BR(t);
      if(m[0] > o.xmin && m[0] < o.xmax && m[1] > o.ymin && m[1] < o.ymax) M.point(f, R, m[0], m[1], 'fl-ink', 5);
      const quoi = Math.abs(t + 1) < 0.6 ? ['t → −1 : x → −1/2, y → ±∞', 'asymptote verticale x = −1/2', 'lab-green'] : Math.abs(t - 1) < 0.6 ? ['t → 1 : x et y → ±∞, y/x → 1/2', 'asymptote y = x/2 + 1/4', 'lab-accent2'] : Math.abs(t) > 3 ? ['t → ±∞ : y/x → 1, y − x → −1', 'asymptote y = x − 1', 'lab-amber'] : ['point à distance finie', '', 'lab-muted'];
      const tx = Nn ? 14 : 340, ty = Nn ? 350 : 56, dy = 21;
      texte(f.svg, tx, ty, 'M(' + nb(t, 2) + ') = (' + nb(m[0], 2) + ' ; ' + nb(m[1], 2) + ')', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, quoi[0], { class: quoi[2] });
      if(quoi[1]) texte(f.svg, tx, ty + 2 * dy, quoi[1], { class: quoi[2] + ' lab-b' });
      texte(f.svg, tx, ty + 3 * dy, 'tirets : x = −1/2 (vert), y = x/2 + 1/4', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, '(bleu), y = x − 1 (orange)', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §6 : cardioïde ---------- */
  const card = t => [(1 - Math.cos(t)) * Math.cos(t), (1 - Math.cos(t)) * Math.sin(t)];
  I.figure('crb-cardioide', {
    titre: 'Cardioïde : arc t ∈ [0, π] étudié, complété par la symétrie d\'axe (Ox) ; rebroussement en O',
    vue: [560, 300], vueEtroite: [360, 460],
    anim: { vitesse: 0.6 },
    reglages: [{ id: 't', lib: 'Paramètre t', min: 0, max: 6.28, pas: 0.01, val: 2.1, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, t = (P.t + (f.t || 0)) % TAU;
      const g = Nn ? { x: 20, y: 20, l: 330, h: 300 } : { x: 20, y: 20, l: 300, h: 270 };
      const R = M.repere(f, g, Object.assign(ortho(g, [-2.3, 0.7, -1.6, 1.6]), { gx: [-2, -1], gy: [-1, 1], nomX: 'x', nomY: 'y' }));
      M.ligne(f, R, arc(card, 0, PI, 150), 'sk-chap', 3); M.ligne(f, R, arc(card, PI, TAU, 150), 'sk-accent2', 2);
      const m = card(t), h = 1e-4, a = card(t + h), b = card(t - h), d = [(a[0] - b[0]) / (2 * h), (a[1] - b[1]) / (2 * h)], nd = Math.hypot(...d);
      if(nd > 1e-3){ const u = [d[0] / nd, d[1] / nd]; el('line', M.coupe(R, { x1: R.X(m[0] - 1.2 * u[0]), y1: R.Y(m[1] - 1.2 * u[1]), x2: R.X(m[0] + 1.2 * u[0]), y2: R.Y(m[1] + 1.2 * u[1]), class: 'sk-green', 'stroke-width': 1.6 })); }
      M.point(f, R, m[0], m[1], 'fl-ink', 5); M.point(f, R, 0, 0, 'fl-accent', 4);
      const tx = Nn ? 14 : 340, ty = Nn ? 350 : 56, dy = 21;
      texte(f.svg, tx, ty, 'x = (1 − cos t) cos t', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'y = (1 − cos t) sin t', { class: 'lab-b' });
      texte(f.svg, tx, ty + 2 * dy, 't ∈ [0, π] (couleur), puis M(−t)', { class: 'lab-chap' });
      texte(f.svg, tx, ty + 3 * dy, 'tangente en M (vert), ‖M\'‖ = ' + nb(nd, 2), { class: 'lab-green' });
      texte(f.svg, tx, ty + 4 * dy, 't = 0 : point stationnaire, rebroussement', { class: 'lab-accent' });
      return {};
    }
  });

  /* ---------- §7 : asymptote et rebroussement ---------- */
  const AS = t => [t + 1 / t, t * t + 2 / t];
  I.figure('crb-asymptote', {
    titre: 'x = t + 1/t, y = t² + 2/t : asymptote y = 2x quand t → 0, rebroussement en t = 1',
    vue: [560, 300], vueEtroite: [360, 470],
    reglages: [{ id: 't', lib: 'Paramètre t', min: -3, max: 3, pas: 0.01, val: 0.5, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit;
      let t = P.t; if(Math.abs(t) < 0.05) t = 0.05 * (t < 0 ? -1 : 1);
      const g = Nn ? { x: 20, y: 20, l: 330, h: 310 } : { x: 20, y: 20, l: 280, h: 270 };
      const R = M.repere(f, g, Object.assign(ortho(g, [-6, 6, -8, 12]), { gx: [-4, -2, 2, 4], gy: [-5, 5, 10], nomX: 'x', nomY: 'y' }));
      const o = R.o;
      M.ligne(f, R, [[o.xmin, 2 * o.xmin], [o.xmax, 2 * o.xmax]], 'sk-accent2', 1.4, '6 4');
      [[-4, -0.01], [0.01, 4]].forEach(([a, b]) => coupe(arc(AS, a, b, 600), 60).forEach(q => M.ligne(f, R, q.map(p => [M.clamp(p[0], o.xmin - 1, o.xmax + 1), M.clamp(p[1], o.ymin - 1, o.ymax + 1)]), 'sk-chap', 2.2)));
      M.point(f, R, 2, 3, 'fl-accent', 4.5);
      const m = AS(t); if(m[0] > o.xmin && m[0] < o.xmax && m[1] > o.ymin && m[1] < o.ymax) M.point(f, R, m[0], m[1], 'fl-ink', 5);
      const ec = m[1] - 2 * m[0];
      const tx = Nn ? 14 : 324, ty = Nn ? 370 : 56, dy = 21;
      texte(f.svg, tx, ty, 'M(' + nb(t, 2) + ') = (' + nb(m[0], 2) + ' ; ' + nb(m[1], 2) + ')', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'y − 2x = t² − 2t = ' + nb(ec, 3), { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 2 * dy, 'quand t → 0 : y − 2x → 0, asymptote y = 2x', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, 'au-dessous pour t → 0⁺, au-dessus pour t → 0⁻', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 't = 1 : M\'(1) = 0, rebroussement en (2, 3)', { class: 'lab-accent' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const CB = {
    cercle: { p: t => [Math.cos(t), Math.sin(t)], T: [0, TAU], nom: 'cercle (cos t, sin t)' },
    liss: { p: (t, a, b) => [Math.sin(a * t), Math.sin(b * t)], T: [0, TAU], nom: 'Lissajous (sin at, sin bt)', ab: true },
    cyclo: { p: t => [t - Math.sin(t), 1 - Math.cos(t)], T: [0, 4 * PI], nom: 'cycloïde (t − sin t, 1 − cos t)' },
    astro: { p: t => [Math.cos(t) ** 3, Math.sin(t) ** 3], T: [0, TAU], nom: 'astroïde (cos³ t, sin³ t)' },
    delto: { p: t => [2 * Math.cos(t) + Math.cos(2 * t), 2 * Math.sin(t) - Math.sin(2 * t)], T: [0, TAU], nom: 'deltoïde' },
    cardio: { p: card, T: [0, TAU], nom: 'cardioïde' },
    folium: { p: t => [3 * t / (1 + t ** 3), 3 * t * t / (1 + t ** 3)], T: [-0.6, 12], nom: 'folium de Descartes (3t/(1 + t³), 3t²/(1 + t³))' }
  };
  const STAT = {
    astro: { p: t => [Math.cos(t) ** 3, Math.sin(t) ** 3], t0: 0, nom: 'astroïde en t = 0' },
    cardio: { p: card, t0: 0, nom: 'cardioïde en t = 0' },
    cubique: { p: t => [t * t, t * t * t], t0: 0, nom: '(t², t³) en t = 0' },
    bec: { p: t => [t * t, t ** 4 + t ** 5], t0: 0, nom: '(t², t⁴ + t⁵) en t = 0' },
    inflex: { p: t => [t, t ** 3], t0: 0, nom: '(t, t³) en t = 0' },
    cyclo: { p: t => [t - Math.sin(t), 1 - Math.cos(t)], t0: TAU, nom: 'cycloïde en t = 2π' },
    asym: { p: AS, t0: 1, nom: '(t + 1/t, t² + 2/t) en t = 1' }
  };
  const BRS = {
    cours: { p: BR, sing: [{ t: -1, nom: 't → −1' }, { t: 1, nom: 't → 1' }, { t: Infinity, nom: 't → ±∞' }], nom: 'x = t²/(t − 1), y = t³/(t² − 1)', v: [-6, 8, -8, 8] },
    asym: { p: AS, sing: [{ t: 0, nom: 't → 0' }, { t: Infinity, nom: 't → ±∞' }], nom: 'x = t + 1/t, y = t² + 2/t', v: [-8, 8, -10, 14] },
    folium: { p: t => [3 * t / (1 + t ** 3), 3 * t * t / (1 + t ** 3)], sing: [{ t: -1, nom: 't → −1' }], nom: 'folium de Descartes', v: [-4, 4, -4, 4] }
  };
  // dérivées successives en t0 par différences finies (pas adaptés), pour trouver p et q
  function derivees(p, t0){
    const out = [], h = 0.01;
    const coef = [[1, -1], [1, -2, 1], [1, -3, 3, -1], [1, -4, 6, -4, 1], [1, -5, 10, -10, 5, -1]];
    for(let k = 1; k <= 5; k++){ const c = coef[k - 1]; let x = 0, y = 0; c.forEach((w, i) => { const q = p(t0 + (k / 2 - i) * h); x += w * q[0]; y += w * q[1]; }); out.push([x / Math.pow(h, k), y / Math.pow(h, k)]); }
    return out;
  }
  let crbStat = null;

  const dessiner = M.simulateur('crb', {
    mode: 'trace',
    modes: { trace: ['cb', 'a', 'b', 'tt'], local: ['st', 'zoom', 'tl'], branches: ['br', 'tb'] },
    fmt: { a: v => nb(v, 0), b: v => nb(v, 0), tt: v => nb(v * 100, 0) + ' %', zoom: v => '× ' + nb(Math.pow(10, v), 0), tl: v => nb(v, 3), tb: v => nb(v, 2) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T, compact = W < 600;
      const grad = (a, b) => { const p = I.pasRond((b - a) / 5), t = []; for(let v = Math.ceil(a / p) * p; v <= b + 1e-9; v += p) t.push(+v.toFixed(10)); return t; };
      const repere = (g, v, titre) => { const o = ortho(g, v); return M.repereToile(T, g, Object.assign(o, { gx: grad(o.xmin, o.xmax), gy: grad(o.ymin, o.ymax), fx: fm, fy: fm, nomX: 'x', nomY: 'y', titre })); };
      const g = { x: 44, y: 40, l: W - 64, h: H - 70 };

      if(mode === 'trace'){
        const E = CB[P.cb], [t0, t1] = E.T, a = P.a, b = P.b, pf = t => E.p(t, a, b), t = t0 + (t1 - t0) * P.tt;
        ['a', 'b'].forEach(k => { const e = S.$(k + '-ctrl'); if(e) e.style.display = E.ab ? '' : 'none'; });
        const pts = arc(pf, t0, t1, 600).filter(p => isFinite(p[0]) && Math.abs(p[0]) < 50 && Math.abs(p[1]) < 50);
        let v0 = [Infinity, -Infinity, Infinity, -Infinity]; pts.forEach(p => { v0 = [Math.min(v0[0], p[0]), Math.max(v0[1], p[0]), Math.min(v0[2], p[1]), Math.max(v0[3], p[1])]; });
        const m0 = Math.max(v0[1] - v0[0], v0[3] - v0[2]) * 0.1; v0 = [v0[0] - m0, v0[1] + m0, v0[2] - m0, v0[3] + m0];
        const R = repere(g, v0, E.nom);
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        coupe(arc(pf, t0, t1, 800), 50).forEach(q => M.trait(ctx, q.map(p => [R.X(p[0]), R.Y(p[1])]), C.muted, 1.4, [4, 4]));
        coupe(arc(pf, t0, t, 800), 50).forEach(q => M.trait(ctx, q.map(p => [R.X(p[0]), R.Y(p[1])]), T.chap, 2.6));
        // points stationnaires sur la période
        const st = []; for(let i = 0; i <= 2000; i++){ const u = t0 + (t1 - t0) * i / 2000, h = 1e-4, q1 = pf(u + h), q0 = pf(u - h), sp = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) / (2 * h); if(sp < 2e-2 * Math.max(1, Math.abs(t1 - t0)) / 6) st.push(u); }
        const sts = []; st.forEach(u => { if(!sts.length || u - sts[sts.length - 1] > 0.05) sts.push(u); });
        sts.forEach(u => { const q = pf(u); M.disque(ctx, R.X(q[0]), R.Y(q[1]), 5, C.accent); });
        const m = pf(t), h = 1e-4, q1 = pf(t + h), q0 = pf(t - h), d = [(q1[0] - q0[0]) / (2 * h), (q1[1] - q0[1]) / (2 * h)], k = (R.X(1) - R.X(0)) * 0.4;
        if(Math.hypot(...d) * k > 3) M.pointe(ctx, R.X(m[0]), R.Y(m[1]), R.X(m[0] + 0.4 * d[0]), R.Y(m[1] + 0.4 * d[1]), C.accent2, 2.4);
        M.disque(ctx, R.X(m[0]), R.Y(m[1]), 5.5, T.chap);
        ctx.restore();
        S.badge(sts.length ? sts.length + ' point(s) stationnaire(s) (rouge) : M\'(t) = 0, à étudier localement' : 'Aucun point stationnaire : tangente dirigée par M\'(t) en tout point');
        S.info([['Courbe', E.nom + (E.ab ? ', a = ' + a + ', b = ' + b : '')], ['M(t)', '(' + nb(m[0], 3) + ' ; ' + nb(m[1], 3) + '), t = ' + nb(t, 3)], ['Vitesse M\'(t) (bleu)', '(' + nb(d[0], 3) + ' ; ' + nb(d[1], 3) + ')'], ['‖M\'(t)‖', nb(Math.hypot(...d), 4)], ['Points stationnaires', sts.slice(0, 4).map(u => 't = ' + nb(u, 2)).join(' ; ') || 'aucun']]);
        return { n: sts.length };
      }

      if(mode === 'local'){
        const E = STAT[P.st], z = Math.pow(10, P.zoom), t0 = E.t0, m0 = E.p(t0);
        const D = derivees(E.p, t0), dmax = Math.max(1, ...D.map(x => Math.hypot(...x))), nz = D.map(d => Math.hypot(...d) > 2e-3 * dmax);
        let p = 0; for(let k = 0; k < 5; k++) if(nz[k]){ p = k + 1; break; }
        let q = 0; if(p) for(let k = p; k < 5; k++){ const a = D[p - 1], b = D[k]; if(nz[k] && Math.abs(a[0] * b[1] - a[1] * b[0]) > 1e-3 * Math.hypot(...a) * Math.hypot(...b)){ q = k + 1; break; } }
        const L = 1.2 / z, g2 = g;
        const R = repere(g2, [m0[0] - L, m0[0] + L, m0[1] - L, m0[1] + L], 'voisinage de M₀ : ' + E.nom + ' (zoom × ' + nb(z, 0) + ')');
        ctx.save(); ctx.beginPath(); ctx.rect(g2.x, g2.y, g2.l, g2.h); ctx.clip();
        const span = Math.max(0.6, 1.5 / Math.sqrt(z));
        M.trait(ctx, arc(E.p, t0 - span, t0, 400).map(r => [R.X(r[0]), R.Y(r[1])]), C.accent2, 2.4);
        M.trait(ctx, arc(E.p, t0, t0 + span, 400).map(r => [R.X(r[0]), R.Y(r[1])]), T.chap, 2.4);
        if(p){ const a = D[p - 1], na = Math.hypot(...a); M.trait(ctx, [[R.X(m0[0] - 3 * L * a[0] / na), R.Y(m0[1] - 3 * L * a[1] / na)], [R.X(m0[0] + 3 * L * a[0] / na), R.Y(m0[1] + 3 * L * a[1] / na)]], C.muted, 1.2, [6, 4]); M.pointe(ctx, R.X(m0[0]), R.Y(m0[1]), R.X(m0[0]) + 60 * a[0] / na, R.Y(m0[1]) - 60 * a[1] / na, C.accent2, 2.4); }
        if(q){ const b = D[q - 1], nbv = Math.hypot(...b); M.pointe(ctx, R.X(m0[0]), R.Y(m0[1]), R.X(m0[0]) + 60 * b[0] / nbv, R.Y(m0[1]) - 60 * b[1] / nbv, C.green, 2.4); }
        const tl = P.tl, mt = E.p(t0 + tl); M.disque(ctx, R.X(mt[0]), R.Y(mt[1]), 5, C.ink);
        M.disque(ctx, R.X(m0[0]), R.Y(m0[1]), 5, C.accent);
        ctx.restore();
        const nat = !p ? '—' : p % 2 === 1 ? (q % 2 === 0 ? 'point ordinaire (la courbe traverse la tangente ? non : elle reste d\'un côté)' : 'point d\'inflexion (la courbe traverse sa tangente)') : (q % 2 === 1 ? 'rebroussement de 1ʳᵉ espèce' : 'rebroussement de 2ᵉ espèce');
        S.badge('p = ' + p + ', q = ' + q + ' : ' + nat.replace(' (la courbe traverse la tangente ? non : elle reste d\'un côté)', ''));
        S.info([['Point M₀', '(' + nb(m0[0], 3) + ' ; ' + nb(m0[1], 3) + ')'], ['Dérivées non nulles (ordres 1 à 5)', D.map((d, i) => nz[i] ? (i + 1) : null).filter(Boolean).join(', ') || 'aucune'], ['p : première dérivée non nulle (a, bleu)', p ? String(p) : '—'], ['q : première non colinéaire à a (b, vert)', q ? String(q) : 'non trouvé (ordre > 5)'], ['Allure', p % 2 === 1 ? (q % 2 === 0 ? 'point ordinaire' : 'inflexion') : (q % 2 === 1 ? 'rebroussement 1ʳᵉ espèce' : 'rebroussement 2ᵉ espèce')]]);
        return { p, q };
      }

      if(mode === 'branches'){
        const E = BRS[P.br], tb = P.tb;
        const R = repere(g, E.v, E.nom);
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        const sing = E.sing.filter(s => isFinite(s.t)).map(s => s.t).concat(P.br === 'folium' ? [] : []);
        const bornes = [-40].concat(sing.flatMap(s => [s - 1e-3, s + 1e-3]), [40]);
        for(let i = 0; i < bornes.length; i += 2) coupe(arc(E.p, bornes[i], bornes[i + 1], 1500), 200).forEach(q => M.trait(ctx, q.map(p => [R.X(p[0]), R.Y(p[1])]), T.chap, 2.2));
        // paramètre : on s'approche de chaque valeur singulière
        const tv = tb;
        const m = E.p(tv);
        if(isFinite(m[0]) && isFinite(m[1])) M.disque(ctx, R.X(m[0]), R.Y(m[1]), 5.5, C.ink);
        // asymptotes numériques : limites de y/x et de y − ax à l'approche de chaque singularité
        const res = E.sing.map(s => {
          const near = isFinite(s.t) ? [s.t - 1e-5, s.t + 1e-5] : [1e5, -1e5];
          const pts = near.map(E.p), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
          if(xs.every(x => Math.abs(x) < 1e3)) return { s, type: 'verticale', a: null, b: (xs[0] + xs[1]) / 2 };
          if(ys.every(y => Math.abs(y) < 1e3)) return { s, type: 'horizontale', a: 0, b: (ys[0] + ys[1]) / 2 };
          // pente : y/x au plus près de la singularité ; ordonnée à l'origine : y − ax un peu plus loin (erreurs d'arrondi)
          const qa = E.p(isFinite(s.t) ? s.t - 1e-9 : 1e9), a = qa[1] / qa[0], q1 = E.p(isFinite(s.t) ? s.t - 1e-4 : 1e4), b = q1[1] - a * q1[0];
          return Math.abs(a) > 1e3 ? { s, type: 'branche parabolique', a } : { s, type: 'oblique', a, b };
        });
        res.forEach(r => {
          if(r.type === 'verticale'){ M.trait(ctx, [[R.X(r.b), g.y], [R.X(r.b), g.y + g.h]], C.green, 1.6, [6, 4]); }
          else if(r.type === 'oblique' || r.type === 'horizontale'){ const o = R.o; M.trait(ctx, [[R.X(o.xmin), R.Y(r.a * o.xmin + r.b)], [R.X(o.xmax), R.Y(r.a * o.xmax + r.b)]], C.accent2, 1.6, [6, 4]); }
        });
        ctx.restore();
        S.badge('Branche infinie : si y/x → a et y − ax → b, la droite y = ax + b est asymptote ; si x → x₀ fini, asymptote verticale');
        const L = res.map(r => r.s.nom + ' : ' + (r.type === 'verticale' ? 'x = ' + nb(r.b, 3) : r.type === 'branche parabolique' ? 'branche parabolique' : 'y = ' + nb(r.a, 3) + ' x ' + (r.b < 0 ? '− ' : '+ ') + nb(Math.abs(r.b), 3)));
        S.info([['Courbe', E.nom], ['M(t)', isFinite(m[0]) ? '(' + nb(m[0], 3) + ' ; ' + nb(m[1], 3) + '), t = ' + nb(tv, 2) : 'non défini'], ['Asymptote 1', L[0] || '—'], ['Asymptote 2', L[1] || '—'], ['Asymptote 3', L[2] || '—']]);
        return { n: res.length };
      }
    }
  });
  if(dessiner) window.drawCourbesParam = dessiner;
})();
