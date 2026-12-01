/* ===== Optique ondulatoire, 1ʳᵉ année (optiqued, préfixe od) =====
   Schémas interactifs du cours (§3 : formule de Fresnel, intensité en fonction de la différence de marche
   pour deux intensités réglables ; §7 : lame de verre sur un des trajets, translation de la figure).
   Simulateur « Interférences à deux ondes » (drawYoung) : fentes d'Young, lumière blanche et
   spectre cannelé, lame ou cuve de gaz sur un trajet, mesure de λ par l'interfrange. Remplace l'ancien simulateur
   d'index.html (fentes d'Young seules).
   Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');

  /* §3 — ℰ = ℰ₁ + ℰ₂ + 2√(ℰ₁ℰ₂) cos(2π δ/λ₀) ; contraste 2√(ℰ₁ℰ₂)/(ℰ₁ + ℰ₂) */
  I.figure('od-fresnel', {
    titre: 'Formule de Fresnel : éclairement en fonction de la différence de marche',
    vue: [560, 280], vueEtroite: [360, 300],
    reglages: [{ id: 'r', lib: 'Rapport des éclairements ℰ₂/ℰ₁', min: 0, max: 1, pas: 0.01, val: 0.25, fmt: v => nb(v, 2) }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, e1 = 1, e2 = P.r, pm = 3, x0 = N ? 36 : 46, x1 = f.W - 14, y0 = f.H - 70, y1 = 70;
      const emax = (Math.sqrt(e1) + 1) ** 2, X = p => x0 + (x1 - x0) * (p + pm) / (2 * pm), Y = e => y0 - (y0 - y1) * e / emax;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: X(0), y1: y0, x2: X(0), y2: y1 - 6, class: 'sk-axis' });
      for(let p = -pm; p <= pm; p++) texte(f.svg, X(p), y0 + 16, moins(String(p)), { class: 'lab-muted', 'text-anchor': 'middle' });
      texte(f.svg, x1, y0 - 6, 'δ/λ₀', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, X(0) + 6, y1 - 8, 'éclairement', { class: 'lab-muted' });
      el('line', { x1: x0, y1: Y(e1 + e2), x2: x1, y2: Y(e1 + e2), class: 'sk-dash' });
      const c = []; for(let i = 0; i <= 600; i++){ const p = -pm + 2 * pm * i / 600; c.push([X(p), Y(e1 + e2 + 2 * Math.sqrt(e1 * e2) * Math.cos(TAU * p))]); }
      el('polyline', { points: I.pts(c), class: 'sk-chap', 'stroke-width': 2.6, fill: 'none' });
      // bande de franges sous le graphe (gris : éclairement relatif)
      const n = 120, bh = 22, by = y0 + 26; for(let i = 0; i < n; i++){ const p = -pm + 2 * pm * (i + 0.5) / n, e = (e1 + e2 + 2 * Math.sqrt(e1 * e2) * Math.cos(TAU * p)) / emax; el('rect', { x: X(-pm) + (x1 - x0) * i / n, y: by, width: (x1 - x0) / n + 0.6, height: bh, class: 'fl-ink', opacity: (1 - e).toFixed(3) }); }
      const Cn = (e1 + e2) > 0 ? 2 * Math.sqrt(e1 * e2) / (e1 + e2) : 0;
      texte(f.svg, 12, 22, 'contraste 2√(ℰ₁ℰ₂)/(ℰ₁ + ℰ₂) = ' + nb(Cn, 2), { class: 'lab-b' });
      texte(f.svg, 12, 40, e2 === 0 ? 'une seule onde : éclairement uniforme, pas de franges' : (Math.abs(e2 - 1) < 0.005 ? 'intensités égales : minima noirs, contraste maximal' : 'minima à (√ℰ₁ − √ℰ₂)² = ' + nb((1 - Math.sqrt(e2)) ** 2, 2) + ' ℰ₁'), { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — lame d'épaisseur e et d'indice n devant S₁ : δ augmente de (n − 1)e, figure translatée de (n − 1)eD/a */
  I.figure('od-lame', {
    titre: 'Une lame sur un des trajets translate la figure d\'interférences sans changer l\'interfrange',
    vue: [560, 260], vueEtroite: [360, 280],
    reglages: [{ id: 'e', lib: 'Épaisseur de la lame (n = 1,5)', min: 0, max: 5, pas: 0.05, val: 1.6, fmt: v => nb(v, 2) + ' µm' }],
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, lam = 0.589, n = 1.5, dp = (n - 1) * P.e / lam;     // décalage en nombre d'interfranges
      const x0 = 20, x1 = f.W - 14, y0 = f.H - 60, y1 = 74, pm = 4, X = p => x0 + (x1 - x0) * (p + pm) / (2 * pm), Y = e => y0 - (y0 - y1) * e / 4.2;
      el('line', { x1: x0, y1: y0, x2: x1, y2: y0, class: 'sk-axis' }); el('line', { x1: X(0), y1: y0, x2: X(0), y2: y1 - 6, class: 'sk-axis' });
      texte(f.svg, x1, y0 + 16, 'x (en interfranges)', { class: 'lab-muted', 'text-anchor': 'end' });
      // convention du cours : la figure se décale du côté de la lame (S₁ en haut : vers x > 0 ici)
      const c = (d, cls, w, tiret) => { const q = []; for(let i = 0; i <= 600; i++){ const p = -pm + 2 * pm * i / 600; q.push([X(p), Y(2 + 2 * Math.cos(TAU * (p - d)))]); } el('polyline', { points: I.pts(q), class: cls, 'stroke-width': w, fill: 'none', 'stroke-dasharray': tiret ? '5 4' : null }); };
      c(0, 'sk-muted', 1.4, true); c(dp, 'sk-chap', 2.6);
      if(dp > 0.02 && dp < pm){ el('line', { x1: X(0), y1: Y(4.1), x2: X(dp), y2: Y(4.1), class: 'sk-accent', 'stroke-width': 2, 'marker-end': 'url(#sk-arrow-accent)' }); }
      if(dp < pm) el('circle', { cx: X(dp), cy: Y(4), r: 4.5, class: 'fl-accent' });
      texte(f.svg, 12, 22, 'frange centrale décalée de (n − 1)e/λ₀ = ' + nb(dp, 2) + ' interfrange' + (dp >= 2 ? 's' : ''), { class: 'lab-b' });
      texte(f.svg, 12, 40, 'λ₀ = 589 nm ; tirets : sans lame' + (N ? '' : ' ; en lumière blanche, seule la frange centrale (achromatique) repère le décalage'), { class: 'lab-muted' });
      return {};
    }
  });
  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('od-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif', clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    let mode = 'young';
    const P = {};
    const CTRL = { young: ['a', 'lam', 'D', 'n', 'color'], blanche: ['a', 'D', 'xm'], lame: ['a', 'lam', 'D', 'gaz', 'e', 'nl', 'p', 'L'], mesure: ['a', 'lam', 'D'] };
    const TOUS = ['a', 'lam', 'D', 'n', 'color', 'xm', 'gaz', 'e', 'nl', 'p', 'L'];
    const XM = 0.010;    // demi-largeur d'écran montrée : 10 mm
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('a-val').textContent = nb(P.a, 0) + ' µm'; $('lam-val').textContent = nb(P.lam, 0) + ' nm'; $('D-val').textContent = nb(P.D, 2) + ' m'; $('n-val').textContent = nb(P.n, 2);
      $('color-val').textContent = P.color ? 'oui' : 'non'; $('xm-val').textContent = nb(P.xm, 2) + ' mm'; $('gaz-val').textContent = P.gaz ? 'cuve de gaz' : 'lame de verre';
      $('e-val').textContent = nb(P.e, 1) + ' µm'; $('nl-val').textContent = nb(P.nl, 3); $('p-val').textContent = nb(P.p, 2) + ' bar'; $('L-val').textContent = nb(P.L, 1) + ' cm';
    }
    function visibles(){ TOUS.forEach(c => { const el = $(c + '-ctrl'); if(!el) return; let v = CTRL[mode].includes(c); if(mode === 'lame' && (c === 'e' || c === 'nl')) v = !P.gaz; if(mode === 'lame' && (c === 'p' || c === 'L')) v = P.gaz; el.style.display = v ? '' : 'none'; }); }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    // bande de franges : couleur(u) → [r, g, b] (0…255), u ∈ [0, 1] de gauche à droite ; 4 sous-échantillons par pixel
    function image(T, x, y, l, h, couleur){
      const dpr = T.dpr, L = Math.max(1, Math.round(l * dpr)), Hh = Math.max(1, Math.round(h * dpr));
      const img = T.ctx.createImageData(L, Hh), d = img.data, col = [];
      for(let i = 0; i < L; i++){ let s0 = 0, s1 = 0, s2 = 0; for(let q = 0; q < 4; q++){ const c = couleur((i + (q + 0.5) / 4) / L); s0 += c[0]; s1 += c[1]; s2 += c[2]; } col.push([s0 / 4, s1 / 4, s2 / 4]); }
      for(let j = 0; j < Hh; j++) for(let i = 0; i < L; i++){ const c = col[i], k = 4 * (j * L + i); d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; }
      T.ctx.putImageData(img, Math.round(x * dpr), Math.round(y * dpr));
      T.ctx.strokeStyle = T.C.muted; T.ctx.lineWidth = 1; T.ctx.strokeRect(x + 0.5, y + 0.5, l - 1, h - 1);
    }
    const octets = (c, e) => c.map(u => Math.round(255 * I.gamma(clamp(u * e, 0, 1))));
    const gris = e => { const v = Math.round(255 * I.gamma(clamp(e, 0, 1))); return [v, v, v]; };
    const lum = tb => 0.2126 * tb[0] + 0.7152 * tb[1] + 0.0722 * tb[2];
    // montage (non à l'échelle) : source, plaque des deux trous, écran, point M, lame éventuelle
    function montage(T, x0, y0, l, h, o){
      const { ctx, C } = T, ym = y0 + h / 2, xs = x0 + 10, xp = x0 + l * 0.3, xe = x0 + l - 10, ea = Math.min(h * 0.32, 14 + o.a / 25);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(xp, y0); ctx.lineTo(xp, ym - ea - 3); ctx.moveTo(xp, ym - ea + 3); ctx.lineTo(xp, ym + ea - 3); ctx.moveTo(xp, ym + ea + 3); ctx.lineTo(xp, y0 + h); ctx.stroke();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xe, y0); ctx.lineTo(xe, y0 + h); ctx.stroke();
      ctx.fillStyle = o.couleur || C.amber; ctx.beginPath(); ctx.arc(xs, ym, 5, 0, 2 * Math.PI); ctx.fill();
      const yM = ym - (h / 2 - 6) * clamp(o.xM / XM, -1, 1);
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xs, ym); ctx.lineTo(xp, ym - ea); ctx.moveTo(xs, ym); ctx.lineTo(xp, ym + ea); ctx.stroke();
      ctx.strokeStyle = C.accent; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(xp, ym - ea); ctx.lineTo(xe, yM); ctx.stroke();
      ctx.strokeStyle = C.accent2; ctx.beginPath(); ctx.moveTo(xp, ym + ea); ctx.lineTo(xe, yM); ctx.stroke();
      ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(xe, yM, 3.5, 0, 2 * Math.PI); ctx.fill();
      txt(ctx, 'S₁', xp - 8, ym - ea, C.accent, 'right', 13, true); txt(ctx, 'S₂', xp - 8, ym + ea, C.accent2, 'right', 13, true); txt(ctx, 'M', xe + 6, yM, C.ink, 'left', 13, true);
      txt(ctx, 'D = ' + nb(o.D, 2) + ' m', (xp + xe) / 2, y0 + h + 10, C.muted, 'center', 12);
      if(o.lame){ const lx = xp + 10, lw = o.gaz ? (xe - xp) * 0.22 : 8; ctx.fillStyle = C.accent; ctx.globalAlpha = 0.25; ctx.fillRect(lx, ym - ea - 10, lw, 20); ctx.globalAlpha = 1; ctx.strokeStyle = C.accent; ctx.lineWidth = 1; ctx.strokeRect(lx + 0.5, ym - ea - 10.5, lw, 20); txt(ctx, o.gaz ? 'cuve de gaz' : 'lame', lx + lw + 6, ym - ea - 14, C.accent, 'left', 12); }
      if(o.milieu) txt(ctx, 'milieu d\'indice n = ' + nb(o.milieu, 2), (xp + xe) / 2, y0 + 4, C.muted, 'center', 12);
    }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire(); visibles();
      const { ctx, W, H, C } = T, compact = W < 560, mx = compact ? 46 : 60, ml = W - mx - 18, a = P.a * 1e-6, D = P.D, lam = P.lam * 1e-9;
      const xmm = v => moins(nb(1000 * v, 0)) + ' mm';

      if(mode === 'young'){
        const n = P.n, i = lam * D / (n * a), raie = I.rgbLambda(P.lam), coul = I.css(raie, 1);
        montage(T, mx, 24, ml, 96, { a: P.a, D, xM: 2.5 * i, couleur: coul, milieu: n > 1.001 ? n : 0 });
        const by = 150, bh = 64;
        image(T, mx, by, ml, bh, u => { const x = (2 * u - 1) * XM, e = (1 + Math.cos(2 * Math.PI * n * a * x / (lam * D))) / 2; return P.color ? octets(raie, e) : gris(e); });
        const G = I.graphe(T, { x: mx, y: by + bh + 40, l: ml, h: H - by - bh - 80 }, { xmin: -1000 * XM, xmax: 1000 * XM, ymin: 0, ymax: 4.6, nx: 4, ny: 2, fmtX: v => moins(nb(v, 0)) + ' mm', fmtY: v => nb(v, 0), titreY: 'éclairement (unités de I₀)', titreX: 'x' });
        ctx.strokeStyle = P.color ? coul : T.chap; ctx.lineWidth = 2.2; ctx.beginPath();
        for(let k = 0; k <= 1200; k++){ const x = (2 * k / 1200 - 1) * XM, y = 2 * (1 + Math.cos(2 * Math.PI * n * a * x / (lam * D))); k ? ctx.lineTo(G.X(1000 * x), G.Y(y)) : ctx.moveTo(G.X(1000 * x), G.Y(y)); }
        ctx.stroke();
        // une interfrange repérée entre deux maxima
        if(i < XM){ const y = G.Y(4.25); I.fleche(ctx, G.X(0), y, G.X(1000 * i), y, C.ink, 1.4, 7); I.fleche(ctx, G.X(1000 * i), y, G.X(0), y, C.ink, 1.4, 7); txt(ctx, 'i', G.X(500 * i), y - 10, C.ink, 'center', 13, true); }
        const fines = i < 0.25e-3;
        badge(fines ? 'Franges trop serrées pour être distinguées à l\'œil (i < 0,25 mm) : écarte l\'écran ou rapproche les trous' : 'Franges rectilignes, équidistantes ; i = λ₀D/(na)', fines ? 'critique' : '');
        info([['Interfrange i = λ₀D/(na)', nb(1000 * i, 3) + ' mm'], ['Longueur d\'onde dans le milieu λ₀/n', nb(P.lam / n, 0) + ' nm'], ['Franges brillantes sur 20 mm', String(2 * Math.floor(XM / i) + 1)], ['Ordre d\'interférence en x = 5 mm', nb(n * a * 0.005 / (lam * D), 2)], ['Différence de marche en x = 5 mm', nb(1e9 * n * a * 0.005 / D, 0) + ' nm']]);
        dessiner.etat = { mode, i };
      }

      if(mode === 'blanche'){
        const xM = P.xm * 1e-3, dM = a * xM / D, LAMS = [450, 550, 650];
        montage(T, mx, 24, ml, 80, { a: P.a, D, xM: xM, couleur: C.ink });
        const by = 128, bh = 50;
        image(T, mx, by, ml, bh, u => { const x = (2 * u - 1) * XM; return I.teinteBlanche(1e9 * a * x / D).map(c => Math.round(255 * I.gamma(c))); });
        const gH = compact ? 120 : 140, g = { x: mx, y: by + bh + 34, l: ml, h: gH };
        const G = I.graphe(T, g, { xmin: -1000 * XM, xmax: 1000 * XM, ymin: 0, ymax: 1.05, nx: 4, ny: 2, fmtX: v => moins(nb(v, 0)) + ' mm', fmtY: v => nb(v, 1), titreY: 'éclairement relatif', titreX: 'x' });
        LAMS.forEach(l => { ctx.strokeStyle = I.css(I.rgbLambda(l), 1); ctx.lineWidth = 1.8; ctx.beginPath(); for(let k = 0; k <= 900; k++){ const x = (2 * k / 900 - 1) * XM, y = (1 + Math.cos(2 * Math.PI * a * x / (l * 1e-9 * D))) / 2; k ? ctx.lineTo(G.X(1000 * x), G.Y(y)) : ctx.moveTo(G.X(1000 * x), G.Y(y)); } ctx.stroke(); });
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(G.X(P.xm), g.y); ctx.lineTo(G.X(P.xm), g.y + g.h); ctx.stroke(); ctx.setLineDash([]);
        [[by - 4, by + bh + 4]].forEach(([y1, y2]) => { ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(G.X(P.xm), y1); ctx.lineTo(G.X(P.xm), y2); ctx.stroke(); });
        // spectre de la lumière reçue en M : cannelures là où δ = (k + 1/2) λ
        const sy = g.y + g.h + 40, sh = Math.max(36, H - sy - 30), lmin = 400, lmax = 750;
        image(T, mx, sy, ml, sh, u => { const l = lmin + (lmax - lmin) * u; return octets(I.rgbLambda(l), (1 + Math.cos(2 * Math.PI * dM / (l * 1e-9))) / 2); });
        [400, 500, 600, 700].forEach(l => txt(ctx, l + ' nm', mx + ml * (l - lmin) / (lmax - lmin), sy + sh + 12, C.muted, 'center', 12));
        txt(ctx, 'spectre de la lumière reçue en M (x = ' + nb(P.xm, 2) + ' mm)', mx, sy - 12, C.ink, 'left', 13, true);
        const kmin = Math.ceil(dM / 750e-9 - 0.5), kmax = Math.floor(dM / 400e-9 - 0.5), ncan = Math.max(0, kmax - kmin + 1);
        badge(dM < 200e-9 ? 'Près de la frange centrale blanche : toutes les couleurs sont en phase' : ncan < 4 ? 'Franges irisées : certaines couleurs sont éteintes, d\'autres renforcées' : 'Blanc d\'ordre supérieur : le spectre est cannelé, l\'œil voit un blanc pâle', ncan >= 4 ? 'critique' : '');
        info([['Différence de marche en M δ = ax/D', nb(1e9 * dM, 0) + ' nm'], ['Cannelures (radiations éteintes, 400 à 750 nm)', String(ncan)], ['Interfranges à 450 ; 550 ; 650 nm', LAMS.map(l => nb(1e3 * l * 1e-9 * D / a, 2)).join(' ; ') + ' mm'], ['Teinte perçue en M', dM < 200e-9 ? 'blanc' : ncan < 4 ? 'colorée' : 'blanc d\'ordre supérieur'], ['Écart entre les trous a', nb(P.a, 0) + ' µm']]);
        dessiner.etat = { mode, ncan, dM };
      }

      if(mode === 'lame'){
        // lame devant S₁ : δ′ = ax/D − (n − 1)e ; cuve de gaz de longueur L : n − 1 = 2,9 × 10⁻⁴ P/P° (air)
        const ext = P.gaz ? 2.9e-4 * P.p * P.L * 1e-2 : (P.nl - 1) * P.e * 1e-6, i = lam * D / a, x0 = ext * D / a, Nf = ext / lam, raie = I.rgbLambda(P.lam), coul = I.css(raie, 1);
        montage(T, mx, 24, ml, 96, { a: P.a, D, xM: x0, couleur: coul, lame: true, gaz: P.gaz });
        const by = 150, bh = 56;
        const fr = (x, d) => (1 + Math.cos(2 * Math.PI * (a * x / D - d) / lam)) / 2;
        image(T, mx, by, ml, bh / 2, u => octets(raie, fr((2 * u - 1) * XM, 0)));
        image(T, mx, by + bh / 2 + 2, ml, bh / 2, u => octets(raie, fr((2 * u - 1) * XM, ext)));
        if(!compact){ txt(ctx, 'sans', mx - 6, by + bh / 4, C.muted, 'right', 12); txt(ctx, 'avec', mx - 6, by + 3 * bh / 4, C.muted, 'right', 12); }
        const G = I.graphe(T, { x: mx, y: by + bh + 40, l: ml, h: H - by - bh - 80 }, { xmin: -1000 * XM, xmax: 1000 * XM, ymin: 0, ymax: 1.1, nx: 4, ny: 2, fmtX: v => moins(nb(v, 0)) + ' mm', fmtY: v => nb(v, 1), titreY: 'éclairement relatif', titreX: 'x' });
        const courbe = (d, c, tiret) => { ctx.strokeStyle = c; ctx.lineWidth = tiret ? 1.4 : 2.2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); for(let k = 0; k <= 1200; k++){ const x = (2 * k / 1200 - 1) * XM, y = fr(x, d); k ? ctx.lineTo(G.X(1000 * x), G.Y(y)) : ctx.moveTo(G.X(1000 * x), G.Y(y)); } ctx.stroke(); ctx.setLineDash([]); };
        courbe(0, C.muted, true); courbe(ext, T.chap, false);
        if(Math.abs(x0) <= XM){ ctx.fillStyle = C.accent; ctx.beginPath(); ctx.moveTo(G.X(1000 * x0), by - 2); ctx.lineTo(G.X(1000 * x0) - 6, by - 12); ctx.lineTo(G.X(1000 * x0) + 6, by - 12); ctx.fill(); txt(ctx, 'ordre 0', G.X(1000 * x0), by + bh + 18, C.accent, 'center', 12, true); }
        else txt(ctx, 'ordre 0 hors du champ (x₀ = ' + nb(1000 * x0, 1) + ' mm)', mx + ml / 2, by + bh + 18, C.accent, 'center', 12, true);
        badge(P.gaz ? 'En remplissant la cuve, les franges défilent : on en compte N = (n − 1)L/λ₀' : 'La figure se translate du côté de la lame, sans changer d\'interfrange');
        info([[P.gaz ? 'Chemin optique ajouté (n − 1)L' : 'Chemin optique ajouté (n − 1)e', nb(1e9 * ext, 0) + ' nm'], ['Décalage de la frange centrale x₀', nb(1000 * x0, 2) + ' mm'], ['Nombre de franges défilées N', nb(Nf, 2)], ['Interfrange (inchangé)', nb(1000 * i, 3) + ' mm'], P.gaz ? ['Indice du gaz n − 1 (air, 2,9 × 10⁻⁴ par bar)', I.sci(2.9e-4 * P.p, 2)] : ['Épaisseur mesurable à λ₀/10 près', nb(P.lam / 10 / (P.nl - 1), 0) + ' nm']]);
        dessiner.etat = { mode, x0, Nf };
      }

      if(mode === 'mesure'){
        const i = lam * D / a, raie = I.rgbLambda(P.lam);
        const lb = compact ? ml : ml * 0.52, by = 50, bh = 70;
        image(T, mx, by, lb, bh, u => octets(raie, (1 + Math.cos(2 * Math.PI * (2 * u - 1) * XM / i)) / 2));
        // règle en mm et mesure sur 10 interfranges (entre deux franges sombres)
        const X = x => mx + lb * (x / XM + 1) / 2;
        ctx.strokeStyle = C.ink; ctx.lineWidth = 1;
        for(let k = -10; k <= 10; k++){ const x = X(k * 1e-3); ctx.beginPath(); ctx.moveTo(x, by + bh); ctx.lineTo(x, by + bh + (k % 5 ? 5 : 10)); ctx.stroke(); if(k % 5 === 0) txt(ctx, moins(String(k)), x, by + bh + 20, C.muted, 'center', 12); }
        const nI = Math.min(10, Math.floor(2 * XM / i) - 1);
        if(nI >= 2){ const xa = (-Math.floor(nI / 2) - 0.5) * i, xb = xa + nI * i; ctx.strokeStyle = C.accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(xa), by - 6); ctx.lineTo(X(xa), by + bh); ctx.moveTo(X(xb), by - 6); ctx.lineTo(X(xb), by + bh); ctx.stroke(); I.fleche(ctx, X(xa), by - 12, X(xb), by - 12, C.accent, 1.6, 7); I.fleche(ctx, X(xb), by - 12, X(xa), by - 12, C.accent, 1.6, 7); txt(ctx, nI + ' i = ' + nb(1000 * nI * i, 2) + ' mm', (X(xa) + X(xb)) / 2, by - 24, C.accent, 'center', 13, true); }
        txt(ctx, 'mm', mx + lb, by + bh + 34, C.muted, 'right', 12);
        // i en fonction de D : « mesures » à 2 % près, droite de pente λ₀/a
        const g = compact ? { x: mx, y: by + bh + 90, l: ml, h: H - by - bh - 130 } : { x: mx + lb + 70, y: 50, l: ml - lb - 70, h: H - 100 };
        const DS = [0.5, 1, 1.5, 2, 2.5, 3], bruit = k => 1 + 0.02 * Math.sin(12.9898 * (k + 1) + 78.233 * P.a + 0.37 * P.lam);
        const pts = DS.map((d, k) => [d, 1000 * lam * d / a * bruit(k)]), imax = 1000 * lam * 3 / a * 1.1;
        const G = I.graphe(T, g, { xmin: 0, xmax: 3.2, ymin: 0, ymax: imax, nx: 4, ny: 4, fmtX: v => nb(v, 1), fmtY: v => nb(v, imax < 2 ? 2 : 1), titreY: 'interfrange i (mm)', titreX: 'D (m)' });
        const sxy = pts.reduce((s, p) => s + p[0] * p[1], 0), sxx = pts.reduce((s, p) => s + p[0] * p[0], 0), pente = sxy / sxx;   // droite passant par l'origine
        ctx.strokeStyle = T.chap; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(G.X(0), G.Y(0)); ctx.lineTo(G.X(3.2), G.Y(3.2 * pente)); ctx.stroke();
        pts.forEach(p => { ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(G.X(p[0]), G.Y(p[1]), 4, 0, 2 * Math.PI); ctx.fill(); });
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G.X(D), G.Y(1000 * i), 6, 0, 2 * Math.PI); ctx.fill();
        const lamM = pente * 1e-3 * a;
        badge(nI < 2 ? 'Franges trop larges pour en compter plusieurs : rapproche l\'écran ou écarte les trous' : 'Mesurer plusieurs interfranges d\'un coup divise l\'incertitude sur i', nI < 2 ? 'critique' : '');
        info([['Interfrange à la distance D choisie', nb(1000 * i, 3) + ' mm'], ['Pente de la droite i = f(D) (6 mesures)', nb(pente, 3) + ' mm/m'], ['Longueur d\'onde déduite λ₀ = pente × a', nb(1e9 * lamM, 0) + ' nm'], ['Écart à la valeur réglée', nb(100 * (lamM / lam - 1), 1) + ' %'], ['Interfranges mesurées d\'un coup', nI >= 2 ? String(nI) : '—']]);
        dessiner.etat = { mode, i, lamM };
      }
    }
    window.drawYoung = dessiner;

    document.querySelectorAll('#od-simu [data-od-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.odMode;
      document.querySelectorAll('#od-simu [data-od-mode]').forEach(x => x.classList.toggle('active', x === b));
      dessiner();
    }));
    document.querySelectorAll('#od-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', dessiner));
    lire(); visibles();
  })();
})();
