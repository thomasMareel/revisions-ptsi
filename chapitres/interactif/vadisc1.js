/* ===== Variables aléatoires discrètes I, 2ᵉ année (vadisc1, préfixe vd1) =====
   dépend : trace-maths
   Schémas interactifs du cours (§4 : loi géométrique ; §5 : loi de Poisson et approximation de la loi
   binomiale par la loi de Poisson ; §6 : loi conjointe des rangs des deux premiers succès et ses lois
   marginales) et simulateur « Lois discrètes » (drawVd1) : lois usuelles et fréquences observées sur un
   échantillon ; loi d'une somme de deux variables indépendantes (produit de convolution) ; lois du minimum
   et du maximum de n variables uniformes indépendantes. Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb;
  const p3 = v => nb(v, 3);
  // lois (tableaux de probabilités, indexés par la valeur)
  const binom = (n, p) => { const t = [Math.pow(1 - p, n)]; for(let k = 0; k < n; k++) t.push(t[k] * (n - k) / (k + 1) * p / (1 - p)); return t; };
  const poisson = (l, K) => { const t = [Math.exp(-l)]; for(let k = 1; k <= K; k++) t.push(t[k - 1] * l / k); return t; };
  const geom = (p, K) => { const t = [0]; for(let k = 1; k <= K; k++) t.push(p * Math.pow(1 - p, k - 1)); return t; };
  const unif = (n) => { const t = [0]; for(let k = 1; k <= n; k++) t.push(1 / n); return t; };
  const moy = t => t.reduce((s, v, k) => s + k * v, 0), vari = t => { const m = moy(t); return t.reduce((s, v, k) => s + (k - m) ** 2 * v, 0); };
  const conv = (a, b) => { const c = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { c[i + j] += x * y; })); return c; };
  // diagramme en bâtons dans un repère SVG
  function batons(f, R, t, k0, k1, cls, dx, w){ for(let k = k0; k <= k1; k++){ const v = t[k] || 0; if(v <= 0) continue; f.el('rect', M.coupe(R, { x: R.X(k + (dx || 0)) - (w || 6) / 2, y: R.Y(v), width: w || 6, height: Math.max(0, R.Y(0) - R.Y(v)), class: cls })); } }

  /* ---------- §4 : loi géométrique ---------- */
  I.figure('vd1-geometrique', {
    titre: 'Loi géométrique 𝒢(p) : P(X = k) = p(1 − p)^(k − 1), le rang du premier succès',
    vue: [560, 270], vueEtroite: [360, 420],
    reglages: [
      { id: 'p', lib: 'Probabilité de succès p', min: 0.05, max: 0.9, pas: 0.05, val: 0.5, fmt: v => nb(v, 2) },
      { id: 'q', lib: 'Loi de comparaison 𝒢(q), q', min: 0.05, max: 0.9, pas: 0.05, val: 0.2, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, K = 15, a = geom(P.p, K), b = geom(P.q, K), ymax = Math.max(0.3, Math.max(P.p, P.q) * 1.12);
      const g = Nn ? { x: 46, y: 20, l: 300, h: 230 } : { x: 46, y: 20, l: 330, h: 220 };
      const R = M.repere(f, g, { xmin: 0, xmax: K + 0.8, ymin: 0, ymax, gx: [1, 5, 10, 15], gy: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9].filter(v => v < ymax), fx: v => nb(v, 0), fy: v => nb(v, 1), nomX: 'k', nomY: '' });
      batons(f, R, a, 1, K, 'fl-accent', -0.17, 6); batons(f, R, b, 1, K, 'fl-accent2', 0.17, 6);
      const tx = Nn ? 16 : 400, ty = Nn ? 290 : 50, dy = 21;
      texte(f.svg, tx, ty, '𝒢(' + nb(P.p, 2) + ') (rouge)', { class: 'lab-b lab-accent' });
      texte(f.svg, tx, ty + dy, 'E(X) = 1/p = ' + nb(1 / P.p, 2), { class: 'lab-accent' });
      texte(f.svg, tx, ty + 2 * dy, '𝒢(' + nb(P.q, 2) + ') (bleu)', { class: 'lab-b lab-accent2' });
      texte(f.svg, tx, ty + 3 * dy, 'E(Y) = 1/q = ' + nb(1 / P.q, 2), { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 4 * dy, 'raison du déclin : 1 − p', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 5 * dy, 'mode : toujours k = 1', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §5 : loi de Poisson ---------- */
  I.figure('vd1-poisson', {
    titre: 'Loi de Poisson 𝒫(λ) : P(X = k) = e^(−λ) λ^k / k!, croissante tant que k + 1 < λ',
    vue: [560, 270], vueEtroite: [360, 420],
    reglages: [
      { id: 'l', lib: 'Paramètre λ', min: 0.5, max: 10, pas: 0.5, val: 4, fmt: v => nb(v, 1) }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, K = 18, t = poisson(P.l, K), ymax = Math.max(0.2, Math.max(...t) * 1.15);
      const g = Nn ? { x: 46, y: 20, l: 300, h: 230 } : { x: 46, y: 20, l: 330, h: 220 };
      const R = M.repere(f, g, { xmin: -0.8, xmax: K + 0.8, ymin: 0, ymax, gx: [0, 5, 10, 15], gy: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6].filter(v => v < ymax), fx: v => nb(v, 0), fy: v => nb(v, 1), nomX: 'k', nomY: '' });
      const mode = Math.floor(P.l), ent = Math.abs(P.l - Math.round(P.l)) < 1e-9;
      for(let k = 0; k <= K; k++) batons(f, R, t, k, k, (k === mode || (ent && k === mode - 1)) ? 'fl-chap' : 'fl-accent2', 0, 8);
      M.ligne(f, R, [[P.l, 0], [P.l, ymax * 0.95]], 'sk-dash', 1.2);
      const tx = Nn ? 16 : 400, ty = Nn ? 290 : 50, dy = 21;
      texte(f.svg, tx, ty, 'E(X) = V(X) = λ = ' + nb(P.l, 1), { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'P(X = k + 1) / P(X = k)', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, '= λ / (k + 1)', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, ent ? 'deux modes : k = ' + (mode - 1) + ' et ' + mode : 'mode : k = ⌊λ⌋ = ' + mode, { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + 4 * dy, 'tirets : la moyenne λ', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §5 : approximation binomiale → Poisson ---------- */
  I.figure('vd1-approx', {
    titre: 'ℬ(n, λ/n) et 𝒫(λ) : plus n est grand (et p = λ/n petit), plus les deux lois se ressemblent',
    vue: [560, 270], vueEtroite: [360, 420],
    reglages: [
      { id: 'n', lib: 'Nombre d\'épreuves n', min: 4, max: 100, pas: 1, val: 6, fmt: v => nb(v, 0) },
      { id: 'l', lib: 'Moyenne commune λ = np', min: 1, max: 6, pas: 0.5, val: 3, fmt: v => nb(v, 1) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, n = Math.round(P.n), K = 14, po = poisson(P.l, K), bi = binom(n, Math.min(0.999, P.l / n));
      const ymax = Math.max(0.25, Math.max(...po, ...bi.slice(0, K + 1)) * 1.15);
      const g = Nn ? { x: 46, y: 20, l: 300, h: 230 } : { x: 46, y: 20, l: 330, h: 220 };
      const R = M.repere(f, g, { xmin: -0.8, xmax: K + 0.8, ymin: 0, ymax, gx: [0, 5, 10], gy: [0.1, 0.2, 0.3, 0.4].filter(v => v < ymax), fx: v => nb(v, 0), fy: v => nb(v, 1), nomX: 'k', nomY: '' });
      batons(f, R, po, 0, K, 'fl-accent2', 0, 10);
      let ec = 0;
      for(let k = 0; k <= Math.min(K, n); k++){ el('circle', M.coupe(R, { cx: R.X(k), cy: R.Y(bi[k]), r: 4.5, class: 'fl-accent' })); ec = Math.max(ec, Math.abs(bi[k] - po[k])); }
      for(let k = n + 1; k <= K; k++) ec = Math.max(ec, po[k]);
      const tx = Nn ? 16 : 400, ty = Nn ? 290 : 50, dy = 21;
      texte(f.svg, tx, ty, 'barres : 𝒫(' + nb(P.l, 1) + ')', { class: 'lab-b lab-accent2' });
      texte(f.svg, tx, ty + dy, 'disques : ℬ(' + n + ', ' + nb(P.l / n, 3) + ')', { class: 'lab-b lab-accent' });
      texte(f.svg, tx, ty + 2 * dy, 'plus grand écart :', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 3 * dy, 'max |P(X = k) − P(Y = k)|', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, '= ' + nb(ec, 4), { class: 'lab-b' });
      return {};
    }
  });

  /* ---------- §6 : loi conjointe des rangs des deux premiers succès ---------- */
  I.figure('vd1-conjointe', {
    titre: 'Loi conjointe de (X, Y), rangs du 1er et du 2e succès : P(X = i, Y = j) = p²(1 − p)^(j − 2) pour i < j',
    vue: [560, 330], vueEtroite: [360, 480],
    reglages: [
      { id: 'p', lib: 'Probabilité de succès p', min: 0.1, max: 0.6, pas: 0.05, val: 0.3, fmt: v => nb(v, 2) },
      { id: 'i', lib: 'Colonne i (loi de X)', min: 1, max: 8, pas: 1, val: 2, fmt: v => nb(v, 0) },
      { id: 'j', lib: 'Ligne j (loi de Y)', min: 2, max: 9, pas: 1, val: 5, fmt: v => nb(v, 0) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, p = P.p, ci = Math.round(P.i), lj = Math.round(P.j);
      const pij = (i, j) => i < j ? p * p * Math.pow(1 - p, j - 2) : 0;
      const g = Nn ? { x: 40, y: 20, l: 300, h: 290 } : { x: 40, y: 20, l: 300, h: 280 };
      const R = M.repere(f, g, { xmin: 0.3, xmax: 8.7, ymin: 1.3, ymax: 9.7, gx: [1, 2, 3, 4, 5, 6, 7, 8], gy: [2, 3, 4, 5, 6, 7, 8, 9], fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'i', nomY: 'j' });
      el('rect', { x: R.X(ci - 0.45), y: R.Y(9.6), width: R.X(ci + 0.45) - R.X(ci - 0.45), height: R.Y(1.4) - R.Y(9.6), class: 'fl-accent2-soft' });
      el('rect', { x: R.X(0.4), y: R.Y(lj + 0.45), width: R.X(8.6) - R.X(0.4), height: R.Y(lj - 0.45) - R.Y(lj + 0.45), class: 'fl-green-soft', opacity: 0.8 });
      M.ligne(f, R, [[1.3, 1.3], [8.7, 8.7]], 'sk-dash', 1);
      const rmax = 0.42 * (R.X(1) - R.X(0)), pm = p * p;
      for(let i = 1; i <= 8; i++) for(let j = 2; j <= 9; j++){ const v = pij(i, j); if(v > 0) el('circle', { cx: R.X(i), cy: R.Y(j), r: rmax * Math.sqrt(v / pm), class: (i === ci || j === lj) ? 'fl-chap' : 'fl-axis' }); }
      const PX = p * Math.pow(1 - p, ci - 1), PY = (lj - 1) * p * p * Math.pow(1 - p, lj - 2);
      const tx = Nn ? 16 : 360, ty = Nn ? 350 : 50, dy = 21;
      texte(f.svg, tx, ty, 'colonne i = ' + ci + ' (bleu) :', { class: 'lab-b lab-accent2' });
      texte(f.svg, tx, ty + dy, 'P(X = ' + ci + ') = p(1 − p)^' + (ci - 1) + ' = ' + p3(PX), { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 2 * dy, 'ligne j = ' + lj + ' (vert) :', { class: 'lab-b lab-green' });
      texte(f.svg, tx, ty + 3 * dy, 'P(Y = ' + lj + ') = ' + (lj - 1) + 'p²(1 − p)^' + (lj - 2) + ' = ' + p3(PY), { class: 'lab-green' });
      texte(f.svg, tx, ty + 4 * dy, 'aire des disques ∝ P(X = i, Y = j)', { class: 'lab-muted' });
      if(!Nn) texte(f.svg, tx, ty + 5 * dy, 'X suit la loi 𝒢(p)', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const alea = g => { let s = (g * 2654435761 + 12345) >>> 0; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  const tirer = (t, u) => { let c = 0; for(let k = 0; k < t.length; k++){ c += t[k]; if(u < c) return k; } return t.length - 1; };
  function diagramme(T, g, t, opts){
    const { ctx, C } = T; opts = opts || {};
    const K = t.length - 1, ymax = opts.ymax || Math.max(...t, ...(opts.emp || [0])) * 1.15 || 1;
    const R = M.repereToile(T, g, { xmin: -0.8, xmax: K + 0.8, ymin: 0, ymax, gx: Array.from({ length: K + 1 }, (_, k) => k).filter(k => k % Math.max(1, Math.ceil(K / 10)) === 0), gy: [ymax * 0.25, ymax * 0.5, ymax * 0.75].map(v => +v.toPrecision(1)), fx: v => nb(v, 0), fy: v => nb(v, v < 0.1 ? 2 : 1), nomX: opts.nomX || 'k', nomY: '', titre: opts.titre });
    const w = Math.max(2, Math.min(14, (R.X(1) - R.X(0)) * 0.6));
    t.forEach((v, k) => { if(v > 0){ ctx.fillStyle = opts.couleur || C.accent2; ctx.globalAlpha = 0.75; ctx.fillRect(R.X(k) - w / 2, R.Y(v), w, R.Y(0) - R.Y(v)); ctx.globalAlpha = 1; if(opts.hl && opts.hl(k)){ ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.strokeRect(R.X(k) - w / 2, R.Y(v), w, R.Y(0) - R.Y(v)); } } });
    if(opts.emp) opts.emp.forEach((v, k) => { if(v > 0) M.disque(ctx, R.X(k), R.Y(v), 4, C.accent); });
    if(opts.ref) opts.ref.forEach((v, k) => { if(v > 0) { ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(R.X(k) - w / 2 - 2, R.Y(v)); ctx.lineTo(R.X(k) + w / 2 + 2, R.Y(v)); ctx.stroke(); } });
    return R;
  }

  const dessiner = M.simulateur('vd1', {
    mode: 'lois',
    modes: { lois: ['loi', 'n', 'p', 'lam', 'N', 'gr'], somme: ['sc', 'u', 'v'], minmax: ['mm', 'k', 'NN'] },
    fmt: { n: v => nb(v, 0), p: v => nb(v, 2), lam: v => nb(v, 1), N: v => nb(v, 0), gr: v => nb(v, 0), u: v => nb(v, 1), v: v => nb(v, 1), k: v => nb(v, 0), NN: v => nb(v, 0) },
    dessiner(T, mode, P, S){
      const { W, H } = T, cache = id => { const e = S.$(id + '-ctrl'); if(e) e.style.display = 'none'; };

      if(mode === 'lois'){
        let t, nom, E, V;
        const n = Math.round(P.n), p = P.p, l = P.lam;
        if(P.loi === 'binom'){ t = binom(n, p); nom = 'ℬ(' + n + ', ' + nb(p, 2) + ')'; E = n * p; V = n * p * (1 - p); cache('lam'); S.lib('n', 'Nombre d\'épreuves n'); }
        else if(P.loi === 'geom'){ t = geom(p, Math.max(12, Math.ceil(Math.log(0.002) / Math.log(1 - p)))); nom = '𝒢(' + nb(p, 2) + ')'; E = 1 / p; V = (1 - p) / (p * p); cache('lam'); cache('n'); }
        else if(P.loi === 'poisson'){ t = poisson(l, Math.max(10, Math.ceil(l + 5 * Math.sqrt(l)))); nom = '𝒫(' + nb(l, 1) + ')'; E = l; V = l; cache('n'); cache('p'); }
        else { t = unif(Math.max(1, n)); nom = '𝒰({1, …, ' + n + '})'; E = (n + 1) / 2; V = (n * n - 1) / 12; cache('lam'); cache('p'); S.lib('n', 'Nombre de valeurs n'); }
        if(P.loi === 'binom') S.lib('n', 'Nombre d\'épreuves n');
        const N = Math.round(P.N), r = alea(Math.round(P.gr)), emp = new Array(t.length).fill(0); let sm = 0;
        for(let i = 0; i < N; i++){ const x = tirer(t, r()); emp[x] += 1 / N; sm += x / N; }
        diagramme(T, { x: 50, y: 56, l: W - 70, h: H - 96 }, t, { emp: N ? emp : null, titre: 'loi ' + nom + ' (barres) et fréquences observées sur ' + N + ' tirages (disques)' });
        S.badge('Plus l\'échantillon est grand, plus les fréquences observées collent à la loi');
        S.info([['Loi', nom], ['E(X)', nb(E, 3)], ['V(X)', nb(V, 3)], ['Moyenne observée', N ? nb(sm, 3) : '—'], ['Taille de l\'échantillon', String(N)]]);
        return {};
      }

      if(mode === 'somme'){
        let a, b, s, nom, ref = null, txt = '';
        if(P.sc === 'des'){ a = unif(6); b = unif(6); nom = 'X, Y : deux dés équilibrés'; cache('u'); cache('v'); txt = 'la loi de X + Y est triangulaire'; }
        else if(P.sc === 'poisson'){ a = poisson(P.u, 25); b = poisson(P.v, 25); ref = poisson(P.u + P.v, 50); nom = 'X ∼ 𝒫(' + nb(P.u, 1) + '), Y ∼ 𝒫(' + nb(P.v, 1) + ')'; txt = 'X + Y ∼ 𝒫(' + nb(P.u + P.v, 1) + ') (traits noirs)'; S.lib('u', 'Paramètre λ de X'); S.lib('v', 'Paramètre μ de Y'); }
        else { const n1 = Math.max(1, Math.round(P.u)), n2 = Math.max(1, Math.round(P.v)); a = binom(n1, 0.4); b = binom(n2, 0.4); ref = binom(n1 + n2, 0.4); nom = 'X ∼ ℬ(' + n1 + ', 0,4), Y ∼ ℬ(' + n2 + ', 0,4)'; txt = 'X + Y ∼ ℬ(' + (n1 + n2) + ', 0,4) (traits noirs)'; S.lib('u', 'Nombre d\'épreuves de X'); S.lib('v', 'Nombre d\'épreuves de Y'); }
        s = conv(a, b);
        const cut = t => { let k = t.length - 1; while(k > 6 && t[k] < 1e-4) k--; return t.slice(0, k + 1); };
        const sc = cut(s), large = W >= 600, h1 = large ? (H - 90) : (H - 110) * 0.38;
        if(large){
          diagramme(T, { x: 40, y: 56, l: W * 0.3 - 50, h: (H - 120) / 2 }, cut(a), { titre: 'loi de X' });
          diagramme(T, { x: 40, y: 56 + (H - 120) / 2 + 50, l: W * 0.3 - 50, h: (H - 120) / 2 }, cut(b), { titre: 'loi de Y', couleur: T.C.green });
          diagramme(T, { x: W * 0.3 + 40, y: 56, l: W * 0.7 - 60, h: h1 - 10 }, sc, { titre: 'loi de X + Y : P(X + Y = s) = Σ P(X = k) P(Y = s − k)', couleur: T.C.chap, ref: ref ? ref.slice(0, sc.length) : null, nomX: 's' });
        } else {
          diagramme(T, { x: 40, y: 50, l: W / 2 - 50, h: h1 }, cut(a), { titre: 'X' });
          diagramme(T, { x: W / 2 + 30, y: 50, l: W / 2 - 50, h: h1 }, cut(b), { titre: 'Y', couleur: T.C.green });
          diagramme(T, { x: 40, y: 50 + h1 + 56, l: W - 60, h: H - h1 - 140 }, sc, { titre: 'X + Y (somme de convolution)', couleur: T.C.chap, ref: ref ? ref.slice(0, sc.length) : null, nomX: 's' });
        }
        S.badge('X et Y indépendantes : P(X + Y = s) = Σₖ P(X = k) P(Y = s − k)');
        S.info([['Variables', nom], ['E(X + Y) = E(X) + E(Y)', nb(moy(s), 3)], ['V(X + Y) = V(X) + V(Y)', nb(vari(s), 3)], ['Résultat', txt], ['Valeur la plus probable de X + Y', String(s.indexOf(Math.max(...s)))]]);
        return {};
      }

      if(mode === 'minmax'){
        const k = Math.round(P.k), N = Math.round(P.NN), mx = P.mm === 'max', t = [0];
        for(let j = 1; j <= N; j++) t.push(mx ? Math.pow(j / N, k) - Math.pow((j - 1) / N, k) : Math.pow((N - j + 1) / N, k) - Math.pow((N - j) / N, k));
        diagramme(T, { x: 50, y: 56, l: W - 70, h: H - 96 }, t, { titre: (mx ? 'loi du maximum' : 'loi du minimum') + ' de ' + k + ' variables indépendantes de loi uniforme sur {1, …, ' + N + '}', couleur: mx ? T.C.accent : T.C.accent2 });
        S.badge(mx ? 'P(max ≤ j) = P(X₁ ≤ j)···P(Xₖ ≤ j) = (j/N)^k, puis P(max = j) par différence' : 'P(min ≥ j) = ((N − j + 1)/N)^k, puis P(min = j) par différence');
        S.info([['Nombre de variables k', String(k)], ['Valeurs', '{1, …, ' + N + '}'], [mx ? 'E(max)' : 'E(min)', nb(moy(t), 3)], ['Valeur la plus probable', String(t.indexOf(Math.max(...t)))], ['Méthode', mx ? 'fonction de répartition' : 'probabilités de queue']]);
        return {};
      }
    }
  });
  if(dessiner) window.drawVd1 = dessiner;
})();
