/* ===== Intégrales généralisées, 2ᵉ année (intgene, préfixe ig) =====
   dépend : trace-maths
   Schémas interactifs du cours (§5 : intégrales de Riemann en +∞ et en 0⁺, aire partielle et sa limite ;
   §7 : intégration terme à terme de Σ t e^(−kt) ; §8 : intégrande de Γ et aire Γ(x)) et simulateur
   « Nature d'une intégrale » (drawIg) : intégrandes du cours en échelles logarithmiques (une puissance y
   est une droite : comparaison aux fonctions de référence), intégrale partielle et sa limite ; ∫ sin t/tᵅ,
   convergente sans l'être absolument pour α ≤ 1 ; fonction Γ. Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, ind = M.ind, G = M.gamma;
  const dec = v => v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2;
  const fm = v => nb(v, dec(v));

  /* ---------- §5 : intégrales de Riemann ---------- */
  I.figure('ig-ref', {
    titre: 'Intégrales de Riemann : 1/tᵅ est intégrable en +∞ si α > 1, en 0⁺ si α < 1',
    vue: [560, 300], vueEtroite: [360, 560],
    reglages: [
      { id: 'a', lib: 'Exposant α', min: 0.2, max: 3, pas: 0.05, val: 1.5, fmt: v => nb(v, 2) },
      { id: 'u', lib: 'Borne de coupure (X ou ε)', min: 0, max: 1, pas: 0.01, val: 0.6, fmt: v => v },
      { id: 'b', type: 'choix', lib: 'Borne étudiée', options: [['inf', 'en +∞ : ∫ de 1 à X'], ['zero', 'en 0⁺ : ∫ de ε à 1']], val: 'inf' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, a = P.a, inf = P.b === 'inf';
      const X = inf ? Math.pow(10, 2 * P.u) : Math.pow(10, -3 * P.u);
      const F = x => inf ? (Math.abs(a - 1) < 1e-9 ? Math.log(x) : (Math.pow(x, 1 - a) - 1) / (1 - a)) : (Math.abs(a - 1) < 1e-9 ? -Math.log(x) : (1 - Math.pow(x, 1 - a)) / (1 - a));
      const lim = inf ? (a > 1 + 1e-9 ? 1 / (a - 1) : Infinity) : (a < 1 - 1e-9 ? 1 / (1 - a) : Infinity);
      const g1 = N ? { x: 40, y: 40, l: 296, h: 180 } : { x: 36, y: 40, l: 226, h: 196 };
      const g2 = N ? { x: 40, y: 284, l: 296, h: 160 } : { x: 330, y: 40, l: 206, h: 196 };
      const fx = t => Math.pow(t, -a);
      if(inf){
        const R = M.repere(f, g1, { xmin: 0, xmax: 12, ymin: 0, ymax: 2.2, gx: [1, 4, 8, 12], gy: [1, 2], nomX: 't', nomY: 'y' });
        M.aire(f, R, fx, 1, Math.min(X, 12), 'fl-accent-soft');
        M.trace(f, R, fx, 0.05, 12, { cls: 'sk-chap', w: 2.4 });
        if(X > 12) texte(f.svg, g1.x + g1.l - 2, R.Y(0.5), '→ X = ' + nb(X, 0), { class: 'lab-accent', 'text-anchor': 'end' });
        else el('line', { x1: R.X(X), y1: R.Y(0), x2: R.X(X), y2: R.Y(fx(X)), class: 'sk-accent', 'stroke-width': 1.6 });
        texte(f.svg, R.X(1) + 8, g1.y + 14, 'y = 1/tᵅ', { class: 'lab-chap lab-b' });
      } else {
        const R = M.repere(f, g1, { xmin: 0, xmax: 2, ymin: 0, ymax: 8, gx: [0.5, 1, 1.5, 2], gy: [2, 4, 6, 8], fx: fm, nomX: 't', nomY: 'y' });
        M.aire(f, R, fx, X, 1, 'fl-accent-soft');
        M.trace(f, R, fx, 0.002, 2, { cls: 'sk-chap', w: 2.4, n: 400 });
        el('line', { x1: R.X(X), y1: R.Y(0), x2: R.X(X), y2: R.Y(Math.min(8, fx(X))), class: 'sk-accent', 'stroke-width': 1.6 });
        texte(f.svg, R.X(1) + 8, R.Y(2.6), 'y = 1/tᵅ', { class: 'lab-chap lab-b' });
      }
      // intégrale partielle en fonction de la coupure (échelle logarithmique)
      const u2 = v => inf ? Math.pow(10, 2 * v) : Math.pow(10, -3 * v);
      const R2 = M.repere(f, g2, { xmin: 0, xmax: 1, ymin: 0, ymax: 5, gx: inf ? [0, 0.5, 1] : [0, 1 / 3, 2 / 3, 1], gy: [1, 2, 3, 4, 5], fx: v => inf ? nb(Math.pow(10, 2 * v), 0) : '10' + M.exp(Math.round(-3 * v)), nomX: inf ? 'X' : 'ε', origine: false });
      if(isFinite(lim) && lim <= 5){ el('line', { x1: g2.x, y1: R2.Y(lim), x2: g2.x + g2.l, y2: R2.Y(lim), class: 'sk-green', 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }); }
      M.trace(f, R2, v => F(u2(v)), 0, 1, { cls: 'sk-accent', w: 2.2 });
      const Fx = F(X);
      if(Fx <= 5) M.point(f, R2, P.u, Fx, 'fl-accent', 5);
      texte(f.svg, g2.x + 8, g2.y - 10, inf ? 'aire de 1 à X (X en échelle log.)' : 'aire de ε à 1 (ε en échelle log.)', { class: 'lab-muted' });
      const ty = N ? 496 : 266, ok = isFinite(lim);
      texte(f.svg, N ? 14 : 36, ty, (inf ? 'α = ' + nb(a, 2) + (ok ? ' > 1 : converge' : ' ≤ 1 : diverge') : 'α = ' + nb(a, 2) + (ok ? ' < 1 : converge' : ' ≥ 1 : diverge')), { class: 'lab-b ' + (ok ? 'lab-green' : 'lab-accent') });
      texte(f.svg, N ? 14 : 36, ty + 20, ok ? (inf ? 'aire totale 1/(α − 1) = ' : 'aire totale 1/(1 − α) = ') + nb(lim, 2) + ' ; aire partielle ' + nb(Fx, 2) : 'aire partielle ' + nb(Fx, 2) + ', non bornée', { class: 'lab-muted' });
      return { valeurs: { u: inf ? 'X = ' + nb(X, X < 10 ? 2 : 1) : 'ε = ' + (X < 0.01 ? sci(X, 1) : nb(X, 3)) } };
    }
  });

  /* ---------- §7 : intégration terme à terme ---------- */
  I.figure('ig-terme', {
    titre: 'Intégration terme à terme : les aires des sommes partielles croissent vers π²/6',
    vue: [560, 270], vueEtroite: [360, 430],
    reglages: [{ id: 'n', lib: 'Nombre de termes N', min: 1, max: 40, pas: 1, val: 2, fmt: v => nb(v, 0) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, n = P.n;
      const g = Nn ? { x: 40, y: 46, l: 296, h: 230 } : { x: 40, y: 40, l: 320, h: 196 };
      const R = M.repere(f, g, { xmin: 0, xmax: 6, ymin: 0, ymax: 1.1, gx: [1, 2, 3, 4, 5, 6], gy: [0.5, 1], fx: fm, fy: fm, nomX: 't' });
      const SN = t => { let s = 0; for(let k = 1; k <= n; k++) s += t * Math.exp(-k * t); return s; };
      const S = t => t < 1e-9 ? 1 : t / Math.expm1(t);
      M.aire(f, R, SN, 0, 6, 'fl-accent-soft');
      M.trace(f, R, S, 0, 6, { cls: 'sk-ink', w: 2, tiret: '7 4' });
      M.trace(f, R, SN, 0, 6, { cls: 'sk-chap', w: 2.4 });
      M.trace(f, R, t => t * Math.exp(-n * t), 0, 6, { cls: 'sk-muted', w: 1.4 });
      let aire = 0; for(let k = 1; k <= n; k++) aire += 1 / (k * k);
      const z2 = Math.PI * Math.PI / 6, tx = Nn ? 14 : 382, ty = Nn ? 318 : 70, dy = 21;
      texte(f.svg, tx, ty, 'S' + ind(n) + '(t) = Σ t e⁻ᵏᵗ, k = 1 à ' + n, { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + dy, 'limite S(t) = t/(eᵗ − 1) (tirets)', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, 'aire de S' + ind(n) + ' = Σ 1/k² = ' + nb(aire, 4), { class: 'lab-accent' });
      texte(f.svg, tx, ty + 3 * dy, 'aire de S = π²/6 ≈ ' + nb(z2, 4), { class: 'lab-b' });
      texte(f.svg, tx, ty + 4 * dy, 'écart ' + nb(z2 - aire, 4) + ' (≈ 1/N)', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §8 : fonction Γ ---------- */
  I.figure('ig-gamma', {
    titre: 'Intégrande de Γ(x) : tˣ⁻¹ e⁻ᵗ, aire finie si et seulement si x > 0',
    vue: [560, 270], vueEtroite: [360, 430],
    reglages: [{ id: 'x', lib: 'Variable x de Γ(x)', min: 0.1, max: 5, pas: 0.05, val: 2.5, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, x = P.x;
      const pic = x > 1 ? Math.pow(x - 1, x - 1) * Math.exp(1 - x) : 1;
      const ymax = Math.max(1.2, Math.ceil(pic * 1.25 * 2) / 2);
      const g = Nn ? { x: 40, y: 46, l: 296, h: 230 } : { x: 40, y: 40, l: 320, h: 196 };
      const gy = []; for(let v = ymax >= 3 ? 1 : 0.5; v <= ymax + 1e-9; v += ymax >= 3 ? 1 : 0.5) gy.push(v);
      const R = M.repere(f, g, { xmin: 0, xmax: 10, ymin: 0, ymax, gx: [1, 2, 4, 6, 8, 10], gy, fx: fm, fy: fm, nomX: 't' });
      const h = t => Math.pow(t, x - 1) * Math.exp(-t);
      M.aire(f, R, h, 0.0005, 10, 'fl-accent-soft', 300);
      M.trace(f, R, h, 0.0005, 10, { cls: 'sk-chap', w: 2.4, n: 400 });
      M.point(f, R, 1, 1 / Math.E, 'fl-ink', 4);
      texte(f.svg, R.X(1) + 7, R.Y(1 / Math.E) - 7, '(1, 1/e)', { class: 'lab-muted' });
      if(x > 1){ el('line', { x1: R.X(x - 1), y1: R.Y(0), x2: R.X(x - 1), y2: R.Y(pic), class: 'sk-dash' }); }
      const tx = Nn ? 14 : 382, ty = Nn ? 318 : 70, dy = 21, gx = G(x), ent = Math.abs(x - Math.round(x)) < 1e-9;
      texte(f.svg, tx, ty, 'Γ(' + nb(x, 2) + ') = aire ≈ ' + nb(gx, 4), { class: 'lab-b lab-accent' });
      texte(f.svg, tx, ty + dy, ent ? 'x entier : Γ(' + Math.round(x) + ') = ' + (Math.round(x) - 1) + '! = ' + nb(gx, 0) : 'Γ(x + 1) = x Γ(x) = ' + nb(x * gx, 4), { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, x > 1 ? 'maximum en t = x − 1 = ' + nb(x - 1, 2) : 'en 0⁺ : tˣ⁻¹ → +∞, mais', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, x > 1 ? 'en +∞ : e⁻ᵗ l\'emporte' : 'intégrable car 1 − x < 1', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  // intégrandes du cours : intervalle, bornes à étudier, fonction de comparaison et valeur
  const NAT = {
    ln: { f: t => Math.log1p(t) / Math.pow(t, 1.5), a: 0, b: Infinity, nom: 'ln(1 + t)/(t√t) sur ]0, +∞[', g0: [t => Math.pow(t, -0.5), '1/√t en 0⁺ (équivalent)'], gi: [t => Math.pow(t, -1.25), '1/t⁵⁄⁴ en +∞ (f = o)'], val: 2 * Math.PI, vs: '2π', ok: true },
    expm1: { f: t => 1 / Math.expm1(t), a: 0, b: 1, nom: '1/(eᵗ − 1) sur ]0, 1]', g0: [t => 1 / t, '1/t en 0⁺ (équivalent)'], val: null, ok: false },
    gauss: { f: t => Math.exp(-t * t), a: 0, b: Infinity, borneA: false, nom: 'exp(−t²) sur [0, +∞[', gi: [t => Math.pow(t, -2), '1/t² en +∞ (t² f → 0)'], val: Math.sqrt(Math.PI) / 2, vs: '√π/2', ok: true },
    tlnt: { f: t => 1 / (t * Math.log(t)), a: 2, b: Infinity, nom: '1/(t ln t) sur [2, +∞[', gi: [t => 1 / t, '1/t : f = o(1/t), insuffisant'], val: null, ok: false },
    racine: { f: t => 1 / (Math.sqrt(t) * (1 + t * t)), a: 0, b: Infinity, nom: '1/(√t (1 + t²)) sur ]0, +∞[', g0: [t => Math.pow(t, -0.5), '1/√t en 0⁺'], gi: [t => Math.pow(t, -2.5), '1/t⁵⁄² en +∞'], val: Math.PI / Math.SQRT2, vs: 'π/√2', ok: true },
    t3: { f: t => t * t * t * Math.exp(-t), a: 0, b: Infinity, borneA: false, nom: 't³ e⁻ᵗ sur [0, +∞[', gi: [t => Math.pow(t, -2), '1/t² en +∞ (t² f → 0)'], val: 6, vs: '3! = 6', ok: true }
  };
  // ∫ de p à q en variable logarithmique (t = eˢ), adaptée aux intervalles de plusieurs décades
  const intLog = (f, p, q, n) => p >= q ? 0 : M.simpson(s => { const t = Math.exp(s); return f(t) * t; }, Math.log(p), Math.log(q), n || 300);
  const bornes = (E, u) => {
    const zero = E.a === 0 && E.borneA !== false, inf = E.b === Infinity;
    const lo = zero ? Math.pow(10, -4 * u) : (E.a === 0 ? 0 : E.a), hi = inf ? Math.max(E.a || 0, 1) * Math.pow(10, (E.a === 2 ? 6 : 4) * u) : E.b;
    return { zero, inf, lo, hi };
  };
  const partielle = (E, u) => {
    const { lo, hi } = bornes(E, u);
    if(lo === 0){ const c = Math.min(1, hi); return M.simpson(E.f, 0, c, 200) + (hi > c ? intLog(E.f, c, hi) : 0); }
    return intLog(E.f, lo, hi);
  };
  // ∫₀ˣ sin t / tᵅ : cumul par trapèzes (premier pas exact : sin t ≈ t)
  let cacheSin = null;
  function cumulSin(al){
    if(cacheSin && cacheSin.al === al) return cacheSin;
    const h = 0.004, n = Math.round(60 / h), F = new Float64Array(n + 1), Ga = new Float64Array(n + 1);
    const g = t => Math.sin(t) / Math.pow(t, al);
    F[1] = Ga[1] = Math.pow(h, 2 - al) / (2 - al);
    let p = g(h);
    for(let i = 2; i <= n; i++){ const q = g(i * h); F[i] = F[i - 1] + h * (p + q) / 2; Ga[i] = Ga[i - 1] + h * (Math.abs(p) + Math.abs(q)) / 2; p = q; }
    cacheSin = { al, h, F, Ga };
    return cacheSin;
  }

  const dessiner = M.simulateur('ig', {
    mode: 'nature',
    modes: { nature: ['ex', 'u'], absolue: ['al', 'X'], gamma: ['gx'] },
    fmt: { al: v => nb(v, 2), X: v => nb(v, 1), gx: v => nb(v, 2) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T;
      const gA = { x: 58, y: 44, l: W - 90, h: (H - 120) * 0.56 }, gB = { x: 58, y: gA.y + gA.h + 58, l: W - 90, h: (H - 120) * 0.44 };

      if(mode === 'nature'){
        const E = NAT[P.ex], { zero, inf, lo, hi } = bornes(E, P.u);
        S.$('u-val').textContent = (zero ? 'ε = ' + sci(lo, 0) : '') + (zero && inf ? ', ' : '') + (inf ? 'X = ' + sci(hi, 0) : '');
        // |f| en échelles logarithmiques sur [10⁻⁴, 10⁴]
        const ta = E.a > 0 ? Math.log10(E.a) : -4, tb = E.b === Infinity ? (E.a === 2 ? 6.6 : 4) : Math.log10(E.b);
        const vals = []; for(let i = 0; i <= 80; i++){ const t = Math.pow(10, ta + (tb - ta) * i / 80), v = E.f(t); if(v > 0 && isFinite(v)) vals.push(Math.log10(v)); }
        const ya = Math.max(-12, Math.floor(Math.min(...vals)) - 1), yb = Math.ceil(Math.max(...vals)) + 1;
        const tiq = (a, b, p) => { const t = []; for(let v = Math.ceil(a / p) * p; v <= b + 1e-9; v += p) t.push(v); return t; };
        const RA = M.repereToile(T, gA, { xmin: ta, xmax: tb, ymin: ya, ymax: yb, gx: tiq(ta, tb, tb - ta > 5 ? 2 : 1), gy: tiq(ya, yb, yb - ya > 10 ? 4 : 2), fx: v => '10' + M.exp(v), fy: v => '10' + M.exp(v), axeY: ta, axeX: ya, nomX: 't', titre: '|f(t)| en échelles logarithmiques : une puissance 1/tᵅ y est une droite de pente −α' });
        ctx.save(); ctx.beginPath(); ctx.rect(gA.x, gA.y, gA.l, gA.h); ctx.clip();
        const lgf = fn => s => { const v = fn(Math.pow(10, s)); return v > 0 && isFinite(v) ? Math.log10(v) : NaN; };
        if(E.g0) M.courbe(T, RA, lgf(E.g0[0]), ta, Math.min(tb, 1.5), C.accent2, 1.8, [6, 4]);
        if(E.gi) M.courbe(T, RA, lgf(E.gi[0]), Math.max(ta, 0), tb, C.green, 1.8, [6, 4]);
        M.courbe(T, RA, lgf(E.f), ta, tb, T.chap, 2.6);
        // zone conservée par la coupure
        ctx.fillStyle = T.chap; ctx.globalAlpha = 0.07;
        const xa = RA.X(lo > 0 ? Math.max(ta, Math.log10(lo)) : ta), xb = RA.X(hi === Infinity ? tb : Math.min(tb, Math.log10(hi)));
        ctx.fillRect(xa, gA.y, xb - xa, gA.h); ctx.globalAlpha = 1;
        ctx.restore();
        const leg = [['|f|', T.chap]]; if(E.g0) leg.push([E.g0[1], C.accent2, true]); if(E.gi) leg.push([E.gi[1], C.green, true]);
        const gauche = lgf(E.f)(ta + 0.05), haut = isFinite(gauche) && gauche > (ya + yb) / 2;
        M.legendeToile(T, gA.x + 12, haut ? gA.y + gA.h - 14 - 19 * (leg.length - 1) : gA.y + 14, leg);
        // intégrale partielle selon la coupure
        const us = [], Fs = []; for(let i = 0; i <= 50; i++){ const u = i / 50; us.push(u); Fs.push(partielle(E, u)); }
        const Fu = partielle(E, P.u), fmax = Math.max(...Fs.filter(isFinite), E.val || 0) * 1.15 || 1;
        const pas = I.pasRond(fmax / 4), gy = []; for(let v = 0; v <= fmax + 1e-9; v += pas) gy.push(+v.toFixed(10));
        const RB = M.repereToile(T, gB, { xmin: 0, xmax: 1, ymin: 0, ymax: fmax, gx: [0, 0.25, 0.5, 0.75, 1], gy, fx: null, fy: v => nb(v, pas < 1 ? 1 : 0), nomX: 'coupure', titre: 'intégrale partielle' + (zero ? ' de ε' : ' de ' + (E.a || 0)) + (inf ? ' à X' : ' à ' + E.b) + ' quand la coupure s\'éloigne' });
        if(E.val){ M.trait(ctx, [[gB.x, RB.Y(E.val)], [gB.x + gB.l, RB.Y(E.val)]], C.green, 1.6, [6, 4]); M.txt(ctx, 'valeur ' + E.vs, gB.x + gB.l - 6, RB.Y(E.val) - 11, C.green, 'right', 13, true); }
        M.trait(ctx, us.map((u, i) => [RB.X(u), RB.Y(Fs[i])]), C.accent, 2.4);
        M.disque(ctx, RB.X(P.u), RB.Y(Fu), 5.5, C.accent);
        S.badge(E.ok ? 'Intégrable : comparaison à une fonction de référence intégrable' : 'Divergente : l\'intégrale partielle n\'est pas bornée', E.ok ? '' : 'critique');
        S.info([['Intégrale étudiée', E.nom], ['Bornes à étudier', (zero ? '0⁺' : '') + (zero && inf ? ' et ' : '') + (inf ? '+∞' : '')], ['Comparaison', [E.g0 && E.g0[1], E.gi && E.gi[1]].filter(Boolean).join(' ; ')],
          ['Intégrale partielle', nb(Fu, 4)], ['Valeur de l\'intégrale', E.val ? E.vs + ' ≈ ' + nb(E.val, 4) : 'divergente : +∞']]);
        return { ok: E.ok };
      }

      if(mode === 'absolue'){
        const al = P.al, X = P.X, cs = cumulSin(al), idx = x => Math.min(cs.F.length - 1, Math.round(x / cs.h));
        const RA = M.repereToile(T, gA, { xmin: 0, xmax: 60, ymin: -1, ymax: 1.6, gx: [0, 10, 20, 30, 40, 50, 60], gy: [-1, 0, 1], fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 't', titre: 'sin t / tᵅ (couleur) et sa valeur absolue (gris)' });
        ctx.save(); ctx.beginPath(); ctx.rect(gA.x, gA.y, gA.l, gA.h); ctx.clip();
        const g = t => Math.sin(t) / Math.pow(t, al);
        M.courbe(T, RA, t => Math.abs(g(t)), 0.01, 60, C.muted, 1.4, null, 1200);
        M.courbe(T, RA, g, 0.01, 60, T.chap, 2, null, 1200);
        M.trait(ctx, [[RA.X(X), gA.y], [RA.X(X), gA.y + gA.h]], C.ink, 1, [3, 3]);
        ctx.restore();
        const Fm = Math.max(4, cs.Ga[cs.Ga.length - 1] * 1.1);
        const RB = M.repereToile(T, gB, { xmin: 0, xmax: 60, ymin: -0.5, ymax: Math.min(8, Fm), gx: [0, 10, 20, 30, 40, 50, 60], gy: [0, 1, 2, 3, 4, 6, 8].filter(v => v <= Math.min(8, Fm)), fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'X', titre: '∫ de 0 à X : de sin t/tᵅ (couleur), de |sin t|/tᵅ (gris)' });
        const lim = Math.abs(al - 1) < 1e-9 ? Math.PI / 2 : G(1 - al) * Math.cos(Math.PI * al / 2);
        ctx.save(); ctx.beginPath(); ctx.rect(gB.x, gB.y, gB.l, gB.h); ctx.clip();
        M.trait(ctx, [[gB.x, RB.Y(lim)], [gB.x + gB.l, RB.Y(lim)]], C.green, 1.4, [6, 4]);
        const qF = [], qG = []; for(let i = 1; i <= 600; i++){ const x = i / 10; qF.push([RB.X(x), RB.Y(cs.F[idx(x)])]); qG.push([RB.X(x), RB.Y(cs.Ga[idx(x)])]); }
        M.trait(ctx, qG, C.muted, 2); M.trait(ctx, qF, T.chap, 2.4);
        M.disque(ctx, RB.X(X), RB.Y(cs.F[idx(X)]), 5, T.chap);
        ctx.restore();
        const abso = al > 1;
        S.badge(abso ? 'α > 1 : |sin t|/tᵅ ≤ 1/tᵅ, convergence absolue' : 'α ≤ 1 : convergence sans convergence absolue (étude hors programme)', abso ? '' : 'critique');
        S.info([['Intégrande', 'sin t / tᵅ, α = ' + nb(al, 2)], ['∫ de 0 à X de sin t/tᵅ', nb(cs.F[idx(X)], 4)], ['∫ de 0 à X de |sin t|/tᵅ', nb(cs.Ga[idx(X)], 4) + (abso ? '' : ' (non bornée)')],
          ['Limite de ∫ sin t/tᵅ', (Math.abs(al - 1) < 1e-9 ? 'π/2 ≈ ' : 'Γ(1 − α) cos(πα/2) ≈ ') + nb(lim, 4)], ['En 0⁺', 'sin t/tᵅ ~ 1/tᵅ⁻¹, intégrable car α − 1 < 1']]);
        return { abso };
      }

      if(mode === 'gamma'){
        const x = P.gx, pic = x > 1 ? Math.pow(x - 1, x - 1) * Math.exp(1 - x) : 2, ymax = Math.max(1.2, pic * 1.2);
        const RA = M.repereToile(T, gA, { xmin: 0, xmax: 12, ymin: 0, ymax, gx: [0, 2, 4, 6, 8, 10, 12], gy: [0, ymax / 2, ymax].map(v => +v.toFixed(1)), fx: v => nb(v, 0), fy: v => nb(v, 1), nomX: 't', titre: 'intégrande tˣ⁻¹ e⁻ᵗ : l\'aire colorée vaut Γ(x)' });
        ctx.save(); ctx.beginPath(); ctx.rect(gA.x, gA.y, gA.l, gA.h); ctx.clip();
        const h = t => Math.pow(t, x - 1) * Math.exp(-t);
        M.aireToile(T, RA, h, 0.0005, 12, C.accent, 0.18, 400); M.courbe(T, RA, h, 0.0005, 12, T.chap, 2.4, null, 600);
        ctx.restore();
        const RB = M.repereToile(T, gB, { xmin: 0, xmax: 5, ymin: 0, ymax: 25, gx: [0, 1, 2, 3, 4, 5], gy: [0, 5, 10, 15, 20, 25], fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'x', titre: 'fonction Γ sur ]0, 5] : Γ(n + 1) = n! aux entiers' });
        ctx.save(); ctx.beginPath(); ctx.rect(gB.x, gB.y - 2, gB.l, gB.h + 4); ctx.clip();
        M.courbe(T, RB, G, 0.03, 5, C.accent, 2.4);
        [1, 2, 3, 4, 5].forEach(n => M.disque(ctx, RB.X(n), RB.Y(G(n)), 3.5, C.ink));
        M.disque(ctx, RB.X(x), RB.Y(Math.min(25, G(x))), 6, T.chap);
        ctx.restore();
        const gx = G(x), num = M.simpson(t => Math.pow(t, x - 1) * Math.exp(-t), 1, 60, 2000) + (x >= 1 ? M.simpson(t => Math.pow(t, x - 1) * Math.exp(-t), 0, 1, 400) : M.simpson(s => Math.exp(-Math.pow(s, 1 / x)) / x, 0, 1, 400));
        S.badge('Γ(x) converge pour tout x > 0 : en 0⁺, tˣ⁻¹ e⁻ᵗ ~ tˣ⁻¹ ; en +∞, t² · tˣ⁻¹ e⁻ᵗ → 0');
        S.info([['Γ(x)', nb(gx, 6)], ['Intégrale calculée (Simpson)', nb(num, 6)], ['Γ(x + 1) = x Γ(x)', nb(x * gx, 6)], ['Γ(1/2) = √π', nb(G(0.5), 6)], ['Minimum de Γ sur ]0, +∞[', '≈ 0,8856 en x ≈ 1,4616']]);
        return { g: gx };
      }
    }
  });
  if(dessiner) window.drawIg = dessiner;
})();
