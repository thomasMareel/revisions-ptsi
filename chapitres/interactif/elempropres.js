/* ===== Éléments propres, 2ᵉ année (elempropres, préfixe elp) =====
   dépend : trace-maths
   Schémas interactifs du cours (§1 : droites stables de l'endomorphisme de matrice (1 1 ; 2 0), un vecteur
   tourne et son image ne lui est colinéaire que sur les droites propres ; §6 : polynôme caractéristique
   (x − 2)(x − 2 − ε)(x + 1), valeur propre double quand ε = 0) et simulateur « Éléments propres » (drawElp) :
   matrice 2 × 2 réglable (vecteur et image, cercle et ellipse image, droites propres, polynôme
   caractéristique) ; matrices 3 × 3 du cours (multiplicité et dimension des sous-espaces propres, rang de
   A − λI) ; méthode de la puissance itérée. Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, L2 = M.L2, nb = I.nb, PI = Math.PI, TAU = M.TAU;
  const fm = v => nb(v, v % 1 === 0 ? 0 : (v * 10) % 1 === 0 ? 1 : 2);
  const dir = a => [Math.cos(a), Math.sin(a)];
  const repere2 = (f, g, L) => M.repere(f, g, { xmin: -L * g.l / g.h, xmax: L * g.l / g.h, ymin: -L, ymax: L, gx: [-3, -2, -1, 1, 2, 3].filter(v => Math.abs(v) < L * g.l / g.h), gy: [-3, -2, -1, 1, 2, 3].filter(v => Math.abs(v) < L), nomX: 'x', nomY: 'y' });

  /* ---------- §1 : droites stables ---------- */
  const MATS = { cours: [[1, 1], [2, 0]], sym: [[2, 1], [1, 2]], rot: [[0, -1], [1, 0]], cis: [[1, 1], [0, 1]] };
  I.figure('elp-droites', {
    titre: 'Droites stables : l\'image f(x) n\'est colinéaire à x que si x dirige une droite propre',
    vue: [560, 300], vueEtroite: [360, 470],
    reglages: [
      { id: 'th', lib: 'Direction du vecteur x (angle)', min: 0, max: 180, pas: 1, val: 20, fmt: v => nb(v, 0) + '°' },
      { id: 'm', type: 'choix', lib: 'Matrice', options: [['cours', '(1 1 ; 2 0)'], ['sym', '(2 1 ; 1 2)'], ['rot', 'rotation π/2'], ['cis', 'cisaillement']], val: 'cours' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, A = MATS[P.m], x = dir(P.th * PI / 180), y = L2.ap(A, x), pr = L2.propres(A);
      const g = Nn ? { x: 20, y: 20, l: 330, h: 290 } : { x: 20, y: 20, l: 340, h: 260 };
      const R = repere2(f, g, 2.4);
      const cer = [], ell = []; for(let i = 0; i <= 120; i++){ const u = dir(TAU * i / 120); cer.push(u); ell.push(L2.ap(A, u)); }
      M.ligne(f, R, cer, 'sk-muted', 1); M.ligne(f, R, ell, 'sk-chap', 1.4, '4 3');
      if(pr.valeurs) pr.vecteurs.forEach((v, i) => { if(v) M.droite(f, R, v, i ? 'sk-green' : 'sk-accent2', 1.4, '6 4'); });
      M.vecteur(f, R, [0, 0], x, 'ink'); M.vecteur(f, R, [0, 0], y, 'accent');
      const col = Math.abs(x[0] * y[1] - x[1] * y[0]) < 0.02 * Math.hypot(...y);
      f.texte(f.svg, R.X(x[0] * 1.12), R.Y(x[1] * 1.12), 'x', { class: 'lab-it lab-b', 'text-anchor': 'middle' }); f.texte(f.svg, R.X(y[0]) + 7, R.Y(y[1]) - 6, 'f(x)', { class: 'lab-it lab-b lab-accent' });
      const tx = Nn ? 14 : 382, ty = Nn ? 336 : 50, dy = 21;
      texte(f.svg, tx, ty, 'A = (' + A.map(r => r.join(' ')).join(' ; ') + ')', { class: 'lab-b' });
      if(pr.valeurs){
        texte(f.svg, tx, ty + dy, 'λ = ' + nb(pr.valeurs[0], 2) + ' : droite bleue', { class: 'lab-accent2' });
        texte(f.svg, tx, ty + 2 * dy, pr.double ? 'valeur propre double' : 'λ = ' + nb(pr.valeurs[1], 2) + ' : droite verte', { class: 'lab-green' });
      } else texte(f.svg, tx, ty + dy, 'aucune valeur propre réelle', { class: 'lab-accent' });
      texte(f.svg, tx, ty + 3 * dy, col ? 'f(x) colinéaire à x : vecteur propre' : 'f(x) non colinéaire à x', { class: col ? 'lab-b lab-green' : 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'tirets roses : image du cercle', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §6 : polynôme caractéristique, multiplicité ---------- */
  I.figure('elp-polycar', {
    titre: 'Polynôme caractéristique : une racine simple traverse l\'axe, une racine double le touche',
    vue: [560, 270], vueEtroite: [360, 430],
    reglages: [{ id: 'e', lib: 'Écart ε entre deux valeurs propres', min: -1.5, max: 1.5, pas: 0.02, val: 0.6, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, e = P.e;
      const g = Nn ? { x: 40, y: 24, l: 300, h: 240 } : { x: 40, y: 24, l: 320, h: 210 };
      const R = M.repere(f, g, { xmin: -2, xmax: 4.2, ymin: -5, ymax: 7, gx: [-1, 1, 2, 3, 4], gy: [-4, 4], nomX: 'x', nomY: 'χ' });
      const chi = x => (x - 2) * (x - 2 - e) * (x + 1);
      M.trace(f, R, chi, -2, 4.2, { cls: 'sk-chap', w: 2.6 });
      [-1, 2, 2 + e].forEach((r, i) => M.point(f, R, r, 0, i === 0 ? 'fl-accent2' : 'fl-accent', 4.5));
      const dbl = Math.abs(e) < 0.011;
      const tx = Nn ? 14 : 382, ty = Nn ? 300 : 50, dy = 21;
      texte(f.svg, tx, ty, 'χ(x) = (x − 2)(x − 2 − ε)(x + 1)', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'λ = −1 : simple (traverse)', { class: 'lab-accent2' });
      texte(f.svg, tx, ty + 2 * dy, dbl ? 'λ = 2 : double (touche l\'axe)' : 'λ = 2 et λ = ' + nb(2 + e, 2) + ' : simples', { class: 'lab-accent' });
      texte(f.svg, tx, ty + 3 * dy, 'trace = somme = ' + nb(3 + e, 2), { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, 'dét. = produit = ' + nb(-2 * (2 + e), 2), { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  // matrices 3 × 3 : polynôme caractéristique, racines réelles et rang de A − λI
  const M3 = {
    A: { m: [[1, 3, 2], [1, -1, -2], [0, 2, 3]], nom: 'A du cours (§6)' },
    B: { m: [[0, 0, -1], [2, 2, 1], [-2, 0, 1]], nom: 'B du cours (§6)' },
    J: { m: [[1, 1, 1], [1, 1, 1], [1, 1, 1]], nom: 'J (tous les coefficients égaux à 1)' },
    T: { m: [[2, 1, 0], [0, 2, 1], [0, 0, 2]], nom: 'bloc de Jordan (2 1 0 ; 0 2 1 ; 0 0 2)' },
    R: { m: [[0, -1, 0], [1, 0, 0], [0, 0, 1]], nom: 'rotation d\'axe (Oz), angle π/2' }
  };
  const det3 = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const coefs3 = m => { const t = m[0][0] + m[1][1] + m[2][2], c = (m[0][0] * m[1][1] - m[0][1] * m[1][0]) + (m[0][0] * m[2][2] - m[0][2] * m[2][0]) + (m[1][1] * m[2][2] - m[1][2] * m[2][1]); return [t, c, det3(m)]; };
  function rang(m){
    const a = m.map(r => r.slice()); let r = 0;
    for(let c = 0; c < 3 && r < 3; c++){ let p = r; for(let i = r + 1; i < 3; i++) if(Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i; if(Math.abs(a[p][c]) < 1e-7) continue; [a[r], a[p]] = [a[p], a[r]]; for(let i = 0; i < 3; i++) if(i !== r){ const k = a[i][c] / a[r][c]; for(let j = 0; j < 3; j++) a[i][j] -= k * a[r][j]; } r++; }
    return r;
  }
  function racines3(t, c, d){
    const chi = x => x * x * x - t * x * x + c * x - d, dchi = x => 3 * x * x - 2 * t * x + c, out = [];
    for(let i = 0; i < 4000; i++){ const a = -10 + 20 * i / 4000, b = a + 20 / 4000; if(chi(a) === 0) out.push(a); else if(chi(a) * chi(b) < 0){ let lo = a, hi = b; for(let k = 0; k < 80; k++){ const m = (lo + hi) / 2; chi(lo) * chi(m) <= 0 ? hi = m : lo = m; } out.push((lo + hi) / 2); } }
    // racines doubles : minima de |χ| où χ' s'annule
    for(let i = 0; i < 4000; i++){ const a = -10 + 20 * i / 4000, b = a + 20 / 4000; if(dchi(a) * dchi(b) < 0){ let lo = a, hi = b; for(let k = 0; k < 80; k++){ const m = (lo + hi) / 2; dchi(lo) * dchi(m) <= 0 ? hi = m : lo = m; } const r = (lo + hi) / 2; if(Math.abs(chi(r)) < 1e-9 && !out.some(x => Math.abs(x - r) < 1e-4)) out.push(r); } }
    const uniq = []; out.sort((a, b) => a - b).forEach(x => { if(!uniq.some(u => Math.abs(u.v - x) < 1e-5)) uniq.push({ v: Math.round(x * 1e8) / 1e8 }); });
    uniq.forEach(u => { const h = 1e-3; u.m = Math.abs(dchi(u.v)) > 1e-4 ? 1 : Math.abs(6 * u.v - 2 * t) > 1e-4 ? 2 : 3; });
    return uniq;
  }

  const dessiner = M.simulateur('elp', {
    mode: 'plan',
    modes: { plan: ['a', 'b', 'c', 'd', 'th'], trois: ['m3'], puissance: ['a', 'b', 'c', 'd', 'k'] },
    fmt: { a: v => nb(v, 2), b: v => nb(v, 2), c: v => nb(v, 2), d: v => nb(v, 2), th: v => nb(v, 0) + '°', k: v => nb(v, 0) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T, compact = W < 600;
      const A = [[P.a, P.b], [P.c, P.d]];
      const repT = (g, L, titre) => M.repereToile(T, g, { xmin: -L * g.l / g.h, xmax: L * g.l / g.h, ymin: -L, ymax: L, gx: [-3, -2, -1, 1, 2, 3].filter(v => Math.abs(v) < L * g.l / g.h), gy: [-3, -2, -1, 1, 2, 3].filter(v => Math.abs(v) < L), fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'x', nomY: 'y', titre });
      const ligne = (R, d, c, lw, ti) => M.trait(ctx, [[R.X(-50 * d[0]), R.Y(-50 * d[1])], [R.X(50 * d[0]), R.Y(50 * d[1])]], c, lw, ti);
      const clip = g => { ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip(); };

      if(mode === 'plan' || mode === 'puissance'){
        const pr = L2.propres(A), tr = L2.tr(A), dt = L2.det(A);
        const g = compact ? { x: 36, y: 40, l: W - 56, h: H * 0.58 } : { x: 40, y: 40, l: W * 0.58 - 50, h: H - 70 };
        let smax = 1.3; for(let i = 0; i < 60; i++){ const u = dir(PI * i / 60); smax = Math.max(smax, Math.hypot(...L2.ap(A, u))); }
        const R = repT(g, Math.min(4, smax * 1.15), mode === 'plan' ? 'vecteur x (noir), image f(x) (rouge), image du cercle unité (couleur)' : 'puissance itérée : x, A x, A² x, … normalisés');
        clip(g);
        const cer = [], ell = []; for(let i = 0; i <= 160; i++){ const u = dir(TAU * i / 160); cer.push([R.X(u[0]), R.Y(u[1])]); const v = L2.ap(A, u); ell.push([R.X(v[0]), R.Y(v[1])]); }
        M.trait(ctx, cer, C.muted, 1); M.trait(ctx, ell, T.chap, 2.2);
        if(pr.valeurs) pr.vecteurs.forEach((v, i) => { if(v) ligne(R, v, i ? C.green : C.accent2, 1.6, [6, 4]); });
        let info5;
        if(mode === 'plan'){
          const x = dir(P.th * PI / 180), y = L2.ap(A, x);
          M.pointe(ctx, R.X(0), R.Y(0), R.X(x[0]), R.Y(x[1]), C.ink, 2.4); M.pointe(ctx, R.X(0), R.Y(0), R.X(y[0]), R.Y(y[1]), C.accent, 2.4);
          const col = Math.abs(x[0] * y[1] - x[1] * y[0]) < 0.02 * Math.max(1e-9, Math.hypot(...y));
          info5 = ['x et f(x)', col ? 'colinéaires : x est un vecteur propre' : 'non colinéaires'];
        } else {
          let x = dir(1.1); const pts = [x]; let ray = NaN;
          for(let k = 0; k < P.k; k++){ const y = L2.ap(A, x), n = Math.hypot(...y); if(n < 1e-12) break; ray = (x[0] * y[0] + x[1] * y[1]); x = [y[0] / n, y[1] / n]; pts.push(x); }
          pts.forEach((p, i) => { ctx.globalAlpha = 0.3 + 0.7 * i / pts.length; M.pointe(ctx, R.X(0), R.Y(0), R.X(p[0]), R.Y(p[1]), i === pts.length - 1 ? C.accent : C.ink, i === pts.length - 1 ? 2.6 : 1.2); }); ctx.globalAlpha = 1;
          info5 = ['Quotient ⟨Ax, x⟩ après ' + P.k + ' itérations', nb(ray, 5)];
        }
        ctx.restore();
        // polynôme caractéristique
        const g2 = compact ? { x: 46, y: g.y + g.h + 52, l: W - 66, h: H - (g.y + g.h + 52) - 26 } : { x: W * 0.58 + 30, y: 40, l: W * 0.42 - 54, h: H - 70 };
        const chi = x => x * x - tr * x + dt, xs = [-4, 4], ys = []; for(let i = 0; i <= 100; i++) ys.push(chi(-4 + 8 * i / 100));
        const lo = Math.max(-8, Math.min(...ys)) - 0.5, hi = Math.min(10, Math.max(...ys)) + 0.5;
        const R2 = M.repereToile(T, g2, { xmin: -4, xmax: 4, ymin: lo, ymax: hi, gx: [-4, -2, 0, 2, 4], gy: [Math.ceil(lo), 0, Math.floor(hi)], fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'λ', titre: 'χ(λ) = λ² − (tr A) λ + det A' });
        clip(g2); M.courbe(T, R2, chi, -4, 4, C.accent, 2.4); if(pr.valeurs) pr.valeurs.forEach((v, i) => M.disque(ctx, R2.X(v), R2.Y(0), 5, i ? C.green : C.accent2)); ctx.restore();
        S.badge(pr.complexes ? 'Discriminant < 0 : aucune valeur propre réelle, aucune droite stable' : pr.double ? 'Valeur propre double : une seule droite propre, sauf si A = λI' : 'Deux valeurs propres distinctes : deux droites propres, A est diagonalisable', pr.complexes ? 'critique' : '');
        S.info([['A', '(' + nb(P.a, 2) + ' ' + nb(P.b, 2) + ' ; ' + nb(P.c, 2) + ' ' + nb(P.d, 2) + ')'], ['Trace et déterminant', nb(tr, 3) + ' ; ' + nb(dt, 3)], ['Valeurs propres', pr.valeurs ? pr.valeurs.map(v => nb(v, 4)).join(' et ') : nb(pr.complexes[0], 3) + ' ± ' + nb(pr.complexes[1], 3) + ' i'], ['Vecteurs propres unitaires', pr.valeurs ? pr.vecteurs.map(v => v ? '(' + nb(v[0], 2) + ' ; ' + nb(v[1], 2) + ')' : '—').join(' et ') : 'aucun (réel)'], info5]);
        return {};
      }

      if(mode === 'trois'){
        const E = M3[P.m3], m = E.m, [t, c, d] = coefs3(m), rs = racines3(t, c, d);
        const g = { x: 54, y: 44, l: W - 84, h: H - 80 };
        const chi = x => x * x * x - t * x * x + c * x - d, ys = []; for(let i = 0; i <= 100; i++) ys.push(chi(-3 + 7 * i / 100));
        const lo = Math.max(-12, Math.min(...ys)), hi = Math.min(12, Math.max(...ys));
        const R = M.repereToile(T, g, { xmin: -3, xmax: 4, ymin: lo, ymax: hi, gx: [-3, -2, -1, 0, 1, 2, 3, 4], gy: [Math.ceil(lo / 2) * 2, 0, Math.floor(hi / 2) * 2], fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'λ', titre: E.nom + ' : χ(λ) = λ³ − ' + nb(t, 0) + ' λ² + ' + nb(c, 0) + ' λ − ' + nb(d, 0) });
        clip(g); M.courbe(T, R, chi, -3, 4, T.chap, 2.6);
        const lignes = rs.map(r => { const B = m.map((row, i) => row.map((v, j) => v - (i === j ? r.v : 0))); const dim = 3 - rang(B); M.disque(ctx, R.X(r.v), R.Y(0), 6, dim === r.m ? C.green : C.accent); return { r, dim }; });
        ctx.restore();
        const somme = rs.reduce((s, r) => s + r.m, 0), diag = somme === 3 && lignes.every(l => l.dim === l.r.m);
        S.badge(somme < 3 ? 'χ n\'est pas scindé sur ℝ : valeurs propres complexes, pas diagonalisable sur ℝ' : diag ? 'dim Eλ = m(λ) pour chaque λ : diagonalisable' : 'Une valeur propre avec dim Eλ < m(λ) (rouge) : non diagonalisable', diag ? '' : 'critique');
        const L = lignes.map(l => 'λ = ' + nb(l.r.v, 3) + ' : m = ' + l.r.m + ', dim Eλ = ' + l.dim + ' (rang de A − λI = ' + (3 - l.dim) + ')');
        S.info([['Matrice', '(' + m.map(r => r.join(' ')).join(' ; ') + ')'], ['Trace, somme des mineurs, déterminant', nb(t, 0) + ' ; ' + nb(c, 0) + ' ; ' + nb(d, 0)], ['Valeur propre 1', L[0] || '—'], ['Valeur propre 2', L[1] || '—'], ['Valeur propre 3', L[2] || '—']]);
        return { diag };
      }
    }
  });
  if(dessiner) window.drawElp = dessiner;
})();
