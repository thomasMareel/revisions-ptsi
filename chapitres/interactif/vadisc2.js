/* ===== Variables aléatoires discrètes II, 2ᵉ année (vadisc2, préfixe vd2) =====
   dépend : trace-maths
   Schémas interactifs du cours (§2 : E(X) = Σ P(X ≥ n), même aire lue par bandes ou par colonnes ;
   §7 : inégalités de Markov et de Bienaymé-Tchebychev sur une loi de Poisson ; §8 : loi faible des
   grands nombres, fréquences de succès et bande de Bienaymé-Tchebychev) et simulateur « Espérance et
   variance » (drawVd2) : fonction génératrice, tangente en 1 et espérance ; covariance d'un couple et
   variance d'une somme ; probabilité exacte d'écart de la fréquence comparée à la borne de
   Bienaymé-Tchebychev. Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb;
  const p3 = v => nb(v, 3);
  const poisson = (l, K) => { const t = [Math.exp(-l)]; for(let k = 1; k <= K; k++) t.push(t[k - 1] * l / k); return t; };
  // logarithme de Γ (Lanczos) : loi binomiale sans dépassement de capacité pour n grand
  const LG = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  const lgamma = z => { if(z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lgamma(1 - z); z -= 1; let x = 0.99999999999980993; for(let i = 0; i < 8; i++) x += LG[i] / (z + i + 1); const t = z + 7.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x); };
  const binom = (n, p) => { const t = []; for(let k = 0; k <= n; k++) t.push(Math.exp(lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1) + (k ? k * Math.log(p) : 0) + (n - k ? (n - k) * Math.log(1 - p) : 0))); return t; };
  const alea = g => { let s = (g * 2654435761 + 12345) >>> 0; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

  /* ---------- §2 : espérance et queues de la loi ---------- */
  const LOI0 = [0, 0.3, 0.25, 0.2, 0.15, 0.1];
  I.figure('vd2-queues', {
    titre: 'E(X) = Σ k P(X = k) = Σ P(X ≥ n) : la même aire, lue par bandes horizontales ou par colonnes',
    vue: [560, 280], vueEtroite: [360, 430],
    reglages: [
      { id: 't', lib: 'Déformer la loi (vers les grandes valeurs)', min: 0, max: 1, pas: 0.05, val: 0, fmt: v => nb(v, 2) },
      { id: 'lect', type: 'choix', lib: 'Lecture', options: [['bandes', 'par bandes : k P(X = k)'], ['colonnes', 'par colonnes : P(X ≥ n)']], val: 'bandes' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, t = P.t, pk = LOI0.map((v, k) => k ? (1 - t) * v + t * LOI0[6 - k] : 0);
      const Sq = k => pk.slice(k).reduce((s, v) => s + v, 0), E = pk.reduce((s, v, k) => s + k * v, 0);
      const g = Nn ? { x: 46, y: 20, l: 300, h: 240 } : { x: 46, y: 20, l: 330, h: 240 };
      const R = M.repere(f, g, { xmin: 0, xmax: 5.4, ymin: 0, ymax: 1.08, gx: [1, 2, 3, 4, 5], gy: [0.25, 0.5, 0.75, 1], fx: v => nb(v, 0), fy: v => nb(v, 2), nomX: '', nomY: '' });
      const bandes = P.lect === 'bandes', coul = ['', 'fl-accent-soft', 'fl-accent2-soft', 'fl-green-soft', 'fl-amber-soft', 'fl-muted-soft'];
      // bande k : de x = 0 à x = k, entre les hauteurs P(X ≥ k + 1) et P(X ≥ k)
      for(let k = 5; k >= 1; k--){ const y1 = Sq(k + 1), y2 = Sq(k); el('rect', { x: R.X(0), y: R.Y(y2), width: R.X(k) - R.X(0), height: R.Y(y1) - R.Y(y2), class: bandes ? coul[k] : 'fl-muted-soft', stroke: 'none' }); if(bandes) el('rect', { x: R.X(0), y: R.Y(y2), width: R.X(k) - R.X(0), height: R.Y(y1) - R.Y(y2), class: 'sk-ink', fill: 'none', 'stroke-width': 0.8 }); }
      for(let n = 1; n <= 5; n++){ if(!bandes){ el('rect', { x: R.X(n - 1), y: R.Y(Sq(n)), width: R.X(n) - R.X(n - 1), height: R.Y(0) - R.Y(Sq(n)), class: 'sk-ink', fill: 'none', 'stroke-width': 1.6 }); texte(f.svg, R.X(n - 0.5), R.Y(Sq(n)) - 6, nb(Sq(n), 2), { 'text-anchor': 'middle', class: 'lab-b' }); } }
      if(bandes) for(let k = 1; k <= 5; k++){ const ym = (Sq(k) + Sq(k + 1)) / 2; if(pk[k] > 0.06){ const dedans = R.X(k) + 64 > f.W; texte(f.svg, dedans ? R.X(k) - 6 : R.X(k) + 6, R.Y(ym) + 5, k + ' × ' + nb(pk[k], 2), { class: 'lab-muted', 'text-anchor': dedans ? 'end' : 'start' }); } }
      const tx = Nn ? 16 : 400, ty = Nn ? 300 : 50, dy = 21;
      texte(f.svg, tx, ty, bandes ? 'bande k : longueur k,' : 'colonne n : hauteur', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, bandes ? 'hauteur P(X = k)' : 'P(X ≥ n)', { class: 'lab-b' });
      texte(f.svg, tx, ty + 2 * dy, 'aire totale = E(X)', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, '= ' + nb(E, 2), { class: 'lab-b lab-chap' });
      return {};
    }
  });

  /* ---------- §7 : Markov et Bienaymé-Tchebychev ---------- */
  I.figure('vd2-inegalites', {
    titre: 'X ∼ 𝒫(λ) : P(X ≥ λ + ε) ≤ λ/(λ + ε) (Markov) et P(|X − λ| ≥ ε) ≤ λ/ε² (Bienaymé-Tchebychev)',
    vue: [560, 290], vueEtroite: [360, 440],
    reglages: [
      { id: 'l', lib: 'Paramètre λ (espérance et variance)', min: 1, max: 8, pas: 0.5, val: 4, fmt: v => nb(v, 1) },
      { id: 'e', lib: 'Écart ε', min: 1, max: 8, pas: 0.5, val: 4, fmt: v => nb(v, 1) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, l = P.l, e = P.e, K = 20, t = poisson(l, K + 40), ymax = Math.max(...t) * 1.2;
      const g = Nn ? { x: 46, y: 20, l: 300, h: 240 } : { x: 50, y: 70, l: 480, h: 180 };
      const R = M.repere(f, g, { xmin: -0.8, xmax: K + 0.8, ymin: 0, ymax, gx: [0, 5, 10, 15, 20], gy: [0.1, 0.2, 0.3].filter(v => v < ymax), fx: v => nb(v, 0), fy: v => nb(v, 1), nomX: 'k', nomY: '' });
      let pm = 0, pb = 0;
      for(let k = 0; k <= K + 40; k++){ const haut = k >= l + e - 1e-9, bas = k <= l - e + 1e-9; if(haut) pm += t[k]; if(haut || bas) pb += t[k]; if(k > K) continue; const w = Math.min(14, (R.X(1) - R.X(0)) * 0.7); el('rect', M.coupe(R, { x: R.X(k) - w / 2, y: R.Y(t[k]), width: w, height: R.Y(0) - R.Y(t[k]), class: haut ? 'fl-accent' : bas ? 'fl-amber' : 'fl-axis' })); }
      M.ligne(f, R, [[l, 0], [l, ymax * 0.92]], 'sk-dash', 1.2);
      texte(f.svg, R.X(l) + 4, R.Y(ymax * 0.92) + 12, 'E(X) = ' + nb(l, 1), { class: 'lab-muted' });
      const bm = Math.min(1, l / (l + e)), bb = Math.min(1, l / (e * e));
      const tx = Nn ? 16 : 50, ty = Nn ? 300 : 22, dy = Nn ? 21 : 19;
      texte(f.svg, tx, ty, 'P(X ≥ ' + nb(l + e, 1) + ') ≈ ' + p3(pm) + ' ≤ ' + p3(bm) + ' (Markov)', { class: 'lab-b lab-accent' });
      texte(f.svg, tx, ty + dy, 'P(|X − ' + nb(l, 1) + '| ≥ ' + nb(e, 1) + ') ≈ ' + p3(pb) + ' ≤ ' + p3(bb) + ' (B.-T.)', { class: 'lab-b' });
      if(Nn) texte(f.svg, tx, ty + 2 * dy, 'rouge : X ≥ λ + ε ; ambre : X ≤ λ − ε', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §8 : loi faible des grands nombres ---------- */
  I.figure('vd2-lgn', {
    titre: 'Fréquence de succès Sₙ/n de trois suites d\'épreuves de Bernoulli, et bande de Bienaymé-Tchebychev',
    vue: [560, 290], vueEtroite: [360, 440],
    reglages: [
      { id: 'p', lib: 'Probabilité de succès p', min: 0.1, max: 0.9, pas: 0.05, val: 0.3, fmt: v => nb(v, 2) },
      { id: 'a', lib: 'Risque α de sortir de la bande', min: 0.01, max: 0.2, pas: 0.01, val: 0.05, fmt: v => nb(v, 2) },
      { id: 'g', lib: 'Tirages (graine)', min: 1, max: 40, pas: 1, val: 3, fmt: v => nb(v, 0) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, p = P.p, N = 3000;
      const g = Nn ? { x: 46, y: 20, l: 300, h: 260 } : { x: 50, y: 20, l: 360, h: 250 };
      const L = Math.log10(N), R = M.repere(f, g, { xmin: 0, xmax: L, ymin: 0, ymax: 1, gx: [1, 2, 3], gy: [0.25, 0.5, 0.75, 1], fx: v => '10' + '⁰¹²³'[v], fy: v => nb(v, 2), nomX: 'n', nomY: 'Sₙ/n' });
      const eps = n => Math.sqrt(p * (1 - p) / (P.a * n)), haut = [], bas = [];
      for(let i = 0; i <= 80; i++){ const x = L * i / 80, n = Math.pow(10, x); haut.push([x, Math.min(1, p + eps(n))]); bas.push([x, Math.max(0, p - eps(n))]); }
      el('polygon', M.coupe(R, { points: I.pts(haut.concat(bas.slice().reverse()).map(q => [R.X(q[0]), R.Y(q[1])])), class: 'fl-green-soft' }));
      M.ligne(f, R, [[0, p], [L, p]], 'sk-dash', 1.2);
      ['sk-accent', 'sk-accent2', 'sk-chap'].forEach((cls, j) => { const r = alea(Math.round(P.g) * 7 + j), pts = []; let s = 0; for(let n = 1; n <= N; n++){ s += r() < p ? 1 : 0; if(n < 30 || n % 10 === 0) pts.push([Math.log10(n), s / n]); } M.ligne(f, R, pts, cls, 1.6); });
      const tx = Nn ? 16 : 430, ty = Nn ? 320 : 50, dy = 21;
      texte(f.svg, tx, ty, 'bande : p ± ε(n)', { class: 'lab-b lab-green' });
      texte(f.svg, tx, ty + dy, 'ε(n) = √(p(1 − p)/(αn))', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, 'sortie : probabilité ≤ α', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, 'ε(1000) = ' + p3(eps(1000)), { class: 'lab-b' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const dessiner = M.simulateur('vd2', {
    mode: 'generatrice',
    modes: { generatrice: ['loi', 'q'], covariance: ['c'], tchebychev: ['n', 'p', 'e'] },
    fmt: { q: v => nb(v, 2), c: v => nb(v, 2), n: v => nb(v, 0), p: v => nb(v, 2), e: v => nb(v, 2) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T;

      if(mode === 'generatrice'){
        const q = P.q;
        let G, E, V, nom, gmax = 1.35;
        if(P.loi === 'binom'){ const n = 10; G = t => Math.pow(1 - q + q * t, n); E = n * q; V = n * q * (1 - q); nom = 'ℬ(10, ' + nb(q, 2) + ')'; S.lib('q', 'Paramètre p'); }
        else if(P.loi === 'geom'){ G = t => q * t / (1 - (1 - q) * t); E = 1 / q; V = (1 - q) / (q * q); nom = '𝒢(' + nb(q, 2) + ')'; gmax = Math.min(1.35, 0.98 / (1 - q)); S.lib('q', 'Paramètre p'); }
        else { const l = 6 * q; G = t => Math.exp(l * (t - 1)); E = l; V = l; nom = '𝒫(' + nb(l, 2) + ')'; S.lib('q', 'Paramètre λ / 6'); }
        const g = { x: 50, y: 56, l: W - 70, h: H - 96 };
        const R = M.repereToile(T, g, { xmin: 0, xmax: 1.4, ymin: 0, ymax: 2, gx: [0.5, 1], gy: [0.5, 1, 1.5, 2], fx: v => nb(v, 1), fy: v => nb(v, 1), nomX: 't', nomY: 'G(t)', titre: 'fonction génératrice G(t) = E(t^X) de la loi ' + nom + ' et sa tangente en t = 1' });
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        M.courbe(T, R, G, 0, gmax, C.chap, 2.6);
        M.courbe(T, R, t => 1 + E * (t - 1), 0, 1.4, C.accent, 1.6, [6, 4]);
        M.trait(ctx, [[R.X(1), R.Y(0)], [R.X(1), R.Y(1)]], C.muted, 1, [3, 3]);
        M.disque(ctx, R.X(1), R.Y(1), 5, C.ink);
        ctx.restore();
        M.txt(ctx, 'pente en 1 : G′(1) = E(X) = ' + nb(E, 3), g.x + 12, g.y + 22, C.accent, 'left', 14, true);
        S.badge('G(1) = 1, G′(1) = E(X), V(X) = G″(1) + G′(1) − G′(1)²');
        S.info([['Loi', nom], ['G(1)', '1'], ['E(X) = G′(1)', nb(E, 3)], ['G″(1) = E(X(X − 1))', nb(V + E * E - E, 3)], ['V(X)', nb(V, 3)]]);
        return {};
      }

      if(mode === 'covariance'){
        const c = P.c, pij = (i, j) => (1 - Math.abs(c)) / 9 + Math.abs(c) / 3 * ((c >= 0 ? j === i : j === 2 - i) ? 1 : 0);
        const large = W >= 600, s = large ? Math.min(H - 110, W * 0.42) : Math.min(W - 80, (H - 100) * 0.55), cell = s / 3, x0 = large ? 70 : (W - s) / 2 + 10, y0 = 70;
        M.titre(T, 'Loi conjointe de (X, Y) sur {0, 1, 2}² : lois marginales uniformes, corrélation réglable', 16, 22);
        for(let i = 0; i < 3; i++) for(let j = 0; j < 3; j++){ const v = pij(i, j), xx = x0 + i * cell, yy = y0 + (2 - j) * cell; ctx.strokeStyle = C.axis; ctx.lineWidth = 1; ctx.strokeRect(xx, yy, cell, cell); M.disque(ctx, xx + cell / 2, yy + cell / 2, cell * 0.45 * Math.sqrt(v * 3), C.chap); M.txt(ctx, nb(v, 3), xx + cell / 2, yy + cell - 6, C.ink, 'center', 13); }
        for(let i = 0; i < 3; i++){ M.txt(ctx, 'x = ' + i, x0 + (i + 0.5) * cell, y0 + s + 20, C.muted, 'center', 13); M.txt(ctx, 'y = ' + i, x0 - 8, y0 + (2.5 - i) * cell + 5, C.muted, 'right', 13); }
        const cov = c * 2 / 3, VX = 2 / 3, VS = 2 * VX + 2 * cov;
        // loi de X + Y
        const somme = [0, 0, 0, 0, 0]; for(let i = 0; i < 3; i++) for(let j = 0; j < 3; j++) somme[i + j] += pij(i, j);
        const gx = large ? x0 + s + 70 : 40, gy = large ? y0 : y0 + s + 40, gl = large ? W - gx - 20 : W - 60, gh = large ? s : H - gy - 30;
        const R = M.repereToile(T, { x: gx, y: gy + 20, l: gl, h: gh - 20 }, { xmin: -0.7, xmax: 4.7, ymin: 0, ymax: 0.7, gx: [0, 1, 2, 3, 4], gy: [0.2, 0.4, 0.6], fx: v => nb(v, 0), fy: v => nb(v, 1), nomX: 's', nomY: '', titre: 'loi de X + Y' });
        somme.forEach((v, k) => { ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.75; ctx.fillRect(R.X(k) - 12, R.Y(v), 24, R.Y(0) - R.Y(v)); ctx.globalAlpha = 1; });
        S.badge(Math.abs(c) < 1e-9 ? 'Cov(X, Y) = 0 : ici X et Y sont même indépendantes' : cov > 0 ? 'Cov > 0 : X et Y varient dans le même sens, V(X + Y) augmente' : 'Cov < 0 : X et Y se compensent, V(X + Y) diminue', Math.abs(c) < 1e-9 ? '' : 'critique');
        S.info([['E(X) = E(Y)', '1'], ['V(X) = V(Y)', nb(VX, 3)], ['Cov(X, Y) = E(XY) − E(X)E(Y)', nb(cov, 3)], ['Coefficient de corrélation', nb(c, 2)], ['V(X + Y) = V(X) + V(Y) + 2 Cov', nb(VS, 3)]]);
        return {};
      }

      if(mode === 'tchebychev'){
        const n = Math.round(P.n), p = P.p, e = P.e, t = binom(n, p);
        let pe = 0; t.forEach((v, k) => { if(Math.abs(k / n - p) >= e - 1e-12) pe += v; });
        const borne = p * (1 - p) / (n * e * e), g = { x: 54, y: 56, l: W - 74, h: H - 96 }, ymax = Math.max(...t) * 1.2;
        const R = M.repereToile(T, g, { xmin: 0, xmax: 1, ymin: 0, ymax, gx: [0.25, 0.5, 0.75, 1], gy: [ymax / 3, 2 * ymax / 3].map(v => +v.toPrecision(1)), fx: v => nb(v, 2), fy: v => nb(v, v < 0.1 ? 2 : 1), nomX: 'Sₙ/n', nomY: '', titre: 'loi de la fréquence Sₙ/n pour n = ' + n + ' ; en rouge, les valeurs à distance ≥ ε de p' });
        const w = Math.max(1.5, Math.min(10, (R.X(1 / n) - R.X(0)) * 0.7));
        t.forEach((v, k) => { const x = k / n; ctx.fillStyle = Math.abs(x - p) >= e - 1e-12 ? C.accent : C.accent2; ctx.globalAlpha = 0.8; ctx.fillRect(R.X(x) - w / 2, R.Y(v), w, R.Y(0) - R.Y(v)); ctx.globalAlpha = 1; });
        M.trait(T.ctx, [[R.X(p - e), R.Y(0)], [R.X(p - e), R.Y(ymax * 0.9)]], C.green, 1.4, [5, 4]); M.trait(T.ctx, [[R.X(p + e), R.Y(0)], [R.X(p + e), R.Y(ymax * 0.9)]], C.green, 1.4, [5, 4]);
        S.badge(borne >= 1 ? 'Borne ≥ 1 : l\'inégalité ne dit rien, il faut augmenter n' : 'P(|Sₙ/n − p| ≥ ε) ≤ p(1 − p)/(nε²) → 0 : loi faible des grands nombres', borne >= 1 ? 'critique' : '');
        S.info([['n', String(n)], ['P(|Sₙ/n − p| ≥ ε) exacte', nb(pe, 4)], ['Borne de Bienaymé-Tchebychev', nb(Math.min(borne, 99), 4)], ['V(Sₙ/n) = p(1 − p)/n', nb(p * (1 - p) / n, 5)], ['ε', nb(e, 2)]]);
        return {};
      }
    }
  });
  if(dessiner) window.drawVd2 = dessiner;
})();
