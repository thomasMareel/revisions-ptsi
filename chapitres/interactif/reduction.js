/* ===== Réduction des endomorphismes, 2ᵉ année (reduction, préfixe red) =====
   dépend : trace-maths
   Schémas interactifs du cours (§1 : dans la base propre (v₁, v₂) de A = (2 −2 ; −1 3), f multiplie la
   première coordonnée par 1 et la seconde par 4 ; §6 : échanges entre deux villes, Xₖ₊₁ = M Xₖ, les points
   glissent sur la droite a + b = 900 vers l'équilibre) et simulateur « Diagonaliser » (drawRed) : matrice
   2 × 2 réglable et quadrillage de la base propre, P et D ; suites Xₖ = Aᵏ X₀ décomposées sur les vecteurs
   propres ; le cas limite non diagonalisable (λ double). Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, L2 = M.L2, nb = I.nb, PI = Math.PI, TAU = M.TAU;
  const fm = v => nb(v, v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2);
  const add = (a, b, k) => [a[0] + k * b[0], a[1] + k * b[1]];

  /* ---------- §1 : la base propre ---------- */
  const A1 = [[2, -2], [-1, 3]], V1 = [2, 1], V2 = [-1, 1];
  I.figure('red-diag', {
    titre: 'Dans la base propre (v₁, v₂), f multiplie la coordonnée sur v₁ par 1 et celle sur v₂ par 4',
    vue: [560, 300], vueEtroite: [360, 470],
    reglages: [
      { id: 'al', lib: 'Coordonnée α de x sur v₁', min: -1.5, max: 1.5, pas: 0.05, val: 0.8, fmt: v => nb(v, 2) },
      { id: 'be', lib: 'Coordonnée β de x sur v₂', min: -1, max: 1, pas: 0.05, val: 0.4, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, al = P.al, be = P.be;
      const g = Nn ? { x: 20, y: 20, l: 330, h: 290 } : { x: 20, y: 20, l: 340, h: 260 };
      const L = 3.6, R = M.repere(f, g, { xmin: -L * g.l / g.h, xmax: L * g.l / g.h, ymin: -L, ymax: L, gx: [-3, -2, -1, 1, 2, 3].filter(v => Math.abs(v) < L * g.l / g.h), gy: [-3, -2, -1, 1, 2, 3], nomX: 'x', nomY: 'y' });
      M.droite(f, R, V1, 'sk-accent2', 1.4, '6 4'); M.droite(f, R, V2, 'sk-green', 1.4, '6 4');
      const x = add(add([0, 0], V1, al), V2, be), fx = add(add([0, 0], V1, al), V2, 4 * be);
      const pa = (a, b, cls) => M.ligne(f, R, [[0, 0], add([0, 0], V1, a), add(add([0, 0], V1, a), V2, b), add([0, 0], V2, b), [0, 0]], cls, 1, '3 3');
      pa(al, be, 'sk-muted'); pa(al, 4 * be, 'sk-accent');
      M.vecteur(f, R, [0, 0], V1, 'accent2', 2); M.vecteur(f, R, [0, 0], V2, 'green', 2);
      M.vecteur(f, R, [0, 0], x, 'ink', 2.4); M.vecteur(f, R, [0, 0], fx, 'accent', 2.4);
      f.texte(f.svg, R.X(V1[0]) + 6, R.Y(V1[1]) + 14, 'v₁', { class: 'lab-it lab-b lab-accent2' }); f.texte(f.svg, R.X(V2[0]) - 6, R.Y(V2[1]) - 6, 'v₂', { class: 'lab-it lab-b lab-green', 'text-anchor': 'end' });
      f.texte(f.svg, R.X(x[0]) + 6, R.Y(x[1]) - 6, 'x', { class: 'lab-it lab-b' }); f.texte(f.svg, R.X(fx[0]) + 6, R.Y(fx[1]) - 6, 'f(x)', { class: 'lab-it lab-b lab-accent' });
      const tx = Nn ? 14 : 380, ty = Nn ? 336 : 50, dy = 21;
      texte(f.svg, tx, ty, 'A = (2 −2 ; −1 3)', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'f(v₁) = v₁, f(v₂) = 4v₂', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, 'x = α v₁ + β v₂ (noir)', { class: 'lab-b' });
      texte(f.svg, tx, ty + 3 * dy, 'f(x) = α v₁ + 4β v₂ (rouge)', { class: 'lab-accent' });
      texte(f.svg, tx, ty + 4 * dy, 'matrice dans (v₁, v₂) : diag(1, 4)', { class: 'lab-b' });
      return {};
    }
  });

  /* ---------- §6 : échanges entre deux villes ---------- */
  const MV = [[0.9, 0.2], [0.1, 0.8]];
  I.figure('red-suite', {
    titre: 'Xₖ₊₁ = M Xₖ : les points glissent sur la droite a + b = 900 vers l\'équilibre (600, 300)',
    vue: [560, 300], vueEtroite: [360, 470],
    reglages: [
      { id: 'k', lib: 'Nombre d\'années k', min: 0, max: 15, pas: 1, val: 4, fmt: v => nb(v, 0) },
      { id: 'a0', lib: 'Population initiale de A (milliers)', min: 0, max: 900, pas: 10, val: 300, fmt: v => nb(v, 0) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, k = P.k;
      const g = Nn ? { x: 50, y: 20, l: 290, h: 290 } : { x: 50, y: 20, l: 280, h: 260 };
      const R = M.repere(f, g, { xmin: 0, xmax: 950, ymin: 0, ymax: 950, gx: [300, 600, 900], gy: [300, 600, 900], nomX: 'a', nomY: 'b' });
      M.ligne(f, R, [[0, 900], [900, 0]], 'sk-dash', 1.4);
      M.ligne(f, R, [[0, 0], [950, 475]], 'sk-accent2', 1.4, '6 4');
      let X = [P.a0, 900 - P.a0]; const pts = [X];
      for(let i = 0; i < k; i++){ X = L2.ap(MV, X); pts.push(X); }
      pts.forEach((p, i) => M.point(f, R, p[0], p[1], i === pts.length - 1 ? 'fl-chap' : 'fl-ink', i === pts.length - 1 ? 5.5 : 3.2));
      M.point(f, R, 600, 300, 'fl-accent2', 4);
      const tx = Nn ? 14 : 352, ty = Nn ? 340 : 50, dy = 21;
      texte(f.svg, tx, ty, 'M = (0,9 0,2 ; 0,1 0,8)', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'X' + M.ind(k) + ' = (' + nb(X[0], 1) + ' ; ' + nb(X[1], 1) + ')', { class: 'lab-chap' });
      texte(f.svg, tx, ty + 2 * dy, 'V₁ = (2, 1), λ = 1 (bleu)', { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 3 * dy, 'V₂ = (1, −1), λ = 0,7 : tirets', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'écart à l\'équilibre × 0,7ᵏ : ' + nb(Math.abs(X[0] - 600), 1), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const dessiner = M.simulateur('red', {
    mode: 'diag',
    modes: { diag: ['a', 'b', 'c', 'd'], suites: ['a', 'b', 'c', 'd', 'x0', 'k'], limite: ['lam', 'eps'] },
    fmt: { a: v => nb(v, 2), b: v => nb(v, 2), c: v => nb(v, 2), d: v => nb(v, 2), x0: v => nb(v, 0) + '°', k: v => nb(v, 0), lam: v => nb(v, 2), eps: v => nb(v, 3) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T;
      const g = { x: 40, y: 40, l: W - 60, h: H - 70 };
      const rep = (L, titre) => M.repereToile(T, g, { xmin: -L * g.l / g.h, xmax: L * g.l / g.h, ymin: -L, ymax: L, gx: [-4, -3, -2, -1, 1, 2, 3, 4].filter(v => Math.abs(v) < L * g.l / g.h), gy: [-4, -3, -2, -1, 1, 2, 3, 4].filter(v => Math.abs(v) < L), fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'x', nomY: 'y', titre });
      const ligne = (R, d, c, lw, ti) => M.trait(ctx, [[R.X(-50 * d[0]), R.Y(-50 * d[1])], [R.X(50 * d[0]), R.Y(50 * d[1])]], c, lw, ti);
      const seg = (R, a, b, c, lw, ti) => M.trait(ctx, [[R.X(a[0]), R.Y(a[1])], [R.X(b[0]), R.Y(b[1])]], c, lw, ti);
      const clip = () => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip(); };
      const fmat = A => '(' + A.map(r => r.map(v => nb(Math.abs(v) < 5e-13 ? 0 : v, 3)).join('  ')).join(' ; ') + ')';
      const A = [[P.a, P.b], [P.c, P.d]], pr = L2.propres(A);

      if(mode === 'diag'){
        const R = rep(4, 'quadrillage de la base propre (gris) et son image par A (couleur)');
        clip();
        if(pr.valeurs && !pr.double && pr.vecteurs.every(Boolean)){
          const [v1, v2] = pr.vecteurs, [l1, l2] = pr.valeurs;
          for(let k = -5; k <= 5; k++){
            const a = add(add([0, 0], v2, -8), v1, k), b = add(add([0, 0], v2, 8), v1, k); seg(R, a, b, C.muted, 0.7);
            const c = add(add([0, 0], v1, -8), v2, k), d = add(add([0, 0], v1, 8), v2, k); seg(R, c, d, C.muted, 0.7);
            const ia = L2.ap(A, a), ib = L2.ap(A, b), ic = L2.ap(A, c), id = L2.ap(A, d); ctx.globalAlpha = 0.6; seg(R, ia, ib, T.chap, 1); seg(R, ic, id, T.chap, 1); ctx.globalAlpha = 1;
          }
          ligne(R, v1, C.accent2, 2, [6, 4]); ligne(R, v2, C.green, 2, [6, 4]);
          M.pointe(ctx, R.X(0), R.Y(0), R.X(v1[0]), R.Y(v1[1]), C.accent2, 2.4); M.pointe(ctx, R.X(0), R.Y(0), R.X(v2[0]), R.Y(v2[1]), C.green, 2.4);
          M.pointe(ctx, R.X(0), R.Y(0), R.X(l1 * v1[0]), R.Y(l1 * v1[1]), C.accent, 1.8); M.pointe(ctx, R.X(0), R.Y(0), R.X(l2 * v2[0]), R.Y(l2 * v2[1]), C.accent, 1.8);
          ctx.restore();
          const Pm = [[v1[0], v2[0]], [v1[1], v2[1]]], D = [[l1, 0], [0, l2]], Rc = L2.mul(L2.mul(Pm, D), L2.inv(Pm));
          S.badge('Deux valeurs propres distinctes : A = P D P⁻¹, la base propre est étirée selon chaque axe');
          S.info([['A', fmat(A)], ['D = diag(λ₁, λ₂)', fmat(D)], ['P (colonnes : vecteurs propres unitaires)', fmat(Pm)], ['P D P⁻¹ (contrôle)', fmat(Rc)], ['Trace = λ₁ + λ₂, det = λ₁λ₂', nb(l1 + l2, 3) + ' ; ' + nb(l1 * l2, 3)]]);
        } else {
          for(let k = -5; k <= 5; k++){ const a = [k, -8], b = [k, 8], c = [-8, k], d = [8, k]; seg(R, a, b, C.muted, 0.6); seg(R, c, d, C.muted, 0.6); ctx.globalAlpha = 0.6; seg(R, L2.ap(A, a), L2.ap(A, b), T.chap, 1); seg(R, L2.ap(A, c), L2.ap(A, d), T.chap, 1); ctx.globalAlpha = 1; }
          if(pr.valeurs && pr.vecteurs[0]) ligne(R, pr.vecteurs[0], C.accent2, 2, [6, 4]);
          ctx.restore();
          const scal = pr.valeurs && Math.abs(A[0][1]) < 1e-9 && Math.abs(A[1][0]) < 1e-9 && Math.abs(A[0][0] - A[1][1]) < 1e-9;
          S.badge(pr.complexes ? 'Valeurs propres complexes : A n\'est pas diagonalisable sur ℝ (elle l\'est sur ℂ si elles sont distinctes)' : scal ? 'A = λ I : déjà diagonale' : 'Valeur propre double et une seule droite propre : non diagonalisable', scal ? '' : 'critique');
          S.info([['A', fmat(A)], ['Valeurs propres', pr.valeurs ? nb(pr.valeurs[0], 3) + ' (double)' : nb(pr.complexes[0], 3) + ' ± ' + nb(pr.complexes[1], 3) + ' i'], ['Diagonalisable sur ℝ', scal ? 'oui' : 'non'], ['Trigonalisable sur ℝ', pr.valeurs ? 'oui (χ scindé)' : 'non (χ non scindé sur ℝ)'], ['', '']]);
        }
        return {};
      }

      if(mode === 'suites'){
        const t = P.x0 * PI / 180, X0 = [2 * Math.cos(t), 2 * Math.sin(t)], pts = [X0]; let X = X0;
        for(let i = 0; i < P.k; i++){ X = L2.ap(A, X); pts.push(X); }
        const L = Math.min(40, Math.max(3, ...pts.map(p => Math.max(Math.abs(p[0]), Math.abs(p[1])))) * 1.15);
        const R = rep(L, 'Xₖ = Aᵏ X₀ : points successifs (couleur) et droites propres');
        clip();
        if(pr.valeurs) pr.vecteurs.forEach((v, i) => { if(v) ligne(R, v, i ? C.green : C.accent2, 1.6, [6, 4]); });
        M.trait(ctx, pts.map(p => [R.X(p[0]), R.Y(p[1])]), C.muted, 1);
        pts.forEach((p, i) => M.disque(ctx, R.X(p[0]), R.Y(p[1]), i === pts.length - 1 ? 6 : 3.5, i === pts.length - 1 ? T.chap : C.ink));
        ctx.restore();
        let coord = '—', formule = '—';
        if(pr.valeurs && !pr.double && pr.vecteurs.every(Boolean)){
          const Pm = [[pr.vecteurs[0][0], pr.vecteurs[1][0]], [pr.vecteurs[0][1], pr.vecteurs[1][1]]], c = L2.ap(L2.inv(Pm), X0);
          coord = 'c₁ = ' + nb(c[0], 3) + ', c₂ = ' + nb(c[1], 3);
          const Xk = add(add([0, 0], pr.vecteurs[0], c[0] * Math.pow(pr.valeurs[0], P.k)), pr.vecteurs[1], c[1] * Math.pow(pr.valeurs[1], P.k));
          formule = '(' + nb(Xk[0], 3) + ' ; ' + nb(Xk[1], 3) + ')';
        }
        const dom = pr.valeurs ? Math.max(...pr.valeurs.map(Math.abs)) : Math.hypot(...pr.complexes);
        S.badge(dom < 1 - 1e-9 ? 'Toutes les valeurs propres de module < 1 : Xₖ → 0' : dom > 1 + 1e-9 ? 'Une valeur propre de module > 1 : Xₖ s\'aligne sur la droite propre dominante et grandit' : 'Valeur propre de module 1 : Xₖ reste borné (équilibre ou rotation)');
        S.info([['A', fmat(A)], ['Valeurs propres', pr.valeurs ? pr.valeurs.map(v => nb(v, 3)).join(' et ') : nb(pr.complexes[0], 3) + ' ± ' + nb(pr.complexes[1], 3) + ' i'], ['Coordonnées de X₀ dans la base propre', coord], ['X' + M.ind(P.k) + ' par Aᵏ X₀', '(' + nb(X[0], 3) + ' ; ' + nb(X[1], 3) + ')'], ['Σ cⱼ λⱼᵏ Vⱼ (contrôle)', formule]]);
        return {};
      }

      if(mode === 'limite'){
        const lam = P.lam, eps = P.eps, B = [[lam, 1], [eps, lam]], pb = L2.propres(B);
        const R = rep(3, 'A = (λ 1 ; ε λ) : quadrillage et son image, droites propres');
        clip();
        for(let k = -5; k <= 5; k++){ const a = [k, -8], b = [k, 8], c = [-8, k], d = [8, k]; ctx.globalAlpha = 0.5; M.trait(ctx, [[R.X(L2.ap(B, a)[0]), R.Y(L2.ap(B, a)[1])], [R.X(L2.ap(B, b)[0]), R.Y(L2.ap(B, b)[1])]], T.chap, 1); M.trait(ctx, [[R.X(L2.ap(B, c)[0]), R.Y(L2.ap(B, c)[1])], [R.X(L2.ap(B, d)[0]), R.Y(L2.ap(B, d)[1])]], T.chap, 1); ctx.globalAlpha = 1; }
        if(pb.valeurs) pb.vecteurs.forEach((v, i) => { if(v) ligne(R, v, i ? C.green : C.accent2, 2, [6, 4]); });
        ctx.restore();
        const ang = pb.valeurs && pb.vecteurs.every(Boolean) ? Math.acos(Math.min(1, Math.abs(pb.vecteurs[0][0] * pb.vecteurs[1][0] + pb.vecteurs[0][1] * pb.vecteurs[1][1]))) * 180 / PI : null;
        S.badge(eps > 1e-9 ? 'ε > 0 : deux valeurs propres λ ± √ε, diagonalisable ; les droites propres se referment quand ε → 0' : eps < -1e-9 ? 'ε < 0 : valeurs propres complexes, non diagonalisable sur ℝ' : 'ε = 0 : λ double, une seule droite propre : non diagonalisable, mais trigonalisable', Math.abs(eps) < 1e-9 ? 'critique' : '');
        S.info([['A', '(' + nb(lam, 2) + ' 1 ; ' + nb(eps, 3) + ' ' + nb(lam, 2) + ')'], ['Valeurs propres', pb.valeurs ? pb.valeurs.map(v => nb(v, 4)).join(' et ') : nb(pb.complexes[0], 3) + ' ± ' + nb(pb.complexes[1], 4) + ' i'], ['Angle entre les droites propres', ang === null ? '—' : nb(ang, 2) + '°'], ['Trace et déterminant', nb(2 * lam, 3) + ' ; ' + nb(lam * lam - eps, 4)], ['Forme triangulaire (ε = 0)', '(' + nb(lam, 2) + ' 1 ; 0 ' + nb(lam, 2) + ')']]);
        return {};
      }
    }
  });
  if(dessiner) window.drawRed = dessiner;
})();
