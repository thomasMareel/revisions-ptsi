/* ===== Équations différentielles linéaires d'ordre 2, 2ᵉ année (edo2a, préfixe ed2) =====
   dépend : trace-maths
   Schémas interactifs du cours (§3 : solutions de y'' + t y = 0 passant par un même point, une par pente
   initiale ; §5 : recollement en 0 des solutions de t²y'' − 4ty' + 6y = 0 ; §6 : sommes partielles de la
   série entière solution, de rayon 1, et solution définie sur ℝ) et simulateur « Équations d'ordre 2 »
   (drawEd2) : problème de Cauchy (solution et plan de phase), wronskien et formule de Liouville,
   réponse d'un oscillateur par la variation des constantes. Solutions calculées par Runge-Kutta 4.
   Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, PI = Math.PI, simp = M.simpson;
  const fm = v => nb(v, v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2);
  // y'' + a(t) y' + b(t) y = c(t), conditions en t0 ; renvoie les points (t, y, y') de t0 à t1 (t1 < t0 permis)
  function rk4(a, b, c, t0, y0, p0, t1, n){
    n = n || 400; const h = (t1 - t0) / n, out = [[t0, y0, p0]]; let t = t0, y = y0, p = p0;
    const F = (t, y, p) => [p, c(t) - a(t) * p - b(t) * y];
    for(let i = 0; i < n; i++){
      const k1 = F(t, y, p), k2 = F(t + h / 2, y + h / 2 * k1[0], p + h / 2 * k1[1]), k3 = F(t + h / 2, y + h / 2 * k2[0], p + h / 2 * k2[1]), k4 = F(t + h, y + h * k3[0], p + h * k3[1]);
      y += h / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); p += h / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]); t += h;
      out.push([t, y, p]);
    }
    return out;
  }
  const deuxCotes = (a, b, c, y0, p0, ta, tb, n) => rk4(a, b, c, 0, y0, p0, ta, n).reverse().concat(rk4(a, b, c, 0, y0, p0, tb, n).slice(1));
  const zero = () => 0;

  /* ---------- §3 : théorème de Cauchy ---------- */
  I.figure('ed2-cauchy', {
    titre: 'Solutions de y\'\' + t y = 0 : une seule passe par (0, y₀) avec une pente donnée',
    vue: [560, 270], vueEtroite: [360, 430],
    reglages: [
      { id: 'p', lib: 'Pente initiale y\'(0)', min: -2, max: 2, pas: 0.05, val: 0.6, fmt: v => nb(v, 2) },
      { id: 'y0', lib: 'Valeur initiale y(0)', min: -1.5, max: 1.5, pas: 0.05, val: 1, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit;
      const g = Nn ? { x: 30, y: 30, l: 310, h: 250 } : { x: 30, y: 24, l: 330, h: 222 };
      const R = M.repere(f, g, { xmin: -4, xmax: 6, ymin: -3, ymax: 3, gx: [-4, -2, 2, 4, 6], gy: [-2, -1, 1, 2], nomX: 't', nomY: 'y' });
      const a = zero, b = t => t;
      for(let k = -2; k <= 2; k += 0.5){ const s = deuxCotes(a, b, zero, P.y0, k, -4, 6, 300); M.ligne(f, R, s.map(q => [q[0], M.clamp(q[1], -3.2, 3.2)]), 'sk-muted', 1); }
      const z = deuxCotes(a, b, zero, 0, 1, -4, 6, 300);
      M.ligne(f, R, z.map(q => [q[0], M.clamp(q[1], -3.2, 3.2)]), 'sk-ink', 1.4, '5 4');
      const s = deuxCotes(a, b, zero, P.y0, P.p, -4, 6, 300);
      M.ligne(f, R, s.map(q => [q[0], M.clamp(q[1], -3.2, 3.2)]), 'sk-chap', 2.6);
      M.point(f, R, 0, P.y0, 'fl-chap', 5);
      f.el('line', M.coupe(R, { x1: R.X(-0.6), y1: R.Y(P.y0 - 0.6 * P.p), x2: R.X(0.6), y2: R.Y(P.y0 + 0.6 * P.p), class: 'sk-accent', 'stroke-width': 2 }));
      const tx = Nn ? 14 : 382, ty = Nn ? 318 : 56, dy = 21;
      texte(f.svg, tx, ty, 'y(0) = ' + nb(P.y0, 2) + ', y\'(0) = ' + nb(P.p, 2), { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + dy, 'une unique solution sur ℝ', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, 'gris : même y(0), autres pentes', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, 'tirets : y(0) = 0, y\'(0) = 1 ;', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'les courbes grises se coupent', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 5 * dy, 'en ses zéros', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §5 : recollement ---------- */
  I.figure('ed2-recollement', {
    titre: 'Recollement en 0 des solutions de t²y\'\' − 4ty\' + 6y = 0 : un espace de dimension 3',
    vue: [560, 280], vueEtroite: [360, 450],
    reglages: [
      { id: 'b2', lib: 'Coefficient b₂ (t ≥ 0)', min: -2, max: 2, pas: 0.05, val: 1, fmt: v => nb(v, 2) },
      { id: 'b1', lib: 'Coefficient b₁ (t ≤ 0)', min: -2, max: 2, pas: 0.05, val: -0.5, fmt: v => nb(v, 2) },
      { id: 'a', lib: 'Coefficient a', min: -2, max: 2, pas: 0.05, val: 0.5, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit;
      const g = Nn ? { x: 30, y: 30, l: 310, h: 250 } : { x: 30, y: 24, l: 330, h: 230 };
      const R = M.repere(f, g, { xmin: -1.6, xmax: 1.6, ymin: -2, ymax: 2, gx: [-1.5, -1, -0.5, 0.5, 1, 1.5], gy: [-2, -1, 1, 2], fx: fm, nomX: 't', nomY: 'y' });
      [[-1, 0.5], [0.5, -1], [1, 1], [-0.5, -0.5]].forEach(([b1, b2]) => M.trace(f, R, t => t <= 0 ? P.a * t * t + b1 * t * t * t : P.a * t * t + b2 * t * t * t, -1.6, 1.6, { cls: 'sk-muted', w: 1 }));
      M.trace(f, R, t => P.a * t * t + P.b1 * t * t * t, -1.6, 0, { cls: 'sk-accent2', w: 2.6 });
      M.trace(f, R, t => P.a * t * t + P.b2 * t * t * t, 0, 1.6, { cls: 'sk-accent', w: 2.6 });
      M.point(f, R, 0, 0, 'fl-ink', 4.5);
      const tx = Nn ? 14 : 382, ty = Nn ? 318 : 56, dy = 21;
      texte(f.svg, tx, ty, 't ≤ 0 : a t² + b₁ t³ (bleu)', { class: 'lab-accent2' });
      texte(f.svg, tx, ty + dy, 't ≥ 0 : a t² + b₂ t³ (rouge)', { class: 'lab-accent' });
      texte(f.svg, tx, ty + 2 * dy, 'recollement C² en 0 : même a', { class: 'lab-b' });
      texte(f.svg, tx, ty + 3 * dy, 'b₁ et b₂ libres : dimension 3', { class: 'lab-b' });
      texte(f.svg, tx, ty + 4 * dy, 'toutes : y(0) = 0, y\'(0) = 0', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 5 * dy, 'y(0) = 1 : aucune solution', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §6 : solution développable en série entière ---------- */
  I.figure('ed2-dse', {
    titre: 'Série entière solution : rayon 1, mais la solution est définie sur ℝ tout entier',
    vue: [560, 260], vueEtroite: [360, 420],
    reglages: [{ id: 'N', lib: 'Degré de la somme partielle', min: 0, max: 30, pas: 2, val: 6, fmt: v => nb(v, 0) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, N = P.N;
      const g = Nn ? { x: 30, y: 30, l: 310, h: 240 } : { x: 30, y: 24, l: 330, h: 212 };
      const R = M.repere(f, g, { xmin: -2.2, xmax: 2.2, ymin: -1.5, ymax: 1.8, gx: [-2, -1, 1, 2], gy: [-1, 1], nomX: 't', nomY: 'y' });
      el('rect', { x: R.X(-1), y: g.y, width: R.X(1) - R.X(-1), height: g.h, class: 'fl-green-soft' });
      M.trace(f, R, t => 1 / (1 + t * t), -2.2, 2.2, { cls: 'sk-ink', w: 2 });
      M.trace(f, R, t => { let s = 0, q = 1; for(let k = 0; 2 * k <= N; k++){ s += q; q *= -t * t; } return s; }, -2.2, 2.2, { cls: 'sk-chap', w: 2.4 });
      const tx = Nn ? 14 : 382, ty = Nn ? 310 : 56, dy = 21;
      texte(f.svg, tx, ty, '(1 + t²)y\'\' + 4ty\' + 2y = 0', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'y(0) = 1, y\'(0) = 0', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, 'somme partielle (couleur)', { class: 'lab-chap' });
      texte(f.svg, tx, ty + 3 * dy, 'solution 1/(1 + t²) sur ℝ (noir)', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'rayon 1 : convergence sur ]−1, 1[', { class: 'lab-green' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const EQS = {
    airy: { a: zero, b: t => t, nom: 'y\'\' + t y = 0', as: '0' },
    osc: { a: zero, b: () => 1, nom: 'y\'\' + y = 0', as: '0' },
    gauss: { a: t => t, b: () => 1, nom: 'y\'\' + t y\' + y = 0', as: 't' },
    amorti: { a: () => 0.4, b: t => 1 + 0.5 * Math.sin(t), nom: 'y\'\' + 0,4 y\' + (1 + 0,5 sin t) y = 0', as: '0,4' },
    rat: { a: t => 4 * t / (1 + t * t), b: t => 2 / (1 + t * t), nom: '(1 + t²)y\'\' + 4ty\' + 2y = 0', as: '4t/(1 + t²)' }
  };
  const SECOND = {
    un: { c: () => 1, nom: 'c(t) = 1 (force constante)' },
    echelon: { c: t => t >= 3 ? 1 : 0, nom: 'échelon en t = 3' },
    creneau: { c: t => Math.floor(t / PI) % 2 === 0 ? 1 : -1, nom: 'créneau de période 2π' },
    cos: { c: (t, W) => Math.cos(W * t), nom: 'cos(Ω t)' }
  };
  const dessiner = M.simulateur('ed2', {
    mode: 'cauchy',
    modes: { cauchy: ['eq', 'y0', 'y1'], wronskien: ['eq', 'tw'], variation: ['sm', 'om', 'Om'] },
    fmt: { y0: v => nb(v, 2), y1: v => nb(v, 2), tw: v => nb(v, 2), om: v => nb(v, 2), Om: v => nb(v, 2) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T, compact = W < 600;
      const gA = { x: 54, y: 44, l: W - 84, h: (H - 120) * 0.55 }, gB = { x: 54, y: gA.y + gA.h + 58, l: W - 84, h: (H - 120) * 0.45 };
      const clip = g => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y - 3, g.l, g.h + 6); ctx.clip(); };
      const tr = (R, pts, c, lw, ti) => M.trait(ctx, pts.map(p => [R.X(p[0]), R.Y(p[1])]), c, lw, ti);

      if(mode === 'cauchy'){
        const E = EQS[P.eq], s = deuxCotes(E.a, E.b, zero, P.y0, P.y1, -6, 8, 600);
        const ym = Math.min(8, Math.max(2, ...s.map(q => Math.abs(q[1]))) * 1.1);
        const RA = M.repereToile(T, gA, { xmin: -6, xmax: 8, ymin: -ym, ymax: ym, gx: [-6, -4, -2, 0, 2, 4, 6, 8], gy: [-ym, -ym / 2, 0, ym / 2, ym].map(v => +v.toFixed(1)), fx: fm, fy: v => nb(v, 1), nomX: 't', titre: E.nom + ' : solution de conditions initiales (y(0), y\'(0))' });
        clip(gA); tr(RA, s.map(q => [q[0], M.clamp(q[1], -ym * 1.1, ym * 1.1)]), T.chap, 2.4); ctx.restore();
        M.disque(ctx, RA.X(0), RA.Y(P.y0), 5, T.chap);
        // plan de phase (y, y')
        const pm = Math.min(10, Math.max(2, ...s.map(q => Math.max(Math.abs(q[1]), Math.abs(q[2])))) * 1.1);
        const gP = compact ? gB : { x: W / 2 - gB.h * 0.9, y: gB.y, l: gB.h * 1.8, h: gB.h };
        const RB = M.repereToile(T, gP, { xmin: -pm, xmax: pm, ymin: -pm * gP.h / gP.l, ymax: pm * gP.h / gP.l, gx: [-pm / 2, pm / 2].map(v => +v.toFixed(1)), gy: [], fx: v => nb(v, 1), fy: null, nomX: 'y', nomY: 'y\'', titre: 'plan de phase (y(t), y\'(t))' });
        clip(gP); tr(RB, s.map(q => [q[1], q[2]]), C.accent2, 1.8); M.disque(ctx, RB.X(P.y0), RB.Y(P.y1), 5, T.chap); ctx.restore();
        const at = t => s.reduce((m, q) => Math.abs(q[0] - t) < Math.abs(m[0] - t) ? q : m, s[0]);
        S.badge('Théorème de Cauchy : (y(0), y\'(0)) détermine une unique solution, définie sur tout l\'intervalle où a et b sont continues');
        S.info([['Équation', E.nom], ['Conditions initiales', 'y(0) = ' + nb(P.y0, 2) + ', y\'(0) = ' + nb(P.y1, 2)], ['y(2)', nb(at(2)[1], 5)], ['y(5)', nb(at(5)[1], 5)], ['y(−4)', nb(at(-4)[1], 5)]]);
        return {};
      }

      if(mode === 'wronskien'){
        const E = EQS[P.eq], s1 = deuxCotes(E.a, E.b, zero, 1, 0, -4, 6, 600), s2 = deuxCotes(E.a, E.b, zero, 0, 1, -4, 6, 600);
        const Wn = s1.map((q, i) => [q[0], q[1] * s2[i][2] - q[2] * s2[i][1]]);
        const ia = t => t >= 0 ? simp(E.a, 0, t, 80) : -simp(E.a, t, 0, 80);
        const ym = Math.min(6, Math.max(1.5, ...s1.concat(s2).map(q => Math.abs(q[1]))) * 1.1);
        const RA = M.repereToile(T, gA, { xmin: -4, xmax: 6, ymin: -ym, ymax: ym, gx: [-4, -2, 0, 2, 4, 6], gy: [-ym, 0, ym].map(v => +v.toFixed(1)), fx: fm, fy: v => nb(v, 1), nomX: 't', titre: E.nom + ' : base y₁ (y₁(0) = 1, y₁\'(0) = 0, bleu) et y₂ (0 ; 1, rouge)' });
        clip(gA); tr(RA, s1.map(q => [q[0], M.clamp(q[1], -ym * 1.2, ym * 1.2)]), C.accent2, 2.2); tr(RA, s2.map(q => [q[0], M.clamp(q[1], -ym * 1.2, ym * 1.2)]), C.accent, 2.2);
        M.trait(ctx, [[RA.X(P.tw), gA.y], [RA.X(P.tw), gA.y + gA.h]], C.muted, 1, [3, 3]); ctx.restore();
        const wm = Math.min(20, Math.max(1.2, ...Wn.map(q => Math.abs(q[1]))) * 1.1);
        const RB = M.repereToile(T, gB, { xmin: -4, xmax: 6, ymin: 0, ymax: wm, gx: [-4, -2, 0, 2, 4, 6], gy: [0, wm / 2, wm].map(v => +v.toFixed(1)), fx: fm, fy: v => nb(v, 1), nomX: 't', titre: 'wronskien W = y₁y₂\' − y₁\'y₂ (couleur) et formule de Liouville exp(−∫ a) (tirets)' });
        clip(gB); tr(RB, Wn, T.chap, 3); const lv = []; for(let i = 0; i <= 100; i++){ const t = -4 + 10 * i / 100; lv.push([t, Math.exp(-ia(t))]); } tr(RB, lv, C.ink, 1.6, [6, 4]);
        M.trait(ctx, [[RB.X(P.tw), gB.y], [RB.X(P.tw), gB.y + gB.h]], C.muted, 1, [3, 3]); ctx.restore();
        const q = Wn.reduce((m, x) => Math.abs(x[0] - P.tw) < Math.abs(m[0] - P.tw) ? x : m, Wn[0]);
        S.badge('W ne s\'annule jamais : (y₁, y₂) est un système fondamental ; W\' = −a W, d\'où W(t) = W(0) exp(−∫ a)');
        S.info([['Équation', E.nom], ['Coefficient a(t)', E.as], ['W(t) en t = ' + nb(q[0], 2), nb(q[1], 6)], ['W(0) exp(−∫ de 0 à t de a)', nb(Math.exp(-ia(q[0])), 6)], ['W(0)', '1 (conditions (1, 0) et (0, 1))']]);
        return {};
      }

      if(mode === 'variation'){
        const Sm = SECOND[P.sm], w = P.om, Om = P.Om, c = t => Sm.c(t, Om), t1 = 20;
        const oc = S.$('Om-ctrl'); if(oc) oc.style.display = P.sm === 'cos' ? '' : 'none';
        const num = rk4(zero, () => w * w, c, 0, 0, 0, t1, 1200);
        const duh = []; for(let i = 0; i <= 200; i++){ const t = t1 * i / 200; duh.push([t, t > 0 ? simp(s => Math.sin(w * (t - s)) * c(s), 0, t, 200) / w : 0]); }
        const ym = Math.max(1, ...num.map(q => Math.abs(q[1]))) * 1.1;
        const RA = M.repereToile(T, gA, { xmin: 0, xmax: t1, ymin: -ym, ymax: ym, gx: [0, 5, 10, 15, 20], gy: [-ym, 0, ym].map(v => +v.toFixed(1)), fx: fm, fy: v => nb(v, 1), nomX: 't', titre: 'y\'\' + ω² y = c(t), y(0) = y\'(0) = 0 : Runge-Kutta (couleur) et formule intégrale (points)' });
        clip(gA); tr(RA, num.map(q => [q[0], q[1]]), T.chap, 2.6); duh.forEach((q, i) => { if(i % 4 === 0) M.disque(ctx, RA.X(q[0]), RA.Y(q[1]), 2.6, C.ink); }); ctx.restore();
        const RB = M.repereToile(T, gB, { xmin: 0, xmax: t1, ymin: -1.4, ymax: 1.4, gx: [0, 5, 10, 15, 20], gy: [-1, 0, 1], fx: fm, fy: v => nb(v, 0), nomX: 't', titre: 'excitation c(t) : ' + Sm.nom });
        const cs = []; for(let i = 0; i <= 600; i++){ const t = t1 * i / 600; cs.push([t, c(t)]); }
        clip(gB); tr(RB, cs, C.accent, 2); ctx.restore();
        const err = Math.max(...duh.map(q => { const r = num[Math.round(q[0] / t1 * 1200)]; return Math.abs(r[1] - q[1]); }));
        const reso = P.sm === 'cos' && Math.abs(Om - w) < 0.05;
        S.badge(reso ? 'Résonance : Ω = ω, l\'amplitude croît linéairement avec t' : 'Variation des constantes : y(t) = (1/ω) ∫ de 0 à t de sin(ω(t − s)) c(s) ds', reso ? 'critique' : '');
        S.info([['Pulsation propre ω', nb(w, 2)], ['Excitation', Sm.nom + (P.sm === 'cos' ? ', Ω = ' + nb(Om, 2) : '')], ['y(20) par Runge-Kutta', nb(num[num.length - 1][1], 5)], ['y(20) par la formule intégrale', nb(duh[duh.length - 1][1], 5)], ['Écart maximal entre les deux', sci(err, 1)]]);
        return {};
      }
    }
  });
  if(dessiner) window.drawEd2 = dessiner;
})();
