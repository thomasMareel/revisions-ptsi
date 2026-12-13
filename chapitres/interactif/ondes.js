/* ===== Ondes, 1ʳᵉ année (ondes, préfixe ond) =====
   Schémas interactifs du cours (§3 : onde progressive sinusoïdale, double périodicité, profil et signal
   en un point, animés ; §8 : interférences de deux sources en phase dans une cuve à ondes, lignes
   d'amplitude maximale et nulle). Simulateur « Ondes » (drawWave) : onde progressive et déphasage
   entre deux points ; interférences de deux émetteurs d'ultrasons (récepteur déplacé le long d'une
   règle, signaux reçus, construction de Fresnel) ; paquet d'ondes dans un milieu dispersif ; pour aller
   plus loin : battements, onde stationnaire, effet Doppler.
   Remplace l'ancien simulateur d'index.html (onde progressive et stationnaire). Socle : chapitres/interactif/commun.js. */
(function(){
  'use strict';
  const I = window.__interactif;
  if(!I) return;
  const nb = I.nb, TAU = 2 * Math.PI;
  const moins = t => String(t).replace(/-/g, '−');

  /* §3 — s(x, t) = A cos(ωt − kx) : profil à t (et ses repères), signal en un point x_M ; λ = cT */
  I.figure('ond-progressive', {
    titre: 'Onde progressive sinusoïdale : périodicité dans l\'espace (λ) et dans le temps (T), λ = cT',
    vue: [600, 300], vueEtroite: [360, 420],
    reglages: [
      { id: 'lam', lib: 'Longueur d\'onde λ', min: 0.5, max: 3, pas: 0.05, val: 1.5, fmt: v => nb(v, 2) + ' m' },
      { id: 'c', lib: 'Célérité c', min: 0.5, max: 4, pas: 0.1, val: 1.5, fmt: v => nb(v, 1) + ' m/s' }
    ],
    anim: { auto: true, vitesse: 1 },
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, lam = P.lam, c = P.c, Tp = lam / c, k = TAU / lam, w = TAU / Tp, t = f.t, xm = 2.2;
      const s = (x, tt) => Math.cos(w * tt - k * x);
      // profil (en haut à gauche, ou en haut) et signal en x_M (à droite, ou en bas)
      const g1 = N ? { x0: 24, x1: f.W - 14, ym: 150, h: 50 } : { x0: 24, x1: 330, ym: 170, h: 70 };
      const g2 = N ? { x0: 24, x1: f.W - 14, ym: 330, h: 50 } : { x0: 360, x1: f.W - 14, ym: 170, h: 70 };
      const L = 6, X1 = x => g1.x0 + (g1.x1 - g1.x0) * x / L, Y1 = v => g1.ym - g1.h * v, tm = 3 * Tp, X2 = u => g2.x0 + (g2.x1 - g2.x0) * u / tm, Y2 = v => g2.ym - g2.h * v;
      el('line', { x1: g1.x0, y1: g1.ym, x2: g1.x1, y2: g1.ym, class: 'sk-axis' }); el('line', { x1: g2.x0, y1: g2.ym, x2: g2.x1, y2: g2.ym, class: 'sk-axis' });
      texte(f.svg, g1.x1, g1.ym + 16, 'x', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, g2.x1, g2.ym + 16, 't', { class: 'lab-it', 'text-anchor': 'end' });
      texte(f.svg, g1.x0, g1.ym - g1.h - 24, 'profil s(x) à l\'instant t', { class: 'lab-muted' }); texte(f.svg, g2.x0, g2.ym - g2.h - 24, 'signal s(t) au point M', { class: 'lab-muted' });
      const p1 = []; for(let i = 0; i <= 300; i++){ const x = L * i / 300; p1.push([X1(x), Y1(s(x, t))]); }
      el('polyline', { points: I.pts(p1), class: 'sk-chap', 'stroke-width': 2.4, fill: 'none' });
      el('circle', { cx: X1(xm), cy: Y1(s(xm, t)), r: 5.5, class: 'fl-accent' }); texte(f.svg, X1(xm), g1.ym + 16, 'M', { class: 'lab-it', 'text-anchor': 'middle' });
      // repère λ entre deux crêtes
      const xc = ((w * t / k) % lam + lam) % lam; if(xc + lam < L){ const yb = g1.ym - g1.h - 2; el('line', { x1: X1(xc), y1: yb, x2: X1(xc + lam), y2: yb, class: 'sk-green', 'stroke-width': 2 }); texte(f.svg, X1(xc + lam / 2), yb - 4, 'λ', { class: 'lab-it lab-green', 'text-anchor': 'middle' }); }
      const p2 = []; for(let i = 0; i <= 300; i++){ const u = tm * i / 300; p2.push([X2(u), Y2(s(xm, t - tm + u))]); }
      el('polyline', { points: I.pts(p2), class: 'sk-accent', 'stroke-width': 2.2, fill: 'none' });
      el('circle', { cx: X2(tm), cy: Y2(s(xm, t)), r: 5, class: 'fl-accent' });
      const yb2 = g2.ym - g2.h - 2, tb = tm - Tp; el('line', { x1: X2(tb), y1: yb2 + 6, x2: X2(tm), y2: yb2 + 6, class: 'sk-green', 'stroke-width': 2 }); texte(f.svg, X2(tb + Tp / 2), yb2, 'T', { class: 'lab-it lab-green', 'text-anchor': 'middle' });
      texte(f.svg, 12, 22, 'T = λ/c = ' + nb(Tp, 2) + ' s ; fréquence ' + nb(1 / Tp, 2) + ' Hz', { class: 'lab-b' });
      texte(f.svg, 12, 40, N ? 'le profil avance de λ en une période' : 'le profil avance de λ pendant une période T : à λ fixée, une onde plus rapide oscille plus vite', { class: 'lab-muted' });
      return {};
    }
  });

  /* §7 — deux sources en phase S₁, S₂ distantes de a : amplitude |2A cos(π(r₂ − r₁)/λ)| (atténuation négligée) */
  I.figure('ond-interf', {
    titre: 'Interférences de deux ondes : franges d\'amplitude maximale et nulle (hyperboles)',
    vue: [560, 340], vueEtroite: [360, 380],
    reglages: [{ id: 'a', lib: 'Distance des sources a (en longueurs d\'onde)', min: 0.5, max: 5, pas: 0.1, val: 3.4, fmt: v => nb(v, 1) + ' λ' }],
    anim: { auto: false, vitesse: 1 },
    dessiner(f){
      const { P, el, texte } = f, N = f.etroit, a = P.a, lam = 1, cx = f.W / 2, cy = 60, sc = Math.min((f.W - 20) / 12, (f.H - 70) / 7.5), t = f.t;
      // carte d'amplitude instantanée (cellules) : s = cos(ωt − k r₁) + cos(ωt − k r₂)
      const n = N ? 36 : 56, m = Math.round(n * (f.H - cy) / f.W), dx = f.W / n, dy = (f.H - cy) / m;
      for(let i = 0; i < n; i++) for(let j = 0; j < m; j++){
        const x = (i + 0.5) * dx, y = cy + (j + 0.5) * dy, X = (x - cx) / sc, Y = (y - cy) / sc, r1 = Math.hypot(X + a / 2, Y), r2 = Math.hypot(X - a / 2, Y);
        const v = (Math.cos(TAU * (t * 0.8 - r1 / lam)) + Math.cos(TAU * (t * 0.8 - r2 / lam))) / 2;
        el('rect', { x: i * dx, y: cy + j * dy, width: dx + 0.5, height: dy + 0.5, class: v > 0 ? 'fl-accent2' : 'fl-ink', opacity: (Math.abs(v) * 0.42).toFixed(3) });
      }
      // lignes r₂ − r₁ = p λ (pleines) et (p + ½) λ (tirets) : hyperboles
      for(let q = -Math.floor(a * 2) / 2; q <= a; q += 0.5){ if(Math.abs(q) >= a) continue; const cst = q / 2, b2 = (a / 2) ** 2 - cst * cst, pts = [];
        for(let k = 0; k <= 80; k++){ const Y = 8 * k / 80, X = Math.sign(cst) * Math.abs(cst) * Math.sqrt(1 + Y * Y / b2); pts.push([cx + sc * (cst === 0 ? 0 : X), cy + sc * Y]); }
        el('polyline', { points: I.pts(pts), class: Number.isInteger(q) ? 'sk-green' : 'sk-accent', 'stroke-width': 1.6, fill: 'none', 'stroke-dasharray': Number.isInteger(q) ? null : '5 4' }); }
      [-1, 1].forEach(s => el('circle', { cx: cx + s * sc * a / 2, cy, r: 6, class: 'fl-amber' }));
      texte(f.svg, cx - sc * a / 2 - 8, cy - 8, 'S₁', { class: 'lab-it', 'text-anchor': 'end' }); texte(f.svg, cx + sc * a / 2 + 8, cy - 8, 'S₂', { class: 'lab-it' });
      const nmax = 2 * Math.floor(a) + 1;
      texte(f.svg, 12, 22, nb(nmax, 0) + ' lignes d\'amplitude maximale (vert) entre les sources', { class: 'lab-b' });
      texte(f.svg, 12, 40, 'vert : r₂ − r₁ = pλ ; rouge : (p + ½)λ, amplitude nulle', { class: 'lab-muted' });
      return {};
    }
  });
  /* ================= Simulateur ================= */
  (function(){
    const $ = id => document.getElementById('ond-' + id);
    const canvas = $('canvas');
    if(!canvas) return;
    const POL = '"Source Sans 3", system-ui, sans-serif';
    let mode = 'prog', t = 0;
    const P = {};
    const CTRL = { prog: ['c', 'lam', 'd', 'anim'], interf: ['ia', 'idist', 'ix', 'a2', 'iop'], battements: ['f1', 'df', 'a2', 'anim'], dispersion: ['milieu', 'anim'], stat: ['c', 'n', 'anim'], doppler: ['fs', 'v', 'anim'] };
    const TOUS = ['c', 'lam', 'd', 'ia', 'idist', 'ix', 'f1', 'df', 'a2', 'iop', 'milieu', 'n', 'fs', 'v', 'anim'];
    const MILIEUX = ['non dispersif (ω = ck)', 'eau profonde (ω = √(gk))', 'ω² = ω₀² + c²k² (plasma, guide d’ondes)'];
    function lire(){
      TOUS.forEach(k => { const e = $(k); if(e) P[k] = e.type === 'checkbox' ? e.checked : +e.value; });
      $('lam-val').textContent = nb(P.lam, 2) + ' m'; $('c-val').textContent = nb(P.c, 2) + ' m/s'; $('d-val').textContent = nb(P.d, 2) + ' m';
      $('f1-val').textContent = nb(P.f1, 0) + ' Hz'; $('df-val').textContent = nb(P.df, 1) + ' Hz'; $('a2-val').textContent = nb(P.a2, 2);
      $('ia-val').textContent = nb(P.ia, 1) + ' cm'; $('idist-val').textContent = nb(P.idist, 0) + ' cm'; $('ix-val').textContent = moins(nb(P.ix, 1)) + ' cm'; $('iop-val').textContent = P.iop ? 'oui' : 'non';
      $('milieu-val').textContent = MILIEUX[P.milieu]; $('n-val').textContent = 'n = ' + P.n; $('fs-val').textContent = nb(P.fs, 0) + ' Hz'; $('v-val').textContent = nb(P.v, 2) + ' c'; $('anim-val').textContent = P.anim ? 'oui' : 'non';
    }
    function info(l){ for(let i = 1; i <= 5; i++){ const x = l[i - 1] || ['', '']; $('l' + i).textContent = x[0]; $('i' + i).textContent = x[1]; $('l' + i).parentNode.style.display = x[0] ? '' : 'none'; } }
    function badge(txt, cls){ const b = $('badge'); b.textContent = txt; b.className = 'regime-badge' + (cls ? ' ' + cls : ''); }
    const txt = (ctx, s, x, y, c, al, taille, gras) => { ctx.font = (gras ? '600 ' : '') + (taille || 13) + 'px ' + POL; ctx.fillStyle = c; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); };
    function courbe(ctx, G, fn, a, b, c, lw, tiret, n){ ctx.strokeStyle = c; ctx.lineWidth = lw || 2.2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); n = n || 500; for(let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, y = fn(x); i ? ctx.lineTo(G.X(x), G.Y(y)) : ctx.moveTo(G.X(x), G.Y(y)); } ctx.stroke(); ctx.setLineDash([]); }
    // texte sur un fond couleur papier (lisible par-dessus une courbe)
    const etiq = (ctx, C, s, x, y, c, al, taille) => { ctx.font = '600 ' + (taille || 13) + 'px ' + POL; const tw = ctx.measureText(s).width, x0 = al === 'center' ? x - tw / 2 : al === 'right' ? x - tw : x;
      ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x0 - 3, y - 9, tw + 6, 18); ctx.globalAlpha = 1; txt(ctx, s, x, y, c, al, taille, true); };
    const point = (ctx, x, y, c, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r || 5, 0, 2 * Math.PI); ctx.fill(); };
    function legende(ctx, C, x, y, items){
      items.forEach(([lib, c, tiret]) => { ctx.font = '12px ' + POL; const tw = ctx.measureText(lib).width; ctx.fillStyle = C.paper; ctx.globalAlpha = 0.85; ctx.fillRect(x - 4, y - 8, tw + 34, 16); ctx.globalAlpha = 1;
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y); ctx.stroke(); ctx.setLineDash([]); txt(ctx, lib, x + 26, y, C.ink, 'left', 12); y += 16; });
    }
    function legendeH(ctx, C, x, y, l, items){
      let xx = x; items.forEach(([lib, c, tiret]) => { ctx.font = '12px ' + POL; const tw = ctx.measureText(lib).width + 30;
        if(xx > x && xx + tw > x + l){ xx = x; y += 18; }
        ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.setLineDash(tiret ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx + 20, y); ctx.stroke(); ctx.setLineDash([]); txt(ctx, lib, xx + 26, y, C.ink, 'left', 12); xx += tw + 16; });
    }
    // pas de graduation « rond » (1, 2 ou 5 × 10ⁿ) au moins égal à x
    const pasRond = x => { const p = Math.pow(10, Math.floor(Math.log10(x))), m = x / p; return (m <= 1 + 1e-9 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; };
    // relations de dispersion (unités réduites : k₀ = 1, vitesse de phase 1 pour le milieu non dispersif)
    const OMEGA = [k => k, k => Math.sqrt(k), k => Math.sqrt(1 + k * k)];

    function dessiner(){
      if(!I.affiche(canvas)) return;
      const T = I.toile(canvas);
      if(!T) return;
      lire();
      const { ctx, W, H, C } = T, compact = W < 560, gx = compact ? 46 : 60, gl = W - gx - 18;

      if(mode === 'prog'){
        const c = P.c, lam = P.lam, f = c / lam, w = 2 * Math.PI * f, k = 2 * Math.PI / lam, x1 = 1, x2 = 1 + P.d, Tp = 1 / f;
        const y = (x, s) => x <= c * s ? Math.cos(w * s - k * x) : 0;
        // l'onde part de x = 0 à t = 0 (front en x = ct) ; sans animation : un instant où tout est établi
        const tt = P.anim ? t : 6 / c + 3 * Tp;
        const g1 = { x: gx, y: 34, l: gl, h: (H - 120) * 0.5 }, g2 = { x: gx, y: g1.y + g1.h + 56, l: gl, h: (H - 120) * 0.5 };
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 6, ymin: -1.3, ymax: 1.3, nx: 6, ny: 2, fmtX: v => nb(v, 0) + ' m', fmtY: v => moins(nb(v, 1)), titreY: 'profil y(x) à l\'instant t', titreX: 'x' });
        courbe(ctx, G1, x => (x <= c * tt ? Math.cos(w * tt - k * x) : 0), 0, 6, T.chap, 2.4, false, 900);
        [[x1, C.accent, 'M₁'], [x2, C.accent2, 'M₂']].forEach(([xx, cl, l]) => { if(xx <= 6){ const yy = G1.Y(xx <= c * tt ? Math.cos(w * tt - k * xx) : 0); point(ctx, G1.X(xx), yy, cl, 6); txt(ctx, l, G1.X(xx) + 8, yy < g1.y + g1.h / 2 ? yy + 16 : yy - 16, cl, 'left', 13, true); } });
        if(lam < 5.5){ const yb = g1.y + 12, xa = 3 - lam / 2; I.fleche(ctx, G1.X(xa), yb, G1.X(xa + lam), yb, C.ink, 1.2, 7); I.fleche(ctx, G1.X(xa + lam), yb, G1.X(xa), yb, C.ink, 1.2, 7); txt(ctx, 'λ', G1.X(3), yb - 9, C.ink, 'center', 13, true); }
        const nxT = compact ? 3 : 5, pasT = pasRond(Math.max(3 * Tp, x2 / c + 2 * Tp) / nxT), tm = nxT * pasT, tc = P.anim ? Math.min(tt, tm) : tm;
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: tm, ymin: -1.3, ymax: 1.3, nx: nxT, ny: 2, fmtX: v => nb(v, pasT < 1 ? 1 : 0) + ' s', fmtY: v => moins(nb(v, 1)), titreY: 'signaux en M₁ et M₂', titreX: 't' });
        courbe(ctx, G2, s => y(x1, s), 0, tc, C.accent, 2.2, false, 700); courbe(ctx, G2, s => y(x2, s), 0, tc, C.accent2, 2.2, false, 700);
        ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G2.X(tc), g2.y); ctx.lineTo(G2.X(tc), g2.y + g2.h); ctx.stroke(); ctx.setLineDash([]);
        const dphi = (2 * Math.PI * P.d / lam) % (2 * Math.PI), q = P.d / lam, fr = q - Math.floor(q);
        const rel = fr < 0.03 || fr > 0.97 ? 'en phase (d multiple de λ)' : Math.abs(fr - 0.5) < 0.03 ? 'en opposition de phase (d = (p + 1/2) λ)' : Math.abs(fr - 0.25) < 0.03 || Math.abs(fr - 0.75) < 0.03 ? 'en quadrature' : 'déphasés';
        badge('M₂ reproduit le signal de M₁ avec un retard d/c : ' + rel);
        info([['Fréquence f = c/λ', nb(f, 2) + ' Hz'], ['Période T = 1/f', nb(Tp, 2) + ' s'], ['Retard de M₂ sur M₁ τ = d/c', nb(P.d / c, 2) + ' s'], ['Déphasage 2πd/λ (modulo 2π)', nb(dphi, 2) + ' rad = ' + nb(dphi * 180 / Math.PI, 0) + '°'], ['d/λ', nb(q, 2)]]);
        dessiner.etat = { mode, lam, dphi };
        dessiner.boucle = tm + 2 * Tp;
      }

      if(mode === 'interf'){
        // deux émetteurs d'ultrasons S₁ (x = +a/2) et S₂ (x = −a/2), récepteur M sur une règle parallèle à S₁S₂, à la distance D
        // amplitudes supposées indépendantes de la position : A₁ = 1, A₂ = P.a2 ; δ = S₂M − S₁M exact (cm)
        const cs = 343, f = 40e3, lam = 100 * cs / f, a = P.ia, D = P.idist, r = P.a2, op = !!P.iop, xr = P.ix;
        const delta = x => Math.hypot(D, x + a / 2) - Math.hypot(D, x - a / 2);
        const dphi = x => 2 * Math.PI * delta(x) / lam + (op ? Math.PI : 0);
        const amp = x => Math.sqrt(Math.max(0, 1 + r * r + 2 * r * Math.cos(dphi(x))));
        const i0 = lam * D / a;
        // 1) amplitude reçue le long de la règle
        const h1 = compact ? 128 : (H - 120) * 0.44, g1 = { x: gx, y: 34, l: gl, h: h1 };
        const G1 = I.graphe(T, g1, { xmin: -30, xmax: 30, ymin: 0, ymax: 2.2, nx: compact ? 4 : 6, ny: 2, fmtX: v => moins(nb(v, 0)) + ' cm', fmtY: v => nb(v, 1), titreY: 'amplitude reçue A / A₁ le long de la règle', titreX: 'x' });
        [1 + r, Math.abs(1 - r)].forEach(v => { ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(g1.x, G1.Y(v)); ctx.lineTo(g1.x + g1.l, G1.Y(v)); ctx.stroke(); ctx.setLineDash([]); });
        courbe(ctx, G1, amp, -30, 30, T.chap, 2.2, false, 1500);
        // interfrange repéré près du centre, du côté opposé au récepteur
        const x0 = op ? i0 / 2 : 0, xa = xr >= x0 ? x0 - i0 : x0, xb = xa + i0;
        if(xa >= -29 && xb <= 29){ const yb = g1.y + 12; I.fleche(ctx, G1.X(xa), yb, G1.X(xb), yb, C.ink, 1.2, 7); I.fleche(ctx, G1.X(xb), yb, G1.X(xa), yb, C.ink, 1.2, 7); etiq(ctx, C, 'i ≈ λD/a', G1.X((xa + xb) / 2), yb + 15, C.ink, 'center', 12); }
        ctx.strokeStyle = C.accent; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(G1.X(xr), g1.y); ctx.lineTo(G1.X(xr), g1.y + g1.h); ctx.stroke(); ctx.setLineDash([]);
        const Ar = amp(xr), gM = xr > 20; point(ctx, G1.X(xr), G1.Y(Ar), C.accent, 6); etiq(ctx, C, 'M', G1.X(xr) + (gM ? -10 : 10), G1.Y(Ar) + (Ar > 1.1 ? 14 : -14), C.accent, gM ? 'right' : 'left', 13);
        // 2) construction de Fresnel en M (à t = 0 : A₁ sur l'axe, A₂ en retard de Δφ) et 3) signaux reçus en M
        const dp = dphi(xr), Tp = 1e6 / f;
        const dpm = ((dp % TAU) + TAU) % TAU, dps = dpm > Math.PI ? dpm - TAU : dpm;   // Δφ ramené dans ]−π, π]
        const y2 = g1.y + g1.h + (compact ? 50 : 58), h2 = H - y2 - 30, bx0 = compact ? 8 : gx - 24, wF = compact ? Math.min(124, W * 0.36) : 230;
        txt(ctx, compact ? 'Fresnel en M' : 'construction de Fresnel en M', bx0, y2 - 16, C.ink, 'left', 13, true);
        const R = Math.max(12, Math.min((wF - 30) / (1 + r), (h2 / 2 - 12) / Math.max(r, 0.4))), fx = bx0 + 10, fy = y2 + h2 / 2;
        ctx.strokeStyle = C.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(fx - 6, fy); ctx.lineTo(bx0 + wF, fy); ctx.moveTo(fx, y2 + 4); ctx.lineTo(fx, y2 + h2 - 4); ctx.stroke();
        const ax = fx + R, ay = fy, bx = ax + R * r * Math.cos(dp), by = ay + R * r * Math.sin(dp);
        ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(Math.min(ax + 0.75 * R, bx0 + wF), ay); ctx.stroke(); ctx.setLineDash([]);
        I.fleche(ctx, fx, fy, ax, ay, C.accent, 2.4, 9);
        if(r > 0.02) I.fleche(ctx, ax, ay, bx, by, C.green, 2.4, 9);
        const lA = Math.hypot(bx - fx, by - fy);
        if(lA > 8) I.fleche(ctx, fx, fy, bx, by, T.chap, 3, 10); else point(ctx, fx, fy, T.chap, 4);
        // étiquettes : chaque côté du triangle, du côté opposé à son centre de gravité
        const gX = (fx + ax + bx) / 3, gY = (fy + ay + by) / 3, plat = Math.abs(Math.sin(dp)) < 0.3 || r < 0.15, boites = [];
        const larg = lib => { ctx.font = '600 12px ' + POL; return ctx.measureText(lib).width / 2 + 4; };
        const libre = (lib, x, y) => { const l = larg(lib); return boites.every(b => x + l < b[0] || x - l > b[2] || y + 10 < b[1] || y - 10 > b[3]); };
        const pose = (lib, x, y, cl) => { const l = larg(lib); boites.push([x - l, y - 10, x + l, y + 10]); etiq(ctx, C, lib, x, y, cl, 'center', 12); };
        const cote = (x1, y1, x2, y2b, lib, cl, sens, pos) => { pos = pos || 0.5; const mx = x1 + pos * (x2 - x1), my = y1 + pos * (y2b - y1); let ux = (x1 + x2) / 2 - gX, uy = (y1 + y2b) / 2 - gY; const n = Math.hypot(ux, uy);
          if(plat || n < 4){ ux = 0; uy = sens; } else { ux /= n; uy /= n; } pose(lib, mx + 16 * ux, my + 16 * uy, cl); };
        cote(fx, fy, ax, ay, 'A₁', C.accent, 1);
        if(r > 0.02) cote(ax, ay, bx, by, 'A₂', C.green, Math.cos(dp) < 0 ? -1 : 1, 0.65);
        if(lA > 8) cote(fx, fy, bx, by, 'A', T.chap, -1); else pose('A ≈ 0', fx + 24, fy + 16, T.chap);
        // angle Δφ entre le prolongement de A₁ et A₂ ; son étiquette s'écarte jusqu'à trouver une place libre
        if(r > 0.02 && Math.abs(dps) > 0.12){ const ra = Math.min(0.35 * R, 26), am = dps / 2; ctx.strokeStyle = C.ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(ax, ay, ra, 0, dps, dps < 0); ctx.stroke();
          [[fx, fy, ax, ay], [ax, ay, bx, by], [fx, fy, bx, by], [ax, ay, ax + 0.75 * R, ay]].forEach(([x1, y1, x2, y2b]) => { const n = Math.ceil(Math.hypot(x2 - x1, y2b - y1) / 5); for(let i = 0; i <= n; i++){ const x = x1 + (x2 - x1) * i / n, y = y1 + (y2b - y1) * i / n; boites.push([x - 2, y - 2, x + 2, y + 2]); } });
          let pl = null; for(let d = ra + 12; !pl && d < ra + 48; d += 3) for(const fa of [0.5, 0.3, 0.7, 0.15, 0.85]){ const x = ax + d * Math.cos(am * fa * 2), y = ay + d * Math.sin(am * fa * 2); if(libre('Δφ', x, y)){ pl = [x, y]; break; } }
          if(!pl) pl = [ax + (ra + 14) * Math.cos(am), ay + (ra + 14) * Math.sin(am)];
          pose('Δφ', pl[0], pl[1], C.ink); }
        const g2 = { x: bx0 + wF + (compact ? 30 : 50), y: y2, l: 0, h: h2 }; g2.l = W - 18 - g2.x;
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 2 * Tp, ymin: -2.2, ymax: 2.2, nx: compact ? 2 : 5, ny: 2, fmtX: v => nb(v, 0) + ' µs', fmtY: v => moins(nb(v, 0)), titreY: compact ? 'signaux en M' : 'signaux reçus en M et leur somme', titreX: 't' });
        const w = TAU / Tp;
        courbe(ctx, G2, u => Math.cos(w * u), 0, 2 * Tp, C.accent, 1.4, true, 300);
        courbe(ctx, G2, u => r * Math.cos(w * u - dp), 0, 2 * Tp, C.green, 1.4, true, 300);
        courbe(ctx, G2, u => Math.cos(w * u) + r * Math.cos(w * u - dp), 0, 2 * Tp, T.chap, 2.6, false, 300);
        if(!compact) legende(ctx, C, g2.x + g2.l - 150, g2.y + 14, [['s₁ (de S₁)', C.accent, true], ['s₂ (de S₂)', C.green, true], ['somme s₁ + s₂', T.chap]]);
        const q = delta(xr) / lam + (op ? 0.5 : 0), fr = q - Math.floor(q);
        const nature = fr < 0.025 || fr > 0.975 ? 'constructives : les deux ondes arrivent en phase, A = A₁ + A₂' : Math.abs(fr - 0.5) < 0.025 ? 'destructives : opposition de phase, A = |A₁ − A₂|' : 'intermédiaires : |A₁ − A₂| < A < A₁ + A₂';
        badge('Interférences en M ' + nature);
        info([['Longueur d\'onde λ = c/f (40 kHz)', nb(10 * lam, 2) + ' mm'], ['Différence de marche δ = S₂M − S₁M', moins(nb(10 * delta(xr), 2)) + ' mm = ' + moins(nb(delta(xr) / lam, 2)) + ' λ'], ['Déphasage Δφ (modulo 2π)' + (op ? ', π compris' : ''), nb(dpm, 2) + ' rad = ' + nb(dpm * 180 / Math.PI, 0) + '°'], ['Amplitude reçue A/A₁ (formule du §6)', nb(Ar, 2)], ['Interfrange approché λD/a', nb(i0, 1) + ' cm']]);
        dessiner.etat = { mode, dphi: dpm, A: Ar };
        dessiner.boucle = 1e9;
      }

      if(mode === 'battements'){
        const f1 = P.f1, f2 = P.f1 + P.df, A1 = 1, A2 = P.a2, fb = Math.abs(f2 - f1);
        const g1 = { x: gx, y: 34, l: gl, h: (H - 120) * 0.36 }, g2 = { x: gx, y: g1.y + g1.h + 56, l: gl, h: (H - 120) * 0.64 };
        const z = 0.012, t0 = t % 1;
        const G1 = I.graphe(T, g1, { xmin: 0, xmax: 1000 * z, ymin: -1.2, ymax: 1.2, nx: compact ? 3 : 6, ny: 2, fmtX: v => nb(v, 0) + ' ms', fmtY: v => moins(nb(v, 0)), titreY: 'les deux signaux (zoom sur 12 ms)', titreX: 't' });
        courbe(ctx, G1, s => A1 * Math.cos(2 * Math.PI * f1 * s / 1000), 0, 1000 * z, C.accent, 1.8, false, 600);
        courbe(ctx, G1, s => A2 * Math.cos(2 * Math.PI * f2 * s / 1000), 0, 1000 * z, C.accent2, 1.8, false, 600);
        const G2 = I.graphe(T, g2, { xmin: 0, xmax: 1, ymin: -2.2, ymax: 2.2, nx: compact ? 2 : 5, ny: 4, fmtX: v => nb(v, 1) + ' s', fmtY: v => moins(nb(v, 0)), titreY: 'somme s₁ + s₂ et enveloppe', titreX: 't' });
        // somme échantillonnée finement (porteuse visible comme un remplissage) et enveloppe
        ctx.strokeStyle = T.chap; ctx.lineWidth = 1; ctx.beginPath();
        const n = Math.min(12000, Math.round(40 * (f1 + f2) / 2));
        for(let i = 0; i <= n; i++){ const s = i / n, v = A1 * Math.cos(2 * Math.PI * f1 * s) + A2 * Math.cos(2 * Math.PI * f2 * s); i ? ctx.lineTo(G2.X(s), G2.Y(v)) : ctx.moveTo(G2.X(s), G2.Y(v)); }
        ctx.stroke();
        const env = s => Math.sqrt(A1 * A1 + A2 * A2 + 2 * A1 * A2 * Math.cos(2 * Math.PI * (f2 - f1) * s));
        courbe(ctx, G2, env, 0, 1, C.ink, 1.6, true, 400); courbe(ctx, G2, s => -env(s), 0, 1, C.ink, 1.6, true, 400);
        if(P.anim){ ctx.strokeStyle = C.accent; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(G2.X(t0), g2.y); ctx.lineTo(G2.X(t0), g2.y + g2.h); ctx.stroke(); }
        legende(ctx, C, gx + gl - 190, g1.y + 14, [['s₁ (' + nb(f1, 0) + ' Hz)', C.accent], ['s₂ (' + nb(f2, 1) + ' Hz)', C.accent2]]);
        badge(fb < 0.05 ? 'Fréquences égales : une seule sinusoïde, d\'amplitude fixée par le déphasage' : fb > 15 ? 'Écart trop grand : l\'oreille ne perçoit plus des battements mais un son rugueux' : 'Battements : l\'amplitude oscille à la fréquence |f₂ − f₁|', fb > 15 ? 'critique' : '');
        info([['Fréquence des battements |f₂ − f₁|', nb(fb, 1) + ' Hz'], ['Période des battements', fb > 0.01 ? nb(1000 / fb, 0) + ' ms' : '∞'], ['Fréquence perçue (f₁ + f₂)/2', nb((f1 + f2) / 2, 1) + ' Hz'], ['Amplitude maximale A₁ + A₂', nb(A1 + A2, 2)], ['Amplitude minimale |A₁ − A₂|', nb(Math.abs(A1 - A2), 2)]]);
        dessiner.etat = { mode, fb };
        dessiner.boucle = 1;
      }

      if(mode === 'dispersion'){
        const om = OMEGA[P.milieu], k0 = 1, dk = 0.12, N = 61, h = 1e-4;
        const vphi = om(k0) / k0, vg = (om(k0 + h) - om(k0 - h)) / (2 * h);
        const L = 24 * Math.PI, x0 = 14, per0 = (L - 12) / Math.max(vg, 0.3), s = P.anim ? (t * 6) % per0 : per0 * 0.45;
        const comp = []; for(let j = 0; j < N; j++){ const kk = k0 + dk * 3 * (2 * j / (N - 1) - 1); comp.push([kk, om(kk), Math.exp(-Math.pow((kk - k0) / dk, 2) / 2)]); }
        const sw = comp.reduce((a, q) => a + q[2], 0);
        const y = x => comp.reduce((a, q) => a + q[2] * Math.cos(q[0] * (x - x0) - q[1] * s), 0) / sw;
        const g = { x: gx, y: 50, l: gl, h: H - 140 };
        const G = I.graphe(T, g, { xmin: 0, xmax: L, ymin: -1.2, ymax: 1.2, nx: compact ? 4 : 6, ny: 2, fmtX: v => nb(v / (2 * Math.PI), 0) + ' λ₀', fmtY: null, titreY: 'paquet d\'ondes', titreX: 'x' });
        courbe(ctx, G, y, 0, L, T.chap, 2, false, 1400);
        // enveloppe gaussienne (vitesse de groupe) et une crête (vitesse de phase)
        const xe = x0 + vg * s, env = x => { let re = 0, im = 0; comp.forEach(q => { const ph = q[0] * (x - x0) - q[1] * s; re += q[2] * Math.cos(ph); im += q[2] * Math.sin(ph); }); return Math.hypot(re, im) / sw; };
        courbe(ctx, G, env, 0, L, C.muted, 1.4, true, 400); courbe(ctx, G, x => -env(x), 0, L, C.muted, 1.4, true, 400);
        const per = 2 * Math.PI / k0, xc0 = x0 + vphi * s, xc = xe + ((((xc0 - xe) % per) + 1.5 * per) % per) - per / 2;
        point(ctx, G.X(xc), G.Y(y(xc)), C.accent, 6); point(ctx, G.X(xe), g.y + g.h - 8, C.accent2, 6);
        etiq(ctx, C, 'crête (vitesse de phase)', Math.min(g.x + g.l - 80, Math.max(g.x + 80, G.X(xc))), g.y + 14, C.accent, 'center', 12);
        etiq(ctx, C, 'centre du paquet (vitesse de groupe)', Math.min(g.x + g.l - 110, Math.max(g.x + 110, G.X(xe))), g.y + g.h - 24, C.accent2, 'center', 12);
        badge(Math.abs(vphi - vg) < 1e-3 ? 'Milieu non dispersif : crêtes et enveloppe avancent ensemble, le paquet garde sa forme' : vphi > vg ? 'Milieu dispersif : les crêtes avancent plus vite que le paquet, apparaissent à l\'arrière et disparaissent à l\'avant' : 'Les crêtes reculent dans le paquet', Math.abs(vphi - vg) < 1e-3 ? '' : 'critique');
        info([['Relation de dispersion', MILIEUX[P.milieu]], ['Vitesse de phase ω/k', nb(vphi, 2) + ' (unités réduites)'], ['Vitesse de groupe dω/dk', nb(vg, 2)], ['Rapport vitesse de groupe / vitesse de phase', nb(vg / vphi, 2)], ['Étalement du paquet', P.milieu === 0 ? 'aucun' : 'le paquet s\'élargit en avançant']]);
        dessiner.etat = { mode, vphi, vg };
        dessiner.boucle = 1e9;
      }

      if(mode === 'stat'){
        const L = 1, n = P.n, c = P.c, lam = 2 * L / n, f = c / lam, w = 2 * Math.PI * f, k = 2 * Math.PI / lam, ts = P.anim ? t : 1 / (6 * f);
        const g = { x: gx, y: 40, l: gl, h: H - 120 };
        const G = I.graphe(T, g, { xmin: 0, xmax: L, ymin: -2.45, ymax: 2.45, nx: 4, ny: 2, fmtX: v => nb(100 * v, 0) + ' cm', fmtY: null, titreY: 'corde fixée en x = 0 et x = L', titreX: 'x' });
        courbe(ctx, G, x => Math.cos(w * ts - k * x), 0, L, C.accent, 1.2, true, 600);
        courbe(ctx, G, x => -Math.cos(w * ts + k * x), 0, L, C.accent2, 1.2, true, 600);
        courbe(ctx, G, x => 2 * Math.sin(k * x) * Math.sin(w * ts), 0, L, T.chap, 3, false, 600);
        courbe(ctx, G, x => 2 * Math.abs(Math.sin(k * x)), 0, L, C.muted, 1, true, 400); courbe(ctx, G, x => -2 * Math.abs(Math.sin(k * x)), 0, L, C.muted, 1, true, 400);
        for(let j = 0; j <= n; j++){ const x = j * lam / 2; point(ctx, G.X(x), G.Y(0), C.ink, 4.5); }
        for(let j = 0; j < n; j++){ const x = (j + 0.5) * lam / 2; txt(ctx, 'V', G.X(x), G.Y(2.24), C.green, 'center', 12, true); }
        legendeH(ctx, C, gx, g.y + g.h + 38, gl, [['onde incidente', C.accent, true], ['onde réfléchie', C.accent2, true], ['somme : onde stationnaire', T.chap]]);
        badge('Mode propre n = ' + n + ' : ' + (n + 1) + ' nœuds, ' + n + ' ventre' + (n > 1 ? 's' : '') + ' ; L = nλ/2');
        info([['Longueur d\'onde λₙ = 2L/n', nb(100 * lam, 1) + ' cm'], ['Fréquence propre fₙ = nc/(2L)', nb(f, 2) + ' Hz'], ['Fréquence du fondamental c/(2L)', nb(c / 2, 2) + ' Hz'], ['Distance entre deux nœuds λ/2', nb(50 * lam, 1) + ' cm'], ['Nœuds / ventres', (n + 1) + ' / ' + n]]);
        dessiner.etat = { mode, f };
        dessiner.boucle = 1e9;
      }

      if(mode === 'doppler'){
        // son (c = 340 m/s) émis par une source en mouvement rectiligne uniforme ; fronts d'onde émis à chaque période
        const c = 340, v = P.v * c, f = P.fs, Tp = 1 / f, zone = { x: 12, y: 40, l: W - 24, h: H - 90 };
        const ech = zone.l / (12 * c * Tp), duree = 10 * Tp, s = P.anim ? (t * 1.2 * Tp) % (duree * 1.2) : duree;
        const xs0 = zone.x + zone.l * 0.2, cy = zone.y + zone.h / 2, xs = xs0 + v * s * ech;
        ctx.save(); ctx.beginPath(); ctx.rect(zone.x, zone.y, zone.l, zone.h); ctx.clip();
        for(let j = 0; j * Tp <= s; j++){ const te = j * Tp, r = c * (s - te) * ech, xe = xs0 + v * te * ech; ctx.strokeStyle = T.chap; ctx.globalAlpha = Math.max(0.25, 1 - (s - te) / (duree * 1.2)); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(xe, cy, r, 0, 2 * Math.PI); ctx.stroke(); }
        ctx.globalAlpha = 1; ctx.restore();
        ctx.strokeStyle = C.muted; ctx.strokeRect(zone.x + 0.5, zone.y + 0.5, zone.l, zone.h);
        point(ctx, xs, cy, C.accent, 7); I.fleche(ctx, xs, cy - 16, xs + 40, cy - 16, C.accent, 2, 8); etiq(ctx, C, 'source', xs, cy + 22, C.accent, 'center', 12);
        const fav = f / (1 - P.v), far = f / (1 + P.v);
        point(ctx, zone.x + zone.l - 24, cy, C.green, 6); etiq(ctx, C, (compact ? 'devant : ' : 'observateur devant : ') + nb(fav, 0) + ' Hz', zone.x + zone.l - 12, cy - 22, C.green, 'right', 12);
        point(ctx, zone.x + 24, cy, C.accent2, 6); etiq(ctx, C, (compact ? 'derrière : ' : 'observateur derrière : ') + nb(far, 0) + ' Hz', zone.x + 12, cy - 22, C.accent2, 'left', 12);
        badge(P.v < 0.01 ? 'Source immobile : fronts concentriques, même fréquence partout' : 'Les fronts se resserrent devant la source (son plus aigu) et s\'écartent derrière (plus grave)');
        info([['Fréquence émise f', nb(f, 0) + ' Hz'], ['Vitesse de la source v', nb(v, 0) + ' m/s (' + nb(3.6 * v, 0) + ' km/h)'], ['Reçue devant f/(1 − v/c)', nb(fav, 0) + ' Hz'], ['Reçue derrière f/(1 + v/c)', nb(far, 0) + ' Hz'], ['Longueur d\'onde devant ; derrière', nb((c - v) / f, 2) + ' m ; ' + nb((c + v) / f, 2) + ' m']]);
        dessiner.etat = { mode, fav, far };
        dessiner.boucle = 1e9;
      }
    }
    window.drawWave = dessiner;

    document.querySelectorAll('#ond-simu [data-ond-mode]').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.ondMode; t = 0;
      document.querySelectorAll('#ond-simu [data-ond-mode]').forEach(x => x.classList.toggle('active', x === b));
      TOUS.forEach(c => { const el = $(c + '-ctrl'); if(el) el.style.display = CTRL[mode].includes(c) ? '' : 'none'; });
      dessiner(); if(P.anim) I.relancer();
    }));
    document.querySelectorAll('#ond-simu .sim-controls input').forEach(inp => inp.addEventListener(inp.type === 'checkbox' ? 'change' : 'input', () => { if(mode === 'prog') t = 0; dessiner(); if(P.anim) I.relancer(); }));
    if(I.moinsDAnimations()) $('anim').checked = false;
    I.animer({ joue: () => P.anim && CTRL[mode].includes('anim') && I.affiche(canvas), avance: dt => { t += dt; if(dessiner.boucle && t > dessiner.boucle) t = 0; dessiner(); } });
    lire();
  })();
})();
