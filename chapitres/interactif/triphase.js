/* ===== Régimes alternatifs, redresseurs et onduleurs, 2ᵉ année (triphase, préfixe tph) =====
   Schémas interactifs du cours (§4 : vecteurs de Fresnel tournants d'un système triphasé, tensions composées ;
   §5 : plaque à bornes, couplages étoile et triangle selon la plaque du moteur ; §7 : ponts de diodes PD2 et PD3,
   diodes passantes, valeur moyenne, courant de ligne ; §8 : onduleur monophasé en pleine onde, commande décalée
   et MLI, spectre de la tension et courant dans une charge R-L) et simulateur « Électrotechnique » (drawTph) :
   récepteur triphasé équilibré (couplage, puissances, puissance instantanée constante, compensation), pont de
   diodes sur une charge R-L-E (conduction continue ou discontinue), onduleur monophasé sur charge R-L (régime
   permanent, spectres). Réseau 230/400 V, 50 Hz. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, DEG = 180 / Math.PI, R3 = Math.sqrt(3), R2 = Math.SQRT2;
  const moins = t => String(t).replace(/-/g, '−');

  // flèche SVG (trait + pointe pleine), couleur : ink, chap, accent, accent2, green, amber
  function fl(f, x1, y1, x2, y2, c, w, t){
    const L = Math.hypot(x2 - x1, y2 - y1); if(L < 1) return;
    const ux = (x2 - x1) / L, uy = (y2 - y1) / L, tt = Math.min(t || 9, L * 0.6), bx = x2 - ux * tt, by = y2 - uy * tt;
    f.el('line', { x1, y1, x2: bx, y2: by, class: 'sk-' + c, 'stroke-width': w || 2.2 });
    f.el('polygon', { points: I.pts([[x2, y2], [bx - uy * tt * 0.42, by + ux * tt * 0.42], [bx + uy * tt * 0.42, by - ux * tt * 0.42]]), class: 'fl-' + c });
  }
  const courbe = (f, pts, cls, w, tiret) => f.el('polyline', Object.assign({ points: I.pts(pts), class: cls, fill: 'none', 'stroke-width': w || 2.2 }, tiret ? { 'stroke-dasharray': tiret } : {}));

  // série de Fourier numérique d'un signal périodique échantillonné (N points sur une période) : [an, bn] pour n = 0..nMax
  function fourier(u, nMax){
    const N = u.length, c = [];
    for(let n = 0; n <= nMax; n++){ let a = 0, b = 0; for(let k = 0; k < N; k++){ const t = TAU * n * k / N; a += u[k] * Math.cos(t); b += u[k] * Math.sin(t); } c.push([2 * a / N, 2 * b / N]); }
    c[0][0] /= 2; return c;
  }

  /* ---------- tensions d'un onduleur monophasé sur une période (θ ∈ [0, 2π[) ---------- */
  // cmd : 'po' pleine onde, 'dec' commande décalée (δ en radians), 'mli' MLI bipolaire (m, rapport mf porteuse/modulante)
  function uOnd(cmd, th, o){
    const x = ((th % TAU) + TAU) % TAU;
    if(cmd === 'po') return x < Math.PI ? 1 : -1;
    if(cmd === 'dec'){ const d = o.d / 2; if(x > d && x < Math.PI - d) return 1; if(x > Math.PI + d && x < TAU - d) return -1; return 0; }
    // MLI : porteuse triangulaire d'amplitude 1, en phase avec la modulante m sin θ
    const ph = (x * o.mf / TAU) % 1, porteuse = ph < 0.25 ? 4 * ph : ph < 0.75 ? 2 - 4 * ph : 4 * ph - 4;
    return o.m * Math.sin(x) > porteuse ? 1 : -1;
  }

  /* §4 — vecteurs de Fresnel tournants : v₁, v₂, v₃, tensions composées, chronogrammes */
  I.figure('tph-fresnel', {
    titre: 'Système triphasé équilibré : trois vecteurs tournants décalés de 120°, et les tensions composées qui relient leurs extrémités',
    vue: [560, 300], vueEtroite: [360, 470],
    anim: { auto: true, vitesse: 1 },
    reglages: [
      { id: 'ordre', type: 'choix', lib: 'Ordre des phases', options: [['d', 'direct'], ['i', 'inverse']], val: 'd' },
      { id: 'comp', type: 'case', lib: 'Tensions composées', val: true }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, th = TAU * 0.15 * f.t, s = P.ordre === 'i' ? -1 : 1;
      const R = N ? 92 : 96, cx = N ? 180 : 140, cy = N ? 182 : 176;
      const ang = k => th - s * k * TAU / 3, pt = (a, r) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
      const COUL = ['chap', 'accent', 'green'], NOM = ['v₁', 'v₂', 'v₃'];
      el('line', { x1: cx - R - 18, y1: cy, x2: cx + R + 22, y2: cy, class: 'sk-axis' });
      el('line', { x1: cx, y1: cy + R + 14, x2: cx, y2: cy - R - 14, class: 'sk-axis' });
      texte(f.svg, cx + R + 20, cy + 16, 'axe des valeurs', { class: 'lab-muted', 'text-anchor': 'end' });
      const T = [0, 1, 2].map(k => pt(ang(k), R));
      if(P.comp){
        [[0, 1, 'u₁₂'], [1, 2, 'u₂₃'], [2, 0, 'u₃₁']].forEach(([a, b, l]) => {
          fl(f, T[b][0], T[b][1], T[a][0], T[a][1], 'accent2', 1.8, 8);
          const mx = (T[a][0] + T[b][0]) / 2, my = (T[a][1] + T[b][1]) / 2, ox = mx - cx, oy = my - cy, n = Math.hypot(ox, oy) || 1;
          texte(f.svg, mx + ox / n * 14, my + oy / n * 14 + 4, l, { class: 'lab-accent2 lab-b', 'text-anchor': 'middle' });
        });
      }
      T.forEach((p, k) => {
        el('line', { x1: p[0], y1: p[1], x2: p[0], y2: cy, class: 'sk-dash', 'stroke-width': 1 });
        fl(f, cx, cy, p[0], p[1], COUL[k], 2.8, 10);
        el('circle', { cx: p[0], cy, r: 3.5, class: 'fl-' + COUL[k] });
        const a = ang(k);
        texte(f.svg, cx + (R + 16) * Math.cos(a), cy - (R + 16) * Math.sin(a) + 4, NOM[k], { class: 'lab-b lab-' + COUL[k], 'text-anchor': 'middle' });
      });
      // chronogrammes sur une période, curseur à l'instant courant
      const g = N ? { x: 30, y: 320, l: 316, h: 110 } : { x: 290, y: 70, l: 256, h: 200 }, A = P.comp ? R3 : 1.1;
      const X = x => g.x + g.l * x / TAU, Y = v => g.y + g.h / 2 - v / A * g.h / 2 * 0.96;
      el('line', { x1: g.x, y1: g.y + g.h / 2, x2: g.x + g.l, y2: g.y + g.h / 2, class: 'sk-axis' });
      el('rect', { x: g.x, y: g.y, width: g.l, height: g.h, class: 'sk-axis', fill: 'none' });
      [0, 1, 2].forEach(k => { const q = []; for(let i = 0; i <= 120; i++){ const x = TAU * i / 120; q.push([X(x), Y(Math.cos(x - s * k * TAU / 3))]); } courbe(f, q, 'sk-' + COUL[k], 1.8); });
      if(P.comp){ const q = []; for(let i = 0; i <= 120; i++){ const x = TAU * i / 120; q.push([X(x), Y(Math.cos(x) - Math.cos(x - s * TAU / 3))]); } courbe(f, q, 'sk-accent2', 1.6, '5 3'); }
      const xc = ((th % TAU) + TAU) % TAU;
      el('line', { x1: X(xc), y1: g.y, x2: X(xc), y2: g.y + g.h, class: 'sk-ink', 'stroke-width': 1 });
      [0, 1, 2].forEach(k => el('circle', { cx: X(xc), cy: Y(Math.cos(xc - s * k * TAU / 3)), r: 4, class: 'fl-' + COUL[k] }));
      texte(f.svg, g.x + g.l, g.y + g.h + 16, 'ωt sur une période', { class: 'lab-muted', 'text-anchor': 'end' });
      const somme = [0, 1, 2].reduce((a, k) => a + Math.cos(xc - s * k * TAU / 3), 0);
      texte(f.svg, 12, 22, N ? 'U = V√3 : 230 V × √3 ≈ 400 V' : 'U = V√3 : 230 V × √3 ≈ 400 V ; u₁₂ en ' + (s > 0 ? 'avance' : 'retard') + ' de 30° sur v₁', { class: 'lab-b' });
      texte(f.svg, 12, 40, (s > 0 ? 'direct : maxima dans l\'ordre 1, 2, 3' : 'inverse : maxima dans l\'ordre 1, 3, 2') + (N ? '' : ' ; à chaque instant v₁ + v₂ + v₃ = ' + moins(nb(Math.abs(somme) < 5e-3 ? 0 : somme, 2))), { class: 'lab-muted' });
      if(N) texte(f.svg, 12, 58, 'u₁₂ en ' + (s > 0 ? 'avance' : 'retard') + ' de 30° sur v₁', { class: 'lab-muted' });
      return {};
    }
  });

  /* §5 — plaque à bornes : barrettes en étoile ou en triangle, tension de chaque enroulement selon la plaque */
  I.figure('tph-couplage', {
    titre: 'Coupler un moteur sur un réseau 230/400 V : la plaque signalétique décide',
    vue: [560, 300], vueEtroite: [360, 444],
    reglages: [
      { id: 'cpl', type: 'choix', lib: 'Couplage', options: [['Y', 'étoile'], ['D', 'triangle']], val: 'Y' },
      { id: 'pl', type: 'choix', lib: 'Plaque du moteur', options: [['230', '230/400 V'], ['400', '400/690 V']], val: '230' }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, Y = P.cpl === 'Y', Vn = +P.pl, Vel = Y ? 230 : 400;
      // plaque : bornes du haut U1 V1 W1, du bas W2 U2 V2 ; enroulements U1-U2, V1-V2, W1-W2
      const x0 = N ? 70 : 70, dx = N ? 90 : 80, yt = N ? 150 : 130, yb = N ? 236 : 210;
      const haut = ['U1', 'V1', 'W1'], bas = ['W2', 'U2', 'V2'];
      el('rect', { x: x0 - 34, y: yt - 30, width: 2 * dx + 68, height: yb - yt + 60, rx: 10, class: 'sk-axis', fill: 'none' });
      // enroulements (vus par transparence) : de la borne du haut à la borne du bas de même lettre
      [[0, 1], [1, 2], [2, 0]].forEach(([h, b]) => el('line', { x1: x0 + h * dx, y1: yt, x2: x0 + b * dx, y2: yb, class: 'sk-dash', 'stroke-width': 1.2 }));
      // barrettes
      if(Y) el('rect', { x: x0 - 12, y: yb - 9, width: 2 * dx + 24, height: 18, rx: 9, class: 'fl-chap', opacity: 0.85 });
      else [0, 1, 2].forEach(k => el('rect', { x: x0 + k * dx - 9, y: yt - 6, width: 18, height: yb - yt + 12, rx: 9, class: 'fl-chap', opacity: 0.85 }));
      // lignes du réseau
      ['L1', 'L2', 'L3'].forEach((l, k) => { el('line', { x1: x0 + k * dx, y1: yt - 64, x2: x0 + k * dx, y2: yt, class: 'sk-ink', 'stroke-width': 1.6 }); texte(f.svg, x0 + k * dx, yt - 70, l, { class: 'lab-b', 'text-anchor': 'middle' }); });
      haut.forEach((b, k) => { el('circle', { cx: x0 + k * dx, cy: yt, r: 7, class: 'fl-paper sk-ink' }); texte(f.svg, x0 + k * dx + 12, yt - 10, b, { class: 'lab-muted' }); });
      bas.forEach((b, k) => { el('circle', { cx: x0 + k * dx, cy: yb, r: 7, class: 'fl-paper sk-ink' }); texte(f.svg, x0 + k * dx + 12, yb + 22, b, { class: 'lab-muted' }); });
      // schéma équivalent : étoile ou triangle, tension d'un enroulement
      const ex = N ? 180 : 430, ey = N ? 340 : 175, r = N ? 46 : 62;
      const S = [0, 1, 2].map(k => [ex + r * Math.cos(-Math.PI / 2 + k * TAU / 3 + Math.PI), ey + r * Math.sin(-Math.PI / 2 + k * TAU / 3 + Math.PI)]);
      const bob = (a, b) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
        el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'sk-ink', 'stroke-width': 1.4 });
        el('rect', { x: -9, y: -16, width: 18, height: 32, class: 'fl-paper sk-chap', transform: `translate(${mx} ${my}) rotate(${Math.atan2(uy, ux) * DEG + 90})` }); };
      if(Y){ S.forEach(p => bob([ex, ey], p)); el('circle', { cx: ex, cy: ey, r: 3.5, class: 'fl-ink' }); }
      else [[0, 1], [1, 2], [2, 0]].forEach(([a, b]) => bob(S[a], S[b]));
      S.forEach((p, k) => { el('circle', { cx: p[0], cy: p[1], r: 3.5, class: 'fl-ink' }); texte(f.svg, p[0] + (p[0] < ex - 5 ? -10 : p[0] > ex + 5 ? 10 : 0), p[1] + (p[1] < ey ? -10 : 18), 'L' + (k + 1), { class: 'lab-muted', 'text-anchor': p[0] < ex - 5 ? 'end' : p[0] > ex + 5 ? 'start' : 'middle' }); });
      texte(f.svg, ex, ey + r + (N ? 42 : 46), (Y ? 'étoile' : 'triangle') + ' : ' + Vel + ' V par enroulement', { class: 'lab-b lab-chap', 'text-anchor': 'middle' });
      const ok = Vel === Vn, sur = Vel > Vn;
      const v1 = ok ? 'couplage correct : enroulements sous leur tension nominale (' + Vn + ' V)' : sur ? 'surtension : ' + Vel + ' V au lieu de ' + Vn + ' V (× √3), le moteur est détruit' : 'sous-alimenté : ' + Vel + ' V au lieu de ' + Vn + ' V, couple divisé par 3';
      texte(f.svg, 12, 22, 'Réseau 230/400 V, moteur ' + Vn + '/' + (Vn === 230 ? 400 : 690) + ' V couplé en ' + (Y ? 'étoile' : 'triangle'), { class: 'lab-b' });
      if(N){
        const coupe = ok ? ['couplage correct :', 'enroulements sous ' + Vn + ' V'] : sur ? ['surtension (× √3) :', Vel + ' V au lieu de ' + Vn + ' V'] : ['sous-alimenté (couple ÷ 3) :', Vel + ' V au lieu de ' + Vn + ' V'];
        texte(f.svg, 12, 40, coupe[0], { class: ok ? 'lab-green' : sur ? 'lab-accent2' : 'lab-amber' }); texte(f.svg, 12, 58, coupe[1], { class: ok ? 'lab-green' : sur ? 'lab-accent2' : 'lab-amber' });
      } else texte(f.svg, 12, 40, v1 + (Vn === 400 && Y ? ' (démarrage étoile-triangle)' : ''), { class: ok ? 'lab-green' : sur ? 'lab-accent2' : 'lab-amber' });
      return {};
    }
  });

  /* §7 — ponts de diodes : sortie = plus haut potentiel − plus bas, diodes passantes, courant de ligne */
  I.figure('tph-pont', {
    titre: 'Redressement à diodes : la sortie vaut à chaque instant le plus haut potentiel moins le plus bas',
    vue: [560, 320], vueEtroite: [360, 420],
    reglages: [
      { id: 'mt', type: 'choix', lib: 'Montage', options: [['pd2', 'PD2 (monophasé)'], ['pd3', 'PD3 (triphasé)']], val: 'pd3' },
      { id: 'lig', type: 'case', lib: 'Courant de ligne i₁ (charge à courant constant)', val: true }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, pd3 = P.mt === 'pd3', n = 360;
      // potentiels d'entrée (en V√2) : PD2 : v et 0 de part et d'autre ; PD3 : v₁, v₂, v₃
      const pot = x => pd3 ? [0, 1, 2].map(k => Math.sin(x - k * TAU / 3)) : [Math.sin(x) / 2, -Math.sin(x) / 2];
      const ymax = pd3 ? 1.9 : 1.2, ymin = -1.15;
      const g = { x: 40, y: 76, l: f.W - 56, h: P.lig ? (N ? 200 : 150) : (N ? 300 : 220) };
      const X = x => g.x + g.l * x / TAU, Y = v => g.y + g.h * (ymax - v) / (ymax - ymin);
      const y0 = Y(0), ybas = Y(ymin);
      el('rect', { x: g.x, y: g.y, width: g.l, height: g.h, class: 'sk-axis', fill: 'none' });
      el('line', { x1: g.x, y1: y0, x2: g.x + g.l, y2: y0, class: 'sk-axis' });
      el('line', { x1: g.x, y1: ybas, x2: g.x, y2: Y(ymax), class: 'sk-axis' });
      const ent = pd3 ? 3 : 1;
      for(let k = 0; k < ent; k++){ const q = []; for(let i = 0; i <= n; i++){ const x = TAU * i / n; q.push([X(x), Y(pd3 ? Math.sin(x - k * TAU / 3) : Math.sin(x))]); } courbe(f, q, 'sk-dash', 1.1); }
      const us = x => { const p = pot(x); return Math.max(...p) - Math.min(...p); };
      const q = []; for(let i = 0; i <= n; i++){ const x = TAU * i / n; q.push([X(x), Y(pd3 ? us(x) : Math.abs(Math.sin(x)))]); }
      courbe(f, q, 'sk-chap', 2.8);
      const moy = pd3 ? 3 * R3 / Math.PI : 2 / Math.PI;
      el('line', { x1: g.x, y1: Y(moy), x2: g.x + g.l, y2: Y(moy), class: 'sk-green', 'stroke-width': 1.4, 'stroke-dasharray': '6 4' });
      texte(f.svg, g.x + g.l - 4, Y(moy) + 16, '⟨us⟩', { class: 'lab-green lab-b', 'text-anchor': 'end' });
      texte(f.svg, g.x + 6, g.y + g.h - 6, 'tensions en unités de V√2', { class: 'lab-muted' });
      // diodes passantes, par intervalles
      const pas = pd3 ? TAU / 6 : Math.PI, debut = pd3 ? TAU / 12 : 0;
      for(let k = -1; k < (pd3 ? 6 : 2); k++){
        const a = Math.max(0, debut + k * pas), b = Math.min(TAU, debut + (k + 1) * pas); if(b <= a) continue;
        const xm = (a + b) / 2, p = pot(xm), hi = p.indexOf(Math.max(...p)), lo = p.indexOf(Math.min(...p));
        const lab = pd3 ? 'D' + (hi + 1) + ' D' + (lo + 1) + '′' : (hi === 0 ? 'D1 D2′' : 'D2 D1′');
        if(a > 0) el('line', { x1: X(a), y1: g.y - 14, x2: X(a), y2: g.y, class: 'sk-axis' });
        if((b - a) > 0.6) texte(f.svg, X(xm), g.y - 4, lab, { class: 'lab-muted', 'text-anchor': 'middle' });
      }
      if(P.lig){
        const gy = g.y + g.h + 30, hh = N ? 80 : 56, Yi = v => gy + hh / 2 - v * hh / 2 * 0.85;
        el('line', { x1: g.x, y1: Yi(0), x2: g.x + g.l, y2: Yi(0), class: 'sk-axis' });
        const qi = []; for(let i = 0; i <= n; i++){ const x = TAU * i / n, p = pot(x), hi = p.indexOf(Math.max(...p)), lo = p.indexOf(Math.min(...p)); qi.push([X(x), Yi(hi === 0 ? 1 : lo === 0 ? -1 : 0)]); }
        courbe(f, qi, 'sk-accent', 2.2);
        texte(f.svg, g.x + 6, gy - 4, 'courant de ligne i₁ (± I)', { class: 'lab-accent' });
        const q1 = []; for(let i = 0; i <= n; i++){ const x = TAU * i / n; q1.push([X(x), Yi((pd3 ? 2 * R3 / Math.PI : 4 / Math.PI) * Math.sin(x))]); }
        courbe(f, q1, 'sk-accent', 1, '3 3');
      }
      const l1 = pd3 ? '⟨us⟩ = 3U√2/π ≈ 1,35 U ≈ 540 V ; six arches par période (300 Hz)' : '⟨us⟩ = 2V√2/π ≈ 0,90 V ≈ 207 V ; deux arches par période (100 Hz)';
      const l2 = pd3 ? 'ondulation entre U√6/2 et U√2 (≈ 14 %) ; i₁ : harmoniques 5, 7, 11, 13… ; fp = 3/π' : 'us = |v|, de 0 à V√2 ; courant absorbé en créneau ± I ; fp = 2√2/π';
      texte(f.svg, 12, 22, N ? (pd3 ? '⟨us⟩ = 3U√2/π ≈ 540 V (6 arches)' : '⟨us⟩ = 2V√2/π ≈ 207 V (2 arches)') : l1, { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? (pd3 ? 'ondulation ≈ 14 % à 300 Hz' : 'us = |v| ; fp = 2√2/π') : l2, { class: 'lab-muted' });
      return {};
    }
  });

  /* §8 — onduleur monophasé : tension de sortie, fondamental, courant dans une charge R-L, spectre */
  const RL = { R: 1, X: 1.2 };                  // charge réduite : R et Lω (en unités de E/I)
  function onduleurRegime(cmd, o, nH){
    const N = 2048, u = []; for(let k = 0; k < N; k++) u.push(uOnd(cmd, TAU * (k + 0.5) / N, o));
    const c = fourier(u, nH);
    // courant : harmonique par harmonique, Z(n) = R + j n X
    const i = x => { let s = 0; for(let n = 1; n <= nH; n++){ const [a, b] = c[n]; if(Math.abs(a) + Math.abs(b) < 1e-6) continue; const zr = RL.R, zi = n * RL.X, z2 = zr * zr + zi * zi;
      // u_n = a cos + b sin ; i_n = Re((a − j b) e^{jnx} / Z)
      const pr = (a * zr - b * zi) / z2, pi = (-b * zr - a * zi) / z2; s += pr * Math.cos(n * x) - pi * Math.sin(n * x); } return s; };
    return { u, c, i };
  }
  I.figure('tph-onduleur', {
    titre: 'Onduleur monophasé : trois commandes, un même pont en H',
    vue: [560, 340], vueEtroite: [360, 470],
    reglages: [
      { id: 'cmd', type: 'choix', lib: 'Commande', options: [['po', 'pleine onde'], ['dec', 'décalée'], ['mli', 'MLI']], val: 'dec' },
      { id: 'd', lib: 'Angle de décalage δ', min: 0, max: 150, pas: 1, val: 60, fmt: v => nb(v, 0) + '°' },
      { id: 'm', lib: 'Indice de modulation m', min: 0.1, max: 1, pas: 0.01, val: 0.8, fmt: v => nb(v, 2) }
    ],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, mf = 15, nH = 41, o = { d: P.d / DEG, m: P.m, mf };
      if(f.reglage && f.reglage.d){ f.reglage.d.el.style.display = P.cmd === 'dec' ? '' : 'none'; f.reglage.m.el.style.display = P.cmd === 'mli' ? '' : 'none'; }
      const R = onduleurRegime(P.cmd, o, nH), amp = c => Math.hypot(c[0], c[1]);
      const U1 = amp(R.c[1]) / R2, Ueff = Math.sqrt(R.u.reduce((s, v) => s + v * v, 0) / R.u.length);
      // chronogramme
      const g = N ? { x: 34, y: 70, l: 312, h: 190 } : { x: 40, y: 64, l: 300, h: 240 }, n = 600;
      const X = x => g.x + g.l * x / TAU, Y = v => g.y + g.h / 2 - v * g.h / 2 / 1.25;
      el('line', { x1: g.x, y1: Y(0), x2: g.x + g.l, y2: Y(0), class: 'sk-axis' }); el('rect', { x: g.x, y: g.y, width: g.l, height: g.h, class: 'sk-axis', fill: 'none' });
      if(P.cmd === 'mli'){
        const qp = []; for(let i = 0; i <= n; i++){ const x = TAU * i / n, ph = (x * mf / TAU) % 1; qp.push([X(x), Y(ph < 0.25 ? 4 * ph : ph < 0.75 ? 2 - 4 * ph : 4 * ph - 4)]); }
        courbe(f, qp, 'sk-dash', 0.8);
        const qm = []; for(let i = 0; i <= 120; i++){ const x = TAU * i / 120; qm.push([X(x), Y(P.m * Math.sin(x))]); } courbe(f, qm, 'sk-amber', 1.4);
      }
      const qu = []; for(let i = 0; i <= n; i++){ const x = TAU * i / n; qu.push([X(x), Y(uOnd(P.cmd, x, o))]); }
      courbe(f, qu, 'sk-chap', P.cmd === 'mli' ? 1.2 : 2.4);
      const [a1, b1] = R.c[1], q1 = []; for(let i = 0; i <= 120; i++){ const x = TAU * i / 120; q1.push([X(x), Y(a1 * Math.cos(x) + b1 * Math.sin(x))]); } courbe(f, q1, 'sk-green', 1.6, '6 4');
      const iv = []; let imax = 0; for(let i = 0; i <= 240; i++){ const x = TAU * i / 240, v = R.i(x); iv.push([x, v]); imax = Math.max(imax, Math.abs(v)); }
      const ki = 0.9 / Math.max(imax, 1e-6); courbe(f, iv.map(([x, v]) => [X(x), Y(v * ki)]), 'sk-accent', 2.2);
      texte(f.svg, g.x + 4, g.y + 14, 'u/E', { class: 'lab-chap lab-b' }); texte(f.svg, g.x + 40, g.y + 14, 'fondamental', { class: 'lab-green' }); texte(f.svg, g.x + 130, g.y + 14, 'courant i (R-L)', { class: 'lab-accent' });
      // spectre de u (rapporté à E)
      const sp = N ? { x: 34, y: 300, l: 312, h: 120 } : { x: 370, y: 64, l: 176, h: 240 }, sx = n2 => sp.x + sp.l * (n2 - 0.5) / nH, sy = v => sp.y + sp.h - v / 1.35 * sp.h;
      el('line', { x1: sp.x, y1: sp.y + sp.h, x2: sp.x + sp.l, y2: sp.y + sp.h, class: 'sk-axis' });
      for(let k = 1; k <= nH; k++){ const A = amp(R.c[k]); if(A < 0.005) continue; const w = Math.max(2, sp.l / nH - 1.5); el('rect', { x: sx(k) - w / 2, y: sy(A), width: w, height: sp.y + sp.h - sy(A), class: k === 1 ? 'fl-green' : 'fl-chap', opacity: 0.8 }); }
      [1, 3, 5, 15, 29, 41].forEach(k => { if(k <= nH) texte(f.svg, sx(k), sp.y + sp.h + 15, String(k), { class: 'lab-muted', 'text-anchor': 'middle' }); });
      texte(f.svg, sp.x, sp.y - 6, 'spectre de u (amplitudes / E)', { class: 'lab-muted' });
      // harmonique le plus fort après le fondamental, et distorsion du courant
      let hmax = 0, nmax = 0; for(let k = 2; k <= nH; k++){ const A = amp(R.c[k]); if(A > hmax){ hmax = A; nmax = k; } }
      const ic = []; for(let k = 1; k <= nH; k++) ic.push(amp(R.c[k]) / Math.hypot(RL.R, k * RL.X)); const thd = Math.sqrt(ic.slice(1).reduce((s, v) => s + v * v, 0)) / ic[0];
      const l1 = 'U = ' + nb(Ueff, 2) + ' E ; fondamental U₁ = ' + nb(U1, 3) + ' E' + (P.cmd === 'mli' ? ' (m E/√2 = ' + nb(P.m / R2, 3) + ' E)' : '');
      const l2 = P.cmd === 'po' ? 'harmonique 3 = U₁/3 : amplitude figée par E' : P.cmd === 'dec' ? (Math.abs(P.d - 60) < 0.5 ? 'δ = 60° : harmonique 3 annulé' : 'δ règle le fondamental ; harmonique ' + nmax + ' le plus fort') : 'harmoniques rejetés autour de ' + mf + ' et ' + (2 * mf) + ' fois f';
      texte(f.svg, 12, 22, l1, { class: 'lab-b' });
      texte(f.svg, 12, 40, l2 + (N ? '' : ' ; distorsion du courant ' + nb(100 * thd, 1) + ' %'), { class: 'lab-muted' });
      if(N) texte(f.svg, 12, 58, 'distorsion du courant : ' + nb(100 * thd, 1) + ' %', { class: 'lab-muted' });
      return { U1, thd };
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('tph-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'recepteur';
    const P = {};
    const V = 230, U = 400, W = TAU * 50, EB = 540;          // réseau 230/400 V, 50 Hz ; bus continu de l'onduleur (PD3 sur 400 V)
    const CTRL = { recepteur: ['cpl', 'Re', 'Xe', 'cmp'], pont: ['mont', 'Rc', 'Lc', 'Ec'], onduleur: ['cmd', 'del', 'mi', 'mf', 'Ro', 'Lo'] };
    const TOUS = ['cpl', 'Re', 'Xe', 'cmp', 'mont', 'Rc', 'Lc', 'Ec', 'cmd', 'del', 'mi', 'mf', 'Ro', 'Lo'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : e.tagName === 'SELECT' ? e.value : +e.value; });
      $('Re-val').textContent = nb(P.Re, 0) + ' Ω'; $('Xe-val').textContent = nb(P.Xe, 0) + ' Ω'; $('cmp-val').textContent = P.cmp ? 'oui' : 'non';
      $('Rc-val').textContent = nb(P.Rc, 0) + ' Ω'; $('Lc-val').textContent = nb(P.Lc, 0) + ' mH'; $('Ec-val').textContent = nb(P.Ec, 0) + ' V';
      $('del-val').textContent = nb(P.del, 0) + '°'; $('mi-val').textContent = nb(P.mi, 2); $('mf-val').textContent = nb(P.mf, 0) + ' (' + nb(P.mf * 50 / 1000, 2) + ' kHz)';
      $('Ro-val').textContent = nb(P.Ro, 0) + ' Ω'; $('Lo-val').textContent = nb(P.Lo, 0) + ' mH';
    }
    function visibles(){
      const v = c => CTRL[mode].includes(c) && !(mode === 'onduleur' && ((c === 'del' && P.cmd !== 'dec') || ((c === 'mi' || c === 'mf') && P.cmd !== 'mli')));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = v(c) ? '' : 'none'; });
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    const ligne = (ctx, pts, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw || 1.6; ctx.setLineDash(tiret || []); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
    function legende(ctx, C, x, y, items){ items.forEach(([lib, c, tiret], i) => { ctx.font = '12px ' + POL; const tw = ctx.measureText(lib).width, yy = y + 18 * i; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, yy - 8, tw + 34, 16); ctx.globalAlpha = 1; ligne(ctx, [[x, yy], [x + 22, yy]], c, 2, tiret ? [5, 3] : null); txt(ctx, lib, x + 28, yy, C.ink, 'left', 12); }); }
    const kA = v => Math.abs(v) >= 1000 ? nb(v / 1000, 2) + ' k' : nb(v, 0) + ' ';
    // barres d'un spectre (amplitudes), rangs 1..nH
    function spectre(T, g, amps, titre, coul, fmtY){
      const { ctx, C } = T, nH = amps.length - 1, mx = Math.max(...amps.slice(1), 1e-9);
      const G = I.graphe(T, g, { xmin: 0.5, xmax: nH + 0.5, ymin: 0, ymax: mx * 1.1, nx: 1, ny: 2, fmtX: null, fmtY, titreY: titre });
      const w = Math.max(1.5, g.l / nH - 1.5);
      for(let k = 1; k <= nH; k++){ if(amps[k] < mx * 0.004) continue; ctx.fillStyle = k === 1 ? C.green : coul; ctx.globalAlpha = 0.85; ctx.fillRect(G.X(k) - w / 2, G.Y(amps[k]), w, G.Y(0) - G.Y(amps[k])); ctx.globalAlpha = 1; }
      ctx.font = '12px "JetBrains Mono", monospace'; ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      [1, 5, 10, 20, 30, 40, 50, 60].filter(k => k <= nH).forEach(k => ctx.fillText(String(k), G.X(k), g.y + g.h + 4));
      return G;
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W: Wc, H, C } = T, compact = Wc < 600, gx = compact ? 50 : 62;

      if(mode === 'recepteur'){
        const Y = P.cpl === 'Y', Vel = Y ? V : U, Z = Math.hypot(P.Re, P.Xe), phi = Math.atan2(P.Xe, P.Re), J = Vel / Z, Il = Y ? J : J * R3;
        const Pt = 3 * Vel * J * Math.cos(phi), Qt = 3 * Vel * J * Math.sin(phi);
        let phi2 = phi, Il2 = Il, CD = 0, QC = 0;
        if(P.cmp && Math.tan(phi) > 0.4){ QC = Pt * (Math.tan(phi) - 0.4); CD = QC / (3 * U * U * W); phi2 = Math.atan(0.4); Il2 = Pt / (R3 * U * Math.cos(phi2)); }
        // diagramme de Fresnel : tensions simples et courants de ligne
        const Rv = compact ? Math.min(90, H * 0.18) : Math.min(130, H / 2 - 50), cx = compact ? Wc / 2 : Wc * 0.25, cy = compact ? 40 + Rv : H / 2 + 6, kI = Rv * 0.8 / Math.max(Il, Il2, 1e-6);
        const COUL = [T.chap, C.accent, C.green];
        ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - Rv - 20, cy); ctx.lineTo(cx + Rv + 20, cy); ctx.moveTo(cx, cy - Rv - 20); ctx.lineTo(cx, cy + Rv + 20); ctx.stroke();
        for(let k = 0; k < 3; k++){
          const a = -k * TAU / 3, ai = a - phi2;
          I.fleche(ctx, cx, cy, cx + Rv * Math.cos(a), cy - Rv * Math.sin(a), COUL[k], 2.6, 10);
          txt(ctx, 'V' + (k + 1), cx + (Rv + 16) * Math.cos(a), cy - (Rv + 16) * Math.sin(a), COUL[k], 'center', 13, true);
          I.fleche(ctx, cx, cy, cx + kI * Il2 * Math.cos(ai), cy - kI * Il2 * Math.sin(ai), COUL[k], 1.6, 8);
          txt(ctx, 'I' + (k + 1), cx + (kI * Il2 + 12) * Math.cos(ai), cy - (kI * Il2 + 12) * Math.sin(ai), COUL[k], 'center', 12, false);
        }
        if(P.cmp && QC > 0){ ctx.setLineDash([4, 3]); I.fleche(ctx, cx, cy, cx + kI * Il * Math.cos(-phi), cy - kI * Il * Math.sin(-phi), C.muted, 1.2, 7); ctx.setLineDash([]); }
        const r = 34; ctx.strokeStyle = C.amber; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, cy, r, 0, phi2, false); ctx.stroke(); txt(ctx, 'φ', cx + r + 8, cy + 12, C.amber, 'left', 13, true);
        txt(ctx, 'tensions simples et courants de ligne', compact ? 12 : cx - Rv, 22, C.muted, 'left', 12);
        // puissances instantanées sur une période
        const g = compact ? { x: gx, y: cy + Rv + 50, l: Wc - gx - 18, h: H - cy - Rv - 90 } : { x: Wc * 0.52, y: 40, l: Wc * 0.48 - 24, h: H - 84 };
        // par phase : p_k = v_k i_k (tension simple, courant de ligne) ; somme = 3 V I cos φ = P
        const Ic = P.cmp && QC > 0 ? Il2 : Il, ph2 = P.cmp && QC > 0 ? phi2 : phi, VI = V * Ic / 1000;
        const G = I.graphe(T, g, { xmin: 0, xmax: 20, ymin: Math.min(0, VI * (Math.cos(ph2) - 1)) * 1.2, ymax: Math.max(3 * VI * Math.cos(ph2), VI * (1 + Math.cos(ph2))) * 1.45, nx: 4, ny: 4, fmtX: v => nb(v, 0) + ' ms', fmtY: v => moins(nb(v, 1)), titreY: 'puissances instantanées (kW)', titreX: 't' });
        const pk = (k, tm) => { const x = W * tm / 1000 - k * TAU / 3; return 2 * VI * Math.cos(x) * Math.cos(x - ph2); };
        for(let k = 0; k < 3; k++){ const q = []; for(let i = 0; i <= 200; i++){ const tm = 20 * i / 200; q.push([G.X(tm), G.Y(pk(k, tm))]); } ligne(ctx, q, COUL[k], 1.4); }
        const ptot = [0, 1, 2].reduce((s, k) => s + pk(k, 3.7), 0);
        ligne(ctx, [[g.x, G.Y(ptot)], [g.x + g.l, G.Y(ptot)]], C.ink, 2.6);
        legende(ctx, C, g.x + 10, g.y + 14, [['p₁, p₂, p₃ (une par phase)', C.accent], ['somme p(t) = P constante', C.ink]]);
        badge('Puissance instantanée totale constante : P = √3 U I cos φ = ' + kA(Pt) + 'W' + (P.cmp && QC > 0 ? ' ; compensation : cos φ passe de ' + nb(Math.cos(phi), 2) + ' à ' + nb(Math.cos(phi2), 2) : ''));
        info([['Élément : tension, courant', nb(Vel, 0) + ' V, J = ' + nb(J, 2) + ' A'], ['Courant de ligne I', nb(Il, 2) + ' A' + (P.cmp && QC > 0 ? ' → ' + nb(Il2, 2) + ' A' : '')], ['P et Q', kA(Pt) + 'W ; ' + kA(Qt) + 'var'], ['Facteur de puissance cos φ', nb(Math.cos(phi), 3) + ' (φ = ' + nb(phi * DEG, 1) + '°)'], ['Compensation (triangle, tan φ′ = 0,4)', QC > 0 ? (P.cmp ? 'QC = ' + kA(QC) + 'var, C = ' + nb(CD * 1e6, 1) + ' µF' : 'cocher pour calculer') : 'inutile (tan φ ≤ 0,4)']]);
        dessiner.etat = { mode, P: Pt, Il, Il2, ptot: ptot * 1000 };
      }

      if(mode === 'pont'){
        const pd3 = P.mont === 'pd3', Rc = P.Rc, L = P.Lc / 1000, E = P.Ec, Te = 0.02, nP = 400, h = Te / nP, tau = L / Rc;
        const env = t => { const x = W * t; if(pd3){ const v = [0, 1, 2].map(k => V * R2 * Math.sin(x - k * TAU / 3)); return Math.max(...v) - Math.min(...v); } return Math.abs(V * R2 * Math.sin(x)); };
        // intégration exacte par pas (tension supposée constante sur un pas), régime permanent après plusieurs périodes
        let i = 0; const per = Math.min(60, Math.max(4, Math.ceil(6 * tau / Te) + 2)), ex = Math.exp(-h / Math.max(tau, 1e-9));
        let S = [];
        for(let p = 0; p < per; p++){
          const last = p === per - 1; if(last) S = [];
          for(let k = 0; k < nP; k++){
            const t = k * h, us = env(t + h / 2);
            let i2 = tau > 1e-9 ? i * ex + (us - E) / Rc * (1 - ex) : Math.max(0, (us - E) / Rc);
            let cond = true;
            if(i2 <= 0){ i2 = 0; if(us < E) cond = false; }
            if(last) S.push([t, cond ? us : E, i2, us]);
            i = i2;
          }
        }
        const moyU = S.reduce((s, q) => s + q[1], 0) / nP, moyI = S.reduce((s, q) => s + q[2], 0) / nP, imax = Math.max(...S.map(q => q[2])), imin = Math.min(...S.map(q => q[2]));
        const disc = S.some(q => q[2] <= 0);
        // courant de ligne i₁
        const il = S.map(q => { const x = W * q[0]; if(pd3){ const v = [0, 1, 2].map(k => Math.sin(x - k * TAU / 3)), hi = v.indexOf(Math.max(...v)), lo = v.indexOf(Math.min(...v)); return hi === 0 ? q[2] : lo === 0 ? -q[2] : 0; } return Math.sin(x) >= 0 ? q[2] : -q[2]; });
        const Ieff = Math.sqrt(il.reduce((s, v) => s + v * v, 0) / nP), Pm = S.reduce((s, q) => s + q[1] * q[2], 0) / nP, Sapp = (pd3 ? 3 : 1) * V * Ieff, fp = Sapp > 0 ? Pm / Sapp : 0;
        const g1 = { x: gx, y: 30, l: Wc - gx - 18, h: (H - 130) * 0.45 }, g2 = { x: gx, y: g1.y + g1.h + 34, l: Wc - gx - 18, h: (H - 130) * 0.3 }, g3 = { x: gx, y: g2.y + g2.h + 34, l: Wc - gx - 18, h: (H - 130) * 0.25 };
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 20, ymin: 0, ymax: (pd3 ? U : V) * R2 * 1.1, nx: 4, ny: 3, fmtX: null, fmtY: v => nb(v, 0), titreY: 'tension de sortie us (V)' });
        ligne(ctx, S.map(q => [G1.X(1000 * q[0]), G1.Y(q[3])]), C.muted, 1, [4, 3]);
        ligne(ctx, S.map(q => [G1.X(1000 * q[0]), G1.Y(q[1])]), T.chap, 2.4);
        ligne(ctx, [[g1.x, G1.Y(moyU)], [g1.x + g1.l, G1.Y(moyU)]], C.green, 1.4, [6, 4]);
        if(E > 0) ligne(ctx, [[g1.x, G1.Y(E)], [g1.x + g1.l, G1.Y(E)]], C.amber, 1.2, [2, 3]);
        legende(ctx, C, g1.x + g1.l - (compact ? 150 : 190), g1.y + 14, [['us', T.chap], ['valeur moyenne', C.green, true]].concat(E > 0 ? [['fcem E', C.amber, true]] : []));
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 20, ymin: 0, ymax: Math.max(imax * 1.15, 0.1), nx: 4, ny: 2, fmtX: null, fmtY: v => nb(v, 1), titreY: 'courant de charge (A)' });
        ligne(ctx, S.map(q => [G2.X(1000 * q[0]), G2.Y(q[2])]), C.accent, 2.2);
        const G3 = I.graphe(T, g3, { xmin: 0, xmax: 20, ymin: -Math.max(imax * 1.15, 0.1), ymax: Math.max(imax * 1.15, 0.1), nx: 4, ny: 2, fmtX: v => nb(v, 0) + ' ms', fmtY: v => moins(nb(v, 1)), titreY: 'courant de ligne i₁ (A)', titreX: 't' });
        ligne(ctx, S.map((q, k) => [G3.X(1000 * q[0]), G3.Y(il[k])]), C.accent2, 1.8);
        badge(disc ? 'Conduction discontinue : le courant s\'annule, les diodes se bloquent et us = E pendant ces intervalles' : 'Conduction continue : us suit l\'enveloppe (' + (pd3 ? 'plus haut − plus bas des trois tensions' : '|v|') + '), ⟨us⟩ = ' + (pd3 ? '3U√2/π' : '2V√2/π'), disc ? 'critique' : '');
        info([['Valeur moyenne ⟨us⟩', nb(moyU, 0) + ' V (théorie ' + nb(pd3 ? 3 * U * R2 / Math.PI : 2 * V * R2 / Math.PI, 0) + ' V)'], ['Courant moyen ⟨i⟩ = (⟨us⟩ − E)/R', nb(moyI, 2) + ' A'], ['Ondulation du courant Δi', nb(imax - imin, 2) + ' A (τ = L/R = ' + nb(1000 * tau, 1) + ' ms)'], ['Courant de ligne efficace', nb(Ieff, 2) + ' A'], ['Facteur de puissance P/S', nb(fp, 3) + (pd3 ? ' (3/π = 0,955 si i constant)' : ' (0,90 si i constant)')]]);
        dessiner.etat = { mode, moyU, disc, fp };
      }

      if(mode === 'onduleur'){
        const o = { d: P.del / DEG, m: P.mi, mf: P.mf }, Ro = P.Ro, Xo = W * P.Lo / 1000, nH = P.cmd === 'mli' ? Math.min(60, 2 * P.mf + 6) : 25;
        const Ns = 4096, u = []; for(let k = 0; k < Ns; k++) u.push(EB * uOnd(P.cmd, TAU * (k + 0.5) / Ns, o));
        const c = fourier(u, nH), ampU = c.map(q => Math.hypot(q[0], q[1])), Zn = n => Math.hypot(Ro, n * Xo), ampI = ampU.map((a, n) => n ? a / Zn(n) : 0);
        // courant en régime permanent : somme des harmoniques
        const iAt = x => { let s = 0; for(let n = 1; n <= nH; n++){ const [a, b] = c[n]; if(ampU[n] < 1e-6) continue; const zr = Ro, zi = n * Xo, z2 = zr * zr + zi * zi, pr = (a * zr - b * zi) / z2, pi = (-b * zr - a * zi) / z2; s += pr * Math.cos(n * x) - pi * Math.sin(n * x); } return s; };
        const Ueff = Math.sqrt(u.reduce((s, v) => s + v * v, 0) / Ns), U1 = ampU[1] / R2, I1 = ampI[1] / R2, Ih = Math.sqrt(ampI.slice(2).reduce((s, v) => s + v * v / 2, 0)), thd = Ih / Math.max(I1, 1e-9), Pact = Ro * (I1 * I1 + Ih * Ih);
        const g1 = compact ? { x: gx, y: 30, l: Wc - gx - 18, h: (H - 150) * 0.36 } : { x: gx, y: 30, l: Wc * 0.6 - gx, h: (H - 110) * 0.5 };
        const g2 = compact ? { x: gx, y: g1.y + g1.h + 34, l: Wc - gx - 18, h: (H - 150) * 0.32 } : { x: gx, y: g1.y + g1.h + 40, l: Wc * 0.6 - gx, h: (H - 110) * 0.5 };
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 20, ymin: -EB * 1.2, ymax: EB * 1.2, nx: 4, ny: 4, fmtX: null, fmtY: v => moins(nb(v, 0)), titreY: 'tension u (V)' });
        ligne(ctx, u.filter((_, k) => k % 2 === 0).map((v, k) => [G1.X(20 * 2 * k / Ns), G1.Y(v)]), T.chap, P.cmd === 'mli' ? 1 : 2);
        const q1 = []; for(let k = 0; k <= 200; k++){ const x = TAU * k / 200; q1.push([G1.X(20 * k / 200), G1.Y(c[1][0] * Math.cos(x) + c[1][1] * Math.sin(x))]); } ligne(ctx, q1, C.green, 1.6, [6, 4]);
        const ivals = []; for(let k = 0; k <= 400; k++) ivals.push(iAt(TAU * k / 400)); const imx = Math.max(...ivals.map(Math.abs), 0.1);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 20, ymin: -imx * 1.2, ymax: imx * 1.2, nx: 4, ny: 2, fmtX: v => nb(v, 0) + ' ms', fmtY: v => moins(nb(v, 1)), titreY: 'courant i dans la charge (A)', titreX: 't' });
        ligne(ctx, ivals.map((v, k) => [G2.X(20 * k / 400), G2.Y(v)]), C.accent, 2.2);
        const q1i = []; for(let k = 0; k <= 200; k++){ const x = TAU * k / 200, [a, b] = c[1], zr = Ro, zi = Xo, z2 = zr * zr + zi * zi, pr = (a * zr - b * zi) / z2, pi = (-b * zr - a * zi) / z2; q1i.push([G2.X(20 * k / 200), G2.Y(pr * Math.cos(x) - pi * Math.sin(x))]); } ligne(ctx, q1i, C.green, 1.2, [6, 4]);
        // spectres
        const s1 = compact ? { x: gx, y: g2.y + g2.h + 40, l: (Wc - gx - 18), h: (H - 150) * 0.24 } : { x: Wc * 0.6 + 62, y: 30, l: Wc * 0.4 - 80, h: (H - 110) * 0.5 };
        spectre(T, s1, ampU, 'spectre de u (V)', T.chap, v => nb(v, 0));
        if(!compact){ const s2 = { x: Wc * 0.6 + 62, y: s1.y + s1.h + 40, l: Wc * 0.4 - 80, h: (H - 110) * 0.5 }; spectre(T, s2, ampI, 'spectre de i (A)', C.accent, v => nb(v, 1)); }
        const msg = P.cmd === 'po' ? 'Pleine onde : U = E, fondamental 0,90 E figé ; harmoniques 3, 5, 7… en 1/n' : P.cmd === 'dec' ? 'Commande décalée : δ règle le fondamental (δ = 60° annule l\'harmonique 3)' : 'MLI : m règle le fondamental, les harmoniques partent autour de ' + nb(P.mf, 0) + ' f : la charge inductive les filtre';
        badge(msg);
        info([['Tension efficace U', nb(Ueff, 0) + ' V'], ['Fondamental U₁', nb(U1, 0) + ' V' + (P.cmd === 'po' ? ' (2√2 E/π)' : P.cmd === 'mli' ? ' (m E/√2 = ' + nb(P.mi * EB / R2, 0) + ' V)' : '')], ['Courant fondamental I₁', nb(I1, 2) + ' A'], ['Distorsion du courant (THD)', nb(100 * thd, 1) + ' %'], ['Puissance dans R', kA(Pact) + 'W']]);
        dessiner.etat = { mode, U1, thd };
      }
    }
    window.drawTph = dessiner;

    document.querySelectorAll('#tph-simu [data-tph-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.tphMode;
      document.querySelectorAll('#tph-simu [data-tph-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#tph-simu .sim-controls input, #tph-simu .sim-controls select').forEach(inp => inp.addEventListener(inp.type === 'range' ? 'input' : 'change', dessiner));
    lire();
  })();
})();
