/* ===== Espaces probabilisés, 2ᵉ année (espproba, préfixe epb) =====
   dépend : trace-maths
   Schémas interactifs du cours (§3 : suite monotone d'événements et continuité monotone, aires
   proportionnelles aux probabilités ; §6 : formule des probabilités totales sur un système complet de
   quatre événements ; §6 : arbre du test de dépistage et formule de Bayes) et simulateur « Probabilités »
   (drawEpb) : formule de Bayes sur une population de 1 000 personnes ; indépendance de deux événements
   lue sur le carré unité ; continuité monotone sur trois suites d'événements.
   Socle : commun.js et trace-maths.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I || !I.maths) return;
  const M = I.maths, nb = I.nb, PI = Math.PI;
  const indice = k => String(k).split('').map(c => '₀₁₂₃₄₅₆₇₈₉'[+c]).join('');
  const p2 = v => nb(v, 2), p3 = v => nb(v, 3), p4 = v => nb(v, 4);

  /* ---------- §3 : continuité monotone ---------- */
  I.figure('epb-continuite', {
    titre: 'Suite monotone d\'événements : la probabilité de la limite est la limite des probabilités',
    vue: [560, 300], vueEtroite: [360, 450],
    reglages: [
      { id: 'n', lib: 'Nombre d\'événements tracés : A₀ à Aₙ, n', min: 0, max: 8, pas: 1, val: 3, fmt: v => nb(v, 0) },
      { id: 'sens', type: 'choix', lib: 'Suite', options: [['crois', 'croissante'], ['decr', 'décroissante']], val: 'crois' }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, n = Math.round(P.n), crois = P.sens === 'crois';
      const L = crois ? 0.6 : 0.15, P0 = crois ? 0.12 : 0.6, r = 0.6, pr = k => L + (P0 - L) * Math.pow(r, k);
      const om = { x: 20, y: 24, l: 320, h: 230 }, cx = om.x + om.l / 2, cy = om.y + om.h / 2;
      const b = Math.sqrt(om.l * om.h / (PI * 1.6)), a = 1.6 * b;
      el('rect', { x: om.x, y: om.y, width: om.l, height: om.h, class: 'sk-ink', fill: 'none', 'stroke-width': 1.2 });
      texte(f.svg, om.x + 8, om.y + 18, 'Ω', { class: 'lab-it lab-muted' });
      const ell = (p, cls, extra) => el('ellipse', Object.assign({ cx, cy, rx: a * Math.sqrt(p), ry: b * Math.sqrt(p), class: cls }, extra || {}));
      // de la plus grande à la plus petite, pour que les couronnes restent visibles
      const ks = []; for(let k = 0; k <= n; k++) ks.push(k);
      ks.sort((u, v) => pr(v) - pr(u)).forEach(k => ell(pr(k), (k % 2 ? 'fl-accent2-soft' : 'fl-green-soft'), { opacity: 0.9 }));
      ks.forEach(k => ell(pr(k), 'sk-ink', { fill: 'none', 'stroke-width': 0.8 }));
      ell(L, 'sk-accent', { fill: 'none', 'stroke-width': 1.8, 'stroke-dasharray': '6 4' });
      texte(f.svg, cx, cy + 5, 'A' + indice(crois ? 0 : n), { 'text-anchor': 'middle', class: 'lab-b' });
      const tx = Nn ? 20 : 360, ty = Nn ? 290 : 48, dy = 21;
      texte(f.svg, tx, ty, crois ? 'A₀ ⊂ A₁ ⊂ … ⊂ Aₙ' : 'A₀ ⊃ A₁ ⊃ … ⊃ Aₙ', { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'P(Aₙ) = ' + p3(pr(n)) + ' pour n = ' + n, { class: 'lab-b lab-chap' });
      texte(f.svg, tx, ty + 2 * dy, crois ? 'P(⋃ Aₙ) = lim P(Aₙ) = ' + p2(L) : 'P(⋂ Aₙ) = lim P(Aₙ) = ' + p2(L), { class: 'lab-b lab-accent' });
      texte(f.svg, tx, ty + 3 * dy, crois ? 'tirets : la réunion' : 'tirets : l\'intersection', { class: 'lab-accent' });
      texte(f.svg, tx, ty + 4 * dy, 'aires proportionnelles', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 5 * dy, 'aux probabilités', { class: 'lab-muted' });
      return {};
    }
  });

  /* ---------- §6 : probabilités totales ---------- */
  const LARG = [0.36, 0.24, 0.22, 0.18];
  I.figure('epb-totales', {
    titre: 'Probabilités totales : P(B) = P(B | A₁)P(A₁) + … + P(B | A₄)P(A₄)',
    vue: [560, 330], vueEtroite: [360, 360],
    reglages: [
      { id: 'bx', lib: 'Position de B', min: 0.3, max: 0.7, pas: 0.01, val: 0.52, fmt: v => nb(v, 2) },
      { id: 'br', lib: 'Taille de B', min: 0.4, max: 1, pas: 0.02, val: 0.8, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit;
      const om = Nn ? { x: 14, y: 20, l: 332, h: 170 } : { x: 14, y: 20, l: 380, h: 170 };
      const cx = om.x + P.bx * om.l, cy = om.y + om.h / 2, rx = 0.42 * om.l * P.br, ry = 0.38 * om.h * P.br * 1.15;
      const F = u => { u = Math.max(-1, Math.min(1, u)); return rx * ry * (u * Math.sqrt(1 - u * u) + Math.asin(u)); };
      const xs = [om.x]; LARG.forEach(w => xs.push(xs[xs.length - 1] + w * om.l));
      const coul = ['accent2', 'green', 'amber', 'chap'], aire = om.l * om.h;
      el('rect', { x: om.x, y: om.y, width: om.l, height: om.h, class: 'sk-ink', fill: 'none', 'stroke-width': 1.2 });
      const PA = [], PBA = [], PBiA = [];
      for(let k = 0; k < 4; k++){
        const x1 = xs[k], x2 = xs[k + 1], a = F((x2 - cx) / rx) - F((x1 - cx) / rx);
        PA.push(LARG[k]); PBiA.push(a / aire); PBA.push(a / aire / LARG[k]);
        // morceau B ∩ Aₖ : polygone de l'ellipse restreint à la bande
        const pts = [], N = 30, u1 = Math.max(x1, cx - rx), u2 = Math.min(x2, cx + rx);
        if(u2 > u1){ for(let i = 0; i <= N; i++){ const x = u1 + (u2 - u1) * i / N, h = ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)); pts.push([x, cy - h]); } for(let i = N; i >= 0; i--){ const x = u1 + (u2 - u1) * i / N, h = ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)); pts.push([x, cy + h]); } el('polygon', { points: I.pts(pts), class: 'fl-' + coul[k] + (coul[k] === 'chap' ? '' : '-soft'), opacity: coul[k] === 'chap' ? 0.25 : 1 }); }
        if(k) el('line', { x1, y1: om.y, x2: x1, y2: om.y + om.h, class: 'sk-ink', 'stroke-width': 1 });
        texte(f.svg, (x1 + x2) / 2, om.y + 16, 'A' + indice(k + 1), { 'text-anchor': 'middle', class: 'lab-b' });
      }
      el('ellipse', { cx, cy, rx, ry, class: 'sk-accent', fill: 'none', 'stroke-width': 2 });
      texte(f.svg, Math.min(cx + rx * 0.72, om.x + om.l - 14), cy - ry * 0.72, 'B', { class: 'lab-b lab-accent' });
      const ty = om.y + om.h + 24, dy = 19;
      [['P(Aₖ)', PA], ['P(B | Aₖ)', PBA], ['P(B ∩ Aₖ) = P(B | Aₖ) P(Aₖ)', PBiA]].forEach(([lbl, v], r) => {
        texte(f.svg, om.x, ty + 2 * r * dy, lbl, { class: 'lab-muted' });
        v.forEach((x, k) => texte(f.svg, (xs[k] + xs[k + 1]) / 2, ty + (2 * r + 1) * dy, p3(x), { 'text-anchor': 'middle', class: r === 2 ? 'lab-b' : '' }));
      });
      const PB = PBiA.reduce((s, x) => s + x, 0);
      if(Nn) texte(f.svg, om.x, ty + 6 * dy + 6, 'P(B) = somme des P(B ∩ Aₖ) = ' + p3(PB), { class: 'lab-b lab-accent' });
      else { texte(f.svg, 410, 60, 'P(B) = somme', { class: 'lab-b lab-accent' }); texte(f.svg, 410, 80, 'des P(B ∩ Aₖ)', { class: 'lab-b lab-accent' }); texte(f.svg, 410, 104, '= ' + p3(PB), { class: 'lab-b lab-accent' }); texte(f.svg, 410, 136, 'A₁, …, A₄ :', { class: 'lab-muted' }); texte(f.svg, 410, 156, 'système complet', { class: 'lab-muted' }); }
      return {};
    }
  });

  /* ---------- §6 : arbre du dépistage et formule de Bayes ---------- */
  I.figure('epb-arbre', {
    titre: 'Arbre du test de dépistage : on multiplie le long d\'un chemin, puis Bayes donne P(M | +)',
    vue: [560, 290], vueEtroite: [360, 420],
    reglages: [
      { id: 'pv', lib: 'Proportion de malades P(M)', min: 0.002, max: 0.2, pas: 0.002, val: 0.01, fmt: v => nb(v, 3) },
      { id: 'se', lib: 'Sensibilité P(+ | M)', min: 0.5, max: 1, pas: 0.01, val: 0.95, fmt: v => nb(v, 2) },
      { id: 'sp', lib: 'Spécificité P(− | M̄)', min: 0.5, max: 1, pas: 0.01, val: 0.98, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, Nn = f.etroit, p = P.pv, se = P.se, sp = P.sp;
      const x0 = 16, x1 = Nn ? 110 : 120, x2 = Nn ? 210 : 230, y0 = 130, ys = [50, 210], yf = [[22, 86], [174, 238]];
      const lig = (xa, ya, xb, yb, t, cls, gras) => { el('line', { x1: xa, y1: ya, x2: xb, y2: yb, class: gras ? 'sk-accent' : 'sk-axis', 'stroke-width': gras ? 2.2 : 1.2 }); texte(f.svg, (xa + xb) / 2 - 4, (ya + yb) / 2 - 6, t, { 'text-anchor': 'end', class: cls || 'lab-muted' }); };
      el('circle', { cx: x0, cy: y0, r: 4, class: 'fl-ink' });
      lig(x0 + 4, y0, x1 - 14, ys[0], p3(p), 'lab-muted', true); lig(x0 + 4, y0, x1 - 14, ys[1], p3(1 - p));
      texte(f.svg, x1, ys[0] + 5, 'M', { 'text-anchor': 'middle', class: 'lab-b' }); texte(f.svg, x1, ys[1] + 5, 'M̄', { 'text-anchor': 'middle', class: 'lab-b' });
      const pr = [[se, 1 - se], [1 - sp, sp]], chem = [[p * se, p * (1 - se)], [(1 - p) * (1 - sp), (1 - p) * sp]];
      for(let i = 0; i < 2; i++) for(let j = 0; j < 2; j++){
        const plus = j === 0;
        lig(x1 + 12, ys[i], x2 - 12, yf[i][j], p2(pr[i][j]), 'lab-muted', plus);
        texte(f.svg, x2, yf[i][j] + 5, plus ? '+' : '−', { 'text-anchor': 'middle', class: plus ? 'lab-b lab-accent' : 'lab-b' });
        texte(f.svg, x2 + 16, yf[i][j] + 5, p4(chem[i][j]), { class: plus ? 'lab-accent' : 'lab-muted' });
      }
      const Pp = chem[0][0] + chem[1][0], post = chem[0][0] / Pp;
      const tx = Nn ? 16 : 350, ty = Nn ? 290 : 70, dy = 22;
      texte(f.svg, tx, ty, 'P(+) = ' + p4(chem[0][0]) + ' + ' + p4(chem[1][0]) + ' = ' + p4(Pp), { class: 'lab-b' });
      texte(f.svg, tx, ty + dy, 'P(M | +) = P(M ∩ +) / P(+)', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 2 * dy, '= ' + p4(chem[0][0]) + ' / ' + p4(Pp) + ' ≈ ' + p3(post), { class: 'lab-b lab-accent' });
      texte(f.svg, tx, ty + 3 * dy, post < 0.5 ? 'un positif sur ' + nb(1 / post, 1) + ' est malade' : 'la plupart des positifs sont malades', { class: 'lab-muted' });
      texte(f.svg, tx, ty + 4 * dy, '1re génération : état ; 2e : test', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  const SUITES = {
    s6: { f: n => 1 - Math.pow(5 / 6, n), lim: 1, crois: true, nom: 'au moins un 6 en n lancers de dé', lim_: 'P(au moins un 6 un jour) = 1' },
    pile: { f: n => Math.pow(0.5, n), lim: 0, crois: false, nom: 'aucun pile en n lancers', lim_: 'P(jamais pile) = 0 : négligeable' },
    double: { f: n => Math.pow(35 / 36, n), lim: 0, crois: false, nom: 'pas de double six en n lancers de deux dés', lim_: 'P(jamais de double six) = 0' }
  };

  const dessiner = M.simulateur('epb', {
    mode: 'bayes',
    modes: { bayes: ['pv', 'se', 'sp'], independance: ['a', 'b1', 'b2'], continuite: ['su', 'n'] },
    fmt: { pv: v => nb(v, 3), se: v => nb(v, 2), sp: v => nb(v, 2), a: v => nb(v, 2), b1: v => nb(v, 2), b2: v => nb(v, 2), n: v => nb(v, 0) },
    dessiner(T, mode, P, S){
      const { ctx, W, H, C } = T;

      if(mode === 'bayes'){
        const N = 1000, mal = Math.round(N * P.pv), vp = Math.round(mal * P.se), fp = Math.round((N - mal) * (1 - P.sp));
        const cols = 40, rows = 25, cell = Math.min((W - 40) / cols, (H - 120) / rows), x0 = (W - cols * cell) / 2, y0 = 56;
        M.titre(T, '1 000 personnes. Rouge : malade positif · rose : malade négatif · ambre : sain positif · gris : sain négatif', 16, 22);
        for(let i = 0; i < N; i++){
          const c = i < vp ? [C.accent, 1] : i < mal ? [C.accent, 0.35] : i < mal + fp ? [C.amber, 0.9] : [C.muted, 0.18];
          const xx = x0 + (i % cols) * cell, yy = y0 + Math.floor(i / cols) * cell;
          ctx.fillStyle = c[0]; ctx.globalAlpha = c[1]; ctx.fillRect(xx + 0.8, yy + 0.8, cell - 1.6, cell - 1.6);
        }
        ctx.globalAlpha = 1;
        const pos = vp + fp, exact = P.pv * P.se / (P.pv * P.se + (1 - P.pv) * (1 - P.sp));
        M.txt(ctx, pos + ' positifs, dont ' + vp + ' malades : P(M | +) ≈ ' + vp + '/' + pos + ' ≈ ' + nb(pos ? vp / pos : 0, 3), 16, y0 + rows * cell + 30, C.ink, 'left', 14, true);
        S.badge(exact < 0.5 ? 'Maladie rare : la plupart des positifs sont des faux positifs' : 'Un test positif rend la maladie probable', exact < 0.5 ? 'critique' : '');
        S.info([['P(M)', nb(P.pv, 3)], ['P(+) = P(+ | M)P(M) + P(+ | M̄)P(M̄)', nb(P.pv * P.se + (1 - P.pv) * (1 - P.sp), 4)], ['P(M | +) (Bayes)', nb(exact, 4)], ['P(M̄ | −)', nb((1 - P.pv) * P.sp / ((1 - P.pv) * P.sp + P.pv * (1 - P.se)), 4)], ['Faux positifs sur 1 000', String(fp)]]);
        return {};
      }

      if(mode === 'independance'){
        const a = P.a, b1 = P.b1, b2 = P.b2, s = Math.min(W - 60, H - 90), x0 = W >= 560 ? 40 : (W - s) / 2, y0 = 60;
        const X = u => x0 + u * s, Y = v => y0 + (1 - v) * s;
        M.titre(T, 'Ω = carré unité, probabilité = aire. A : bande verticale (bleu) ; B : zone sous l\'escalier (vert)', 16, 22);
        ctx.fillStyle = C.accent2; ctx.globalAlpha = 0.14; ctx.fillRect(X(0), Y(1), X(a) - X(0), s); ctx.globalAlpha = 1;
        ctx.fillStyle = C.green; ctx.globalAlpha = 0.28; ctx.fillRect(X(0), Y(b1), X(a) - X(0), Y(0) - Y(b1)); ctx.fillRect(X(a), Y(b2), X(1) - X(a), Y(0) - Y(b2)); ctx.globalAlpha = 1;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.strokeRect(X(0), Y(1), s, s);
        M.trait(ctx, [[X(a), Y(0)], [X(a), Y(1)]], C.accent2, 2);
        M.trait(ctx, [[X(0), Y(b1)], [X(a), Y(b1)], [X(a), Y(b2)], [X(1), Y(b2)]], C.green, 2.4);
        M.txt(ctx, 'A', X(a / 2), Y(1) + 20, C.accent2, 'center', 16, true); M.txt(ctx, 'B', X((1 + a) / 2), Y(b2) + 20 > Y(0) ? Y(b2) - 8 : Y(b2) + 20, C.green, 'center', 16, true);
        if(W >= 560){ const tx = X(1) + 30; [['P(A) = ' + nb(a, 2), C.accent2], ['P(B) = ' + nb(a * b1 + (1 - a) * b2, 3), C.green], ['P(A ∩ B) = ' + nb(a * b1, 3), C.ink], ['P(A)P(B) = ' + nb(a * (a * b1 + (1 - a) * b2), 3), C.ink], ['P(B | A) = ' + nb(b1, 2), C.chap], ['P(B | Ā) = ' + nb(b2, 2), C.chap]].forEach(([t, c], i) => M.txt(ctx, t, tx, y0 + 20 + i * 26, c, 'left', 14, true)); }
        const ind = Math.abs(b1 - b2) < 1e-9;
        S.badge(ind ? 'P(B | A) = P(B | Ā) = P(B) : A et B sont indépendants' : 'P(B | A) ≠ P(B) : savoir que A est réalisé change la probabilité de B', ind ? '' : 'critique');
        S.info([['P(A)', nb(a, 2)], ['P(B)', nb(a * b1 + (1 - a) * b2, 3)], ['P(A ∩ B)', nb(a * b1, 3)], ['P(A) P(B)', nb(a * (a * b1 + (1 - a) * b2), 3)], ['P(B | A) et P(B | Ā)', nb(b1, 2) + ' et ' + nb(b2, 2)]]);
        return {};
      }

      if(mode === 'continuite'){
        const su = SUITES[P.su], n = Math.round(P.n), Nmax = 60;
        const g = { x: 54, y: 56, l: W - 74, h: H - 96 };
        const R = M.repereToile(T, g, { xmin: 0, xmax: Nmax + 1, ymin: 0, ymax: 1.08, gx: [10, 20, 30, 40, 50, 60], gy: [0.25, 0.5, 0.75, 1], fx: v => nb(v, 0), fy: v => nb(v, 2), nomX: 'n', nomY: 'P(Aₙ)', titre: 'Aₙ : « ' + su.nom + ' » ; suite ' + (su.crois ? 'croissante' : 'décroissante') + ' d\'événements' });
        M.trait(ctx, [[R.X(0), R.Y(su.lim)], [R.X(Nmax + 1), R.Y(su.lim)]], C.accent, 1.6, [6, 4]);
        for(let k = 1; k <= Nmax; k++) M.disque(ctx, R.X(k), R.Y(su.f(k)), k === n ? 6 : 3, k <= n ? (k === n ? C.accent2 : C.chap) : C.axis);
        M.txt(ctx, 'limite : ' + nb(su.lim, 0), R.X(Nmax + 1) - 4, R.Y(su.lim) + (su.lim > 0.5 ? 20 : -10), C.accent, 'right', 13, true);
        S.badge(su.crois ? 'Continuité croissante : P(⋃ Aₙ) = lim P(Aₙ)' : 'Continuité décroissante : P(⋂ Aₙ) = lim P(Aₙ)');
        S.info([['Événement Aₙ', su.nom], ['n', String(n)], ['P(Aₙ)', nb(su.f(n), 5)], ['Limite', nb(su.lim, 0)], ['Conclusion', su.lim_]]);
        return {};
      }
    }
  });
  if(dessiner) window.drawEpb = dessiner;
})();
