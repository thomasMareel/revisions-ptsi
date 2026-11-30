/* ===== Ondes lumineuses et interférences, 2ᵉ année (interf, préfixe itf) =====
   Schémas interactifs du cours (§7-§8 construction de Fresnel de deux vibrations ; §9 N ondes déphasées)
   et simulateur « Interférences et cohérence » : deux ondes (formule de Fresnel, contraste), cohérence
   temporelle (largeur spectrale, interférogramme), cohérence spatiale (source large devant des trous
   d'Young), N ondes (pics principaux). Couleur des franges calculée à partir de λ₀ (I.rgbLambda) : donnée
   physique, sur un écran d'observation noir. Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI, RAD = Math.PI / 180, C0 = 299792458;
  const moins = t => String(t).replace(/-/g, '−');
  const sinc = x => Math.abs(x) < 1e-9 ? 1 : Math.sin(x) / x;
  function lg(m){
    const a = Math.abs(m);
    if(a >= 1) return nb(m, a >= 10 ? 1 : 2) + ' m';
    if(a >= 1e-2) return nb(m * 100, a >= 0.1 ? 1 : 2) + ' cm';
    if(a >= 1e-3) return nb(m * 1e3, 2) + ' mm';
    if(a >= 1e-6) return nb(m * 1e6, a >= 1e-4 ? 0 : a >= 1e-5 ? 1 : 2) + ' µm';
    return nb(m * 1e9, 0) + ' nm';
  }
  // flèche SVG (trait + pointe) dans un schéma
  function vec(f, x1, y1, x2, y2, cls, w){
    f.el('line', { x1, y1, x2, y2, class: 'sk-' + cls, 'stroke-width': w || 2.4 });
    const a = Math.atan2(y2 - y1, x2 - x1), L = 10;
    if(Math.hypot(x2 - x1, y2 - y1) > 4) f.el('polygon', { points: I.pts([[x2, y2], [x2 - L * Math.cos(a - 0.4), y2 - L * Math.sin(a - 0.4)], [x2 - L * Math.cos(a + 0.4), y2 - L * Math.sin(a + 0.4)]]), class: 'fl-' + cls });
  }

  /* ================= Schémas du cours ================= */

  /* §7-§8 — deux vibrations : construction de Fresnel, éclairement et contraste */
  I.figure('itf-fresnel', {
    titre: 'Deux vibrations de même fréquence : construction de Fresnel, éclairement et contraste',
    vue: [560, 290], vueEtroite: [360, 330],
    reglages: [
      { id: 'r', lib: 'Rapport des éclairements 𝓔₂/𝓔₁', min: 0, max: 1, pas: 0.01, val: 1, fmt: v => nb(v, 2) },
      { id: 'p', lib: 'Déphasage Δφ', min: 0, max: 360, pas: 1, val: 60, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P, texte } = f, N = f.etroit, a1 = 1, a2 = Math.sqrt(P.r), dp = P.p * RAD;
      const ox = N ? 110 : 150, oy = N ? 160 : 160, k = N ? 70 : 82;
      // vibration 1 horizontale, vibration 2 tournée de −Δφ (retard), résultante
      const x1 = ox + k * a1, y1 = oy, x2 = x1 + k * a2 * Math.cos(-dp), y2 = oy - k * a2 * Math.sin(-dp);
      vec(f, ox, oy, x1, y1, 'accent'); texte(f.svg, (ox + x1) / 2, oy + 18, 'a₁', { class: 'lab-accent lab-it', 'text-anchor': 'middle' });
      if(a2 > 0.01){ vec(f, x1, y1, x2, y2, 'green'); texte(f.svg, (x1 + x2) / 2 + 8, (y1 + y2) / 2 - 6, 'a₂', { class: 'lab-green lab-it' }); }
      vec(f, ox, oy, x2, y2, 'chap', 3); texte(f.svg, (ox + x2) / 2 - 10, (oy + y2) / 2 - 8, 'a', { class: 'lab-chap lab-it lab-b', 'text-anchor': 'end' });
      const E = 1 + P.r + 2 * Math.sqrt(P.r) * Math.cos(dp), G = 2 * Math.sqrt(P.r) / (1 + P.r);
      // jauge de l'éclairement entre 𝓔min et 𝓔max
      const gx = N ? 24 : 340, gy = N ? 290 : 70, gl = N ? 312 : 190, Em = 1 + P.r - 2 * Math.sqrt(P.r), EM = 1 + P.r + 2 * Math.sqrt(P.r);
      const X = e => gx + gl * e / 4;
      f.el('line', { x1: X(0), y1: gy, x2: X(4), y2: gy, class: 'sk-axis' });
      f.el('rect', { x: X(Em), y: gy - 7, width: Math.max(1, X(EM) - X(Em)), height: 14, class: 'fl-chap', opacity: 0.18 });
      f.el('circle', { cx: X(E), cy: gy, r: 6, class: 'fl-chap' });
      [0, 1, 2, 3, 4].forEach(v => texte(f.svg, X(v), gy + 22, nb(v, 0), { class: 'lab-muted', 'text-anchor': 'middle' }));
      texte(f.svg, gx, gy - 14, '𝓔 / 𝓔₁ entre 𝓔min et 𝓔max', { class: 'lab-muted' });
      texte(f.svg, 12, 22, '𝓔 = 𝓔₁ + 𝓔₂ + 2√(𝓔₁𝓔₂) cos Δφ = ' + nb(E, 2) + ' 𝓔₁', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'contraste Γ = ' + nb(G, 2) + (G > 0.99 ? ' (ondes de même éclairement)' : ''), { class: 'lab-muted' });
      return {};
    }
  });

  /* §9 — N ondes de même amplitude, déphasées de ψ de l'une à la suivante */
  I.figure('itf-nondes', {
    titre: 'Superposition de N ondes déphasées régulièrement : polygone des vibrations et éclairement',
    vue: [560, 300], vueEtroite: [360, 420],
    reglages: [
      { id: 'n', lib: 'Nombre d\'ondes N', min: 2, max: 12, pas: 1, val: 6, fmt: v => nb(v, 0) },
      { id: 'p', lib: 'Déphasage ψ entre deux ondes voisines', min: 0, max: 360, pas: 1, val: 30, fmt: v => nb(v, 0) + '°' }
    ],
    dessiner(f){
      const { P, texte } = f, N = f.etroit, n = P.n, psi = P.p * RAD;
      // polygone des vibrations (amplitude a chacune)
      const k = N ? 22 : 24, ox = N ? 60 : 30, oy = N ? 150 : 160;
      let x = ox, y = oy, ang = 0;
      for(let j = 0; j < n; j++){ const x2 = x + k * Math.cos(ang), y2 = y - k * Math.sin(ang); vec(f, x, y, x2, y2, j % 2 ? 'green' : 'accent', 2); x = x2; y = y2; ang -= psi; }
      vec(f, ox, oy, x, y, 'chap', 3);
      // courbe 𝓔(ψ)/(N²𝓔₀) sur [0, 2π]
      const gx = N ? 30 : 270, gy = N ? 250 : 70, gl = N ? 300 : 270, gh = N ? 120 : 170;
      f.el('rect', { x: gx, y: gy, width: gl, height: gh, class: 'sk-axis', fill: 'none' });
      const E = q => { const s = Math.sin(q / 2); return Math.abs(s) < 1e-9 ? 1 : (Math.sin(n * q / 2) / s) ** 2 / (n * n); };
      const pts = []; for(let i = 0; i <= 400; i++){ const q = TAU * i / 400; pts.push([gx + gl * i / 400, gy + gh - gh * E(q)]); }
      f.el('polyline', { points: I.pts(pts), class: 'sk-chap', 'stroke-width': 2 });
      f.el('circle', { cx: gx + gl * psi / TAU, cy: gy + gh - gh * E(psi), r: 5, class: 'fl-accent' });
      texte(f.svg, gx, gy - 8, '𝓔 / (N² 𝓔₀) en fonction de ψ', { class: 'lab-muted' });
      [['0', 0], ['π', 0.5], ['2π', 1]].forEach(([t, u]) => texte(f.svg, gx + gl * u, gy + gh + 16, t, { class: 'lab-muted', 'text-anchor': 'middle' }));
      texte(f.svg, 12, 22, 'N = ' + n + ' : 𝓔 = ' + nb(E(psi) * n * n, 2) + ' 𝓔₀ (maximum N²𝓔₀ = ' + n * n + ' 𝓔₀)', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'premier zéro pour ψ = 2π/N = ' + nb(360 / n, 0) + '°', { class: 'lab-muted' });
      return {};
    }
  });

  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('itf-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    let mode = 'deux';
    const P = {};
    const CTRL = { deux: ['r', 'p', 'lam'], temp: ['lam', 'ldl'], spat: ['lam', 'a', 'b', 'd'], nondes: ['n', 'p'] };
    const TOUS = ['r', 'p', 'lam', 'ldl', 'a', 'b', 'd', 'n'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = +e.value; });
      $('r-val').textContent = nb(P.r, 2); $('p-val').textContent = nb(P.p, 0) + '°'; $('lam-val').textContent = nb(P.lam, 0) + ' nm';
      const dl = Math.pow(10, P.ldl); $('ldl-val').textContent = dl >= 1 ? nb(dl, dl >= 10 ? 0 : 1) + ' nm' : nb(dl * 1000, 0) + ' pm';
      $('p-lab').textContent = mode === 'nondes' ? 'Déphasage ψ entre deux ondes voisines' : 'Déphasage Δφ₀ en δ = 0';
      $('a-val').textContent = nb(P.a, 2) + ' mm'; $('b-val').textContent = nb(P.b, 0) + ' µm'; $('d-val').textContent = nb(P.d, 0) + ' cm'; $('n-val').textContent = nb(P.n, 0);
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    function courbe(ctx, G, fn, a, b, c, l, tiret, n){
      ctx.strokeStyle = c; ctx.lineWidth = l || 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); n = n || 600;
      for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); }
      ctx.stroke(); ctx.setLineDash([]);
    }
    // bande de franges : éclairement relatif e(u) ∈ [0, 1] sur u ∈ [0, 1], couleur de la lumière
    function franges(ctx, x, y, l, h, e, rgb){
      const n = Math.max(2, Math.round(l));
      for(let i = 0; i < n; i++){ ctx.fillStyle = I.css(rgb, Math.max(0, Math.min(1, e((i + 0.5) / n)))); ctx.fillRect(x + l * i / n, y, l / n + 0.6, h); }
    }
    function note(ctx, C, x, y, t){ ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(t, x, y); }

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560;
      const gx = compact ? 46 : 60, gl = W - gx - 16, lam = P.lam * 1e-9, rgb = I.rgbLambda(P.lam);

      if(mode === 'deux'){
        // 𝓔(δ) = 𝓔₁ + 𝓔₂ + 2√(𝓔₁𝓔₂) cos(2πδ/λ₀ + Δφ₀) ; franges sur ±3 λ₀
        const r = P.r, dp0 = P.p * RAD, G = 2 * Math.sqrt(r) / (1 + r), E = d => 1 + r + 2 * Math.sqrt(r) * Math.cos(TAU * d + dp0);
        const g1 = { x: gx, y: 30, l: gl, h: H * 0.42 - 30 };
        const G1 = I.graphe(T, g1, { xmin: -3, xmax: 3, ymin: 0, ymax: 4.2, nx: 6, ny: 4, fmtX: v => moins(nb(v, 0)), fmtY: v => nb(v, 0), titreY: 'éclairement 𝓔 / 𝓔₁', titreX: 'δ/λ_0' });
        courbe(ctx, G1, E, -3, 3, T.chap, 2.4);
        courbe(ctx, G1, () => 1 + r, -3, 3, C.muted, 1, true);
        const yb = H * 0.42 + 34, hb = H * 0.22;
        franges(ctx, gx, yb, gl, hb, u => E(-3 + 6 * u) / 4, rgb);
        note(ctx, C, gx, yb + hb + 6, 'franges sur l\'écran (lumière de ' + nb(P.lam, 0) + ' nm) ; tirets : 𝓔₁ + 𝓔₂, sans interférences');
        // les deux vibrations au point δ = 0
        const g3 = { x: gx, y: yb + hb + 40, l: gl, h: H - (yb + hb + 40) - 26 };
        if(g3.h > 40){
          const G3 = I.graphe(T, g3, { xmin: 0, xmax: 2, ymin: -2.1, ymax: 2.1, nx: 4, ny: 2, fmtX: v => nb(v, 1) + ' T', fmtY: v => moins(nb(v, 0)), titreY: 'vibrations en δ = 0', titreX: 't' });
          courbe(ctx, G3, t => Math.cos(TAU * t), 0, 2, C.accent, 1.6, true); courbe(ctx, G3, t => Math.sqrt(r) * Math.cos(TAU * t - dp0), 0, 2, C.green, 1.6, true);
          courbe(ctx, G3, t => Math.cos(TAU * t) + Math.sqrt(r) * Math.cos(TAU * t - dp0), 0, 2, T.chap, 2.2);
        }
        badge(G > 0.98 ? 'Contraste maximal : franges sombres noires' : 'Γ = 2√(𝓔₁𝓔₂)/(𝓔₁ + 𝓔₂) = ' + nb(G, 2));
        info([['Contraste Γ', nb(G, 3)], ['Éclairement maximal 𝓔max', nb(1 + r + 2 * Math.sqrt(r), 2) + ' 𝓔₁'], ['Éclairement minimal 𝓔min', nb(1 + r - 2 * Math.sqrt(r), 2) + ' 𝓔₁'],
          ['Éclairement moyen 𝓔₁ + 𝓔₂', nb(1 + r, 2) + ' 𝓔₁'], ['En δ = 0 (déphasage Δφ₀)', nb(E(0), 2) + ' 𝓔₁']]);
        dessiner.etat = { mode, G };
      }

      if(mode === 'temp'){
        // profil spectral rectangulaire de largeur Δλ₀ : 𝓔(δ) = 2𝓔₀ [1 + sinc(π δ Δσ) cos(2π δ σ₀)]
        const dl = Math.pow(10, P.ldl) * 1e-9, s0 = 1 / lam, ds = dl / (lam * lam), Lc = lam * lam / dl;
        const V = d => sinc(Math.PI * d * ds), E = d => 1 + V(d) * Math.cos(TAU * d * s0);
        const dm = Math.max(2.2 * Lc, 6 * lam);
        // spectre
        const gs = { x: gx, y: 30, l: compact ? gl : gl * 0.32, h: H * 0.3 - 30 };
        const Gs = I.graphe(T, gs, { xmin: P.lam - 2.5 * Math.max(Math.pow(10, P.ldl), 0.01), xmax: P.lam + 2.5 * Math.max(Math.pow(10, P.ldl), 0.01), ymin: 0, ymax: 1.2, nx: 2, ny: 1, fmtX: v => nb(v, Math.pow(10, P.ldl) < 1 ? 3 : 1), fmtY: null, titreY: 'spectre de la source', titreX: 'λ (nm)' });
        const lo = P.lam - Math.pow(10, P.ldl) / 2, hi = P.lam + Math.pow(10, P.ldl) / 2;
        ctx.fillStyle = I.css(rgb, 0.9); ctx.fillRect(Gs.X(lo), Gs.Y(1), Math.max(2, Gs.X(hi) - Gs.X(lo)), Gs.Y(0) - Gs.Y(1));
        // interférogramme
        const yi = compact ? H * 0.3 + 34 : 30, xi = compact ? gx : gx + gl * 0.32 + 60, li = compact ? gl : gl * 0.68 - 60;
        const gi = { x: xi, y: yi, l: li, h: (compact ? H * 0.42 : H * 0.6) - yi };
        const Gi = I.graphe(T, gi, { xmin: -dm, xmax: dm, ymin: 0, ymax: 2.1, nx: 4, ny: 2, fmtX: v => moins(lg(v)), fmtY: v => nb(v, 0), titreY: '𝓔 / 2𝓔₀ (un interféromètre, différence de marche δ)', titreX: 'δ' });
        courbe(ctx, Gi, d => 1 + Math.abs(V(d)), -dm, dm, C.muted, 1, true, 400); courbe(ctx, Gi, d => 1 - Math.abs(V(d)), -dm, dm, C.muted, 1, true, 400);
        courbe(ctx, Gi, E, -dm, dm, T.chap, 1.2, false, Math.min(6000, Math.max(800, Math.round(40 * dm / lam))));
        // franges vues de près (±3 λ₀) autour de trois différences de marche : 0, L_c/2 et L_c
        const yb = gi.y + gi.h + 60, hb = Math.max(26, H - yb - 30), lb = (li - 20) / 3;
        [[0, 'δ = 0'], [Lc / 2, 'δ = Lc/2'], [Lc, 'δ = Lc']].forEach(([d0, lib], j) => {
          const xb = xi + j * (lb + 10);
          franges(ctx, xb, yb, lb, hb, u => E(d0 + (u - 0.5) * 6 * lam) / 2, rgb);
          note(ctx, C, xb, yb - 34, lib); note(ctx, C, xb, yb - 18, 'contraste ' + nb(Math.abs(V(d0)), 2));
        });
        const nf = lam / dl;
        badge(nf > 50 ? 'Source quasi monochromatique : longueur de cohérence ' + lg(Lc) : 'Source large : franges visibles seulement près de δ = 0', nf > 50 ? '' : 'critique');
        info([['Longueur de cohérence L_c ≈ λ₀²/Δλ₀', lg(Lc)], ['Durée de cohérence τ_c = L_c/c', I.sci(Lc / C0, 2) + ' s'], ['Largeur en fréquence Δν ≈ c/L_c', I.sci(C0 / Lc, 2) + ' Hz'],
          ['Nombre de franges visibles ≈ λ₀/Δλ₀', nb(nf, nf < 10 ? 1 : 0)], ['Premier brouillage (contraste nul) en δ', lg(Lc)]]);
        dessiner.etat = { mode, Lc };
      }

      if(mode === 'spat'){
        // fente source de largeur b à la distance d des trous (écart a) ; écran à D = 1 m
        const a = P.a * 1e-3, b = P.b * 1e-6, d = P.d * 1e-2, D = 1, i = lam * D / a, G = Math.abs(sinc(Math.PI * a * b / (lam * d)));
        const E = x => 1 + sinc(Math.PI * a * b / (lam * d)) * Math.cos(TAU * x / i);
        // schéma : source, trous, écran
        const ys = 40, hs = H * 0.3, xs = gx + 20, xt = gx + gl * 0.42, xe = gx + gl - 10, yc = ys + hs / 2;
        const kb = hs * 0.4 / 2e-3;
        ctx.fillStyle = I.css(rgb, 1); ctx.fillRect(xs - 4, yc - Math.max(1, b * kb / 2), 8, Math.max(2, b * kb));
        ctx.fillStyle = C.ink; ctx.fillRect(xt - 2, ys, 4, hs);
        const ka = hs * 0.35 / 2e-3, ya1 = yc - Math.min(hs * 0.45, a * ka / 2), ya2 = yc + Math.min(hs * 0.45, a * ka / 2);
        ctx.fillStyle = C.paper; ctx.fillRect(xt - 3, ya1 - 3, 6, 6); ctx.fillRect(xt - 3, ya2 - 3, 6, 6);
        ctx.strokeStyle = I.css(rgb, 0.7); ctx.lineWidth = 1;
        [ya1, ya2].forEach(y => { ctx.beginPath(); ctx.moveTo(xs + 4, yc - b * kb / 2); ctx.lineTo(xt, y); ctx.moveTo(xs + 4, yc + b * kb / 2); ctx.lineTo(xt, y); ctx.stroke(); });
        ctx.fillStyle = C.ink; ctx.fillRect(xe - 2, ys, 4, hs);
        ctx.font = '12px "Source Sans 3", system-ui, sans-serif'; ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        ctx.fillText('fente source b', xs, ys + hs + 4); ctx.fillText('trous (écart a)', xt, ys + hs + 4); ctx.fillText('écran (D = 1 m)', xe - 30, ys + hs + 4);
        ctx.fillText('d', (xs + xt) / 2, yc + 4);
        // franges sur l'écran et profil
        const yb = ys + hs + 32, hb = H * 0.16;
        franges(ctx, gx, yb, gl, hb, u => E((u - 0.5) * 8 * i) / 2, rgb);
        const g2 = { x: gx, y: yb + hb + 34, l: gl, h: H - (yb + hb + 34) - 26 };
        const G2 = I.graphe(T, g2, { xmin: -4, xmax: 4, ymin: 0, ymax: 2.1, nx: 8, ny: 2, fmtX: v => moins(nb(v, 0)) + ' i', fmtY: v => nb(v, 0), titreY: '𝓔 / 2𝓔₀ sur l\'écran', titreX: 'x' });
        courbe(ctx, G2, u => E(u * i), -4, 4, T.chap, 2.2);
        const bnul = lam * d / a, inv = sinc(Math.PI * a * b / (lam * d)) < 0;
        badge(G > 0.9 ? 'Source assez fine : franges contrastées' : (G < 0.05 ? 'Brouillage : contraste presque nul' : (inv ? 'Contraste inversé : frange centrale sombre' : 'Contraste réduit par la largeur de la source')), G > 0.9 ? '' : 'critique');
        info([['Interfrange λ₀D/a', lg(i)], ['Contraste Γ = |sinc(π a b/(λ₀ d))|', nb(G, 3)], ['Largeur de source pour un premier brouillage λ₀d/a', lg(bnul)],
          ['Rapport b / (λ₀d/a)', nb(b / bnul, 2)], ['Décalage des franges par le bord de la source', nb(a * b / (2 * lam * d), 2) + ' interfrange']]);
        dessiner.etat = { mode, G };
      }

      if(mode === 'nondes'){
        const n = P.n, psi = P.p * RAD, E = q => { const s = Math.sin(q / 2); return Math.abs(s) < 1e-9 ? n * n : (Math.sin(n * q / 2) / s) ** 2; };
        const g1 = { x: gx, y: 30, l: gl, h: H * 0.5 - 30 };
        const G1 = I.graphe(T, g1, { xmin: -1, xmax: 2, ymin: 0, ymax: 1.08, nx: 6, ny: 2, fmtX: v => moins(nb(v, 1)), fmtY: v => nb(v, 1), titreY: '𝓔 / (N² 𝓔₀)', titreX: 'ψ/2π' });
        courbe(ctx, G1, u => E(TAU * u) / (n * n), -1, 2, T.chap, 2.2, false, 1500);
        courbe(ctx, G1, u => (1 + Math.cos(TAU * u)) / 2, -1, 2, C.muted, 1, true);
        ctx.fillStyle = C.accent; ctx.beginPath(); ctx.arc(G1.X(psi / TAU), G1.Y(E(psi) / (n * n)), 5, 0, TAU); ctx.fill();
        note(ctx, C, gx + 6, g1.y + 4, 'tirets : deux ondes (N = 2), même période');
        // polygone des vibrations
        const yp = g1.y + g1.h + 40, hp = H - yp - 20, k = Math.min(gl / (n + 1), hp / 3.5);
        let x = gx + 20, y = yp + hp / 2, ang = 0; const x0 = x, y0 = y;
        for(let j = 0; j < n; j++){ const x2 = x + k * Math.cos(ang), y2 = y - k * Math.sin(ang); I.fleche(ctx, x, y, x2, y2, j % 2 ? C.green : C.accent, 2, 8); x = x2; y = y2; ang -= psi; }
        if(Math.hypot(x - x0, y - y0) > 3) I.fleche(ctx, x0, y0, x, y, T.chap, 3, 10);
        note(ctx, C, gx, yp - 18, 'somme des N vibrations (polygone de Fresnel) : résultante en couleur du chapitre');
        badge('Pics principaux de hauteur N²𝓔₀, de demi-largeur 2π/N en ψ');
        info([['Éclairement en ce point', nb(E(psi), 2) + ' 𝓔₀'], ['Maximum principal N²𝓔₀', nb(n * n, 0) + ' 𝓔₀'], ['Demi-largeur d\'un pic 2π/N', nb(360 / n, 1) + '°'],
          ['Maxima secondaires entre deux pics', String(Math.max(0, n - 2))], ['Valeur moyenne sur une période', nb(n, 0) + ' 𝓔₀']]);
        dessiner.etat = { mode, n };
      }
    }
    window.drawItf = dessiner;

    document.querySelectorAll('#itf-simu [data-itf-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.itfMode;
      document.querySelectorAll('#itf-simu [data-itf-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner();
    }));
    document.querySelectorAll('#itf-simu .sim-controls input').forEach(inp => inp.addEventListener('input', () => dessiner()));
    lire();
  })();
})();
