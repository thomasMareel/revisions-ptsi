/* ===== Ondes, 1ʳᵉ année (ondes, préfixe ond) =====
   Schémas interactifs du cours (§3 : onde progressive sinusoïdale, double périodicité, profil et signal
   en un point, animés ; §7 : interférences de deux sources en phase dans une cuve à ondes, lignes
   d'amplitude maximale et nulle). Le simulateur du chapitre (drawWave, onde progressive et stationnaire)
   reste dans index.html. Socle : chapitres/interactif/commun.js. */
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
})();
