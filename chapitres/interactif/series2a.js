/* ===== Séries numériques, 2ᵉ année (series2a, préfixe sr2) =====
   dépend : trace-maths
   Schémas interactifs du cours (§3 : comparaison série-intégrale par rectangles, constante d'Euler γ par
   deux suites adjacentes ; §4 : sommes partielles d'une série alternée encadrant la somme) et simulateur
   « Séries numériques » (drawSr2) : séries de Riemann et encadrement par des intégrales, règle de
   d'Alembert sur les exemples du cours (rapport des termes et sommes partielles), produit de Cauchy
   (eᵃ eᵇ = eᵃ⁺ᵇ, carré de la série géométrique, contre-exemple sans convergence absolue).
   Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, sci = I.sci, ind = M.ind, fact = M.fact;
  const dec = v => v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2;
  const fm = v => nb(v, dec(v));
  const GAMMA_E = 0.5772156649015329;
  // ζ(α), α > 1 (Euler-Maclaurin à partir de N = 40)
  const zeta = a => { const N = 40; let s = 0; for(let k = 1; k < N; k++) s += Math.pow(k, -a); return s + Math.pow(N, 1 - a) / (a - 1) + Math.pow(N, -a) / 2 + a * Math.pow(N, -a - 1) / 12; };
  // ∫ de p à q de dt/tᵅ
  const intR = (a, p, q) => Math.abs(a - 1) < 1e-9 ? Math.log(q / p) : (Math.pow(q, 1 - a) - Math.pow(p, 1 - a)) / (1 - a);

  /* ---------- §3 : comparaison série-intégrale ---------- */
  I.figure('sr2-comparaison', {
    titre: 'Comparaison série-intégrale : des rectangles au-dessus et au-dessous de la courbe de f décroissante',
    vue: [560, 290], vueEtroite: [360, 470],
    reglages: [
      { id: 'a', lib: 'Exposant α de f(t) = 1/tᵅ', min: 0.5, max: 2.5, pas: 0.05, val: 1, fmt: v => nb(v, 2) },
      { id: 'n', lib: 'Nombre de termes n', min: 2, max: 10, pas: 1, val: 6, fmt: v => nb(v, 0) },
      { id: 'c', type: 'choix', lib: 'Rectangles', options: [['sup', 'sur [k, k + 1] : au-dessus'], ['inf', 'sur [k − 1, k] : au-dessous']], val: 'sup' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, a = P.a, n = P.n, sup = P.c === 'sup';
      const g = Nn ? { x: 36, y: 40, l: 300, h: 230 } : { x: 36, y: 34, l: 330, h: 214 };
      const R = M.repere(f, g, { xmin: 0, xmax: 11.5, ymin: 0, ymax: 1.25, gx: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], gy: [0.5, 1], fx: v => v % 2 ? nb(v, 0) : '', fy: fm, nomX: 't' });
      const fx = t => Math.pow(t, -a);
      for(let k = 1; k <= n; k++){
        const x0 = sup ? k : k - 1, x1 = sup ? k + 1 : k;
        if(!sup && k === 1){ el('rect', { x: R.X(0), y: R.Y(1), width: R.X(1) - R.X(0), height: R.Y(0) - R.Y(1), class: 'fl-muted-soft' }); continue; }
        el('rect', { x: R.X(x0), y: R.Y(fx(k)), width: R.X(x1) - R.X(x0), height: R.Y(0) - R.Y(fx(k)), class: sup ? 'fl-accent-soft' : 'fl-green-soft' });
        el('rect', { x: R.X(x0), y: R.Y(fx(k)), width: R.X(x1) - R.X(x0), height: R.Y(0) - R.Y(fx(k)), class: sup ? 'sk-accent' : 'sk-green', 'stroke-width': 1.2 });
      }
      M.trace(f, R, fx, 0.75, 11.5, { cls: 'sk-chap', w: 2.4 });
      let Sn = 0; for(let k = 1; k <= n; k++) Sn += fx(k);
      const bas = intR(a, 1, n + 1), haut = 1 + intR(a, 1, n);
      const tx = Nn ? 14 : 384, ty = Nn ? 318 : 60, dy = 21;
      texte(f.svg, tx, ty, 'S' + ind(n) + ' = Σ 1/kᵅ ≈ ' + nb(Sn, 4), { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + dy, sup ? 'rectangles au-dessus :' : 'rectangles au-dessous :', { class: sup ? 'lab-accent' : 'lab-green' });
      texte(f.svg, tx, ty + 2 * dy, sup ? '∫ de 1 à n + 1 ≤ Sₙ' : 'Sₙ ≤ f(1) + ∫ de 1 à n', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, nb(bas, 3) + ' ≤ ' + nb(Sn, 3) + ' ≤ ' + nb(haut, 3), { class: 'lab-b' });
      texte(f.svg, tx, ty + 4 * dy, a > 1 ? 'α > 1 : Sₙ bornée, converge' : 'α ≤ 1 : ∫ → +∞, Sₙ aussi', { class: a > 1 ? 'lab-green' : 'lab-accent' });
      return {};
    }
  });

  /* ---------- §3 : constante d'Euler ---------- */
  I.figure('sr2-euler', {
    titre: 'Constante d\'Euler : Hₙ − ln n décroît, Hₙ − ln(n + 1) croît, et leur écart tend vers 0',
    vue: [560, 270], vueEtroite: [360, 440],
    reglages: [{ id: 'n', lib: 'Rang n', min: 1, max: 60, pas: 1, val: 8, fmt: v => nb(v, 0) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, n = P.n;
      const g = Nn ? { x: 46, y: 40, l: 290, h: 230 } : { x: 50, y: 34, l: 316, h: 200 };
      const R = M.repere(f, g, { xmin: 0, xmax: 61, ymin: 0.2, ymax: 1.05, gx: [10, 20, 30, 40, 50, 60], gy: [0.3, 0.5, 0.7, 0.9], fy: fm, nomX: 'n', axeY: 0, axeX: 0.2, origine: false });
      el('line', { x1: g.x, y1: R.Y(GAMMA_E), x2: g.x + g.l, y2: R.Y(GAMMA_E), class: 'sk-green', 'stroke-width': 1.6, 'stroke-dasharray': '7 4' });
      texte(f.svg, g.x + g.l - 4, R.Y(GAMMA_E) - 7, 'γ ≈ 0,5772', { class: 'lab-green lab-b', 'text-anchor': 'end' });
      let H = 0;
      for(let k = 1; k <= n; k++){ H += 1 / k; M.point(f, R, k, H - Math.log(k), 'fl-accent', k === n ? 5 : 3.2); M.point(f, R, k, H - Math.log(k + 1), 'fl-accent2', k === n ? 5 : 3.2); }
      el('line', { x1: R.X(n), y1: R.Y(H - Math.log(n)), x2: R.X(n), y2: R.Y(H - Math.log(n + 1)), class: 'sk-ink', 'stroke-width': 1.4 });
      const tx = Nn ? 14 : 384, ty = Nn ? 318 : 60, dy = 21;
      texte(f.svg, tx, ty, 'H' + ind(n) + ' = 1 + 1/2 + … + 1/' + n, { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'Hₙ − ln n = ' + nb(H - Math.log(n), 5), { class: 'lab-accent' });
      texte(f.svg, tx, ty + 2 * dy, 'Hₙ − ln(n + 1) = ' + nb(H - Math.log(n + 1), 5), { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 3 * dy, 'écart ln(1 + 1/n) = ' + nb(Math.log(1 + 1 / n), 5), { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'Hₙ = ln n + γ + o(1)', { class: 'lab-b lab-green' });
      return {};
    }
  });

  /* ---------- §4 : séries alternées ---------- */
  const ALT = {
    ln2: { u: k => 1 / (k + 1), S: Math.LN2, nom: 'Σ (−1)ᵏ/(k + 1)', Ss: 'ln 2', ymin: 0.4, ymax: 1.05 },
    pi4: { u: k => 1 / (2 * k + 1), S: Math.PI / 4, nom: 'Σ (−1)ᵏ/(2k + 1)', Ss: 'π/4', ymin: 0.55, ymax: 1.05 },
    rac: { u: k => 1 / Math.sqrt(k + 1), S: 0.6048986434, nom: 'Σ (−1)ᵏ/√(k + 1)', Ss: '0,6049', ymin: 0.2, ymax: 1.05 }
  };
  I.figure('sr2-alternee', {
    titre: 'Série alternée : les sommes partielles de rangs pairs et impairs encadrent la somme',
    vue: [560, 270], vueEtroite: [360, 440],
    reglages: [
      { id: 'n', lib: 'Rang n', min: 1, max: 30, pas: 1, val: 7, fmt: v => nb(v, 0) },
      { id: 's', type: 'choix', lib: 'Série', options: [['ln2', 'Σ (−1)ᵏ/(k + 1)'], ['pi4', 'Σ (−1)ᵏ/(2k + 1)'], ['rac', 'Σ (−1)ᵏ/√(k + 1)']], val: 'ln2' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, A = ALT[P.s], n = P.n;
      const g = Nn ? { x: 46, y: 40, l: 290, h: 230 } : { x: 50, y: 34, l: 316, h: 200 };
      const R = M.repere(f, g, { xmin: 0, xmax: 31, ymin: A.ymin, ymax: A.ymax, gx: [5, 10, 15, 20, 25, 30], gy: [0.2, 0.4, 0.6, 0.8, 1].filter(v => v > A.ymin), fy: fm, nomX: 'n', axeY: 0, axeX: A.ymin, origine: false });
      el('line', { x1: g.x, y1: R.Y(A.S), x2: g.x + g.l, y2: R.Y(A.S), class: 'sk-green', 'stroke-width': 1.6, 'stroke-dasharray': '7 4' });
      texte(f.svg, g.x + g.l - 4, R.Y(A.S) - 7, 'somme ' + A.Ss, { class: 'lab-green lab-b', 'text-anchor': 'end' });
      let S = 0, prec = null; const pts = [];
      for(let k = 0; k <= n; k++){ S += (k % 2 ? -1 : 1) * A.u(k); pts.push([k, Math.max(A.ymin, S)]); }
      M.ligne(f, R, pts, 'sk-muted', 1.2);
      pts.forEach(([k, s]) => M.point(f, R, k, s, k % 2 ? 'fl-accent2' : 'fl-accent', k === n ? 5.5 : 3.4));
      const Sn = pts[n][1], err = Math.abs(A.S - Sn), maj = A.u(n + 1);
      const tx = Nn ? 14 : 384, ty = Nn ? 318 : 60, dy = 21;
      texte(f.svg, tx, ty, A.nom, { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'S' + ind(n) + ' = ' + nb(Sn, 5), { class: n % 2 ? 'lab-accent2' : 'lab-accent' });
      texte(f.svg, tx, ty + 2 * dy, 'rangs pairs (rouge) : décroissent', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, 'rangs impairs (bleu) : croissent', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, '|S − Sₙ| = ' + nb(err, 4), { class: 'lab-b' });
      texte(f.svg, tx, ty + 5 * dy, '≤ |uₙ₊₁| = ' + nb(maj, 4), { class: 'lab-b' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const DAL = {
    n2: { u: n => n * n / Math.pow(2, n), r: n => 0.5 * Math.pow(1 + 1 / n, 2), l: 0.5, ls: '1/2', nom: 'n²/2ⁿ', S: 6, Ss: '6', concl: 'ℓ < 1 : convergence absolue' },
    expz: { u: (n, z) => Math.pow(z, n) / fact(n), r: (n, z) => z / (n + 1), l: 0, ls: '0', nom: 'zⁿ/n!', S: null, concl: 'ℓ = 0 : convergence absolue, pour tout z' },
    cent: { u: n => fact(2 * n) / (fact(n) * fact(n) * Math.pow(5, n)), r: n => 2 * (2 * n + 1) / (5 * (n + 1)), l: 0.8, ls: '4/5', nom: '(2n)!/((n!)² 5ⁿ)', S: Math.sqrt(5), Ss: '√5', concl: 'ℓ = 4/5 < 1 : convergence' },
    stir: { u: n => Math.exp(M.lfact(n) + n - n * Math.log(n)), r: n => Math.E / Math.pow(1 + 1 / n, n), l: 1, ls: '1', nom: 'n! eⁿ/nⁿ', S: null, concl: 'ℓ = 1, mais rapport > 1 : divergence grossière' },
    h1: { u: n => 1 / n, r: n => n / (n + 1), l: 1, ls: '1', nom: '1/n', S: null, concl: 'ℓ = 1 : la règle ne conclut pas (diverge)' },
    h2: { u: n => 1 / (n * n), r: n => n * n / ((n + 1) * (n + 1)), l: 1, ls: '1', nom: '1/n²', S: Math.PI * Math.PI / 6, Ss: 'π²/6', concl: 'ℓ = 1 : la règle ne conclut pas (converge)' }
  };
  M.lfact = M.lfact || (n => { let s = 0; for(let k = 2; k <= n; k++) s += Math.log(k); return s; });

  const dessiner = M.simulateur('sr2', {
    mode: 'riemann',
    modes: { riemann: ['al', 'N'], dalembert: ['ex', 'z', 'n'], cauchy: ['paire', 'a', 'b', 'n'] },
    fmt: { al: v => nb(v, 2), N: v => nb(v, 0), n: v => nb(v, 0), z: v => nb(v, 1), a: v => nb(v, 2), b: v => nb(v, 2) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T;
      const gA = { x: 58, y: 44, l: W - 90, h: (H - 120) * 0.5 }, gB = { x: 58, y: gA.y + gA.h + 58, l: W - 90, h: (H - 120) * 0.5 };
      const clip = g => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y - 3, g.l, g.h + 6); ctx.clip(); };
      const N = P.N;

      if(mode === 'riemann'){
        const a = P.al, sn = []; let s = 0; for(let k = 1; k <= N; k++){ s += Math.pow(k, -a); sn.push(s); }
        const lim = a > 1 + 1e-9 ? zeta(a) : null;
        // termes en échelles logarithmiques : droite de pente −α
        const RA = M.repereToile(T, gA, { xmin: 0, xmax: Math.log10(N), ymin: -a * Math.log10(N) - 0.3, ymax: 0.3, gx: [0, 1, 2, 3].filter(v => v <= Math.log10(N)), gy: [], fx: v => nb(Math.pow(10, v), 0), fy: null, axeY: 0, axeX: -a * Math.log10(N) - 0.3, nomX: 'k', titre: 'termes 1/kᵅ en échelles logarithmiques : droite de pente −α (comparée à −1, en gris)' });
        clip(gA);
        M.trait(ctx, [[RA.X(0), RA.Y(0)], [RA.X(Math.log10(N)), RA.Y(-Math.log10(N))]], C.muted, 1.4, [5, 4]);
        for(let k = 1; k <= N; k++){ if(N > 80 && k % Math.ceil(N / 80)) continue; M.disque(ctx, RA.X(Math.log10(k)), RA.Y(-a * Math.log10(k)), 2.6, T.chap); }
        ctx.restore();
        const ymax = lim ? Math.min(lim * 1.25, Math.max(...sn) * 1.3 + 0.5) : Math.max(...sn) * 1.15;
        const pas = I.pasRond(ymax / 4), gy = []; for(let v = 0; v <= ymax + 1e-9; v += pas) gy.push(+v.toFixed(10));
        const RB = M.repereToile(T, gB, { xmin: 0, xmax: N, ymin: 0, ymax, gx: (() => { const q = I.pasRond(N / 4), t = []; for(let v = 0; v <= N; v += q) t.push(v); return t; })(), gy, fx: v => nb(v, 0), fy: v => nb(v, dec(pas)), nomX: 'n', titre: 'sommes partielles Sₙ (couleur), encadrées par ∫ de 1 à n + 1 et 1 + ∫ de 1 à n (gris)' });
        clip(gB);
        const xs = []; for(let i = 0; i <= 200; i++) xs.push(1 + (N - 1) * i / 200);
        M.trait(ctx, xs.map(n => [RB.X(n), RB.Y(intR(a, 1, n + 1))]), C.muted, 1.6, [5, 4]);
        M.trait(ctx, xs.map(n => [RB.X(n), RB.Y(1 + intR(a, 1, n))]), C.muted, 1.6, [5, 4]);
        if(lim) M.trait(ctx, [[gB.x, RB.Y(lim)], [gB.x + gB.l, RB.Y(lim)]], C.green, 1.6, [7, 4]);
        M.trait(ctx, sn.map((v, i) => [RB.X(i + 1), RB.Y(v)]), T.chap, 2.4);
        ctx.restore();
        if(lim) M.txt(ctx, 'ζ(α) ≈ ' + nb(lim, 4), gB.x + gB.l - 6, RB.Y(lim) - 11, C.green, 'right', 13, true);
        S.badge(a > 1 + 1e-9 ? 'α > 1 : la série de Riemann converge (Sₙ majorée par 1 + 1/(α − 1))' : 'α ≤ 1 : la série de Riemann diverge (Sₙ ≥ ∫ de 1 à n + 1)', a > 1 + 1e-9 ? '' : 'critique');
        S.info([['Série', 'Σ 1/nᵅ, α = ' + nb(a, 2)], ['S' + ind(N), nb(sn[N - 1], 5)], ['Encadrement', nb(intR(a, 1, N + 1), 4) + ' ≤ S' + ind(N) + ' ≤ ' + nb(1 + intR(a, 1, N), 4)],
          ['Somme', lim ? 'ζ(α) ≈ ' + nb(lim, 5) : 'infinie (divergente)'], [lim ? 'Reste Rₙ ~ n¹⁻ᵅ/(α − 1)' : (Math.abs(a - 1) < 1e-9 ? 'Équivalent Sₙ ~ ln n' : 'Équivalent Sₙ ~ n¹⁻ᵅ/(1 − α)'), lim ? sci(lim - sn[N - 1], 2) + ' (calculé)' : nb(Math.abs(a - 1) < 1e-9 ? Math.log(N) : Math.pow(N, 1 - a) / (1 - a), 3)]]);
        return { lim };
      }

      if(mode === 'dalembert'){
        const D = DAL[P.ex], z = P.z, n0 = P.n;
        const zc = S.$('z-ctrl'); if(zc) zc.style.display = P.ex === 'expz' ? '' : 'none';
        const rs = []; for(let k = 1; k <= n0; k++) rs.push(D.r(k, z));
        const ymax = Math.max(1.4, Math.min(3, Math.max(...rs) * 1.1));
        const RA = M.repereToile(T, gA, { xmin: 0, xmax: 41, ymin: 0, ymax, gx: [0, 10, 20, 30, 40], gy: [0, 0.5, 1, 1.5, 2, 2.5, 3].filter(v => v <= ymax), fx: v => nb(v, 0), fy: fm, nomX: 'n', titre: 'rapport uₙ₊₁/uₙ (points) : sa limite ℓ (vert) comparée à 1 (gris)' });
        clip(gA);
        M.trait(ctx, [[gA.x, RA.Y(1)], [gA.x + gA.l, RA.Y(1)]], C.muted, 1.4, [4, 4]);
        const l = P.ex === 'expz' ? 0 : D.l;
        M.trait(ctx, [[gA.x, RA.Y(l)], [gA.x + gA.l, RA.Y(l)]], C.green, 1.8, [7, 4]);
        rs.forEach((r, i) => M.disque(ctx, RA.X(i + 1), RA.Y(Math.min(ymax, r)), 3.4, r > 1 ? C.accent : T.chap));
        ctx.restore();
        // sommes partielles
        const sn = []; let s = 0; for(let k = (P.ex === 'h1' || P.ex === 'h2' || P.ex === 'stir') ? 1 : 0; sn.length < n0; k++){ s += k === 0 && P.ex !== 'expz' && P.ex !== 'cent' ? 0 : D.u(k, z); sn.push(s); }
        const lim = P.ex === 'expz' ? Math.exp(z) : D.S;
        const smax = Math.max(lim || 0, ...sn) * 1.15 || 1, pas = I.pasRond(smax / 4), gy = []; for(let v = 0; v <= smax + 1e-9; v += pas) gy.push(+v.toFixed(10));
        const RB = M.repereToile(T, gB, { xmin: 0, xmax: 41, ymin: 0, ymax: smax, gx: [0, 10, 20, 30, 40], gy, fx: v => nb(v, 0), fy: v => smax > 1e4 ? sci(v, 0) : nb(v, dec(pas)), nomX: 'n', titre: 'sommes partielles de Σ ' + D.nom + (lim ? ' et leur limite (vert)' : '') });
        clip(gB);
        if(lim) M.trait(ctx, [[gB.x, RB.Y(lim)], [gB.x + gB.l, RB.Y(lim)]], C.green, 1.6, [7, 4]);
        M.trait(ctx, sn.map((v, i) => [RB.X(i + 1), RB.Y(v)]), T.chap, 2.4);
        sn.forEach((v, i) => M.disque(ctx, RB.X(i + 1), RB.Y(v), 2.4, T.chap));
        ctx.restore();
        const cv = !!lim;
        S.badge(D.concl, cv ? '' : 'critique');
        S.info([['Terme général', D.nom + (P.ex === 'expz' ? ', z = ' + nb(z, 1) : '')], ['Rapport en n = ' + n0, nb(rs[n0 - 1], 5)], ['Limite ℓ du rapport', P.ex === 'expz' ? '0' : D.ls],
          ['Somme partielle', sn[n0 - 1] > 1e5 ? sci(sn[n0 - 1], 3) : nb(sn[n0 - 1], 5)], ['Somme', lim ? (P.ex === 'expz' ? 'eᶻ ≈ ' : D.Ss + ' ≈ ') + nb(lim, 5) : 'série divergente']]);
        return { cv };
      }

      if(mode === 'cauchy'){
        const pr = P.paire, a = P.a, b = P.b, n0 = P.n;
        ['a', 'b'].forEach(k => { const e = S.$(k + '-ctrl'); if(e) e.style.display = pr === 'contre' || (pr === 'geo' && k === 'b') ? 'none' : ''; });
        S.lib('a', pr === 'geo' ? 'Raison z' : 'a');
        let u, v, w, Su, Sv, Sw;
        if(pr === 'exp'){ u = k => Math.pow(a, k) / fact(k); v = k => Math.pow(b, k) / fact(k); Su = Math.exp(a); Sv = Math.exp(b); }
        else if(pr === 'geo'){ const z = Math.max(-0.95, Math.min(0.95, a)); u = v = k => Math.pow(z, k); Su = Sv = 1 / (1 - z); }
        else { u = v = k => (k % 2 ? -1 : 1) / Math.sqrt(k + 1); Su = Sv = 0.6048986434; }
        w = k => { let s = 0; for(let j = 0; j <= k; j++) s += u(j) * v(k - j); return s; };
        Sw = pr === 'contre' ? null : Su * Sv;
        const su = [], sv = [], sw = [], tw = []; let x = 0, y = 0, q = 0;
        for(let k = 0; k < n0; k++){ x += u(k); y += v(k); const wk = w(k); q += wk; su.push(x); sv.push(y); sw.push(q); tw.push(wk); }
        // termes wₙ
        const tmax = Math.max(1.2, ...tw.map(Math.abs)) * 1.1;
        const RA = M.repereToile(T, gA, { xmin: 0, xmax: 41, ymin: -tmax, ymax: tmax, gx: [0, 10, 20, 30, 40], gy: [-1, 0, 1].map(v => v * Math.round(tmax * 10 / 2) / 10), fx: v => nb(v, 0), fy: v => nb(v, 1), nomX: 'n', titre: 'termes wₙ = Σ uₖ vₙ₋ₖ du produit de Cauchy' });
        clip(gA);
        tw.forEach((t, k) => { M.trait(ctx, [[RA.X(k), RA.Y(0)], [RA.X(k), RA.Y(t)]], T.chap, 2); M.disque(ctx, RA.X(k), RA.Y(t), 3, T.chap); });
        ctx.restore();
        const all = su.concat(sv, sw, Sw ? [Sw] : []), lo = Math.min(0, ...all) * 1.1, hi = Math.max(1, ...all) * 1.1;
        const clamp = v => Math.max(lo, Math.min(hi, v));
        const pas = I.pasRond((hi - lo) / 4), gy = []; for(let v = Math.ceil(lo / pas) * pas; v <= hi + 1e-9; v += pas) gy.push(+v.toFixed(10));
        const RB = M.repereToile(T, gB, { xmin: 0, xmax: 41, ymin: lo, ymax: hi, gx: [0, 10, 20, 30, 40], gy, fx: v => nb(v, 0), fy: v => nb(v, dec(pas)), nomX: 'n', titre: 'sommes partielles de Σ uₙ (bleu), Σ vₙ (vert) et Σ wₙ (couleur) ; tirets : produit des sommes' });
        clip(gB);
        if(Sw) M.trait(ctx, [[gB.x, RB.Y(clamp(Sw))], [gB.x + gB.l, RB.Y(clamp(Sw))]], C.ink, 1.4, [7, 4]);
        M.trait(ctx, su.map((v, i) => [RB.X(i), RB.Y(clamp(v))]), C.accent2, 2);
        if(pr !== 'geo' && pr !== 'contre') M.trait(ctx, sv.map((v, i) => [RB.X(i), RB.Y(clamp(v))]), C.green, 2);
        M.trait(ctx, sw.map((v, i) => [RB.X(i), RB.Y(clamp(v))]), T.chap, 2.6);
        ctx.restore();
        if(pr === 'exp'){ S.badge('wₙ = (a + b)ⁿ/n! : le produit de Cauchy donne eᵃ eᵇ = eᵃ⁺ᵇ'); S.info([['Σ aⁿ/n! et Σ bⁿ/n!', nb(Su, 5) + ' et ' + nb(Sv, 5)], ['Produit des sommes', nb(Sw, 5)], ['Σ wₙ jusqu\'à n = ' + (n0 - 1), nb(sw[n0 - 1], 5)], ['eᵃ⁺ᵇ', nb(Math.exp(a + b), 5)], ['Terme w₃ et (a + b)³/3!', nb(w(3), 4) + ' et ' + nb(Math.pow(a + b, 3) / 6, 4)]]); }
        else if(pr === 'geo'){ const z = Math.max(-0.95, Math.min(0.95, a)); S.badge('wₙ = (n + 1)zⁿ : Σ (n + 1)zⁿ = 1/(1 − z)² pour |z| < 1'); S.info([['Raison z', nb(z, 2)], ['1/(1 − z)', nb(Su, 5)], ['1/(1 − z)²', nb(Sw, 5)], ['Σ wₙ jusqu\'à n = ' + (n0 - 1), nb(sw[n0 - 1], 5)], ['w₅ et 6z⁵', nb(w(5), 5) + ' et ' + nb(6 * Math.pow(z, 5), 5)]]); }
        else { S.badge('Sans convergence absolue : |wₙ| ≥ 1, le produit de Cauchy diverge grossièrement', 'critique'); S.info([['uₙ = vₙ', '(−1)ⁿ/√(n + 1), série alternée convergente'], ['Σ |uₙ|', 'diverge (Riemann, α = 1/2)'], ['|w' + ind(n0 - 1) + '|', nb(Math.abs(tw[n0 - 1]), 4)], ['Minoration', '|wₙ| ≥ 2(n + 1)/(n + 2) ≥ 1'], ['Conclusion', 'Σ wₙ diverge grossièrement']]); }
        return { pr };
      }
    }
  });
  if(dessiner) window.drawSr2 = dessiner;
})();
