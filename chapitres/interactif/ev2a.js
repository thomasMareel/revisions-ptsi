/* ===== Espaces vectoriels, 2ᵉ année (ev2a, préfixe ev2) =====
   dépend : trace-maths
   Schémas interactifs du cours (§4 : trois droites du plan, deux à deux d'intersection nulle, dont la somme
   n'est pas directe ; §6 : un plan et une droite supplémentaires de l'espace, décomposition x = h + d ;
   §7 : deux hyperplans de ℝ³ et leur intersection) et simulateur « Sommes et dimensions » (drawEv2) :
   formule de Grassmann pour deux sous-espaces de ℝ³ ; décompositions d'un vecteur sur trois droites du plan
   (somme non directe : une infinité de décompositions) ; systèmes de trois équations à trois inconnues lus
   comme trois plans de l'espace. Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, PI = Math.PI, rad = d => d * PI / 180;
  const W3 = p => [p[0], p[2], -p[1]];
  const add = (a, b) => a.map((v, i) => v + b[i]), mul = (k, a) => a.map(v => k * v), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const n = Math.hypot(...a); return n < 1e-12 ? a : mul(1 / n, a); };
  const det3 = m => dot(m[0], cross(m[1], m[2]));
  const repere2 = (f, g, L) => M.repere(f, g, { xmin: -L * g.l / g.h, xmax: L * g.l / g.h, ymin: -L, ymax: L, gx: [-3, -2, -1, 1, 2, 3].filter(v => Math.abs(v) < L * g.l / g.h), gy: [-3, -2, -1, 1, 2, 3].filter(v => Math.abs(v) < L), nomX: 'x', nomY: 'y' });
  const nomPt = (f, R, p, t, cls, dx, dy) => f.texte(f.svg, R.X(p[0]) + (dx === undefined ? 7 : dx), R.Y(p[1]) + (dy === undefined ? -7 : dy), t, { class: 'lab-it lab-b ' + (cls || '') });
  // décomposition d'un vecteur du plan sur (a, b) : x = αa + βb
  const coord2 = (a, b, x) => { const d = a[0] * b[1] - a[1] * b[0]; if(Math.abs(d) < 1e-9) return null; return [(x[0] * b[1] - x[1] * b[0]) / d, (a[0] * x[1] - a[1] * x[0]) / d]; };
  // carré d'un plan vectoriel engendré par deux vecteurs unitaires orthogonaux
  const carre = (e, w, L, c, a) => ({ k: 'poly', pts: [add(mul(-L, e), mul(-L, w)), add(mul(L, e), mul(-L, w)), add(mul(L, e), mul(L, w)), add(mul(-L, e), mul(L, w))].map(W3), c, a });
  const bordCarre = (e, w, L, c, l, tiret) => { const s = [add(mul(-L, e), mul(-L, w)), add(mul(L, e), mul(-L, w)), add(mul(L, e), mul(L, w)), add(mul(-L, e), mul(L, w))]; return s.map((p, i) => ({ k: 'seg', a: W3(p), b: W3(s[(i + 1) % 4]), c, l: l || 1, tiret })); };

  /* ---------- §4 : trois droites, somme non directe ---------- */
  I.figure('ev2-somme', {
    titre: 'Trois droites deux à deux d\'intersection nulle, mais une somme qui n\'est pas directe',
    vue: [560, 290], vueEtroite: [360, 480],
    reglages: [
      { id: 'rot', lib: 'Rotation de la droite D₃', min: -60, max: 110, pas: 1, val: 0, fmt: v => nb(v, 0) + '°' },
      { id: 'lw', lib: 'Longueur de w', min: 0.3, max: 1.4, pas: 0.05, val: 1, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, u1 = [2, 1], u2 = [-1, 1], r = rad(P.rot);
      const w = mul(P.lw, [Math.cos(r) - 2 * Math.sin(r), Math.sin(r) + 2 * Math.cos(r)]);
      const g = Nn ? { x: 20, y: 20, l: 330, h: 290 } : { x: 20, y: 20, l: 340, h: 250 };
      const R = repere2(f, g, 2.9);
      M.droite(f, R, u1, 'sk-accent', 1.4); M.droite(f, R, u2, 'sk-accent2', 1.4); M.droite(f, R, w, 'sk-green', 1.4);
      const c = coord2(u1, u2, w), tx = Nn ? 14 : 380, ty = Nn ? 336 : 50, dy = 21;
      if(c){
        const a = mul(c[0], u1), b = mul(c[1], u2);
        M.ligne(f, R, [a, w, b], 'sk-dash', 1);
        M.vecteur(f, R, [0, 0], a, 'accent'); M.vecteur(f, R, [0, 0], b, 'accent2'); M.vecteur(f, R, [0, 0], w, 'green', 2.6);
        nomPt(f, R, a, 'a', 'lab-accent', 8, 14); nomPt(f, R, b, 'b', 'lab-accent2', -16, 14); nomPt(f, R, w, 'w', 'lab-green');
        if(Nn) texte(f.svg, tx, ty, 'D₁ = Vect((2, 1)), D₂ = Vect((−1, 1))', { class: 'lab-muted' }); else { texte(f.svg, tx, ty - dy, 'D₁ = Vect((2, 1))', { class: 'lab-muted' }); texte(f.svg, tx, ty, 'D₂ = Vect((−1, 1))', { class: 'lab-muted' }); }
        texte(f.svg, tx, ty + dy, 'w ∈ D₃ s\'écrit w = a + b :', { class: 'lab-b' });
        texte(f.svg, tx, ty + 2 * dy, 'a = ' + nb(c[0], 2) + '·(2, 1) ∈ D₁', { class: 'lab-b lab-accent' });
        texte(f.svg, tx, ty + 3 * dy, 'b = ' + nb(c[1], 2) + '·(−1, 1) ∈ D₂', { class: 'lab-b lab-accent2' });
        texte(f.svg, tx, ty + 4 * dy, 'donc 0 = a + b + (−w) :', { class: 'lab-b' });
        texte(f.svg, tx, ty + 5 * dy, 'la somme n\'est pas directe', { class: 'lab-b lab-accent' });
      } else {
        M.vecteur(f, R, [0, 0], w, 'green', 2.6);
        texte(f.svg, tx, ty, 'D₃ confondue avec une autre droite', { class: 'lab-b lab-accent' });
      }
      [[u1, 'D₁', 'lab-accent'], [u2, 'D₂', 'lab-accent2'], [w, 'D₃', 'lab-green']].forEach(([u, t, cls]) => { const k = 0.9 * Math.min(R.o.xmax / Math.abs(u[0] || 1e-9), R.o.ymax / Math.abs(u[1] || 1e-9)) * Math.sign(u[1] || 1); f.texte(f.svg, R.X(k * u[0]) + 8, R.Y(k * u[1]) + 4, t, { class: 'lab-b ' + cls }); });
      return {};
    }
  });

  /* ---------- §6 : un plan et une droite supplémentaires ---------- */
  I.figure('ev2-supplementaire', {
    titre: 'Un plan H et une droite D non contenue dans H : x = h + d, de façon unique',
    vue: [560, 320], vueEtroite: [360, 420],
    troisD: { az: 28, el: 20, f: 84, D: 12, dy: 30, fEtroit: 70 },
    reglages: [
      { id: 'el', lib: 'Inclinaison de D sur le plan H', min: 0, max: 90, pas: 1, val: 55, fmt: v => nb(v, 0) + '°' },
      { id: 'az', lib: 'Direction de D (azimut)', min: 0, max: 360, pas: 2, val: 40, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P, texte } = f, Nn = f.etroit, e = rad(P.el), a = rad(P.az);
      const d = [Math.cos(e) * Math.cos(a), Math.cos(e) * Math.sin(a), Math.sin(e)], x = [-0.9, 0.5, 1.2], L = 1.7, prims = [];
      prims.push(carre([1, 0, 0], [0, 1, 0], L, 'accent', 0.14), ...bordCarre([1, 0, 0], [0, 1, 0], L, 'axis', 0.8));
      prims.push({ k: 'txt', p: W3([L, L, 0]), t: 'H', c: 'accent', gras: true, it: true, dx: 6 });
      prims.push({ k: 'seg', a: W3(mul(-1.6, d)), b: [0, 0, 0], c: 'accent2', l: 1.6, tiret: true }, { k: 'seg', a: [0, 0, 0], b: W3(mul(2, d)), c: 'accent2', l: 1.6 });
      prims.push({ k: 'txt', p: W3(mul(2.1, d)), t: 'D', c: 'accent2', gras: true, it: true });
      const ok = d[2] > 0.02;
      prims.push({ k: 'seg', a: [0, 0, 0], b: W3(x), c: 'ink', l: 2.4, fleche: true, opac: true }, { k: 'txt', p: W3(x), t: 'x', c: 'ink', gras: true, it: true, dx: 6 });
      if(ok){
        const dd = mul(x[2] / d[2], d), h = add(x, mul(-1, dd));
        prims.push({ k: 'seg', a: W3(h), b: W3(x), c: 'muted', l: 1, tiret: true }, { k: 'seg', a: W3(dd), b: W3(x), c: 'muted', l: 1, tiret: true });
        prims.push({ k: 'seg', a: [0, 0, 0], b: W3(h), c: 'accent', l: 2.6, fleche: true, opac: true }, { k: 'txt', p: W3(h), t: 'h', c: 'accent', gras: true, it: true, dx: -14, dy: 14 });
        prims.push({ k: 'seg', a: [0, 0, 0], b: W3(dd), c: 'accent2', l: 2.6, fleche: true, opac: true }, { k: 'txt', p: W3(dd), t: 'd', c: 'accent2', gras: true, it: true, dx: 8 });
      }
      f.scene(prims);
      const tx = 14, ty = 24, dy = 20;
      if(ok){
        texte(f.svg, tx, ty, 'H ∩ D = {0} et dim H + dim D = 3 : E = H ⊕ D', { class: 'lab-b' });
        texte(f.svg, tx, ty + dy, 'x = h + d, h ∈ H (rouge), d ∈ D (bleu)', { class: 'lab-muted' });
      } else {
        texte(f.svg, tx, ty, 'D est contenue dans H :', { class: 'lab-b lab-accent' });
        texte(f.svg, tx, ty + dy, 'H + D = H, pas supplémentaires', { class: 'lab-accent' });
      }
      return {};
    }
  });

  /* ---------- §7 : deux hyperplans de ℝ³ ---------- */
  I.figure('ev2-hyperplans', {
    titre: 'Deux plans vectoriels distincts de ℝ³ se coupent selon une droite : dim(H₁ ∩ H₂) = 3 − 2',
    vue: [560, 320], vueEtroite: [360, 420],
    troisD: { az: 24, el: 20, f: 84, D: 12, dy: 24, fEtroit: 70 },
    reglages: [
      { id: 'th', lib: 'Angle entre H₁ et H₂', min: 0, max: 90, pas: 1, val: 65, fmt: v => nb(v, 0) + '°' },
      { id: 'ph', lib: 'Direction de la droite d\'intersection', min: -60, max: 60, pas: 1, val: 0, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P, texte } = f, th = rad(P.th), ph = rad(P.ph), L = 1.6;
      const n1 = [0, 0, 1], n2 = [Math.sin(th) * Math.sin(ph), -Math.sin(th) * Math.cos(ph), Math.cos(th)];
      const e = [Math.cos(ph), Math.sin(ph), 0], w2 = unit(cross(n2, e));
      const prims = [carre([1, 0, 0], [0, 1, 0], L, 'accent', 0.14), ...bordCarre([1, 0, 0], [0, 1, 0], L, 'axis', 0.8)];
      prims.push(carre(e, w2, L, 'accent2', 0.16), ...bordCarre(e, w2, L, 'accent2', 0.9));
      const conf = P.th < 0.5;
      if(!conf) prims.push({ k: 'seg', a: W3(mul(-L, e)), b: W3(mul(L, e)), c: 'ink', l: 3, opac: true }, { k: 'txt', p: W3(mul(L, e)), t: 'H₁ ∩ H₂', c: 'ink', gras: true, dx: 8, dy: 16 });
      prims.push({ k: 'txt', p: W3([-L, -L, 0]), t: 'H₁', c: 'accent', gras: true, it: true, dx: -26, dy: 6 });
      prims.push({ k: 'txt', p: W3(add(mul(L, e), mul(L, w2))), t: 'H₂', c: 'accent2', gras: true, it: true, dx: 8 });
      prims.push({ k: 'pt', p: [0, 0, 0], c: 'ink', r: 3 });
      f.scene(prims);
      const tx = 14, ty = 24, dy = 20, eq = (a, b, c) => [[a, 'x'], [b, 'y'], [c, 'z']].filter(t => Math.abs(t[0]) > 5e-3).map((t, i) => (t[0] < 0 ? (i ? ' − ' : '−') : (i ? ' + ' : '')) + nb(Math.abs(t[0]), 2) + t[1]).join('') + ' = 0';
      texte(f.svg, tx, ty, 'H₁ : z = 0', { class: 'lab-b lab-accent' });
      texte(f.svg, tx, ty + dy, 'H₂ : ' + eq(...n2), { class: 'lab-b lab-accent2' });
      texte(f.svg, tx, ty + 2 * dy, conf ? 'équations proportionnelles : H₁ = H₂' : 'équations indépendantes : une droite', { class: conf ? 'lab-accent' : 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  // polygone d'intersection du plan n·x = d avec le cube [−L, L]³
  function coupePlan(n, d, L){
    const S = [], pts = [];
    for(let i = 0; i < 8; i++) S.push([(i & 1 ? L : -L), (i & 2 ? L : -L), (i & 4 ? L : -L)]);
    for(let i = 0; i < 8; i++) for(let b = 1; b < 8; b <<= 1){ const j = i | b; if(j === i) continue; const fa = dot(n, S[i]) - d, fb = dot(n, S[j]) - d; if(fa * fb < 0){ const t = fa / (fa - fb); pts.push(add(S[i], mul(t, add(S[j], mul(-1, S[i]))))); } else if(Math.abs(fa) < 1e-12) pts.push(S[i]); }
    if(pts.length < 3) return null;
    const c = mul(1 / pts.length, pts.reduce(add, [0, 0, 0])), u = unit(cross(n, Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])), v = cross(unit(n), u);
    return pts.sort((p, q) => Math.atan2(dot(add(p, mul(-1, c)), v), dot(add(p, mul(-1, c)), u)) - Math.atan2(dot(add(q, mul(-1, c)), v), dot(add(q, mul(-1, c)), u)));
  }
  // segment de la droite p + t·u dans le cube
  function segCube(p, u, L){
    let t0 = -1e9, t1 = 1e9;
    for(let k = 0; k < 3; k++){ if(Math.abs(u[k]) < 1e-12){ if(Math.abs(p[k]) > L) return null; continue; } let a = (-L - p[k]) / u[k], b = (L - p[k]) / u[k]; if(a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); }
    return t1 > t0 ? [add(p, mul(t0, u)), add(p, mul(t1, u))] : null;
  }
  const rang3 = m => { const a = m.map(r => r.slice()); let r = 0; for(let c = 0; c < a[0].length && r < a.length; c++){ let p = r; for(let i = r; i < a.length; i++) if(Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i; if(Math.abs(a[p][c]) < 1e-9) continue; [a[p], a[r]] = [a[r], a[p]]; for(let i = 0; i < a.length; i++) if(i !== r){ const k = a[i][c] / a[r][c]; for(let j = c; j < a[0].length; j++) a[i][j] -= k * a[r][j]; } r++; } return r; };
  const N1 = [0.25, 0.1, 1], D1 = 0.2, N2 = [1, 0.15, -0.35], D2 = 0.1, N3A = [-0.1, 1, 0.3];
  const COUL = ['accent', 'accent2', 'green'];
  const vue = I.vue3D({ az: 32, el: 22, f: 120, D: 10 });
  let attache = false;

  const dessiner = M.simulateur('ev2', {
    mode: 'grassmann',
    modes: { grassmann: ['gg', 'ga'], droites: ['x1', 'x2', 'tt', 'a3'], systemes: ['inc', 'd3'] },
    fmt: { ga: v => nb(v, 0) + '°', x1: v => nb(v, 1), x2: v => nb(v, 1), tt: v => nb(v, 2), a3: v => nb(v, 0) + '°', inc: v => nb(v, 2), d3: v => nb(v, 2) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T;
      if(!attache && S.$('canvas')){ attache = true; vue.attacher(S.$('canvas'), () => { if(window.drawEv2) window.drawEv2(); }, { horizontalSeul: true }); }

      if(mode === 'grassmann'){
        vue.cx = W / 2; vue.cy = H / 2 + 30; vue.f = Math.min(W, H) * 0.26;
        const a = rad(P.ga), L = 1.4, prims = [], deg = P.ga < 0.5;
        let dF, dG, dI, dS, Ftxt, Gtxt;
        const ex = [1, 0, 0], ey = [0, 1, 0];
        if(P.gg === 'pp'){
          // F : plan z = 0 ; G : plan contenant (Ox), incliné de a
          const w = [0, Math.cos(a), Math.sin(a)];
          prims.push(carre(ex, ey, L, 'accent', 0.14), ...bordCarre(ex, ey, L, 'accent', 0.9), carre(ex, w, L, 'accent2', 0.16), ...bordCarre(ex, w, L, 'accent2', 0.9));
          if(!deg) prims.push({ k: 'seg', a: W3(mul(-L, ex)), b: W3(mul(L, ex)), c: 'ink', l: 3, opac: true });
          dF = 2; dG = 2; dI = deg ? 2 : 1; Ftxt = 'plan'; Gtxt = 'plan';
        } else if(P.gg === 'pd'){
          const d = [Math.cos(a) * Math.cos(0.6), Math.cos(a) * Math.sin(0.6), Math.sin(a)];
          prims.push(carre(ex, ey, L, 'accent', 0.14), ...bordCarre(ex, ey, L, 'accent', 0.9));
          prims.push({ k: 'seg', a: W3(mul(-1.5, d)), b: W3(mul(1.5, d)), c: 'accent2', l: 2.6, opac: !deg });
          dF = 2; dG = 1; dI = deg ? 1 : 0; Ftxt = 'plan'; Gtxt = 'droite';
        } else {
          const d1 = [Math.cos(-0.5), Math.sin(-0.5), 0], dd = [Math.cos(-0.5 + a), Math.sin(-0.5 + a), 0];
          if(!deg) prims.push(carre(ex, ey, L, 'green', 0.10), ...bordCarre(ex, ey, L, 'green', 0.6, true));
          prims.push({ k: 'seg', a: W3(mul(-1.5, d1)), b: W3(mul(1.5, d1)), c: 'accent', l: 2.6, opac: true }, { k: 'seg', a: W3(mul(-1.5, dd)), b: W3(mul(1.5, dd)), c: 'accent2', l: 2.6, opac: true });
          dF = 1; dG = 1; dI = deg ? 1 : 0; Ftxt = 'droite'; Gtxt = 'droite';
        }
        dS = dF + dG - dI;
        prims.push({ k: 'pt', p: [0, 0, 0], c: 'ink', r: 3 });
        I.scene3D(vue, prims, T);
        M.txt(ctx, 'F (rouge) : ' + Ftxt + ', G (bleu) : ' + Gtxt + (P.gg === 'dd' && !deg ? ', F + G : plan vert' : ''), 16, 22, C.ink, 'left', 13, true);
        M.txt(ctx, 'dim(F + G) = dim F + dim G − dim(F ∩ G) = ' + dF + ' + ' + dG + ' − ' + dI + ' = ' + dS, 16, 42, C.chap, 'left', 13, true);
        S.badge(dI === 0 ? 'F ∩ G = {0} : la somme F + G est directe' : deg ? 'Position particulière : F ∩ G grandit, F + G rapetisse' : 'F ∩ G ≠ {0} : somme non directe, la formule en tient compte', dI === 0 ? '' : deg ? 'critique' : '');
        S.info([['dim F', String(dF)], ['dim G', String(dG)], ['dim(F ∩ G)', String(dI)], ['dim(F + G)', String(dS)], ['Somme directe ?', dI === 0 ? 'oui' : 'non']]);
        return {};
      }

      if(mode === 'droites'){
        const u1 = [2, 1], u2 = [-1, 1], r = rad(P.a3), u3 = [Math.cos(r), Math.sin(r)], x = [P.x1, P.x2];
        const g = { x: 30, y: 54, l: W - 50, h: H - 80 }, L = 3.6;
        const R = M.repereToile(T, g, { xmin: -L * g.l / g.h, xmax: L * g.l / g.h, ymin: -L, ymax: L, gx: [-3, -2, -1, 1, 2, 3], gy: [-3, -2, -1, 1, 2, 3], fx: v => nb(v, 0), fy: v => nb(v, 0), nomX: 'x', nomY: 'y', titre: 'x = a + b + c avec a ∈ D₁ (rouge), b ∈ D₂ (bleu), c ∈ D₃ (vert) : c est libre' });
        ctx.save(); ctx.beginPath(); ctx.rect(g.x, g.y, g.l, g.h); ctx.clip();
        [[u1, C.accent], [u2, C.accent2], [u3, C.green]].forEach(([u, c]) => { ctx.globalAlpha = 0.55; M.trait(ctx, [[R.X(-9 * u[0]), R.Y(-9 * u[1])], [R.X(9 * u[0]), R.Y(9 * u[1])]], c, 1.2); ctx.globalAlpha = 1; });
        const c3 = mul(P.tt, u3), cc = coord2(u1, u2, [x[0] - c3[0], x[1] - c3[1]]);
        let ab = null;
        if(cc){
          const a = mul(cc[0], u1), b = mul(cc[1], u2), p1 = a, p2 = [a[0] + b[0], a[1] + b[1]];
          M.pointe(ctx, R.X(0), R.Y(0), R.X(p1[0]), R.Y(p1[1]), C.accent, 2.6);
          M.pointe(ctx, R.X(p1[0]), R.Y(p1[1]), R.X(p2[0]), R.Y(p2[1]), C.accent2, 2.6);
          M.pointe(ctx, R.X(p2[0]), R.Y(p2[1]), R.X(x[0]), R.Y(x[1]), C.green, 2.6);
          ab = cc;
        }
        M.pointe(ctx, R.X(0), R.Y(0), R.X(x[0]), R.Y(x[1]), C.ink, 2);
        M.disque(ctx, R.X(x[0]), R.Y(x[1]), 4, C.ink); M.txt(ctx, 'x', R.X(x[0]) + 8, R.Y(x[1]) - 8, C.ink, 'left', 15, true);
        ctx.restore();
        S.badge('Somme non directe : chaque valeur du coefficient c donne une autre décomposition de x', 'critique');
        S.info([['x', '(' + nb(x[0], 1) + ' ; ' + nb(x[1], 1) + ')'], ['a = α(2, 1)', ab ? 'α = ' + nb(ab[0], 3) : '—'], ['b = β(−1, 1)', ab ? 'β = ' + nb(ab[1], 3) : '—'], ['c = t·u₃', 't = ' + nb(P.tt, 2)], ['dim D₁ + dim D₂ + dim D₃', '3 > 2 = dim ℝ²']]);
        return {};
      }

      if(mode === 'systemes'){
        vue.cx = W / 2; vue.cy = H / 2 + 26; vue.f = Math.min(W, H) * 0.27;
        const t = P.inc, N3 = add(mul(1 - t, N3A), mul(t, add(N1, N2))), D3 = P.d3, L = 1.2;
        const N = [N1, N2, N3], Dv = [D1, D2, D3], prims = [];
        N.forEach((n, i) => { const pg = coupePlan(n, Dv[i], L); if(pg){ prims.push({ k: 'poly', pts: pg.map(W3), c: COUL[i], a: 0.16 }); pg.forEach((p, j) => prims.push({ k: 'seg', a: W3(p), b: W3(pg[(j + 1) % pg.length]), c: COUL[i], l: 0.9 })); } });
        const rA = rang3(N), rB = rang3(N.map((n, i) => n.concat([Dv[i]])));
        let sol = '';
        if(rA === 3){
          const d = det3(N), X = [det3([[D1, N1[1], N1[2]], [D2, N2[1], N2[2]], [D3, N3[1], N3[2]]]) / d, det3([[N1[0], D1, N1[2]], [N2[0], D2, N2[2]], [N3[0], D3, N3[2]]]) / d, det3([[N1[0], N1[1], D1], [N2[0], N2[1], D2], [N3[0], N3[1], D3]]) / d];
          if(X.every(v => Math.abs(v) <= L)) prims.push({ k: 'pt', p: W3(X), c: 'ink', r: 5 });
          sol = 'un point (' + X.map(v => nb(v, 2)).join(' ; ') + ')';
        } else if(rA === rB){
          const u = unit(cross(N1, N2)), M2 = [[dot(N1, N1), dot(N1, N2)], [dot(N1, N2), dot(N2, N2)]], dd = M2[0][0] * M2[1][1] - M2[0][1] ** 2, al = (D1 * M2[1][1] - D2 * M2[0][1]) / dd, be = (M2[0][0] * D2 - M2[0][1] * D1) / dd, p0 = add(mul(al, N1), mul(be, N2));
          const sg = segCube(p0, u, L); if(sg) prims.push({ k: 'seg', a: W3(sg[0]), b: W3(sg[1]), c: 'ink', l: 3.2, opac: true });
          sol = 'une droite';
        } else sol = 'aucune solution';
        // cube
        const cs = []; for(let i = 0; i < 8; i++) cs.push([(i & 1 ? L : -L), (i & 2 ? L : -L), (i & 4 ? L : -L)]);
        for(let i = 0; i < 8; i++) for(let b = 1; b < 8; b <<= 1){ const j = i | b; if(j !== i) prims.push({ k: 'seg', a: W3(cs[i]), b: W3(cs[j]), c: 'axis', l: 0.5 }); }
        I.scene3D(vue, prims, T);
        const eq = (n, d) => [[n[0], 'x'], [n[1], 'y'], [n[2], 'z']].filter(q => Math.abs(q[0]) > 5e-3).map((q, i) => (q[0] < 0 ? (i ? ' − ' : '−') : (i ? ' + ' : '')) + nb(Math.abs(q[0]), 2) + q[1]).join('') + ' = ' + nb(d, 2);
        M.txt(ctx, 'P₁ : ' + eq(N1, D1), 16, 22, C.accent, 'left', 13, true);
        M.txt(ctx, 'P₂ : ' + eq(N2, D2), 16, 41, C.accent2, 'left', 13, true);
        M.txt(ctx, 'P₃ : ' + eq(N3, D3), 16, 60, C.green, 'left', 13, true);
        S.badge(rA === 3 ? 'Rang 3 : système de Cramer, une solution unique (trois plans en un point)' : rA === rB ? 'Rang 2 et système compatible : les trois plans ont une droite commune' : 'Rang 2 mais incompatible : pas de point commun aux trois plans', rA === 3 ? '' : 'critique');
        S.info([['Rang de la matrice', String(rA)], ['Rang de la matrice complétée', String(rB)], ['Ensemble des solutions', sol], ['det de la matrice', nb(det3(N), 3)], ['Solutions du système homogène', 'dimension ' + (3 - rA)]]);
        return {};
      }
    }
  });
  if(dessiner) window.drawEv2 = dessiner;
})();
