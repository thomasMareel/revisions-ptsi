/* ===== Intégration sur un segment, 2ᵉ année (integ2a, préfixe i2a) =====
   dépend : trace-maths
   Schémas interactifs du cours (§2 : sommes de Riemann à gauche, à droite, au milieu et trapèzes pour
   ∫₀¹ dx/(1 + x) ; §3 : F(x) = ∫ de x à 2x de exp(−t²) dt ; §5 : polynômes de Taylor de cos et inégalité
   de Taylor-Lagrange ; §7 : intégrales de Wallis) et simulateur « Intégration » (drawI2a) : méthodes des
   rectangles et des trapèzes et ordre de l'erreur, formule de Taylor et majoration du reste,
   inégalité de Cauchy-Schwarz par le trinôme P(λ) = ∫ (f + λg)². Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, ind = M.ind, fact = M.fact, simp = M.simpson;
  const dec = v => v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2;
  const fm = v => nb(v, dec(v));
  const PI = Math.PI;
  // somme approchée de ∫ₐᵇ f par une méthode à n subdivisions
  const somme = (f, a, b, n, m) => { const h = (b - a) / n; let s = 0; for(let k = 0; k < n; k++){ const x = a + k * h; s += m === 'gauche' ? f(x) : m === 'droite' ? f(x + h) : m === 'milieu' ? f(x + h / 2) : (f(x) + f(x + h)) / 2; } return s * h; };
  const NOMS = { gauche: 'rectangles à gauche', droite: 'rectangles à droite', milieu: 'point milieu', trapezes: 'trapèzes' };

  /* ---------- §2 : sommes de Riemann ---------- */
  I.figure('i2a-riemann', {
    titre: 'Sommes de Riemann et méthode des trapèzes pour ∫ de 0 à 1 de dx/(1 + x) = ln 2',
    vue: [560, 270], vueEtroite: [360, 440],
    reglages: [
      { id: 'n', lib: 'Nombre de subdivisions n', min: 1, max: 20, pas: 1, val: 6, fmt: v => nb(v, 0) },
      { id: 'm', type: 'choix', lib: 'Méthode', options: [['gauche', 'à gauche'], ['droite', 'à droite'], ['milieu', 'point milieu'], ['trapezes', 'trapèzes']], val: 'gauche' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, n = P.n, m = P.m, F = x => 1 / (1 + x);
      const g = Nn ? { x: 40, y: 36, l: 296, h: 240 } : { x: 40, y: 30, l: 320, h: 210 };
      const R = M.repere(f, g, { xmin: 0, xmax: 1.08, ymin: 0, ymax: 1.1, gx: [0.25, 0.5, 0.75, 1], gy: [0.5, 1], fx: fm, fy: fm, nomX: 'x' });
      const h = 1 / n;
      for(let k = 0; k < n; k++){
        const x = k * h, y0 = F(x), y1 = F(x + h);
        if(m === 'trapezes'){ const q = [[R.X(x), R.Y(0)], [R.X(x), R.Y(y0)], [R.X(x + h), R.Y(y1)], [R.X(x + h), R.Y(0)]]; el('polygon', { points: I.pts(q), class: 'fl-accent-soft' }); el('polygon', { points: I.pts(q), class: 'sk-accent', 'stroke-width': 1.2 }); }
        else { const y = m === 'gauche' ? y0 : m === 'droite' ? y1 : F(x + h / 2); el('rect', { x: R.X(x), y: R.Y(y), width: R.X(x + h) - R.X(x), height: R.Y(0) - R.Y(y), class: 'fl-accent-soft' }); el('rect', { x: R.X(x), y: R.Y(y), width: R.X(x + h) - R.X(x), height: R.Y(0) - R.Y(y), class: 'sk-accent', 'stroke-width': 1.2 }); }
      }
      M.trace(f, R, F, 0, 1.06, { cls: 'sk-chap', w: 2.4 });
      const s = somme(F, 0, 1, n, m), e = s - Math.LN2;
      const tx = Nn ? 14 : 384, ty = Nn ? 316 : 60, dy = 21;
      texte(f.svg, tx, ty, NOMS[m] + ', n = ' + n, { class: 'lab-b lab-accent' });
      texte(f.svg, tx, ty + dy, 'somme ≈ ' + nb(s, 5), { class: 'lab-b' });
      texte(f.svg, tx, ty + 2 * dy, 'ln 2 ≈ 0,69315', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, 'erreur ' + (e >= 0 ? '+' : '−') + sci(Math.abs(e), 1), { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, m === 'gauche' || m === 'droite' ? 'erreur en 1/n' : 'erreur en 1/n²', { class: 'lab-b ' + (m === 'gauche' || m === 'droite' ? 'lab-accent' : 'lab-green') });
      return {};
    }
  });

  /* ---------- §3 : intégrale fonction de ses bornes ---------- */
  const G = x => simp(t => Math.exp(-t * t), x, 2 * x, 60);
  const X0 = Math.sqrt(Math.LN2 / 3);
  I.figure('i2a-bornes', {
    titre: 'F(x) = ∫ de x à 2x de exp(−t²) dt : aire entre x et 2x, et graphe de F',
    vue: [560, 290], vueEtroite: [360, 520],
    reglages: [{ id: 'x', lib: 'Variable x', min: -2.5, max: 2.5, pas: 0.01, val: 0.6, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, x = P.x;
      const g1 = Nn ? { x: 30, y: 36, l: 306, h: 170 } : { x: 30, y: 30, l: 236, h: 186 };
      const g2 = Nn ? { x: 46, y: 260, l: 290, h: 170 } : { x: 320, y: 30, l: 224, h: 186 };
      const R1 = M.repere(f, g1, { xmin: -3, xmax: 3, ymin: 0, ymax: 1.15, gx: [-2, -1, 1, 2], gy: [1], fx: fm, fy: fm, nomX: 't' });
      const a = Math.min(x, 2 * x), b = Math.max(x, 2 * x);
      if(b > a) M.aire(f, R1, t => Math.exp(-t * t), a, b, x >= 0 ? 'fl-accent-soft' : 'fl-accent2-soft');
      M.trace(f, R1, t => Math.exp(-t * t), -3, 3, { cls: 'sk-chap', w: 2.2 });
      [[x, 'x'], [2 * x, '2x']].forEach(([v, s]) => { if(v >= -3 && v <= 3){ el('line', { x1: R1.X(v), y1: R1.Y(0), x2: R1.X(v), y2: R1.Y(1.1), class: 'sk-dash' }); texte(f.svg, R1.X(v), R1.Y(1.1) - 4, s, { class: 'lab-it', 'text-anchor': 'middle' }); } });
      const R2 = M.repere(f, g2, { xmin: -2.6, xmax: 2.6, ymin: -0.35, ymax: 0.35, gx: [-2, -1, 1, 2], gy: [-0.3, 0.3], fx: fm, fy: fm, nomX: 'x', nomY: 'F' });
      M.trace(f, R2, G, -2.6, 2.6, { cls: 'sk-accent', w: 2.2, n: 200 });
      [X0, -X0].forEach(v => el('line', { x1: R2.X(v), y1: R2.Y(0), x2: R2.X(v), y2: R2.Y(G(v)), class: 'sk-dash' }));
      const Fx = G(x);
      M.point(f, R2, x, Fx, 'fl-chap', 5.5);
      const ty = Nn ? 472 : 256, tx = Nn ? 14 : 30;
      texte(f.svg, tx, ty, 'F(' + nb(x, 2) + ') ≈ ' + nb(Fx, 4) + ' ; F\'(x) = 2 exp(−4x²) − exp(−x²) = ' + (Nn ? '' : nb(2 * Math.exp(-4 * x * x) - Math.exp(-x * x), 3)), { class: 'lab-b' });
      if(Nn) texte(f.svg, tx, ty + 20, 'F\'(x) ≈ ' + nb(2 * Math.exp(-4 * x * x) - Math.exp(-x * x), 3) + ', maximum en x₀ ≈ 0,48', { class: 'lab-muted' });
      else texte(f.svg, tx, ty + 20, 'F impaire, maximale en x₀ = √(ln 2/3) ≈ 0,48 (tirets), de limite nulle en ±∞', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §5 : formules de Taylor ---------- */
  const Tcos = (n, x) => { let s = 0, t = 1; for(let k = 0; 2 * k <= n; k++){ s += t; t *= -x * x / ((2 * k + 1) * (2 * k + 2)); } return s; };
  I.figure('i2a-taylor', {
    titre: 'Polynômes de Taylor de cos en 0 et inégalité de Taylor-Lagrange',
    vue: [560, 270], vueEtroite: [360, 440],
    reglages: [
      { id: 'n', lib: 'Ordre n', min: 0, max: 24, pas: 2, val: 6, fmt: v => nb(v, 0) },
      { id: 'x', lib: 'Point x', min: 0, max: 7, pas: 0.05, val: 3, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, n = P.n, x = P.x;
      const g = Nn ? { x: 36, y: 36, l: 300, h: 240 } : { x: 36, y: 30, l: 330, h: 210 };
      const R = M.repere(f, g, { xmin: -1, xmax: 7.5, ymin: -2.2, ymax: 2.2, gx: [1, 2, 3, 4, 5, 6, 7], gy: [-2, -1, 1, 2], nomX: 'x' });
      const bd = t => Math.pow(Math.abs(t), n + 1) / fact(n + 1);
      M.trace(f, R, t => Math.cos(t) + bd(t), -1, 7.5, { cls: 'sk-green', w: 1.2, tiret: '5 4' });
      M.trace(f, R, t => Math.cos(t) - bd(t), -1, 7.5, { cls: 'sk-green', w: 1.2, tiret: '5 4' });
      M.trace(f, R, Math.cos, -1, 7.5, { cls: 'sk-ink', w: 2 });
      M.trace(f, R, t => Tcos(n, t), -1, 7.5, { cls: 'sk-chap', w: 2.4 });
      el('line', { x1: R.X(x), y1: g.y, x2: R.X(x), y2: g.y + g.h, class: 'sk-dash' });
      const tv = Tcos(n, x);
      if(Math.abs(tv) <= 2.2) M.point(f, R, x, tv, 'fl-chap', 4.5);
      M.point(f, R, x, Math.cos(x), 'fl-ink', 3.5);
      const tx = Nn ? 14 : 384, ty = Nn ? 316 : 60, dy = 21;
      texte(f.svg, tx, ty, 'T' + ind(n) + ' : ordre ' + n + ' (couleur)', { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + dy, 'en x = ' + nb(x, 2) + ' :', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, '|cos x − Tₙ(x)| = ' + sci(Math.abs(Math.cos(x) - tv), 1), { class: 'lab-b' });
      texte(f.svg, tx, ty + 3 * dy, '≤ |x|ⁿ⁺¹/(n + 1)! = ' + sci(bd(x), 1), { class: 'lab-green' });
      texte(f.svg, tx, ty + 4 * dy, 'tirets verts : cos ± majorant', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §7 : intégrales de Wallis ---------- */
  const wallis = n => { let a = PI / 2, b = 1; if(n === 0) return a; for(let k = 2; k <= n; k++){ const c = (k - 1) / k * a; a = b; b = c; } return b; };
  I.figure('i2a-wallis', {
    titre: 'Intégrales de Wallis : sinⁿ s\'écrase vers 0 sauf près de π/2, et Wₙ ~ √(π/(2n))',
    vue: [560, 260], vueEtroite: [360, 430],
    reglages: [{ id: 'n', lib: 'Exposant n', min: 1, max: 60, pas: 1, val: 8, fmt: v => nb(v, 0) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, n = P.n;
      const g = Nn ? { x: 36, y: 36, l: 300, h: 230 } : { x: 36, y: 30, l: 320, h: 196 };
      const R = M.repere(f, g, { xmin: 0, xmax: PI / 2 + 0.08, ymin: 0, ymax: 1.08, gx: [PI / 8, PI / 4, 3 * PI / 8, PI / 2], gy: [0.5, 1], fx: v => ({ 1: 'π/8', 2: 'π/4', 3: '3π/8', 4: 'π/2' })[Math.round(v / (PI / 8))], fy: fm, nomX: 't' });
      const s = t => Math.pow(Math.sin(t), n);
      M.aire(f, R, s, 0, PI / 2, 'fl-accent-soft');
      [1, 2].forEach(k => { if(k < n) M.trace(f, R, t => Math.pow(Math.sin(t), k), 0, PI / 2, { cls: 'sk-muted', w: 1.2 }); });
      M.trace(f, R, s, 0, PI / 2, { cls: 'sk-chap', w: 2.4 });
      const W = wallis(n), eq = Math.sqrt(PI / (2 * n));
      const tx = Nn ? 14 : 384, ty = Nn ? 310 : 60, dy = 21;
      texte(f.svg, tx, ty, 'W' + ind(n) + ' = ∫ sinⁿ ≈ ' + nb(W, 5), { class: 'lab-b lab-accent' });
      texte(f.svg, tx, ty + dy, 'Wₙ = (n − 1)/n · Wₙ₋₂', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, '√(π/(2n)) ≈ ' + nb(eq, 5), { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, 'rapport ≈ ' + nb(W / eq, 4) + ' → 1', { class: 'lab-b' });
      texte(f.svg, tx, ty + 4 * dy, 'n Wₙ Wₙ₋₁ = π/2', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const FONC = {
    inv: { f: x => 1 / (1 + x), a: 0, b: 1, I: Math.LN2, nom: '1/(1 + x) sur [0, 1]', Is: 'ln 2' },
    atan: { f: x => 1 / (1 + x * x), a: 0, b: 1, I: PI / 4, nom: '1/(1 + x²) sur [0, 1]', Is: 'π/4' },
    sin: { f: Math.sin, a: 0, b: PI, I: 2, nom: 'sin x sur [0, π]', Is: '2' },
    exp: { f: Math.exp, a: 0, b: 1, I: Math.E - 1, nom: 'eˣ sur [0, 1]', Is: 'e − 1' },
    rac: { f: Math.sqrt, a: 0, b: 1, I: 2 / 3, nom: '√x sur [0, 1] (non dérivable en 0)', Is: '2/3' }
  };
  const TAY = {
    exp: { f: Math.exp, d: (k, a) => Math.exp(a), M: (k, a, x) => Math.exp(Math.max(a, x)), nom: 'eˣ', v: [-3, 3, -2, 12] },
    sin: { f: Math.sin, d: (k, a) => [Math.sin(a), Math.cos(a), -Math.sin(a), -Math.cos(a)][k % 4], M: () => 1, nom: 'sin x', v: [-7, 7, -2.5, 2.5] },
    ln: { f: x => x > -1 ? Math.log(1 + x) : NaN, d: (k, a) => k === 0 ? Math.log(1 + a) : (k % 2 ? 1 : -1) * fact(k - 1) / Math.pow(1 + a, k), M: (k, a, x) => fact(k - 1) / Math.pow(1 + Math.min(a, x), k), nom: 'ln(1 + x)', v: [-0.9, 3, -2.5, 1.8] }
  };
  const CS = {
    ln2: { f: t => Math.sqrt(t), g: t => 1 / Math.sqrt(t), a: 1, b: 2, nf: '√t', ng: '1/√t', intv: '[1, 2]' },
    moy: { f: null, g: t => 1, a: 0, b: 1, nf: 'tᵖ', ng: '1', intv: '[0, 1]' },
    colin: { f: t => Math.sin(PI * t), g: null, a: 0, b: 1, nf: 'sin(πt)', ng: '2 sin(πt) + ε t', intv: '[0, 1]' }
  };

  const dessiner = M.simulateur('i2a', {
    mode: 'riemann',
    modes: { riemann: ['fr', 'mt', 'n'], taylor: ['ft', 'ord', 'a', 'xt'], cs: ['pair', 'p', 'eps'] },
    fmt: { n: v => nb(v, 0), ord: v => nb(v, 0), a: v => nb(v, 2), xt: v => nb(v, 2), p: v => nb(v, 2), eps: v => nb(v, 2) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T;
      const gA = { x: 58, y: 44, l: W - 90, h: (H - 120) * 0.52 }, gB = { x: 58, y: gA.y + gA.h + 58, l: W - 90, h: (H - 120) * 0.48 };
      const clip = g => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y - 3, g.l, g.h + 6); ctx.clip(); };

      if(mode === 'riemann'){
        const E = FONC[P.fr], m = P.mt, n = P.n, h = (E.b - E.a) / n;
        const vals = []; for(let i = 0; i <= 100; i++) vals.push(E.f(E.a + (E.b - E.a) * i / 100));
        const yb = Math.max(...vals) * 1.15, pas = I.pasRond(yb / 3), gy = []; for(let v = 0; v <= yb + 1e-9; v += pas) gy.push(+v.toFixed(10));
        const gx = []; const px = I.pasRond((E.b - E.a) / 4); for(let v = E.a; v <= E.b + 1e-9; v += px) gx.push(+v.toFixed(10));
        const RA = M.repereToile(T, gA, { xmin: E.a, xmax: E.b + (E.b - E.a) * 0.04, ymin: 0, ymax: yb, gx, gy, fx: fm, fy: fm, nomX: 'x', titre: 'f(x) = ' + E.nom + ' : ' + NOMS[m] + ', n = ' + n });
        ctx.fillStyle = C.accent; ctx.strokeStyle = C.accent; ctx.lineWidth = 1;
        for(let k = 0; k < n; k++){
          const x = E.a + k * h, y0 = E.f(x), y1 = E.f(x + h);
          ctx.beginPath();
          if(m === 'trapezes'){ ctx.moveTo(RA.X(x), RA.Y(0)); ctx.lineTo(RA.X(x), RA.Y(y0)); ctx.lineTo(RA.X(x + h), RA.Y(y1)); ctx.lineTo(RA.X(x + h), RA.Y(0)); ctx.closePath(); }
          else { const y = m === 'gauche' ? y0 : m === 'droite' ? y1 : E.f(x + h / 2); ctx.rect(RA.X(x), RA.Y(y), RA.X(x + h) - RA.X(x), RA.Y(0) - RA.Y(y)); }
          ctx.globalAlpha = 0.16; ctx.fill(); ctx.globalAlpha = 0.9; ctx.stroke(); ctx.globalAlpha = 1;
        }
        M.courbe(T, RA, E.f, E.a, E.b, T.chap, 2.4);
        // erreurs des quatre méthodes, échelles logarithmiques
        const RB = M.repereToile(T, gB, { xmin: 0, xmax: 3, ymin: -9, ymax: 0, gx: [0, 1, 2, 3], gy: [-9, -6, -3, 0], fx: v => nb(Math.pow(10, v), 0), fy: v => '10' + M.exp(v), axeY: 0, axeX: -9, nomX: 'n', titre: 'erreur |somme − intégrale| en fonction de n (échelles logarithmiques)' });
        clip(gB);
        const cols = { gauche: C.accent, droite: C.amber, milieu: C.green, trapezes: C.accent2 };
        Object.keys(NOMS).forEach(k => { const q = []; for(let i = 0; i <= 60; i++){ const nn = Math.max(1, Math.round(Math.pow(10, 3 * i / 60))); const e = Math.abs(somme(E.f, E.a, E.b, nn, k) - E.I); q.push([RB.X(Math.log10(nn)), RB.Y(Math.max(-9.5, Math.log10(Math.max(e, 1e-12))))]); } M.trait(ctx, q, cols[k], k === m ? 3 : 1.6, k === m ? null : [5, 4]); });
        const e = Math.abs(somme(E.f, E.a, E.b, n, m) - E.I);
        M.disque(ctx, RB.X(Math.log10(n)), RB.Y(Math.max(-9.5, Math.log10(Math.max(e, 1e-12)))), 5.5, cols[m]);
        ctx.restore();
        M.legendeToile(T, gB.x + 14, gB.y + gB.h - 14 - 19 * 3, Object.keys(NOMS).map(k => [NOMS[k], cols[k], k !== m]));
        const s = somme(E.f, E.a, E.b, n, m);
        S.badge(m === 'gauche' || m === 'droite' ? 'Rectangles : erreur en O(1/n), pente −1 en échelles logarithmiques' : 'Point milieu et trapèzes : erreur en O(1/n²), pente −2' + (P.fr === 'rac' ? ' (dégradée ici : √x n\'est pas dérivable en 0)' : ''));
        S.info([['Intégrale exacte', E.Is + ' ≈ ' + nb(E.I, 6)], ['Somme (' + NOMS[m] + ')', nb(s, 6)], ['Erreur', sci(Math.abs(s - E.I), 2)], ['Erreur × n', nb(Math.abs(s - E.I) * n, 4)], ['Erreur × n²', nb(Math.abs(s - E.I) * n * n, 4)]]);
        return { e };
      }

      if(mode === 'taylor'){
        const E = TAY[P.ft], n = P.ord, a = E === TAY.ln ? Math.max(-0.5, P.a) : P.a, x = P.xt, [xa, xb, ya, yb] = E.v;
        const co = []; for(let k = 0; k <= n; k++) co.push(E.d(k, a) / fact(k));
        const Tn = t => { let s = 0; for(let k = n; k >= 0; k--) s = s * (t - a) + co[k]; return s; };
        const RA = M.repereToile(T, gA, { xmin: xa, xmax: xb, ymin: ya, ymax: yb, gx: [-6, -4, -3, -2, -1, 0, 1, 2, 3, 4, 6].filter(v => v >= xa && v <= xb), gy: [-2, 0, 2, 4, 8, 12].filter(v => v >= ya && v <= yb), fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'x', titre: 'f(x) = ' + E.nom + ' (noir) et son polynôme de Taylor d\'ordre ' + n + ' en a = ' + nb(a, 2) + ' (couleur)' });
        clip(gA);
        M.courbe(T, RA, E.f, xa, xb, C.ink, 2); M.courbe(T, RA, Tn, xa, xb, T.chap, 2.4);
        M.disque(ctx, RA.X(a), RA.Y(E.f(a)), 5, C.green);
        M.trait(ctx, [[RA.X(x), gA.y], [RA.X(x), gA.y + gA.h]], C.muted, 1, [3, 3]);
        ctx.restore();
        const bound = t => E.M(n + 1, a, t) * Math.pow(Math.abs(t - a), n + 1) / fact(n + 1);
        const RB = M.repereToile(T, gB, { xmin: xa, xmax: xb, ymin: -14, ymax: 4, gx: [-6, -4, -2, 0, 2, 4, 6].filter(v => v >= xa && v <= xb), gy: [-12, -8, -4, 0, 4], fx: v => nb(v, 0), fy: v => '10' + M.exp(v), axeY: xa, axeX: -14, nomX: 'x', titre: 'erreur |f(x) − Tₙ(x)| (rouge) et majorant de Taylor-Lagrange (vert)' });
        clip(gB);
        const lg = fn => t => { const v = fn(t); return isFinite(v) && v > 0 ? Math.log10(Math.max(v, 1e-15)) : NaN; };
        M.courbe(T, RB, lg(bound), xa, xb, C.green, 2, [6, 4]);
        M.courbe(T, RB, lg(t => Math.abs(E.f(t) - Tn(t))), xa, xb, C.accent, 2.2, null, 600);
        M.trait(ctx, [[RB.X(x), gB.y], [RB.X(x), gB.y + gB.h]], C.muted, 1, [3, 3]);
        ctx.restore();
        const err = Math.abs(E.f(x) - Tn(x)), bx = bound(x);
        S.badge('|f(x) − Tₙ(x)| ≤ M |x − a|ⁿ⁺¹/(n + 1)!, avec M majorant de |f⁽ⁿ⁺¹⁾| entre a et x');
        S.info([['Point x', nb(x, 2)], ['f(x)', nb(E.f(x), 6)], ['Tₙ(x)', Math.abs(Tn(x)) > 1e5 ? sci(Tn(x), 3) : nb(Tn(x), 6)], ['Erreur', sci(err, 2)], ['Majorant de Taylor-Lagrange', sci(bx, 2)]]);
        return { ok: err <= bx * (1 + 1e-9) + 1e-14 };
      }

      if(mode === 'cs'){
        const E = CS[P.pair], p = P.p, eps = P.eps;
        ['p', 'eps'].forEach(k => { const e = S.$(k + '-ctrl'); if(e) e.style.display = (k === 'p' && P.pair === 'moy') || (k === 'eps' && P.pair === 'colin') ? '' : 'none'; });
        const f = P.pair === 'moy' ? (t => Math.pow(t, p)) : E.f, g = P.pair === 'colin' ? (t => 2 * Math.sin(PI * t) + eps * t) : E.g;
        const A = simp(t => g(t) * g(t), E.a, E.b, 400), B = simp(t => f(t) * g(t), E.a, E.b, 400), Cc = simp(t => f(t) * f(t), E.a, E.b, 400);
        const vals = []; for(let i = 0; i <= 100; i++){ const t = E.a + (E.b - E.a) * i / 100; vals.push(f(t), g(t), f(t) * g(t)); }
        const yb = Math.max(1, ...vals) * 1.1, ya = Math.min(0, ...vals) * 1.1;
        const RA = M.repereToile(T, gA, { xmin: E.a, xmax: E.b, ymin: ya, ymax: yb, gx: [E.a, (E.a + E.b) / 2, E.b], gy: [0, 1, 2].filter(v => v <= yb), fx: fm, fy: v => nb(v, 0), nomX: 't', titre: 'f = ' + (P.pair === 'moy' ? 't puissance ' + nb(p, 2) : E.nf) + ' (couleur), g = ' + E.ng + ' (bleu), produit fg (gris) sur ' + E.intv });
        clip(gA);
        M.courbe(T, RA, t => f(t) * g(t), E.a, E.b, C.muted, 1.6, [5, 4]); M.courbe(T, RA, g, E.a, E.b, C.accent2, 2.2); M.courbe(T, RA, f, E.a, E.b, T.chap, 2.4);
        ctx.restore();
        // trinôme P(λ) = Aλ² + 2Bλ + C
        const l0 = -B / A, Pm = Cc - B * B / A, span = Math.max(1.5, Math.abs(l0) * 1.6);
        const lx = [l0 - span, l0 + span], pv = l => A * l * l + 2 * B * l + Cc, top = Math.max(pv(lx[0]), pv(lx[1]));
        const RB = M.repereToile(T, gB, { xmin: lx[0], xmax: lx[1], ymin: -top * 0.15, ymax: top * 1.05, gx: [], gy: [0], fx: null, fy: v => nb(v, 0), axeY: lx[0], nomX: 'λ', titre: 'P(λ) = ∫ (f + λg)² = λ² ∫ g² + 2λ ∫ fg + ∫ f² ≥ 0 : discriminant ≤ 0' });
        clip(gB);
        M.courbe(T, RB, pv, lx[0], lx[1], C.accent, 2.4);
        M.disque(ctx, RB.X(l0), RB.Y(Pm), 5.5, Pm < 1e-9 ? C.green : C.accent);
        ctx.restore();
        const egal = Math.abs(B * B - A * Cc) < 1e-9 * Math.max(1, A * Cc);
        S.badge(egal ? 'Égalité : f et g sont colinéaires, P s\'annule en λ₀ = ' + nb(l0, 3) : '(∫ fg)² < ∫ f² · ∫ g² : P ne s\'annule pas, f et g ne sont pas colinéaires');
        S.info([['∫ fg', nb(B, 6)], ['∫ f² · ∫ g²', nb(Cc * A, 6)], ['(∫ fg)²', nb(B * B, 6)], ['Minimum de P', nb(Pm, 6) + ' en λ = ' + nb(l0, 4)], P.pair === 'ln2' ? ['Conséquence', '1 ≤ (3/2) ln 2, d\'où ln 2 ≥ 2/3'] : ['Rapport (∫ fg)² / (∫ f² ∫ g²)', nb(B * B / (A * Cc), 6)]]);
        return { egal };
      }
    }
  });
  if(dessiner) window.drawI2a = dessiner;
})();
