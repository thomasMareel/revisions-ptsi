/* ===== Dispositifs interférentiels : Young et Michelson (dispinterf, préfixe dif) =====
   Schémas interactifs du cours (§2, §5, §6, §7) et simulateur « Trous d'Young et interféromètre de
   Michelson ». Couleurs de la lumière calculées à partir de λ₀ (I.rgbLambda, I.teinteBlanche) : donnée
   physique, l'écran d'observation est noir comme dans une salle de TP. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, clamp = I.clamp;

  // bande de franges en SVG : dégradé (une couleur par pas) le long d'un axe, ℰ normé dans [0, 1]
  function bande(f, x, y, l, h, vertical, n, couleur){
    const id = f.id + '-g' + (++bande.n);
    const defs = I.el('defs', null, f.svg);
    const g = I.el('linearGradient', { id, x1: 0, y1: 0, x2: vertical ? 0 : 1, y2: vertical ? 1 : 0 }, defs);
    for(let i = 0; i <= n; i++){ const u = i / n; I.el('stop', { offset: u.toFixed(4), 'stop-color': couleur(u) }, g); }
    I.el('rect', { x, y, width: l, height: h, fill: 'url(#' + id + ')', rx: 3 }, f.svg);
    I.el('rect', { x, y, width: l, height: h, class: 'sk-axis', fill: 'none', rx: 3 }, f.svg);
  }
  bande.n = 0;

  /* ================= Schémas du cours ================= */

  /* §2 — trous d'Young : différence de marche δ = (S₂M) − (S₁M) ≈ ax/D, ordre et franges sur l'écran */
  I.figure('dif-young', {
    titre: 'Trous d\'Young : différence de marche au point M de l\'écran et franges d\'interférence',
    vue: [580, 300], vueEtroite: [360, 335],
    reglages: [
      { id: 'x', lib: 'Position x du point M sur l\'écran', min: -4, max: 4, pas: 0.02, val: 1.2, fmt: v => nb(v, 2) + ' mm' },
      { id: 'a', lib: 'Distance a entre les trous', min: 0.2, max: 1.5, pas: 0.05, val: 0.5, fmt: v => nb(v, 2) + ' mm' },
      { id: 'lam', lib: 'Longueur d\'onde λ₀', min: 400, max: 750, pas: 5, val: 600, fmt: v => nb(v, 0) + ' nm' }
    ],
    dessiner(f){
      const { P, el, texte } = f, D = 1, a = P.a * 1e-3, x = P.x * 1e-3, lam = P.lam * 1e-9;
      const delta = a * x / D, p = delta / lam, inter = lam * D / a;
      // géométrie très dilatée : trous à X1, écran à X2, ±4 mm sur l'écran → ±115 px
      const N = f.etroit, xs = N ? 18 : 40, X1 = N ? 92 : 150, X2 = N ? 232 : 400, yc = N ? 205 : 150, ka = 34 / 0.5e-3, kx = 115 / 4e-3;
      const yS1 = yc - a * ka / 2, yS2 = yc + a * ka / 2, yM = yc - x * kx;
      el('line', { x1: X1, y1: yc - 72, x2: X1, y2: yc + 100, class: 'sk-ink' });
      el('line', { x1: X2, y1: yc - 125, x2: X2, y2: yc + 125, class: 'sk-ink' });
      el('line', { x1: xs - 10, y1: yc, x2: X2 + 6, y2: yc, class: 'sk-dash' });
      [[yS1, 'S₁'], [yS2, 'S₂']].forEach(([y, n]) => { el('rect', { x: X1 - 3, y: y - 3, width: 6, height: 6, class: 'fl-paper', stroke: 'none' }); texte(f.svg, X1 - 8, y + (n === 'S₁' ? -6 : 16), n, { 'text-anchor': 'end', class: 'lab-it' }); });
      el('circle', { cx: xs, cy: yc, r: 3.5, class: 'fl-ink' }); texte(f.svg, xs, yc - 10, 'S', { 'text-anchor': 'middle', class: 'lab-it' });
      ['S₁', 'S₂'].forEach((n, i) => { const y = i ? yS2 : yS1; el('line', { x1: xs, y1: yc, x2: X1, y2: y, class: 'sk-axis' }); el('line', { x1: X1, y1: y, x2: X2, y2: yM, class: i ? 'sk-accent2' : 'sk-accent' }); });
      // pied H de la perpendiculaire abaissée de S₁ sur (S₂M) : S₂H ≈ δ
      const ux = X2 - X1, uy = yM - yS2, L = Math.hypot(ux, uy), t = ((X1 - X1) * ux + (yS1 - yS2) * uy) / (L * L);
      const hx = X1 + t * ux, hy = yS2 + t * uy;
      el('line', { x1: X1, y1: yS1, x2: hx, y2: hy, class: 'sk-dash' });
      el('line', { x1: X1, y1: yS2, x2: hx, y2: hy, class: 'sk-chap', 'stroke-width': 4 });
      texte(f.svg, (X1 + hx) / 2 + 6, (yS2 + hy) / 2 + 18, 'δ', { class: 'lab-chap lab-it lab-b' });
      el('circle', { cx: X2, cy: yM, r: 4, class: 'fl-chap' }); texte(f.svg, X2 - 8, yM - 8, 'M', { 'text-anchor': 'end', class: 'lab-it' });
      // cote D et cote x
      texte(f.svg, (X1 + X2) / 2, yc + 118, 'D = 1 m', { 'text-anchor': 'middle', class: 'lab-muted' });
      // franges sur l'écran : bande verticale à droite, ℰ ∝ 1 + cos(2πδ/λ₀)
      const c = I.rgbLambda(P.lam);
      bande(f, X2 + 18, yc - 115, 26, 230, true, 400, u => { const xx = (4 - 8 * u) * 1e-3; return I.css(c, (1 + Math.cos(TAU * a * xx / (D * lam))) / 2); });
      el('line', { x1: X2 + 14, y1: yM, x2: X2 + 48, y2: yM, class: 'sk-ink', 'stroke-width': 1.2 });
      // profil ℰ(x) à droite de la bande
      const pts = [];
      const lp = N ? 58 : 60;
      for(let i = 0; i <= 300; i++){ const xx = (4 - 8 * i / 300) * 1e-3, e = (1 + Math.cos(TAU * a * xx / (D * lam))) / 2; pts.push([X2 + 58 + lp * e, yc - xx * kx]); }
      el('polyline', { points: I.pts(pts), class: 'sk-chap', 'stroke-width': 1.6 });
      texte(f.svg, X2 + 58 + lp / 2, yc - 128, 'ℰ(x)', { 'text-anchor': 'middle', class: 'lab-it' });
      const ent = Math.round(p), frac = Math.abs(p - ent);
      const nature = frac < 0.08 ? 'frange brillante' : Math.abs(frac - 0.5) < 0.08 ? 'frange sombre' : 'entre deux franges';
      texte(f.svg, 16, 22, 'δ = ax/D = ' + nb(delta * 1e6, 3) + ' µm', { class: 'lab-b' });
      texte(f.svg, 16, 42, 'ordre p = δ/λ₀ = ' + nb(p, 2) + ' : ' + nature, {});
      texte(f.svg, 16, 62, 'interfrange i = λ₀D/a = ' + nb(inter * 1e3, 2) + ' mm', { class: 'lab-muted' });
      return {};
    }
  });

  /* §5 — Michelson en lame d'air : anneaux d'égale inclinaison, qui rentrent quand e diminue */
  I.figure('dif-anneaux', {
    titre: 'Anneaux d\'égale inclinaison du Michelson en lame d\'air, dans le plan focal d\'une lentille',
    vue: [580, 300], vueEtroite: [360, 440],
    anim: { auto: false, vitesse: 1 },
    reglages: [
      { id: 'e', lib: 'Épaisseur e de la lame d\'air', min: 0.02, max: 3, pas: 0.005, val: 1.5, fmt: v => nb(v, 3) + ' mm' },
      { id: 'lam', lib: 'Longueur d\'onde λ₀', min: 400, max: 750, pas: 5, val: 590, fmt: v => nb(v, 0) + ' nm' }
    ],
    dessiner(f){
      const { P, el, texte } = f;
      // animation (Lecture) : translation du miroir vers le contact optique, e diminue de 20 µm/s
      const dt = f.t - (f.tPrec === undefined ? f.t : f.tPrec);
      f.tPrec = f.t;
      if(dt > 0){ let e1 = P.e - 0.02 * dt; if(e1 < 0.02) e1 = 1.5; f.reglage.e.poser(+e1.toFixed(4)); }
      const e = P.e * 1e-3, lam = P.lam * 1e-9, fp = 1, R = 0.06, p0 = 2 * e / lam;
      const N = f.etroit, cx = N ? 180 : 160, cy = 150, Rp = 135, c = I.rgbLambda(P.lam);
      const id = f.id + '-r';
      const g = I.el('radialGradient', { id, cx: 0.5, cy: 0.5, r: 0.5 }, I.el('defs', null, f.svg));
      for(let i = 0; i <= 500; i++){
        const u = i / 500, th = Math.atan(u * R / fp), d = 2 * e * Math.cos(th);
        I.el('stop', { offset: u.toFixed(4), 'stop-color': I.css(c, (1 + Math.cos(TAU * d / lam)) / 2) }, g);
      }
      el('circle', { cx, cy, r: Rp, fill: 'url(#' + id + ')' });
      el('circle', { cx, cy, r: Rp, class: 'sk-axis' });
      // rayons des premiers anneaux brillants : cos θ_k = p_k / p0, ordre p_k = ⌊p0⌋, ⌊p0⌋ − 1…
      const r = [];
      for(let k = Math.floor(p0); k > 0 && r.length < 4; k--){ const ct = k / p0; const rr = fp * Math.tan(Math.acos(Math.min(1, ct))); if(rr <= R) r.push(rr); }
      const rad = (rr, i) => 'r' + '₁₂₃₄'[i] + ' = ' + nb(rr * 1e3, 1) + ' mm';
      if(N){
        texte(f.svg, 14, 320, 'ordre au centre p₀ = 2e/λ₀ = ' + nb(p0, 2), { class: 'lab-b' });
        texte(f.svg, 14, 344, 'premiers anneaux brillants (f′ = 1 m) :', { class: 'lab-muted' });
        r.forEach((rr, i) => texte(f.svg, 14 + 170 * (i % 2), 366 + 20 * Math.floor(i / 2), rad(rr, i), {}));
        if(!r.length) texte(f.svg, 14, 366, 'aucun sur l\'écran (teinte quasi plate)', {});
        texte(f.svg, 14, 426, 'e diminue : les anneaux rentrent au centre.', { class: 'lab-muted' });
      } else {
        const x0 = 330;
        texte(f.svg, x0, 40, 'ordre au centre p₀ = 2e/λ₀', {});
        texte(f.svg, x0, 62, '= ' + nb(p0, 2), { class: 'lab-b' });
        texte(f.svg, x0, 96, 'premiers anneaux brillants (f′ = 1 m) :', { class: 'lab-muted' });
        r.forEach((rr, i) => texte(f.svg, x0, 118 + 20 * i, rad(rr, i), {}));
        if(!r.length) texte(f.svg, x0, 118, 'aucun sur l\'écran (teinte quasi plate)', {});
        texte(f.svg, x0, 222, 'e diminue : les anneaux rentrent', { class: 'lab-muted' });
        texte(f.svg, x0, 240, 'vers le centre et disparaissent ;', { class: 'lab-muted' });
        texte(f.svg, x0, 258, 'au contact optique, teinte plate.', { class: 'lab-muted' });
      }
      texte(f.svg, cx, 298, 'écran de 12 cm de diamètre', { 'text-anchor': 'middle', class: 'lab-muted' });
      return {};
    }
  });

  /* §6 — Michelson en coin d'air : franges d'égale épaisseur parallèles à l'arête, interfrange λ₀/(2α) */
  I.figure('dif-coin', {
    titre: 'Franges d\'égale épaisseur d\'un coin d\'air, sur les miroirs',
    vue: [580, 250], vueEtroite: [360, 270],
    reglages: [
      { id: 'al', lib: 'Angle α du coin', min: 30, max: 600, pas: 5, val: 150, fmt: v => nb(v, 0) + ' µrad' },
      { id: 'lam', lib: 'Longueur d\'onde λ₀', min: 400, max: 750, pas: 5, val: 550, fmt: v => nb(v, 0) + ' nm' },
      { id: 'blanc', lib: 'Lumière blanche', type: 'case', val: false }
    ],
    dessiner(f){
      const { P, el, texte } = f, al = P.al * 1e-6, lam = P.lam * 1e-9, X = 10e-3, c = I.rgbLambda(P.lam);
      // coin (angle très exagéré) en haut, franges vues sur le miroir en bas, même abscisse x
      const N = f.etroit, x0 = N ? 20 : 40, l = N ? 320 : 500, yA = N ? 90 : 70, dy = N ? 20 : 0;
      el('line', { x1: x0, y1: yA, x2: x0 + l, y2: yA, class: 'sk-ink' });
      el('line', { x1: x0, y1: yA, x2: x0 + l, y2: yA - 14 - 30 * Math.min(1, P.al / 600), class: 'sk-ink' });
      texte(f.svg, x0 - 4, yA + 16, 'arête', { class: 'lab-muted' });
      texte(f.svg, x0 + l - 60, yA - 46, 'e(x) = αx', { class: 'lab-it' });
      bande(f, x0, 110 + dy, l, 70, false, 500, u => {
        const d = 2 * al * u * X;
        return P.blanc ? I.css(I.teinteBlanche(d * 1e9)) : I.css(c, (1 + Math.cos(TAU * d / lam)) / 2);
      });
      for(let mm = 0; mm <= 10; mm += 2){ const px = x0 + l * mm / 10; el('line', { x1: px, y1: 182 + dy, x2: px, y2: 188 + dy, class: 'sk-axis' }); texte(f.svg, px, 202 + dy, nb(mm, 0) + ' mm', { 'text-anchor': mm === 0 ? 'start' : mm === 10 ? 'end' : 'middle', class: 'lab-muted' }); }
      texte(f.svg, x0 + l, 222 + dy, 'x', { class: 'lab-it', 'text-anchor': 'end' });
      const i = lam / (2 * al);
      const l1 = P.blanc ? 'lumière blanche : frange blanche sur l\'arête,' : 'interfrange i = λ₀/(2α) = ' + nb(i * 1e3, 2) + ' mm';
      const l2 = P.blanc ? 'puis teintes de Newton, puis blanc d\'ordre supérieur' : '(une frange tous les λ₀/2 d\'épaisseur)';
      if(N){ texte(f.svg, x0, 22, l1, { class: 'lab-b' }); texte(f.svg, x0, 42, l2, { class: 'lab-muted' }); }
      else texte(f.svg, x0, 30, l1 + ' ' + l2, { class: 'lab-b' });
      return {};
    }
  });

  /* §7 — doublet : deux raies voisines, contraste |cos(πΔσδ)|, anticoïncidences */
  I.figure('dif-doublet', {
    titre: 'Source à deux raies voisines : éclairement en fonction de la différence de marche, et contraste',
    vue: [580, 260], vueEtroite: [360, 290],
    reglages: [
      { id: 'd', lib: 'Différence de marche δ (au centre de la fenêtre)', min: 0, max: 1.2, pas: 0.002, val: 0.1, fmt: v => nb(v, 3) + ' mm' },
      { id: 'dl', lib: 'Écart Δλ entre les raies', min: 0.2, max: 3, pas: 0.05, val: 0.6, fmt: v => nb(v, 2) + ' nm' }
    ],
    dessiner(f){
      const { P, el, texte } = f, lm = 589.3e-9, dl = P.dl * 1e-9, ds = dl / (lm * lm), sm = 1 / lm, d0 = P.d * 1e-3;
      const N = f.etroit, x0 = N ? 14 : 40, l = N ? 332 : 510;
      // en haut : contraste Γ(δ) = |cos(πΔσδ)| sur 0 … 1,2 mm, position courante
      const yT = 30, hT = 80, Dmax = 1.2e-3;
      el('rect', { x: x0, y: yT, width: l, height: hT, class: 'sk-axis', fill: 'none' });
      const env = [];
      for(let i = 0; i <= 400; i++){ const d = Dmax * i / 400; env.push([x0 + l * i / 400, yT + hT - hT * Math.abs(Math.cos(Math.PI * ds * d))]); }
      el('polyline', { points: I.pts(env), class: 'sk-chap' });
      const px = x0 + l * Math.min(1, d0 / Dmax);
      el('line', { x1: px, y1: yT, x2: px, y2: yT + hT, class: 'sk-dash' });
      texte(f.svg, x0, yT - 8, 'contraste Γ(δ) = |cos(πΔσδ)|', { class: 'lab-b' });
      texte(f.svg, x0 + l, yT + hT + 16, 'δ de 0 à 1,2 mm', { 'text-anchor': 'end', class: 'lab-muted' });
      // en bas : ℰ(δ) sur une fenêtre de ±6 λ autour de δ, et franges correspondantes
      const yB = N ? 178 : 150, hB = 60, w = 6 * lm;
      const E = d => (1 + Math.cos(Math.PI * ds * d) * Math.cos(TAU * sm * d)) / 2;
      const pts = [];
      for(let i = 0; i <= 400; i++){ const d = d0 - w + 2 * w * i / 400; pts.push([x0 + l * i / 400, yB + hB - hB * E(d)]); }
      el('rect', { x: x0, y: yB, width: l, height: hB, class: 'sk-axis', fill: 'none' });
      el('polyline', { points: I.pts(pts), class: 'sk-accent', 'stroke-width': 1.6 });
      bande(f, x0, yB + hB + 6, l, 18, false, 400, u => I.css(I.rgbLambda(589), E(d0 - w + 2 * w * u)));
      const G = Math.abs(Math.cos(Math.PI * ds * d0)), ac = 1 / (2 * ds);
      texte(f.svg, x0, yB - 10, 'ℰ(δ) autour de δ = ' + nb(P.d, 3) + ' mm : contraste ' + nb(G, 2), { class: N ? 'lab-b' : null });
      texte(f.svg, N ? x0 : x0 + l, N ? yB - 32 : yB - 10, '1ʳᵉ anticoïncidence : δ = 1/(2Δσ) = ' + nb(ac * 1e3, 3) + ' mm', { 'text-anchor': N ? 'start' : 'end', class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('dif-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'young', t = 0;
    const P = {};
    const CTRL = {
      young: ['lam', 'a', 'D', 'b', 'l'],
      blanche: ['a', 'D', 'b'],
      doublet: ['lam', 'dl', 'e', 'anim'],
      lame: ['lam', 'e', 'f', 'blanc', 'anim'],
      coin: ['lam', 'al', 'blanc']
    };
    const LBL = { lam: 'Longueur d\'onde λ₀', e: 'Épaisseur e de la lame d\'air' };
    function lire(){
      ['lam', 'a', 'D', 'b', 'l', 'dl', 'e', 'f', 'al'].forEach(k => { P[k] = +$(k).value; });
      ['blanc', 'anim'].forEach(k => { P[k] = $(k).checked; });
      $('lam-val').textContent = nb(P.lam, 0) + ' nm';
      $('a-val').textContent = nb(P.a, 2) + ' mm';
      $('D-val').textContent = nb(P.D, 1) + ' m';
      $('b-val').textContent = nb(P.b, 2) + ' mm';
      $('l-val').textContent = nb(P.l, 2) + ' mm';
      $('dl-val').textContent = nb(P.dl, 1) + ' nm';
      $('e-val').textContent = nb(P.e, 3) + ' mm';
      $('f-val').textContent = nb(P.f, 2) + ' m';
      $('al-val').textContent = nb(P.al, 0) + ' µrad';
      $('blanc-val').textContent = P.blanc ? 'oui' : 'non';
      $('anim-val').textContent = P.anim ? 'en cours' : 'non';
      $('lam-lab').textContent = mode === 'doublet' ? 'Longueur d\'onde moyenne λₘ' : LBL.lam;
      $('e-lab').textContent = mode === 'doublet' ? 'Épaisseur e de la lame d\'air (δ = 2e au centre)' : LBL.e;
      $('lam-ctrl').style.display = (CTRL[mode].includes('lam') && !((mode === 'lame' || mode === 'coin') && P.blanc)) ? '' : 'none';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const sinc = u => Math.abs(u) < 1e-9 ? 1 : Math.sin(u) / u;

    // image de l'écran : couleur(u, v) avec u, v ∈ [0, 1], en pixels de l'appareil ; motif à une dimension
    // (franges rectilignes) : une couleur par colonne ; anneaux : une couleur par rayon (table)
    function image(T, x, y, l, h, couleur, rayon){
      const dpr = T.dpr, L = Math.max(1, Math.round(l * dpr)), Hh = Math.max(1, Math.round(h * dpr));
      const img = T.ctx.createImageData(L, Hh), d = img.data;
      if(rayon){
        const n = 1200, tab = [];
        for(let i = 0; i <= n; i++) tab.push(couleur(i / n));
        const cx = L / 2, cy = Hh / 2, Rm = Math.hypot(cx, cy);
        for(let j = 0; j < Hh; j++) for(let i = 0; i < L; i++){
          const r = Math.hypot(i + 0.5 - cx, j + 0.5 - cy) / Rm, c = tab[Math.min(n, Math.round(r * n))], k = 4 * (j * L + i);
          d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
        }
      } else {
        const col = [];
        for(let i = 0; i < L; i++){
          // 4 sous-échantillons par pixel : des franges plus fines que le pixel donnent un gris uniforme
          let s0 = 0, s1 = 0, s2 = 0;
          for(let q = 0; q < 4; q++){ const c = couleur((i + (q + 0.5) / 4) / L); s0 += c[0]; s1 += c[1]; s2 += c[2]; }
          col.push([s0 / 4, s1 / 4, s2 / 4]);
        }
        for(let j = 0; j < Hh; j++) for(let i = 0; i < L; i++){ const c = col[i], k = 4 * (j * L + i); d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; }
      }
      T.ctx.putImageData(img, Math.round(x * dpr), Math.round(y * dpr));
      T.ctx.strokeStyle = T.C.muted; T.ctx.lineWidth = 1; T.ctx.strokeRect(x + 0.5, y + 0.5, l - 1, h - 1);
    }
    // couleur 0…255 d'une raie λ (nm) d'éclairement relatif e (0 … 1)
    const octets = (c, e) => c.map(u => Math.round(255 * I.gamma(clamp(u * e, 0, 1))));

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T;
      const compact = W < 560, mx = compact ? 12 : 20;
      const ih = Math.round(H * (mode === 'lame' ? 0.56 : 0.4)), iy = 26, il = W - 2 * mx;
      const gy = iy + ih + 44, gh = H - gy - 34, gx = compact ? 46 : 58, gl = W - gx - mx;
      const lam = P.lam * 1e-9, raie = I.rgbLambda(P.lam);
      ctx.fillStyle = C.ink; ctx.font = '600 13px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';

      if(mode === 'young' || mode === 'blanche'){
        const a = P.a * 1e-3, D = P.D, d = 0.5, b = P.b * 1e-3, l = P.l * 1e-3, X = 5e-3;
        const delta = x => a * b / d + a * x / D;
        const G = mode === 'young' ? sinc(Math.PI * a * l / (lam * d)) : 1;
        const Ex = x => (1 + G * Math.cos(TAU * delta(x) / lam)) / 2;
        ctx.fillText('Écran d\'observation (x de −5 à +5 mm)', mx, iy - 8);
        if(mode === 'young') image(T, mx, iy, il, ih, u => octets(raie, Ex(-X + 2 * X * u)));
        else image(T, mx, iy, il, ih, u => I.teinteBlanche(delta(-X + 2 * X * u) * 1e9).map(c => Math.round(255 * I.gamma(c))));
        const Gr = I.graphe(T, { x: gx, y: gy, l: gl, h: gh }, { xmin: -5, xmax: 5, ymin: 0, ymax: 1.05, nx: compact ? 5 : 10, ny: 2, fmtX: v => nb(v, 0), fmtY: v => nb(v, 1), titreY: 'ℰ / ℰₘₐₓ', titreX: 'x (mm)' });
        const tracer = (fn, c, lw, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); for(let i = 0; i <= 600; i++){ const xm = -5 + 10 * i / 600; i ? ctx.lineTo(Gr.X(xm), Gr.Y(fn(xm * 1e-3))) : ctx.moveTo(Gr.X(xm), Gr.Y(fn(xm * 1e-3))); } ctx.stroke(); ctx.setLineDash([]); };
        if(mode === 'young'){
          tracer(Ex, T.chap, 2);
          const inter = lam * D / a, x0 = -b * D / d;
          badge(Math.abs(G) < 0.05 ? 'Brouillage : contraste nul' : (G < 0 ? 'Contraste inversé (frange centrale sombre)' : 'Franges rectilignes, équidistantes'), Math.abs(G) < 0.05 ? 'critique' : (G < 0 ? 'aperiodique' : ''));
          info([['Interfrange i = λ₀D/a', nb(inter * 1e3, 3) + ' mm'], ['Frange d\'ordre 0 en x = −bD/d', nb(x0 * 1e3, 2) + ' mm'],
            ['Contraste Γ = |sinc(πaℓ/λ₀d)|', nb(Math.abs(G), 3)], ['Premier brouillage : ℓ = λ₀d/a', nb(lam * d / a * 1e3, 3) + ' mm'],
            ['Ordre au bord (x = 5 mm)', nb(delta(X) / lam, 1)]]);
        } else {
          [[450, C.accent2], [550, C.green], [650, C.accent]].forEach(([l0, c]) => tracer(x => (1 + Math.cos(TAU * delta(x) / (l0 * 1e-9))) / 2, c, 1.2, true));
          tracer(x => { const tb = I.teinteBlanche(delta(x) * 1e9); return (0.2126 * tb[0] + 0.7152 * tb[1] + 0.0722 * tb[2]); }, C.ink, 2);
          ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'top';
          [['450 nm', C.accent2], ['550 nm', C.green], ['650 nm', C.accent], ['lumière blanche (luminance)', C.ink]].forEach(([s, c], i) => { ctx.fillStyle = c; ctx.fillText(s, gx + gl - 6, gy + 4 + 15 * i); });
          badge('Frange centrale blanche, teintes de Newton');
          const lc = 580e-9 * 580e-9 / 400e-9;   // λₘ ≈ 580 nm, Δλ ≈ 400 nm
          info([['Différence de marche au bord', nb(delta(X) * 1e6, 2) + ' µm'], ['Frange achromatique (δ = 0) en x', nb(-b * D / d * 1e3, 2) + ' mm'],
            ['Interfrange à 450 nm ; à 650 nm', nb(450e-9 * D / a * 1e3, 2) + ' ; ' + nb(650e-9 * D / a * 1e3, 2) + ' mm'],
            ['Longueur de cohérence ≈ λₘ²/Δλ', '≈ ' + nb(lc * 1e6, 1) + ' µm (quelques franges)'], ['Au-delà de quelques franges', 'blanc d\'ordre supérieur']]);
        }
      }

      if(mode === 'doublet'){
        const lm = lam, dl = P.dl * 1e-9, ds = dl / (lm * lm), sm = 1 / lm;
        const e = P.e * 1e-3, d0 = 2 * e;
        const E = d => (1 + Math.cos(Math.PI * ds * d) * Math.cos(TAU * sm * d)) / 2;
        // écran : franges d'un coin d'air léger autour de δ₀ (±8 λₘ sur la largeur)
        const w = 8 * lm;
        ctx.fillText('Franges observées autour de δ₀ = 2e (fenêtre de ±8 λₘ)', mx, iy - 8);
        image(T, mx, iy, il, ih, u => octets(raie, E(d0 - w + 2 * w * u)));
        const Dmax = Math.max(4 / (2 * ds), d0 * 1.1);
        const Gr = I.graphe(T, { x: gx, y: gy, l: gl, h: gh }, { xmin: 0, xmax: Dmax * 1e3, ymin: 0, ymax: 1.05, nx: 4, ny: 2, fmtX: v => nb(v, 2), fmtY: v => nb(v, 1), titreY: 'contraste Γ', titreX: 'δ (mm)' });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2; ctx.beginPath();
        for(let i = 0; i <= 500; i++){ const d = Dmax * i / 500, g = Math.abs(Math.cos(Math.PI * ds * d)); i ? ctx.lineTo(Gr.X(d * 1e3), Gr.Y(g)) : ctx.moveTo(Gr.X(d * 1e3), Gr.Y(g)); }
        ctx.stroke();
        const g0 = Math.abs(Math.cos(Math.PI * ds * d0));
        ctx.fillStyle = T.chap; ctx.beginPath(); ctx.arc(Gr.X(d0 * 1e3), Gr.Y(g0), 5, 0, TAU); ctx.fill();
        badge(g0 < 0.1 ? 'Anticoïncidence : brouillage' : (g0 > 0.9 ? 'Coïncidence : bon contraste' : 'Contraste intermédiaire'), g0 < 0.1 ? 'critique' : '');
        info([['Écart en nombre d\'onde Δσ = Δλ/λₘ²', nb(ds, 0) + ' m⁻¹'], ['1ʳᵉ anticoïncidence δ = 1/(2Δσ)', nb(1 / (2 * ds) * 1e3, 3) + ' mm'],
          ['Contraste en δ₀ : |cos(πΔσδ₀)|', nb(g0, 3)], ['Translation du miroir entre deux brouillages', nb(1 / (2 * ds) * 1e3, 3) + ' mm'],
          ['Nombre de franges entre deux brouillages', nb(sm / ds, 0)]]);
      }

      if(mode === 'lame'){
        const e = P.e * 1e-3, fp = P.f, Rm = 0.06;
        const Er = r => { const th = Math.atan(r / fp), d = 2 * e * Math.cos(th); return d; };
        const p0 = 2 * e / lam;
        ctx.fillText('Plan focal de la lentille (anneaux, rayon jusqu\'à 6 cm)', mx, iy - 8);
        // carré centré : la diagonale va jusqu'à Rm·√2 ; rayon normé u ∈ [0, 1] de la diagonale
        const cote = Math.min(il, ih), x0 = mx + (il - cote) / 2;
        const Rd = Rm * Math.SQRT2;
        image(T, x0, iy, cote, cote, u => {
          const d = Er(u * Rd);
          return P.blanc ? I.teinteBlanche(d * 1e9).map(c => Math.round(255 * I.gamma(c))) : octets(raie, (1 + Math.cos(TAU * d / lam)) / 2);
        }, true);
        const Gr = I.graphe(T, { x: gx, y: gy, l: gl, h: gh }, { xmin: 0, xmax: 60, ymin: 0, ymax: 1.05, nx: compact ? 3 : 6, ny: 2, fmtX: v => nb(v, 0), fmtY: v => nb(v, 1), titreY: 'ℰ / ℰₘₐₓ', titreX: 'r (mm)' });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2; ctx.beginPath();
        for(let i = 0; i <= 800; i++){ const r = 0.06 * i / 800, y = (1 + Math.cos(TAU * Er(r) / lam)) / 2; i ? ctx.lineTo(Gr.X(r * 1e3), Gr.Y(P.blanc ? 0.5 : y)) : ctx.moveTo(Gr.X(r * 1e3), Gr.Y(P.blanc ? 0.5 : y)); }
        if(!P.blanc) ctx.stroke();
        const rk = []; for(let k = Math.floor(p0); k > 0 && rk.length < 3; k--){ const rr = fp * Math.tan(Math.acos(Math.min(1, k / p0))); if(rr <= Rm) rk.push(rr); }
        let n = 0; for(let k = Math.floor(p0); k > 0; k--){ if(fp * Math.tan(Math.acos(Math.min(1, k / p0))) <= Rm) n++; else break; }
        badge(p0 < 1 ? 'Contact optique : teinte plate' : 'Anneaux d\'égale inclinaison, à l\'infini');
        info([['Ordre au centre p₀ = 2e/λ₀', nb(p0, 2)], ['Rayon du 1ᵉʳ anneau brillant', rk[0] !== undefined ? nb(rk[0] * 1e3, 1) + ' mm' : '— (hors écran)'],
          ['Rayon du 2ᵉ anneau brillant', rk[1] !== undefined ? nb(rk[1] * 1e3, 1) + ' mm' : '—'], ['Anneaux brillants sur l\'écran', nb(n, 0)],
          ['Quand e diminue', 'les anneaux rentrent au centre']]);
      }

      if(mode === 'coin'){
        const al = P.al * 1e-6, X = 10e-3;
        const d = u => 2 * al * u * X;
        ctx.fillText('Franges sur les miroirs (x de 0, l\'arête, à 10 mm)', mx, iy - 8);
        image(T, mx, iy, il, ih, u => P.blanc ? I.teinteBlanche(d(u) * 1e9).map(c => Math.round(255 * I.gamma(c))) : octets(raie, (1 + Math.cos(TAU * d(u) / lam)) / 2));
        const Gr = I.graphe(T, { x: gx, y: gy, l: gl, h: gh }, { xmin: 0, xmax: 10, ymin: 0, ymax: 1.05, nx: compact ? 5 : 10, ny: 2, fmtX: v => nb(v, 0), fmtY: v => nb(v, 1), titreY: 'ℰ / ℰₘₐₓ', titreX: 'x (mm)' });
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2; ctx.beginPath();
        for(let i = 0; i <= 800; i++){ const u = i / 800, y = P.blanc ? (() => { const tb = I.teinteBlanche(d(u) * 1e9); return 0.2126 * tb[0] + 0.7152 * tb[1] + 0.0722 * tb[2]; })() : (1 + Math.cos(TAU * d(u) / lam)) / 2; i ? ctx.lineTo(Gr.X(10 * u), Gr.Y(y)) : ctx.moveTo(Gr.X(10 * u), Gr.Y(y)); }
        ctx.stroke();
        badge('Franges d\'égale épaisseur, parallèles à l\'arête');
        info([['Interfrange i = λ₀/(2α)', P.blanc ? '— (lumière blanche)' : nb(lam / (2 * al) * 1e3, 3) + ' mm'], ['Épaisseur en x = 10 mm', nb(al * X * 1e6, 2) + ' µm'],
          ['Franges sur 10 mm', P.blanc ? '—' : nb(2 * al * X / lam, 1)], ['Sur l\'arête (δ = 0)', 'frange brillante'], ['Localisation', 'au voisinage des miroirs']]);
      }
    }
    window.drawDif = dessiner;

    document.querySelectorAll('#dif-simu [data-dif-mode]').forEach(bt => bt.addEventListener('click', () => {
      mode = bt.dataset.difMode;
      document.querySelectorAll('#dif-simu [data-dif-mode]').forEach(x => x.classList.toggle('active', x === bt));
      ['lam', 'a', 'D', 'b', 'l', 'dl', 'e', 'f', 'al', 'blanc', 'anim'].forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      // doublet : on part d'un bon contraste (δ₀ = 0,04 mm), avant la première anticoïncidence
      if(mode === 'doublet' && +$('e').value > 0.6){ $('e').value = 0.02; $('e').dispatchEvent(new Event('input', { bubbles: true })); }
      if(mode === 'lame' && +$('e').value < 0.2){ $('e').value = 2; $('e').dispatchEvent(new Event('input', { bubbles: true })); }
      dessiner();
    }));
    document.querySelectorAll('#dif-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { dessiner(); if(P.anim) I.relancer(); }));
    // animation : translation du miroir (e diminue en lame d'air : les anneaux rentrent ; e augmente pour le doublet)
    I.animer({
      joue: () => P.anim && (mode === 'lame' || mode === 'doublet') && I.affiche(canvas),
      avance: dt => {
        const inp = $('e'), v0 = +inp.value;
        let v = mode === 'lame' ? v0 - 0.02 * dt : v0 + 0.06 * dt;
        if(v <= +inp.min){ v = +inp.min; }
        if(v >= 1.2 && mode === 'doublet') v = 0;
        inp.value = v.toFixed(4);
        inp.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });
    lire();
    ['dl', 'e', 'f', 'al', 'blanc', 'anim'].forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = 'none'; });
  })();
})();
